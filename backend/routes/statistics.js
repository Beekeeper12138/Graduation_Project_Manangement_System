import { Router } from 'express';
import db from '../db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

// GET /api/statistics/dashboard
router.get('/dashboard', authRequired, (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  if (role === 'teacher') {
    const studentCount = db.prepare(
      `SELECT COUNT(DISTINCT ts.student_id) as c FROM topic_selections ts
       JOIN topics t ON ts.topic_id = t.id WHERE t.teacher_id = ? AND ts.status = 'confirmed'`
    ).get(userId).c;

    const pendingCount = db.prepare(
      `SELECT COUNT(*) as c FROM (
        SELECT o.id FROM opening_reports o JOIN topics t ON o.topic_id = t.id WHERE t.teacher_id = ? AND o.status = 'submitted'
        UNION ALL
        SELECT th.id FROM theses th JOIN topics t ON th.topic_id = t.id WHERE t.teacher_id = ? AND th.status = 'submitted'
      )`
    ).get(userId, userId).c;

    const notifications = db.prepare(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5'
    ).all(userId);

    const midtermCount = db.prepare(
      `SELECT COUNT(DISTINCT pr.student_id) as c FROM progress_reports pr
       JOIN topics t ON pr.topic_id = t.id WHERE t.teacher_id = ? AND pr.week_number >= 5`
    ).get(userId).c;

    const completionRate = studentCount > 0
      ? Math.round(db.prepare(
          `SELECT AVG(
            CASE WHEN th.status = 'approved' THEN 100
                 WHEN th.status = 'submitted' THEN 75
                 WHEN th.id IS NOT NULL THEN 50
                 WHEN o.status = 'approved' THEN 30
                 WHEN o.id IS NOT NULL THEN 15
                 ELSE 5 END
          ) as avg_progress
          FROM topic_selections ts
          JOIN topics t ON ts.topic_id = t.id
          LEFT JOIN opening_reports o ON o.topic_id = ts.topic_id AND o.student_id = ts.student_id
          LEFT JOIN theses th ON th.topic_id = ts.topic_id AND th.student_id = ts.student_id
          WHERE t.teacher_id = ? AND ts.status = 'confirmed'`
        ).get(userId)?.avg_progress || 0)
      : 0;

    return res.json({ studentCount, pendingCount, midtermCount, completionRate, notifications });
  }

  if (role === 'student') {
    const selection = db.prepare(
      `SELECT ts.*, t.title, t.field, u.real_name as teacher_name FROM topic_selections ts
       JOIN topics t ON ts.topic_id = t.id JOIN users u ON t.teacher_id = u.id
       WHERE ts.student_id = ? AND ts.status = 'confirmed' ORDER BY ts.created_at DESC LIMIT 1`
    ).get(userId);

    const opening = selection ? db.prepare(
      'SELECT * FROM opening_reports WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1'
    ).get(selection.topic_id, userId) : null;

    const thesis = selection ? db.prepare(
      'SELECT * FROM theses WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1'
    ).get(selection.topic_id, userId) : null;

    const defense = selection ? db.prepare(
      'SELECT * FROM defense_schedules WHERE topic_id = ? AND student_id = ?'
    ).get(selection.topic_id, userId) : null;

    const notifications = db.prepare(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5'
    ).all(userId);

    const progressSteps = [
      { title: '选题阶段', status: selection ? 'completed' : 'pending', date: selection?.created_at?.slice(0, 10) || '待完成' },
      { title: '开题阶段', status: opening?.status === 'approved' ? 'completed' : opening ? 'current' : 'pending', date: opening ? '进行中' : '待开始' },
      { title: '中期检查', status: thesis?.status === 'approved' ? 'completed' : thesis?.status === 'submitted' ? 'current' : 'pending', date: thesis ? '进行中' : '预计' },
      { title: '论文答辩', status: defense?.status === 'completed' ? 'completed' : defense ? 'current' : 'pending', date: defense?.time?.slice(0, 10) || '待安排' },
    ];

    return res.json({ selection, opening, thesis, defense, notifications, progressSteps });
  }

  // Admin
  const totalStudents = db.prepare("SELECT COUNT(*) as c FROM users WHERE role='student'").get().c;
  const totalTeachers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role='teacher'").get().c;
  const totalTopics = db.prepare('SELECT COUNT(*) as c FROM topics').get().c;
  const pendingTopics = db.prepare("SELECT COUNT(*) as c FROM topics WHERE status='pending'").get().c;
  const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(userId);

  // Grade distribution
  const gradeDist = db.prepare(
    `SELECT
      SUM(CASE WHEN total_score < 60 THEN 1 ELSE 0 END) as below60,
      SUM(CASE WHEN total_score >= 60 AND total_score < 70 THEN 1 ELSE 0 END) as s60_69,
      SUM(CASE WHEN total_score >= 70 AND total_score < 80 THEN 1 ELSE 0 END) as s70_79,
      SUM(CASE WHEN total_score >= 80 AND total_score < 90 THEN 1 ELSE 0 END) as s80_89,
      SUM(CASE WHEN total_score >= 90 THEN 1 ELSE 0 END) as s90_100
     FROM grades`
  ).get();

  // Process overview
  const processData = [
    { step: '开题准备', completed: db.prepare("SELECT COUNT(*) as c FROM opening_reports WHERE status='approved'").get().c, remaining: 0 },
    { step: '中期检查', completed: 0, remaining: 0 },
    { step: '终稿预审', completed: 0, remaining: 0 },
    { step: '答辩定稿', completed: 0, remaining: 0 },
  ];

  return res.json({
    totalStudents, totalTeachers, totalTopics, pendingTopics,
    notifications, gradeDist, processData
  });
});

