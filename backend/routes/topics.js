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
  const { title, description, field, type, max_students, assignment_mode, assigned_student_id, co_teacher_id } = req.body;
  if (!title) return res.status(400).json({ error: '课题名称不能为空' });
  const result = db.prepare(
    'INSERT INTO topics (title, description, field, type, max_students, teacher_id, status, assignment_mode, assigned_student_id, co_teacher_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(title, description || '', field || '', type || '', max_students || 1, req.user.id, 'pending', assignment_mode || 'open', assigned_student_id || null, co_teacher_id || null);
  const topic = db.prepare('SELECT t.*, u.real_name as teacher_name FROM topics t JOIN users u ON t.teacher_id = u.id WHERE t.id = ?').get(result.lastInsertRowid);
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

// PUT /api/topics/:id/mode - 设置选题模式（盲选/指定/开放）
router.put('/:id/mode', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (req.user.role !== 'admin' && topic.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '只能修改自己的课题' });
  }
  const { assignment_mode } = req.body;
  if (!['open', 'blind', 'assigned'].includes(assignment_mode)) return res.status(400).json({ error: '无效的选题模式' });
  db.prepare('UPDATE topics SET assignment_mode = ? WHERE id = ?').run(assignment_mode, req.params.id);
  res.json({ message: '选题模式已更新', assignment_mode });
});

// PUT /api/topics/:id/assign - 教师指定学生
router.put('/:id/assign', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (req.user.role !== 'admin' && topic.teacher_id !== req.user.id) {
    return res.status(403).json({ error: '只能操作自己的课题' });
  }
  const { student_id } = req.body;
  if (!student_id) return res.status(400).json({ error: '请选择学生' });
  const student = db.prepare('SELECT * FROM users WHERE id = ? AND role = ?').get(student_id, 'student');
  if (!student) return res.status(404).json({ error: '学生不存在' });

  // Create confirmed selection
  const existing = db.prepare('SELECT * FROM topic_selections WHERE topic_id=? AND student_id=?').get(req.params.id, student_id);
  if (!existing) {
    db.prepare('INSERT INTO topic_selections (topic_id, student_id, rank, status) VALUES (?, ?, 1, ?)').run(req.params.id, student_id, 'confirmed');
  } else {
    db.prepare('UPDATE topic_selections SET status = ? WHERE id = ?').run('confirmed', existing.id);
  }
  db.prepare('UPDATE topics SET assigned_student_id = ?, assignment_mode = ? WHERE id = ?').run(student_id, 'assigned', req.params.id);

  // Notify student
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    student_id, '课题分配通知', `您已被分配课题"${topic.title}"`, 'success'
  );
  res.json({ message: `已为学生 ${student.real_name} 分配课题` });
});

// POST /api/topics/self-proposed - 学生自拟课题
router.post('/self-proposed', authRequired, requireRole('student'), (req, res) => {
  const { title, description, field, type } = req.body;
  if (!title) return res.status(400).json({ error: '课题名称不能为空' });
  // Student self-proposed topic: status is pending for teacher review
  const result = db.prepare(
    "INSERT INTO topics (title, description, field, type, max_students, teacher_id, status, assignment_mode) VALUES (?, ?, ?, ?, 1, NULL, 'pending', 'assigned')"
  ).run(title, description || '', field || '', type || '');
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ ...topic, message: '自拟课题已提交，等待指导教师审核' });
});

// PUT /api/topics/:id/modify-request - 课题修改申请
router.put('/:id/modify-request', authRequired, requireRole('teacher', 'student'), (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  if (topic.status !== 'approved') return res.status(400).json({ error: '只能修改已审核通过的课题' });
  const { title, description, field, type, reason } = req.body;
  if (!reason) return res.status(400).json({ error: '请填写修改理由' });
  // Create a material change request
  db.prepare(
    'INSERT INTO material_change_requests (requester_id, student_id, material_type, reason, status) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, req.user.role === 'student' ? req.user.id : null, '课题修改', `课题"${topic.title}"修改申请：${reason}\n新标题：${title || topic.title}\n新描述：${description || topic.description}`, 'pending');
  res.json({ message: '课题修改申请已提交，等待专业负责人审核' });
});

export default router;
