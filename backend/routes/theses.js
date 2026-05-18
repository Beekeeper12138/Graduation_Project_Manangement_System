import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/theses
router.get('/', authRequired, (req, res) => {
  let sql, params;
  if (req.user.role === 'student') {
    sql = `SELECT th.*, t.title FROM theses th JOIN topics t ON th.topic_id = t.id WHERE th.student_id = ? ORDER BY th.created_at DESC`;
    params = [req.user.id];
  } else if (req.user.role === 'teacher') {
    sql = `SELECT th.*, t.title, u.real_name as student_name FROM theses th
           JOIN topics t ON th.topic_id = t.id JOIN users u ON th.student_id = u.id
           WHERE t.teacher_id = ? ORDER BY th.created_at DESC`;
    params = [req.user.id];
  } else {
    sql = `SELECT th.*, t.title, u.real_name as student_name FROM theses th
           JOIN topics t ON th.topic_id = t.id JOIN users u ON th.student_id = u.id ORDER BY th.created_at DESC`;
    params = [];
  }
  res.json(db.prepare(sql).all(...params));
});

// POST /api/theses - 提交论文
router.post('/', authRequired, requireRole('student'), (req, res) => {
  const { topic_id, version, content, file_url } = req.body;
  const result = db.prepare(
    'INSERT INTO theses (topic_id, student_id, version, content, file_url, status) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(topic_id, req.user.id, version || 'draft', content || '', file_url || '', 'submitted');

  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (topic) {
    db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
      topic.teacher_id, '论文已提交', `学生提交了论文${version === 'final' ? '定稿' : '初稿'}，请尽快审阅`, 'review'
    );
  }

  res.status(201).json(db.prepare('SELECT * FROM theses WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/theses/:id/score - 指导教师评分
router.put('/:id/score', authRequired, requireRole('teacher'), (req, res) => {
  const { teacher_score, teacher_comment, plagiarism_rate, status } = req.body;
  db.prepare('UPDATE theses SET teacher_score=?, teacher_comment=?, plagiarism_rate=?, status=? WHERE id=?').run(
    teacher_score || 0, teacher_comment || '', plagiarism_rate || 0, status || 'reviewing', req.params.id
  );
  const thesis = db.prepare('SELECT * FROM theses WHERE id = ?').get(req.params.id);
  // Update or create grade
  const existing = db.prepare('SELECT * FROM grades WHERE topic_id=? AND student_id=?').get(thesis.topic_id, thesis.student_id);
  if (existing) {
    db.prepare('UPDATE grades SET guide_score=? WHERE id=?').run(teacher_score, existing.id);
  } else {
    db.prepare('INSERT INTO grades (topic_id, student_id, guide_score) VALUES (?, ?, ?)').run(thesis.topic_id, thesis.student_id, teacher_score);
  }
  res.json(thesis);
});

// POST /api/theses/:id/review - 评阅人评阅
router.post('/:id/review', authRequired, requireRole('reviewer', 'teacher'), (req, res) => {
  const { dimension_scores, comment } = req.body;
  const result = db.prepare(
    'INSERT INTO thesis_reviews (thesis_id, reviewer_id, dimension_scores, comment) VALUES (?, ?, ?, ?)'
  ).run(req.params.id, req.user.id, JSON.stringify(dimension_scores || {}), comment || '');
  res.status(201).json(db.prepare('SELECT * FROM thesis_reviews WHERE id = ?').get(result.lastInsertRowid));
});

export default router;
