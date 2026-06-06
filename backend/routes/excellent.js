import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOrTeacher = requireRole('admin', 'teacher');
const adminOnly = requireRole('admin');

// GET /api/excellent/applications - list recommendations
router.get('/applications', authRequired, (req, res) => {
  const { role, id } = req.user;
  let sql = `SELECT er.*, u.real_name as student_name, u2.real_name as teacher_name, t.title
    FROM excellent_recommendations er
    LEFT JOIN users u ON er.student_id = u.id
    LEFT JOIN users u2 ON er.teacher_id = u2.id
    LEFT JOIN topics t ON er.topic_id = t.id`;
  const params = [];
  if (role === 'teacher') { sql += ' WHERE er.submitted_by = ?'; params.push(id); }
  sql += ' ORDER BY er.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// POST /api/excellent/applications - submit recommendation
router.post('/applications', authRequired, adminOrTeacher, (req, res) => {
  const { type, topic_id, student_id, teacher_id, reason } = req.body;
  if (!type || !['paper', 'teacher'].includes(type)) return res.status(400).json({ error: '推荐类型无效' });
  if (type === 'paper' && (!topic_id || !student_id)) return res.status(400).json({ error: '论文推荐需要课题和学生信息' });
  if (type === 'teacher' && !teacher_id) return res.status(400).json({ error: '教师推荐需要教师信息' });

  const r = db.prepare(
    'INSERT INTO excellent_recommendations (type, topic_id, student_id, teacher_id, reason, submitted_by) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(type, topic_id || null, student_id || null, teacher_id || null, reason || '', req.user.id);
  res.status(201).json({ id: r.lastInsertRowid, message: '推荐提交成功，等待审核' });
});

// PUT /api/excellent/applications/:id/review - admin review
router.put('/applications/:id/review', authRequired, adminOnly, (req, res) => {
  const rec = db.prepare('SELECT * FROM excellent_recommendations WHERE id = ?').get(req.params.id);
  if (!rec) return res.status(404).json({ error: '推荐记录不存在' });
  const { status, review_comment } = req.body;
  if (!status || !['approved', 'rejected'].includes(status)) return res.status(400).json({ error: '无效的审核状态' });
  db.prepare('UPDATE excellent_recommendations SET status = ?, reviewed_by = ?, review_comment = ? WHERE id = ?').run(status, req.user.id, review_comment || '', req.params.id);

  const submitterId = rec.submitted_by;
  const msgTitle = status === 'approved' ? '评优推荐已通过' : '评优推荐被驳回';
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(submitterId, msgTitle, review_comment || (status === 'approved' ? '您的推荐已通过审核' : '您的推荐未通过审核'), status === 'approved' ? 'success' : 'warning');
  res.json({ message: status === 'approved' ? '审核通过' : '已驳回' });
});

// GET /api/excellent/quotas - get college quotas
router.get('/quotas', authRequired, (req, res) => {
  const quotas = db.prepare(
    'SELECT c.id as college_id, c.name as college_name, COALESCE(eq.college_quota, 5) as quota FROM colleges c LEFT JOIN (SELECT DISTINCT college_id, college_quota FROM excellent_recommendations WHERE type = ? AND college_quota > 0) eq ON c.id = eq.college_id'
  ).all('paper');
  res.json(quotas);
});

// PUT /api/excellent/quotas - set college quotas
router.put('/quotas', authRequired, adminOnly, (req, res) => {
  const { quotas } = req.body;
  if (!Array.isArray(quotas)) return res.status(400).json({ error: '请提供有效的限额数据' });
  // Store quotas in the first recommendation's college_quota field per college
  const update = db.prepare('UPDATE excellent_recommendations SET college_quota = ? WHERE id = (SELECT id FROM excellent_recommendations WHERE college_id = ? LIMIT 1)');
  for (const q of quotas) {
    if (q.college_id) {
      try { update.run(q.quota || 5, q.college_id); } catch { /* ignore */ }
    }
  }
  res.json({ message: '限额设置成功' });
});

export default router;
