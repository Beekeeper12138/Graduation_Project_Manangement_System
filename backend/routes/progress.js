import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/progress-reports - 获取过程报告
router.get('/', authRequired, (req, res) => {
  const { topic_id } = req.query;
  let sql, params;
  if (req.user.role === 'student') {
    sql = `SELECT pr.*, t.title FROM progress_reports pr JOIN topics t ON pr.topic_id = t.id
           WHERE pr.student_id = ?`;
    params = [req.user.id];
    if (topic_id) { sql += ' AND pr.topic_id = ?'; params.push(topic_id); }
  } else if (req.user.role === 'teacher') {
    sql = `SELECT pr.*, t.title, u.real_name as student_name FROM progress_reports pr
           JOIN topics t ON pr.topic_id = t.id JOIN users u ON pr.student_id = u.id
           WHERE t.teacher_id = ?`;
    params = [req.user.id];
    if (topic_id) { sql += ' AND pr.topic_id = ?'; params.push(topic_id); }
  } else {
    sql = `SELECT pr.*, t.title, u.real_name as student_name FROM progress_reports pr
           JOIN topics t ON pr.topic_id = t.id JOIN users u ON pr.student_id = u.id WHERE 1=1`;
    params = [];
    if (topic_id) { sql += ' AND pr.topic_id = ?'; params.push(topic_id); }
  }
  sql += ' ORDER BY pr.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// POST /api/progress-reports
router.post('/', authRequired, requireRole('student'), (req, res) => {
  const { topic_id, week_number, type, content } = req.body;
  const result = db.prepare(
    'INSERT INTO progress_reports (topic_id, student_id, week_number, type, content) VALUES (?, ?, ?, ?, ?)'
  ).run(topic_id, req.user.id, week_number || 1, type || 'weekly', content || '');

  // Notify teacher
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (topic) {
    db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
      topic.teacher_id, '过程报告已提交', `学生提交了第${week_number || 1}周${type === 'monthly' ? '月' : '周'}报`, 'info'
    );
  }

  res.status(201).json(db.prepare('SELECT * FROM progress_reports WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/progress-reports/:id/check
router.put('/:id/check', authRequired, requireRole('teacher'), (req, res) => {
  const { teacher_check, score } = req.body;
  db.prepare('UPDATE progress_reports SET teacher_check=?, score=? WHERE id=?').run(
    teacher_check || '', score || 0, req.params.id
  );
  res.json(db.prepare('SELECT * FROM progress_reports WHERE id = ?').get(req.params.id));
});

// PUT /api/progress-reports/:id/modify - 教师修改已审检查
router.put('/:id/modify', authRequired, requireRole('teacher'), (req, res) => {
  const pr = db.prepare('SELECT * FROM progress_reports WHERE id = ?').get(req.params.id);
  if (!pr) return res.status(404).json({ error: '过程报告不存在' });
  const { teacher_check, score, reason } = req.body;
  if (!reason) return res.status(400).json({ error: '请填写修改理由' });
  db.prepare('UPDATE progress_reports SET teacher_check=?, score=? WHERE id=?').run(teacher_check || pr.teacher_check, score || pr.score, req.params.id);
  res.json({ message: '中期检查修改已保存' });
});

// GET /api/progress-reports/summary - 学生过程报告汇总
router.get('/summary', authRequired, (req, res) => {
  const { student_id } = req.query;
  const targetId = student_id || req.user.id;
  if (req.user.role !== 'admin' && req.user.role !== 'teacher' && String(req.user.id) !== String(targetId)) {
    return res.status(403).json({ error: '权限不足' });
  }
  const reports = db.prepare('SELECT * FROM progress_reports WHERE student_id = ? ORDER BY week_number').all(targetId);
  res.json({ student_id: Number(targetId), reports, total: reports.length });
});

export default router;
