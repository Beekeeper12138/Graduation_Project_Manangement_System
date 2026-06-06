import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOnly = requireRole('admin');

// GET /api/sampling - list assignments
router.get('/', authRequired, adminOnly, (req, res) => {
  const assignments = db.prepare(`
    SELECT sa.*, u.real_name as student_name, u2.real_name as reviewer_name, t.title, c.name as college_name
    FROM sampling_assignments sa
    LEFT JOIN theses th ON sa.thesis_id = th.id
    LEFT JOIN users u ON th.student_id = u.id
    LEFT JOIN users u2 ON sa.reviewer_id = u2.id
    LEFT JOIN topics t ON th.topic_id = t.id
    LEFT JOIN colleges c ON sa.college_id = c.id
    ORDER BY sa.created_at DESC
  `).all();
  res.json(assignments);
});

// POST /api/sampling - assign reviewer to thesis
router.post('/', authRequired, adminOnly, (req, res) => {
  const { thesis_id, reviewer_id, college_id } = req.body;
  if (!thesis_id || !reviewer_id) return res.status(400).json({ error: '请选择论文和评阅专家' });
  const thesis = db.prepare('SELECT * FROM theses WHERE id = ?').get(thesis_id);
  if (!thesis) return res.status(404).json({ error: '论文不存在' });
  const reviewer = db.prepare('SELECT * FROM users WHERE id = ? AND role IN (?, ?)').get(reviewer_id, 'teacher', 'reviewer');
  if (!reviewer) return res.status(404).json({ error: '评阅专家不存在或角色不匹配' });

  const existing = db.prepare('SELECT * FROM sampling_assignments WHERE thesis_id = ?').get(thesis_id);
  if (existing) return res.status(400).json({ error: '该论文已被分配抽检' });

  const r = db.prepare('INSERT INTO sampling_assignments (thesis_id, reviewer_id, college_id) VALUES (?, ?, ?)').run(thesis_id, reviewer_id, college_id || null);
  // Notify reviewer
  const student = db.prepare('SELECT real_name FROM users WHERE id = ?').get(thesis.student_id);
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(reviewer_id, '论文抽检任务分配', `您已被分配评阅学生"${student?.real_name || '未知'}"的论文，请及时完成评审`, 'review');
  res.status(201).json({ id: r.lastInsertRowid, message: '抽检分配成功' });
});

// PUT /api/sampling/:id - update review result
router.put('/:id', authRequired, adminOnly, (req, res) => {
  const sa = db.prepare('SELECT * FROM sampling_assignments WHERE id = ?').get(req.params.id);
  if (!sa) return res.status(404).json({ error: '抽检记录不存在' });
  const { status, review_result } = req.body;
  db.prepare('UPDATE sampling_assignments SET status = ?, review_result = ? WHERE id = ?').run(status || sa.status, review_result || sa.review_result, req.params.id);
  res.json({ message: '更新成功' });
});

// DELETE /api/sampling/:id - remove assignment
router.delete('/:id', authRequired, adminOnly, (req, res) => {
  const sa = db.prepare('SELECT * FROM sampling_assignments WHERE id = ?').get(req.params.id);
  if (!sa) return res.status(404).json({ error: '抽检记录不存在' });
  db.prepare('DELETE FROM sampling_assignments WHERE id = ?').run(req.params.id);
  res.json({ message: '抽检分配已取消' });
});

export default router;
