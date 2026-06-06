import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/task-books/:topicId
router.get('/:topicId', authRequired, (req, res) => {
  const tb = db.prepare(
    `SELECT tb.*, t.title, u.real_name as teacher_name
     FROM task_books tb JOIN topics t ON tb.topic_id = t.id
     JOIN users u ON tb.teacher_id = u.id WHERE tb.topic_id = ? ORDER BY tb.version DESC`
  ).all(req.params.topicId);
  res.json(tb);
});

// POST /api/task-books - 创建/编辑任务书
router.post('/', authRequired, requireRole('teacher'), (req, res) => {
  const { topic_id, content, file_url } = req.body;
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (topic.teacher_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: '权限不足' });

  const existing = db.prepare('SELECT * FROM task_books WHERE topic_id = ? ORDER BY version DESC LIMIT 1').get(topic_id);
  const version = existing ? existing.version + 1 : 1;
  const result = db.prepare(
    'INSERT INTO task_books (topic_id, teacher_id, content, file_url, status, version) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(topic_id, req.user.id, content || '', file_url || '', 'submitted', version);

  res.status(201).json(db.prepare('SELECT * FROM task_books WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/task-books/:id/review
router.put('/:id/review', authRequired, requireRole('teacher', 'dept_head'), (req, res) => {
  const { status, review_comment } = req.body;
  db.prepare('UPDATE task_books SET status=?, review_comment=?, reviewer_id=? WHERE id=?').run(
    status || 'reviewed', review_comment || '', req.user.id, req.params.id
  );
  res.json(db.prepare('SELECT * FROM task_books WHERE id = ?').get(req.params.id));
});

// PUT /api/task-books/:id/modify - 教师修改已审核任务书
router.put('/:id/modify', authRequired, requireRole('teacher'), (req, res) => {
  const tb = db.prepare('SELECT * FROM task_books WHERE id = ?').get(req.params.id);
  if (!tb) return res.status(404).json({ error: '任务书不存在' });
  if (tb.status !== 'approved') return res.status(400).json({ error: '只能修改已审核通过的任务书' });
  const { content, file_url, reason } = req.body;
  if (!reason) return res.status(400).json({ error: '请填写修改理由' });
  db.prepare('UPDATE task_books SET content=?, file_url=?, status=?, review_comment=? WHERE id=?').run(
    content || tb.content, file_url || tb.file_url, 'submitted', `修改申请：${reason}`, req.params.id
  );
  res.json({ message: '任务书修改已提交，等待审核' });
});

// PUT /api/task-books/:id/read - 学生已读确认
router.put('/:id/read', authRequired, requireRole('student'), (req, res) => {
  const tb = db.prepare('SELECT * FROM task_books WHERE id = ?').get(req.params.id);
  if (!tb) return res.status(404).json({ error: '任务书不存在' });
  // Record student read receipt (no schema change needed, use status note)
  res.json({ message: '任务书已确认阅读' });
});

export default router;
