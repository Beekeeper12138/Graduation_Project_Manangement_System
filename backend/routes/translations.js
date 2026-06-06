import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOrTeacher = requireRole('admin', 'teacher');

// GET /api/foreign-translations - list translations (role-filtered)
router.get('/', authRequired, (req, res) => {
  const { role, id } = req.user;
  let sql = `SELECT ft.*, u.real_name as student_name, u2.real_name as teacher_name, t.title
    FROM foreign_translations ft
    LEFT JOIN users u ON ft.student_id = u.id
    LEFT JOIN users u2 ON ft.teacher_id = u2.id
    LEFT JOIN topics t ON ft.topic_id = t.id`;
  let params = [];

  if (role === 'student') {
    sql += ' WHERE ft.student_id = ?';
    params = [id];
  } else if (role === 'teacher') {
    sql += ' WHERE ft.teacher_id = ?';
    params = [id];
  }
  sql += ' ORDER BY ft.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// POST /api/foreign-translations - student submits translation
router.post('/', authRequired, requireRole('student'), (req, res) => {
  const { topic_id, original_title, translated_content, source_language, translated_file_url } = req.body;
  if (!topic_id || !original_title || !translated_content) {
    return res.status(400).json({ error: '请填写必填字段：课题、原文标题、翻译内容' });
  }
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (!topic) return res.status(404).json({ error: '课题不存在' });

  const wordCount = translated_content.split(/\s+/).length;
  const r = db.prepare(
    `INSERT INTO foreign_translations (topic_id, student_id, teacher_id, original_title, translated_content, source_language, translated_file_url, word_count, status, submitted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted', CURRENT_TIMESTAMP)`
  ).run(topic_id, req.user.id, topic.teacher_id, original_title, translated_content, source_language || 'English', translated_file_url || '', wordCount);

  res.status(201).json({ id: r.lastInsertRowid, message: '外文翻译提交成功' });
});

// PUT /api/foreign-translations/:id - student updates draft
router.put('/:id', authRequired, requireRole('student'), (req, res) => {
  const tr = db.prepare('SELECT * FROM foreign_translations WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!tr) return res.status(404).json({ error: '翻译记录不存在' });
  if (tr.status !== 'draft' && tr.status !== 'rejected') {
    return res.status(400).json({ error: '当前状态不可修改' });
  }
  const { original_title, translated_content, source_language, translated_file_url } = req.body;
  const wordCount = translated_content ? translated_content.split(/\s+/).length : tr.word_count;
  db.prepare(
    `UPDATE foreign_translations SET original_title=?, translated_content=?, source_language=?, translated_file_url=?, word_count=?, status='submitted', submitted_at=CURRENT_TIMESTAMP WHERE id=?`
  ).run(original_title || tr.original_title, translated_content || tr.translated_content, source_language || tr.source_language, translated_file_url || tr.translated_file_url, wordCount, req.params.id);
  res.json({ message: '翻译更新并重新提交成功' });
});

// PUT /api/foreign-translations/:id/review - teacher reviews
router.put('/:id/review', authRequired, adminOrTeacher, (req, res) => {
  const tr = db.prepare('SELECT * FROM foreign_translations WHERE id = ?').get(req.params.id);
  if (!tr) return res.status(404).json({ error: '翻译记录不存在' });
  const { status, teacher_feedback } = req.body;
  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: '请选择审核结果（通过/驳回）' });
  }
  if (status === 'rejected' && !teacher_feedback) {
    return res.status(400).json({ error: '驳回时请填写反馈意见' });
  }
  db.prepare(
    'UPDATE foreign_translations SET status = ?, teacher_feedback = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).run(status, teacher_feedback || '', req.params.id);

  // Notify student
  const msgTitle = status === 'approved' ? '外文翻译审核通过' : '外文翻译被驳回';
  const msgContent = status === 'approved' ? '您的外文翻译已通过审核' : `您的外文翻译被驳回，原因：${teacher_feedback || '请修改后重新提交'}`;
  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(tr.student_id, msgTitle, msgContent, status === 'approved' ? 'success' : 'warning');

  res.json({ message: status === 'approved' ? '审核通过' : '已驳回' });
});

// POST /api/foreign-translations/:id/upload-original - upload original file
router.post('/:id/upload-original', authRequired, requireRole('teacher'), (req, res) => {
  const tr = db.prepare('SELECT * FROM foreign_translations WHERE id = ?').get(req.params.id);
  if (!tr) return res.status(404).json({ error: '翻译记录不存在' });
  // Note: file upload is handled separately; this endpoint accepts file_url directly
  const { file_url } = req.body;
  if (file_url) {
    db.prepare('UPDATE foreign_translations SET original_file_url = ? WHERE id = ?').run(file_url, req.params.id);
  }
  res.json({ message: '原文上传成功' });
});

export default router;
