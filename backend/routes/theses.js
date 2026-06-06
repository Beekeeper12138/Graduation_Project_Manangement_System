import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/theses
router.get('/', authRequired, (req, res) => {
  let sql, params;
  if (req.user.role === 'student') {
    sql = `SELECT th.*, t.title FROM theses th JOIN topics t ON th.topic_id = t.id WHERE th.student_id = ? ORDER BY th.created_at DESC`;
    params = [req.user.id];
  } else if (req.user.role === 'teacher') {
    sql = `SELECT th.*, t.title, u.real_name as student_name FROM theses th
           JOIN topics t ON th.topic_id = t.id JOIN users u ON th.student_id = u.id
           WHERE t.teacher_id = ? ORDER BY th.created_at DESC`;
    params = [req.user.id];
  } else {
    sql = `SELECT th.*, t.title, u.real_name as student_name FROM theses th
           JOIN topics t ON th.topic_id = t.id JOIN users u ON th.student_id = u.id ORDER BY th.created_at DESC`;
    params = [];
  }
  res.json(db.prepare(sql).all(...params));
});

// POST /api/theses - 提交论文
router.post('/', authRequired, requireRole('student'), (req, res) => {
  const { topic_id, version, content, file_url } = req.body;
  const result = db.prepare(
    'INSERT INTO theses (topic_id, student_id, version, content, file_url, status) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(topic_id, req.user.id, version || 'draft', content || '', file_url || '', 'submitted');

  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topic_id);
  if (topic) {
    db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
      topic.teacher_id, '论文已提交', `学生提交了论文${version === 'final' ? '定稿' : '初稿'}，请尽快审阅`, 'review'
    );
  }

  res.status(201).json(db.prepare('SELECT * FROM theses WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/theses/:id/score - 指导教师评分
router.put('/:id/score', authRequired, requireRole('teacher'), (req, res) => {
  const { teacher_score, teacher_comment, plagiarism_rate, status } = req.body;
  db.prepare('UPDATE theses SET teacher_score=?, teacher_comment=?, plagiarism_rate=?, status=? WHERE id=?').run(
    teacher_score || 0, teacher_comment || '', plagiarism_rate || 0, status || 'reviewing', req.params.id
  );
  const thesis = db.prepare('SELECT * FROM theses WHERE id = ?').get(req.params.id);
  // Update or create grade
  const existing = db.prepare('SELECT * FROM grades WHERE topic_id=? AND student_id=?').get(thesis.topic_id, thesis.student_id);
  if (existing) {
    db.prepare('UPDATE grades SET guide_score=? WHERE id=?').run(teacher_score, existing.id);
  } else {
    db.prepare('INSERT INTO grades (topic_id, student_id, guide_score) VALUES (?, ?, ?)').run(thesis.topic_id, thesis.student_id, teacher_score);
  }
  res.json(thesis);
});

// POST /api/theses/:id/review - 评阅人评阅
router.post('/:id/review', authRequired, requireRole('reviewer', 'teacher'), (req, res) => {
  const { dimension_scores, comment } = req.body;
  const result = db.prepare(
    'INSERT INTO thesis_reviews (thesis_id, reviewer_id, dimension_scores, comment) VALUES (?, ?, ?, ?)'
  ).run(req.params.id, req.user.id, JSON.stringify(dimension_scores || {}), comment || '');
  res.status(201).json(db.prepare('SELECT * FROM thesis_reviews WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/theses/:id/resubmit - 学生重新提交论文
router.put('/:id/resubmit', authRequired, requireRole('student'), (req, res) => {
  const thesis = db.prepare('SELECT * FROM theses WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!thesis) return res.status(404).json({ error: '论文不存在' });
  const { content, file_url, version } = req.body;
  db.prepare('UPDATE theses SET content=?, file_url=?, version=?, status=? WHERE id=?').run(
    content || thesis.content, file_url || thesis.file_url, version || thesis.version, 'submitted', req.params.id
  );
  res.json({ message: '论文已重新提交' });
});

// POST /api/theses/:id/modify-request - 申请修改已通过的论文
router.post('/:id/modify-request', authRequired, requireRole('student'), (req, res) => {
  const thesis = db.prepare('SELECT * FROM theses WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!thesis) return res.status(404).json({ error: '论文不存在' });
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ error: '请填写修改理由' });
  db.prepare('INSERT INTO material_change_requests (requester_id, student_id, material_type, reason, status) VALUES (?, ?, ?, ?, ?)').run(req.user.id, req.user.id, '论文修改', reason, 'pending');
  res.json({ message: '论文修改申请已提交，等待指导教师审核' });
});

// POST /api/theses/:id/self-check - 论文自测（查重模拟）
router.post('/:id/self-check', authRequired, requireRole('student'), (req, res) => {
  const thesis = db.prepare('SELECT * FROM theses WHERE id = ? AND student_id = ?').get(req.params.id, req.user.id);
  if (!thesis) return res.status(404).json({ error: '论文不存在' });
  // Simulate plagiarism check (random rate between 5-30)
  const rate = Math.round((Math.random() * 25 + 5) * 10) / 10;
  db.prepare('UPDATE theses SET plagiarism_rate = ? WHERE id = ?').run(rate, req.params.id);
  res.json({ plagiarism_rate: rate, message: rate < 20 ? '查重通过，相似度在合理范围内' : '相似度偏高，建议修改后重新提交' });
});

// GET /api/theses/print/:studentId - 获取学生所有材料用于打印
router.get('/print/:studentId', authRequired, (req, res) => {
  const studentId = req.params.studentId;
  const student = db.prepare('SELECT id, real_name, student_id, department FROM users WHERE id = ?').get(studentId);
  if (!student) return res.status(404).json({ error: '学生不存在' });
  const selection = db.prepare('SELECT ts.*, t.title FROM topic_selections ts JOIN topics t ON ts.topic_id = t.id WHERE ts.student_id = ? AND ts.status = ? LIMIT 1').get(studentId, 'confirmed');
  const topicId = selection?.topic_id;
  const materials = {
    student,
    topic: selection,
    taskBook: topicId ? db.prepare('SELECT * FROM task_books WHERE topic_id = ? ORDER BY version DESC LIMIT 1').get(topicId) : null,
    openingReport: topicId ? db.prepare('SELECT * FROM opening_reports WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1').get(topicId, studentId) : null,
    progressReports: topicId ? db.prepare('SELECT * FROM progress_reports WHERE topic_id = ? AND student_id = ? ORDER BY week_number').all(topicId, studentId) : [],
    translation: topicId ? db.prepare('SELECT * FROM foreign_translations WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1').get(topicId, studentId) : null,
    thesis: topicId ? db.prepare('SELECT * FROM theses WHERE topic_id = ? AND student_id = ? ORDER BY created_at DESC LIMIT 1').get(topicId, studentId) : null,
    grade: topicId ? db.prepare('SELECT * FROM grades WHERE topic_id = ? AND student_id = ?').get(topicId, studentId) : null,
  };
  res.json(materials);
});

export default router;
