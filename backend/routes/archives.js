import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/archives
router.get('/', authRequired, (req, res) => {
  const { field, year } = req.query;
  // Archives data derived from completed theses + grades
  let sql = `SELECT t.id as topic_id, t.title, t.field, t.type, t.year,
             u.real_name as student_name, g.total_score, g.letter_grade, g.published
             FROM topics t
             JOIN topic_selections ts ON t.id = ts.topic_id AND ts.status = 'confirmed'
             JOIN users u ON ts.student_id = u.id
             LEFT JOIN grades g ON g.topic_id = t.id AND g.student_id = u.id
             WHERE 1=1`;
  const params = [];
  if (field) { sql += ' AND t.field = ?'; params.push(field); }
  if (year) { sql += ' AND t.year = ?'; params.push(year); }
  sql += ' ORDER BY t.year DESC, t.field';

  const archives = db.prepare(sql).all(...params);

  // Aggregation for treemap
  const fields = db.prepare(
    `SELECT t.field, COUNT(*) as count FROM topics t
     JOIN topic_selections ts ON t.id = ts.topic_id AND ts.status='confirmed'
     GROUP BY t.field`
  ).all();

  res.json({ archives, fields });
});

// POST /api/archives - submit for archive
router.post('/', authRequired, requireRole('admin'), (req, res) => {
  const { topic_id, student_id } = req.body;
  db.prepare('UPDATE grades SET published=1 WHERE topic_id=? AND student_id=?').run(topic_id, student_id);
  res.json({ success: true, message: '已归档' });
});

export default router;
