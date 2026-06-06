import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const studentOnly = requireRole('student');
const adminOrTeacher = requireRole('admin', 'teacher');

// GET /api/off-campus - list applications (role-filtered)
router.get('/', authRequired, (req, res) => {
  const { role, id } = req.user;
  let sql = `SELECT oca.*, u.real_name as student_name
    FROM off_campus_applications oca
    LEFT JOIN users u ON oca.student_id = u.id`;
  const params = [];
  if (role === 'student') {
    sql += ' WHERE oca.student_id = ?';
    params.push(id);
  }
  sql += ' ORDER BY oca.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// POST /api/off-campus - student submits application
router.post('/', authRequired, studentOnly, (req, res) => {
  const { company_name, company_address, supervisor_name, supervisor_phone, topic_title, reason } = req.body;
  if (!company_name) return res.status(400).json({ error: '请输入校外单位名称' });
  const r = db.prepare(
    'INSERT INTO off_campus_applications (student_id, company_name, company_address, supervisor_name, supervisor_phone, topic_title, reason) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, company_name, company_address || '', supervisor_name || '', supervisor_phone || '', topic_title || '', reason || '');
  res.status(201).json({ id: r.lastInsertRowid, message: '校外毕设申请已提交，等待审核' });
});

// PUT /api/off-campus/:id/review - admin/teacher reviews
router.put('/:id/review', authRequired, adminOrTeacher, (req, res) => {
  const app = db.prepare('SELECT * FROM off_campus_applications WHERE id = ?').get(req.params.id);
  if (!app) return res.status(404).json({ error: '申请记录不存在' });
  const { status, review_comment } = req.body;
  if (!status || !['approved', 'rejected'].includes(status)) return res.status(400).json({ error: '无效的审核状态' });
  db.prepare('UPDATE off_campus_applications SET status = ?, reviewed_by = ?, review_comment = ? WHERE id = ?').run(status, req.user.id, review_comment || '', req.params.id);

  // Notify student
  const msgTitle = status === 'approved' ? '校外毕设申请已通过' : '校外毕设申请被驳回';
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(app.student_id, msgTitle, review_comment || (status === 'approved' ? '恭喜，您的校外毕业设计申请已通过审核' : '很遗憾，您的申请未通过审核'), status === 'approved' ? 'success' : 'warning');
  res.json({ message: status === 'approved' ? '审核通过' : '已驳回' });
});

export default router;
