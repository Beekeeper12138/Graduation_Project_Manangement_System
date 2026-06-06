import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/opening-reports/:topicId
router.get('/:topicId', authRequired, (req, res) => {
  const report = db.prepare(
    `SELECT o.*, t.title, u.real_name as student_name
     FROM opening_reports o JOIN topics t ON o.topic_id = t.id
     JOIN users u ON o.student_id = u.id WHERE o.topic_id = ? ORDER BY o.created_at DESC`
  ).all(req.params.topicId);
  res.json(report);
});

// POST /api/opening-reports - 提交开题报告
router.post('/', authRequired, requireRole('student'), (req, res) => {
  const { topic_id, content, file_url } = req.body;
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });

  const selection = db.prepare('SELECT * FROM topic_selections WHERE topic_id=? AND student_id=? AND status=?').get(topic_id, req.user.id, 'confirmed');
  if (!selection) return res.status(403).json({ error: '您未确认该课题的选题' });

  const result = db.prepare(
    'INSERT INTO opening_reports (topic_id, student_id, content, file_url, status) VALUES (?, ?, ?, ?, ?)'
  ).run(topic_id, req.user.id, content || '', file_url || '', 'submitted');

  // Notify teacher
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    topic.teacher_id, '开题报告已提交', `学生已提交课题"${topic.title}"的开题报告，请尽快审核`, 'review'
  );

  res.status(201).json(db.prepare('SELECT * FROM opening_reports WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/opening-reports/:id/feedback
router.put('/:id/feedback', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const { teacher_feedback, defense_score, status } = req.body;
  db.prepare('UPDATE opening_reports SET teacher_feedback=?, defense_score=?, status=? WHERE id=?').run(
    teacher_feedback || '', defense_score || 0, status || 'reviewing', req.params.id
  );

  const report = db.prepare('SELECT * FROM opening_reports WHERE id = ?').get(req.params.id);
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    report.student_id,
    status === 'approved' ? '开题报告已通过' : '开题报告有新的反馈',
    `您的开题报告有新的审阅意见，请查看`,
    status === 'approved' ? 'success' : 'info'
  );
  res.json(report);
});

// PUT /api/opening-reports/:id/resubmit - 学生重新提交被驳回的开题报告
router.put('/:id/resubmit', authRequired, requireRole('student'), (req, res) => {
  const report = db.prepare('SELECT * FROM opening_reports WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!report) return res.status(404).json({ error: '开题报告不存在' });
  if (report.status !== 'rejected') return res.status(400).json({ error: '只能重新提交被驳回的开题报告' });
  const { content, file_url } = req.body;
  db.prepare('UPDATE opening_reports SET content=?, file_url=?, status=? WHERE id=?').run(content || report.content, file_url || report.file_url, 'submitted', req.params.id);
  res.json({ message: '开题报告已重新提交' });
});

// POST /api/opening-reports/:id/modify-request - 申请修改已通过的��题报告
router.post('/:id/modify-request', authRequired, requireRole('student'), (req, res) => {
  const report = db.prepare('SELECT * FROM opening_reports WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!report) return res.status(404).json({ error: '开题报告不存在' });
  if (report.status !== 'approved') return res.status(400).json({ error: '只能申请修改已通过的开题报告' });
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ error: '请填写修改理由' });
  db.prepare('INSERT INTO material_change_requests (requester_id, student_id, material_type, reason, status) VALUES (?, ?, ?, ?, ?)').run(req.user.id, req.user.id, '开题报告修改', reason, 'pending');
  res.json({ message: '开题报告修改申请已提交，等待指导教师审核' });
});

export default router;