// GET /api/statistics/grades
router.get('/grades', authRequired, (req, res) => {
  const dist = db.prepare(
    `SELECT
      SUM(CASE WHEN total_score < 60 THEN 1 ELSE 0 END) as below60,
      SUM(CASE WHEN total_score >= 60 AND total_score < 70 THEN 1 ELSE 0 END) as s60_69,
      SUM(CASE WHEN total_score >= 70 AND total_score < 80 THEN 1 ELSE 0 END) as s70_79,
      SUM(CASE WHEN total_score >= 80 AND total_score < 90 THEN 1 ELSE 0 END) as s80_89,
      SUM(CASE WHEN total_score >= 90 THEN 1 ELSE 0 END) as s90_100
     FROM grades`
  ).get();

  const studentGrades = db.prepare(
    `SELECT g.*, t.title, u.real_name as student_name FROM grades g
     JOIN topics t ON g.topic_id = t.id JOIN users u ON g.student_id = u.id`
  ).all();

  res.json({ distribution: dist, grades: studentGrades });
});

// GET /api/statistics/process-status - 各学院过程状态统计
router.get('/process-status', authRequired, (req, res) => {
  const status = db.prepare(`
    SELECT c.name as college,
      COUNT(DISTINCT u.id) as total_students,
      COUNT(DISTINCT CASE WHEN ts.id IS NOT NULL THEN u.id END) as selected,
      COUNT(DISTINCT CASE WHEN orpt.status IN ('submitted','approved') THEN u.id END) as opening_submitted,
      COUNT(DISTINCT CASE WHEN orpt.status = 'approved' THEN u.id END) as opening_approved,
      COUNT(DISTINCT CASE WHEN pr.id IS NOT NULL THEN u.id END) as progress_done,
      COUNT(DISTINCT CASE WHEN th.status = 'submitted' THEN u.id END) as thesis_submitted,
      COUNT(DISTINCT CASE WHEN ds.id IS NOT NULL THEN u.id END) as defense_scheduled
    FROM colleges c
    LEFT JOIN users u ON u.role = 'student'
    LEFT JOIN topic_selections ts ON u.id = ts.student_id AND ts.status = 'confirmed'
    LEFT JOIN opening_reports orpt ON u.id = orpt.student_id
    LEFT JOIN progress_reports pr ON u.id = pr.student_id AND pr.week_number >= 8
    LEFT JOIN theses th ON u.id = th.student_id
    LEFT JOIN defense_schedules ds ON u.id = ds.student_id
    GROUP BY c.id ORDER BY c.name
  `).all();
  res.json(status);
});

// GET /api/statistics/excellent-summary - 评优统计
router.get('/excellent-summary', authRequired, (req, res) => {
  const summary = {
    papers: db.prepare("SELECT COUNT(*) as c FROM excellent_recommendations WHERE type='paper' AND status='approved'").get().c,
    teachers: db.prepare("SELECT COUNT(*) as c FROM excellent_recommendations WHERE type='teacher' AND status='approved'").get().c,
    pending: db.prepare("SELECT COUNT(*) as c FROM excellent_recommendations WHERE status='pending'").get().c,
  };
  res.json(summary);
});

export default router;
