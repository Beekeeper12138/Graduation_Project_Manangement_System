import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/selections - 获取选题记录
router.get('/', authRequired, (req, res) => {
  let sql, params;
  if (req.user.role === 'student') {
    sql = `SELECT ts.*, t.title, u.real_name as teacher_name
           FROM topic_selections ts JOIN topics t ON ts.topic_id = t.id
           JOIN users u ON t.teacher_id = u.id WHERE ts.student_id = ? ORDER BY ts.created_at DESC`;
    params = [req.user.id];
  } else if (req.user.role === 'teacher') {
    sql = `SELECT ts.*, t.title, us.real_name as student_name
           FROM topic_selections ts JOIN topics t ON ts.topic_id = t.id
           JOIN users us ON ts.student_id = us.id WHERE t.teacher_id = ? ORDER BY ts.created_at DESC`;
    params = [req.user.id];
  } else {
    sql = `SELECT ts.*, t.title, us.real_name as student_name, ut.real_name as teacher_name
           FROM topic_selections ts JOIN topics t ON ts.topic_id = t.id
           JOIN users us ON ts.student_id = us.id JOIN users ut ON t.teacher_id = ut.id ORDER BY ts.created_at DESC`;
    params = [];
  }
  res.json(db.prepare(sql).all(...params));
});

// PUT /api/selections/:id/confirm
router.put('/:id/confirm', authRequired, requireRole('teacher'), (req, res) => {
  const sel = db.prepare('SELECT ts.*, t.teacher_id FROM topic_selections ts JOIN topics t ON ts.topic_id = t.id WHERE ts.id = ?').get(req.params.id);
  if (!sel) return res.status(404).json({ error: '选题记录不存在' });
  if (sel.teacher_id !== req.user.id) return res.status(403).json({ error: '只能确认自己课题的选题' });

  db.prepare('UPDATE topic_selections SET status=? WHERE id=?').run('confirmed', req.params.id);
  // Reject other selections for same topic if max reached
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(sel.topic_id);
  const confirmed = db.prepare('SELECT COUNT(*) as c FROM topic_selections WHERE topic_id=? AND status=?').get(sel.topic_id, 'confirmed');
  if (confirmed.c >= topic.max_students) {
    db.prepare("UPDATE topic_selections SET status='rejected' WHERE topic_id=? AND status='pending'").run(sel.topic_id);
  }

  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    sel.student_id, '选题已确认', `您的选题"${topic.title}"已被导师确认`, 'success'
  );
  res.json({ success: true });
});

// PUT /api/selections/:id/reject
router.put('/:id/reject', authRequired, requireRole('teacher'), (req, res) => {
  const sel = db.prepare('SELECT ts.*, t.teacher_id, t.title FROM topic_selections ts JOIN topics t ON ts.topic_id = t.id WHERE ts.id = ?').get(req.params.id);
  if (!sel) return res.status(404).json({ error: '选题记录不存在' });
  if (sel.teacher_id !== req.user.id) return res.status(403).json({ error: '只能拒绝自己课题的选题' });

  db.prepare("UPDATE topic_selections SET status='rejected' WHERE id=?").run(req.params.id);
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    sel.student_id, '选题被拒绝', `您对课题"${sel.title}"的选题申请未被导师确认，可重新选择`, 'warning'
  );
  res.json({ success: true });
});

// DELETE /api/selections/:id - 取消选题（学生）
router.delete('/:id', authRequired, requireRole('student'), (req, res) => {
  const sel = db.prepare('SELECT * FROM topic_selections WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!sel) return res.status(404).json({ error: '选题记录不存在' });
  if (sel.status === 'confirmed') return res.status(400).json({ error: '已确认的选题无法取消，请联系导师' });
  
  db.prepare('DELETE FROM topic_selections WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: '选题已取消' });
});

// POST /api/selections/assign - 管理员/教师直接分配选题
router.post('/assign', authRequired, requireRole('admin', 'teacher'), (req, res) => {
  const { topic_id, student_id } = req.body;
  if (!topic_id || !student_id) return res.status(400).json({ error: '请选择课题和学生' });
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });
  const student = db.prepare('SELECT * FROM users WHERE id = ? AND role = ?').get(student_id, 'student');
  if (!student) return res.status(404).json({ error: '学生不存在' });

  const existing = db.prepare('SELECT * FROM topic_selections WHERE topic_id = ? AND student_id = ?').get(topic_id, student_id);
  if (existing) {
    db.prepare('UPDATE topic_selections SET status = ? WHERE id = ?').run('confirmed', existing.id);
  } else {
    db.prepare('INSERT INTO topic_selections (topic_id, student_id, rank, status) VALUES (?, ?, 1, ?)').run(topic_id, student_id, 'confirmed');
  }
  res.json({ message: `已为学生 ${student.real_name} 分配课题"${topic.title}"` });
});

export default router;
