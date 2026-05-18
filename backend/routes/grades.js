import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/grades
router.get('/', authRequired, (req, res) => {
  let sql, params;
  if (req.user.role === 'student') {
    sql = `SELECT g.*, t.title FROM grades g JOIN topics t ON g.topic_id = t.id WHERE g.student_id = ?`;
    params = [req.user.id];
  } else {
    sql = `SELECT g.*, t.title, u.real_name as student_name FROM grades g
           JOIN topics t ON g.topic_id = t.id JOIN users u ON g.student_id = u.id`;
    params = [];
  }
  res.json(db.prepare(sql).all(...params));
});

// POST /api/grades - 录入/计算成绩
router.post('/', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const { topic_id, student_id, guide_score, review_score, defense_score } = req.body;
  const total = (guide_score + review_score + defense_score) / 3;
  let letter = 'F';
  if (total >= 90) letter = 'A';
  else if (total >= 80) letter = 'B';
  else if (total >= 70) letter = 'C';
  else if (total >= 60) letter = 'D';

  const existing = db.prepare('SELECT * FROM grades WHERE topic_id=? AND student_id=?').get(topic_id, student_id);
  let result;
  if (existing) {
    db.prepare('UPDATE grades SET guide_score=?, review_score=?, defense_score=?, total_score=?, letter_grade=? WHERE id=?').run(
      guide_score, review_score, defense_score, total, letter, existing.id
    );
    result = db.prepare('SELECT * FROM grades WHERE id = ?').get(existing.id);
  } else {
    const r = db.prepare(
      'INSERT INTO grades (topic_id, student_id, guide_score, review_score, defense_score, total_score, letter_grade) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(topic_id, student_id, guide_score, review_score, defense_score, total, letter);
    result = db.prepare('SELECT * FROM grades WHERE id = ?').get(r.lastInsertRowid);
  }

  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    student_id, '成绩已更新', `您的毕业设计总成绩：${total.toFixed(1)}分 (${letter})`, 'success'
  );

  res.json(result);
});

// PUT /api/grades/:id/publish
router.put('/:id/publish', authRequired, requireRole('admin', 'dept_head'), (req, res) => {
  db.prepare('UPDATE grades SET published=1 WHERE id=?').run(req.params.id);
  res.json(db.prepare('SELECT * FROM grades WHERE id = ?').get(req.params.id));
});

export default router;
