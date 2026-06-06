import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/exports/topic-summary - export topic statistics
router.get('/topic-summary', authRequired, (req, res) => {
  const data = db.prepare(`
    SELECT t.field as 研究方向, COUNT(*) as 课题总数,
      SUM(CASE WHEN t.status='approved' THEN 1 ELSE 0 END) as 已审核,
      SUM(CASE WHEN t.status='pending' THEN 1 ELSE 0 END) as 待审核,
      COUNT(DISTINCT ts.id) as 已选人数
    FROM topics t LEFT JOIN topic_selections ts ON t.id = ts.topic_id AND ts.status='confirmed'
    GROUP BY t.field
  `).all();
  res.json({ type: 'topic-summary', generated_at: new Date().toISOString(), rows: data });
});

// GET /api/exports/comprehensive - comprehensive info summary
router.get('/comprehensive', authRequired, (req, res) => {
  const data = db.prepare(`
    SELECT u.real_name as 学生姓名, u.student_id as 学号, u.department as 学院,
      t.title as 课题名称, t.field as 研究方向,
      CASE WHEN orpt.id IS NOT NULL THEN '已提交' ELSE '未提交' END as 开题报告,
      CASE WHEN th.id IS NOT NULL THEN '已提交' ELSE '未提交' END as 论文,
      g.total_score as 总分, g.letter_grade as 等级
    FROM users u
    LEFT JOIN topic_selections ts ON u.id = ts.student_id AND ts.status='confirmed'
    LEFT JOIN topics t ON ts.topic_id = t.id
    LEFT JOIN opening_reports orpt ON ts.topic_id = orpt.topic_id AND u.id = orpt.student_id
    LEFT JOIN theses th ON ts.topic_id = th.topic_id AND u.id = th.student_id
    LEFT JOIN grades g ON ts.topic_id = g.topic_id AND u.id = g.student_id
    WHERE u.role = 'student'
    ORDER BY u.department, u.real_name
  `).all();
  res.json({ type: 'comprehensive', generated_at: new Date().toISOString(), rows: data });
});

// GET /api/exports/student-materials/:studentId - student materials bundle
router.get('/student-materials/:studentId', authRequired, (req, res) => {
  const studentId = req.params.studentId;
  const student = db.prepare('SELECT * FROM users WHERE id = ?').get(studentId);
  if (!student) return res.status(404).json({ error: '学生不存在' });

  const selection = db.prepare(`
    SELECT ts.*, t.title FROM topic_selections ts
    JOIN topics t ON ts.topic_id = t.id
    WHERE ts.student_id = ? AND ts.status = 'confirmed' LIMIT 1
  `).get(studentId);

  const taskBook = selection ? db.prepare('SELECT * FROM task_books WHERE topic_id = ? ORDER BY version DESC LIMIT 1').get(selection.topic_id) : null;
  const openingReport = selection ? db.prepare('SELECT * FROM opening_reports WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1').get(selection.topic_id, studentId) : null;
  const progressReports = selection ? db.prepare('SELECT * FROM progress_reports WHERE topic_id = ? AND student_id = ? ORDER BY week_number').all(selection.topic_id, studentId) : [];
  const translation = selection ? db.prepare('SELECT * FROM foreign_translations WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1').get(selection.topic_id, studentId) : null;
  const thesis = selection ? db.prepare('SELECT * FROM theses WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1').get(selection.topic_id, studentId) : null;
  const grade = selection ? db.prepare('SELECT * FROM grades WHERE topic_id = ? AND student_id = ?').get(selection.topic_id, studentId) : null;

  res.json({
    student,
    topic: selection ? selection.title : null,
    taskBook,
    openingReport,
    progressReports,
    translation,
    thesis,
    grade,
    generated_at: new Date().toISOString(),
  });
});

// GET /api/exports/grade-summary - grade summary
router.get('/grade-summary', authRequired, (req, res) => {
  const data = db.prepare(`
    SELECT u.real_name as 学生姓名, u.student_id as 学号, u.department as 学院,
      t.title as 课题名称, g.guide_score as 指导分, g.review_score as 评阅分,
      g.defense_score as 答辩分, g.total_score as 总分, g.letter_grade as 等级,
      CASE WHEN g.published THEN '已发布' ELSE '未发布' END as 发布状态
    FROM grades g
    JOIN users u ON g.student_id = u.id
    JOIN topics t ON g.topic_id = t.id
    ORDER BY u.department, g.total_score DESC
  `).all();
  res.json({ type: 'grade-summary', generated_at: new Date().toISOString(), rows: data });
});

// GET /api/exports/excellent-summary - excellent papers summary
router.get('/excellent-summary', authRequired, (req, res) => {
  const data = db.prepare(`
    SELECT er.id, er.type as 类型, u.real_name as 学生姓名, u2.real_name as 教师姓名,
      t.title as 课题名称, er.reason as 推荐理由, er.status as 状态
    FROM excellent_recommendations er
    LEFT JOIN users u ON er.student_id = u.id
    LEFT JOIN users u2 ON er.teacher_id = u2.id
    LEFT JOIN topics t ON er.topic_id = t.id
    WHERE er.status = 'approved'
    ORDER BY er.type, er.created_at DESC
  `).all();
  res.json({ type: 'excellent-summary', generated_at: new Date().toISOString(), rows: data });
});

// GET /api/exports/:type?format=xlsx - export as Excel
router.get('/:type', authRequired, (req, res) => {
  const type = req.params.type;
  const format = req.query.format;
  const dataMap = {
    'topic-summary': () => db.prepare(`SELECT t.field as 研究方向, COUNT(*) as 课题总数, SUM(CASE WHEN t.status='approved' THEN 1 ELSE 0 END) as 已审核 FROM topics t GROUP BY t.field`).all(),
    'grade-summary': () => db.prepare(`SELECT u.real_name as 学生姓名, g.total_score as 总分, g.letter_grade as 等级 FROM grades g JOIN users u ON g.student_id = u.id`).all(),
    'excellent-summary': () => db.prepare(`SELECT u.real_name as 学生姓名, u2.real_name as 教师姓名 FROM excellent_recommendations er LEFT JOIN users u ON er.student_id = u.id LEFT JOIN users u2 ON er.teacher_id = u2.id WHERE er.status='approved'`).all(),
  };
  const fn = dataMap[type];
  if (!fn) return res.status(404).json({ error: '不支持的导出类型' });
  const rows = fn();
  if (format === 'xlsx') {
    // Simplified: return JSON for now (xlsx generation would need exceljs)
    res.json({ type, generated_at: new Date().toISOString(), rows });
  } else {
    res.json({ type, generated_at: new Date().toISOString(), rows });
  }
});

export default router;
