import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/topics - 课题列表
router.get('/', authRequired, (req, res) => {
  const { field, type, status, teacher_id, my_selections, page = 1, limit = 20 } = req.query;
  let sql = `SELECT t.*, u.real_name as teacher_name FROM topics t JOIN users u ON t.teacher_id = u.id WHERE 1=1`;
  const params = [];
  if (field) { sql += ' AND t.field = ?'; params.push(field); }
  if (type) { sql += ' AND t.type = ?'; params.push(type); }
  if (status) { sql += ' AND t.status = ?'; params.push(status); }
  if (teacher_id) { sql += ' AND t.teacher_id = ?'; params.push(Number(teacher_id)); }
  if (my_selections && req.user.role === 'student') {
    sql += ' AND t.id IN (SELECT topic_id FROM topic_selections WHERE student_id = ?)';
    params.push(req.user.id);
  }

  const countSql = sql.replace(/SELECT.*FROM/, 'SELECT COUNT(*) as total FROM');
  const total = db.prepare(countSql).get(...params)?.total || 0;

  sql += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), (Number(page) - 1) * Number(limit));

  const topics = db.prepare(sql).all(...params);
  res.json({ topics, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
});

// POST /api/topics - 申报课题
router.post('/', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const { title, description, field, type, max_students } = req.body;
  if (!title) return res.status(400).json({ error: '课题名称不能为空' });
  const result = db.prepare(
    'INSERT INTO topics (title, description, field, type, max_students, teacher_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(title, description || '', field || '', type || '', max_students || 1, req.user.id, 'pending');
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(topic);
});

// PUT /api/topics/:id - 编辑课题
router.put('/:id', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (req.user.role !== 'admin' && topic.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '只能编辑自己的课题' });
  }
  const { title, description, field, type, max_students } = req.body;
  db.prepare(
    'UPDATE topics SET title=?, description=?, field=?, type=?, max_students=? WHERE id=?'
  ).run(title || topic.title, description || topic.description, field || topic.field, type || topic.type, max_students || topic.max_students, req.params.id);
  res.json(db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id));
});

// DELETE /api/topics/:id
router.delete('/:id', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (req.user.role !== 'admin' && topic.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '只能删除自己的课题' });
  }
  db.prepare('DELETE FROM topics WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// PUT /api/topics/:id/review - 审核课题
router.put('/:id/review', authRequired, requireRole('admin', 'dept_head', 'teaching_secretary', 'major_leader'), (req, res) => {
  const { status, reject_reason } = req.body;
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: '状态无效' });
  db.prepare('UPDATE topics SET status=?, reject_reason=? WHERE id=?').run(status, reject_reason || '', req.params.id);

  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  // Send notification to teacher
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    topic.teacher_id,
    status === 'approved' ? '课题审核通过' : '课题审核驳回',
    status === 'approved' ? `您的课题"${topic.title}"已通过审核` : `您的课题"${topic.title}"已被驳回：${reject_reason || '无'}`,
    status === 'approved' ? 'success' : 'warning'
  );
  res.json(topic);
});

// POST /api/topics/:id/select - 学生选题
router.post('/:id/select', authRequired, requireRole('student'), (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (topic.status !== 'approved') return res.status(400).json({ error: '该课题暂不可选' });

  const existing = db.prepare('SELECT * FROM topic_selections WHERE topic_id=? AND student_id=?').get(req.params.id, req.user.id);
  if (existing) return res.status(400).json({ error: '您已经选择过该课题' });

  // Count current selections
  const count = db.prepare('SELECT COUNT(*) as c FROM topic_selections WHERE topic_id=? AND status IN (?,?)').get(req.params.id, 'pending', 'confirmed');
  if (count.c >= topic.max_students) return res.status(400).json({ error: '该课题名额已满' });

  const rank = db.prepare('SELECT COUNT(*) as c FROM topic_selections WHERE student_id=?').get(req.user.id);
  db.prepare('INSERT INTO topic_selections (topic_id, student_id, rank) VALUES (?, ?, ?)').run(req.params.id, req.user.id, rank.c + 1);

  res.status(201).json({ success: true, message: '选题申请已提交，请等待教师确认' });
});

export default router;
