import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const secretaryOnly = requireRole('admin', 'dept_head', 'secretary');

// Time Node Management
// GET /api/secretary/time-nodes - list all time nodes
router.get('/time-nodes', authRequired, secretaryOnly, (req, res) => {
  const nodes = db.prepare(`
    SELECT id, node_name, node_key, start_date, end_date, department, is_college_wide, major, note, created_at, updated_at
    FROM time_nodes ORDER BY start_date DESC
  `).all();
  res.json(nodes);
});

// POST /api/secretary/time-nodes - create/set time node
router.post('/time-nodes', authRequired, secretaryOnly, (req, res) => {
  const { node_name, node_key, start_date, end_date, department, is_college_wide, major, note } = req.body;
  if (!node_name || !node_key || !start_date || !end_date) {
    return res.status(400).json({ error: '请填写必填字段' });
  }
  try {
    const r = db.prepare(`
      INSERT INTO time_nodes (node_name, node_key, start_date, end_date, department, is_college_wide, major, note, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(node_name, node_key, start_date, end_date, department || '', is_college_wide ? 1 : 0, major || '', note || '', req.user.id);
    
    // Record audit log
    db.prepare('INSERT INTO audit_logs (actor_id, action, details) VALUES (?, ?, ?)')
      .run(req.user.id, 'create_time_node', JSON.stringify({ node_key, node_name }));
    
    res.status(201).json({ id: r.lastInsertRowid, message: '时间节点设置成功' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// PUT /api/secretary/time-nodes/:id - update time node
router.put('/time-nodes/:id', authRequired, secretaryOnly, (req, res) => {
  const { start_date, end_date, note } = req.body;
  const node = db.prepare('SELECT * FROM time_nodes WHERE id = ?').get(req.params.id);
  if (!node) return res.status(404).json({ error: '时间节点不存在' });
  
  try {
    db.prepare(`
      UPDATE time_nodes SET start_date = ?, end_date = ?, note = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(start_date || node.start_date, end_date || node.end_date, note || node.note, req.params.id);
    
    // Record audit log
    db.prepare('INSERT INTO audit_logs (actor_id, action, details) VALUES (?, ?, ?)')
      .run(req.user.id, 'update_time_node', JSON.stringify({ node_key: node.node_key, old: { start: node.start_date, end: node.end_date }, new: { start: start_date || node.start_date, end: end_date || node.end_date } }));
    
    res.json({ success: true, message: '时间节点已更新' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Alerts & Overdue Warnings
// GET /api/secretary/alerts - check overdue and upcoming deadlines
router.get('/alerts', authRequired, secretaryOnly, (req, res) => {
  const now = new Date().toISOString().split('T')[0];
  
  const overdue = db.prepare(`
    SELECT tn.id, tn.node_name, tn.node_key, tn.end_date, 
           COUNT(DISTINCT CASE 
             WHEN (os.status != 'approved' AND os.topic_id IS NOT NULL) THEN os.student_id
             ELSE NULL 
           END) as overdue_count
    FROM time_nodes tn
    LEFT JOIN opening_reports os ON os.status IN ('draft', 'submitted')
    WHERE tn.end_date < ? AND tn.node_key LIKE '%opening%'
    GROUP BY tn.id
  `).all(now);
  
  const upcoming = db.prepare(`
    SELECT id, node_name, node_key, end_date, CAST((julianday(end_date) - julianday(?)) AS INTEGER) as days_left
    FROM time_nodes
    WHERE end_date >= ? AND end_date <= date(?, '+7 days')
    ORDER BY end_date ASC
  `).all(now, now);

  res.json({ overdue, upcoming, timestamp: now });
});

// College-wide Overview & Progress Summary
// GET /api/secretary/college-overview
router.get('/college-overview', authRequired, secretaryOnly, (req, res) => {
  const stats = {
    total_students: db.prepare('SELECT COUNT(*) as c FROM users WHERE role = "student"').get().c,
    topics_approved: db.prepare("SELECT COUNT(*) as c FROM topics WHERE status = 'approved'").get().c,
    topic_selection_rate: Math.round(db.prepare(`
      SELECT COUNT(DISTINCT ts.student_id) * 100.0 / COUNT(DISTINCT u.id) as rate
      FROM users u LEFT JOIN topic_selections ts ON u.id = ts.student_id
      WHERE u.role = 'student'
    `).get().rate || 0),
    opening_submitted: db.prepare("SELECT COUNT(*) as c FROM opening_reports WHERE status IN ('submitted', 'approved')").get().c,
    midterm_completed: db.prepare(`
      SELECT COUNT(DISTINCT student_id) as c FROM progress_reports WHERE score > 0
    `).get().c,
    theses_submitted: db.prepare("SELECT COUNT(*) as c FROM theses WHERE status IN ('submitted', 'reviewing', 'approved')").get().c,
    defense_scheduled: db.prepare("SELECT COUNT(*) as c FROM defense_schedules WHERE status IN ('scheduled', 'completed')").get().c,
    grades_published: db.prepare('SELECT COUNT(*) as c FROM grades WHERE published = 1').get().c,
  };

  // Calculate percentages
  stats.opening_rate = stats.total_students > 0 ? Math.round((stats.opening_submitted / stats.total_students) * 100) : 0;
  stats.midterm_rate = stats.total_students > 0 ? Math.round((stats.midterm_completed / stats.total_students) * 100) : 0;
  stats.thesis_rate = stats.total_students > 0 ? Math.round((stats.theses_submitted / stats.total_students) * 100) : 0;
  stats.defense_rate = stats.total_students > 0 ? Math.round((stats.defense_scheduled / stats.total_students) * 100) : 0;
  stats.grades_rate = stats.total_students > 0 ? Math.round((stats.grades_published / stats.total_students) * 100) : 0;

  res.json(stats);
});

// Material Status Monitoring
// GET /api/secretary/material-status
router.get('/material-status', authRequired, secretaryOnly, (req, res) => {
  const status = {
    opening_reports: db.prepare(`
      SELECT status, COUNT(*) as count FROM opening_reports GROUP BY status
    `).all(),
    theses: db.prepare(`
      SELECT status, COUNT(*) as count FROM theses GROUP BY status
    `).all(),
    progress_reports: db.prepare(`
      SELECT CASE WHEN score > 0 THEN 'checked' ELSE 'unchecked' END as status, COUNT(*) as count
      FROM progress_reports GROUP BY status
    `).all(),
    defense_schedules: db.prepare(`
      SELECT status, COUNT(*) as count FROM defense_schedules GROUP BY status
    `).all(),
  };
  res.json(status);
});

// Grade Management & Publishing
// GET /api/secretary/grades/summary
router.get('/grades/summary', authRequired, secretaryOnly, (req, res) => {
  const summary = db.prepare(`
    SELECT 
      COUNT(*) as total_students,
      SUM(CASE WHEN total_score >= 90 THEN 1 ELSE 0 END) as excellent,
      SUM(CASE WHEN total_score >= 80 AND total_score < 90 THEN 1 ELSE 0 END) as good,
      SUM(CASE WHEN total_score >= 70 AND total_score < 80 THEN 1 ELSE 0 END) as average,
      SUM(CASE WHEN total_score >= 60 AND total_score < 70 THEN 1 ELSE 0 END) as pass,
      SUM(CASE WHEN total_score < 60 THEN 1 ELSE 0 END) as fail,
      AVG(total_score) as avg_score,
      SUM(CASE WHEN published = 1 THEN 1 ELSE 0 END) as published
    FROM grades
  `).get();
  res.json(summary);
});

// POST /api/secretary/grades/publish - publish grades
router.post('/grades/publish', authRequired, secretaryOnly, (req, res) => {
  const { grade_ids } = req.body;
  if (!Array.isArray(grade_ids) || grade_ids.length === 0) {
    return res.status(400).json({ error: '请选择要发布的成绩' });
  }
  
  try {
    const placeholders = grade_ids.map(() => '?').join(',');
    db.prepare(`UPDATE grades SET published = 1 WHERE id IN (${placeholders})`).run(...grade_ids);
    
    db.prepare('INSERT INTO audit_logs (actor_id, action, details) VALUES (?, ?, ?)')
      .run(req.user.id, 'publish_grades', JSON.stringify({ count: grade_ids.length }));
    
    res.json({ success: true, message: `已发布 ${grade_ids.length} 条成绩` });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Statistics & Reports
// GET /api/secretary/reports/quality
router.get('/reports/quality', authRequired, secretaryOnly, (req, res) => {
  const distribution = db.prepare(`
    SELECT letter_grade, COUNT(*) as count FROM grades WHERE total_score > 0 GROUP BY letter_grade
  `).all();
  
  const by_department = db.prepare(`
    SELECT u.department, COUNT(*) as total, AVG(g.total_score) as avg_score
    FROM users u LEFT JOIN grades g ON u.id = g.student_id
    WHERE u.role = 'student' GROUP BY u.department
  `).all();

  res.json({ distribution, by_department });
});

// GET /api/secretary/reports/teacher-workload
router.get('/reports/teacher-workload', authRequired, secretaryOnly, (req, res) => {
  const workload = db.prepare(`
    SELECT u.id, u.real_name, u.department,
           COUNT(DISTINCT t.id) as guided_students,
           SUM(CASE WHEN g.total_score >= 80 THEN 1 ELSE 0 END) as excellent_count,
           SUM(CASE WHEN g.total_score >= 60 THEN 1 ELSE 0 END) as pass_count,
           AVG(g.total_score) as avg_score
    FROM users u
    LEFT JOIN topics t ON u.id = t.teacher_id
    LEFT JOIN grades g ON t.id = g.topic_id
    WHERE u.role = 'teacher'
    GROUP BY u.id
    ORDER BY guided_students DESC
  `).all();
  res.json(workload);
});

// Archive & Export
// GET /api/secretary/archives/list
router.get('/archives/list', authRequired, secretaryOnly, (req, res) => {
  const { year, major } = req.query;
  let sql = `
    SELECT t.id, t.title, u.real_name, u.student_id, g.total_score, g.letter_grade, t.created_at
    FROM topics t
    LEFT JOIN topic_selections ts ON t.id = ts.topic_id
    LEFT JOIN users u ON ts.student_id = u.id
    LEFT JOIN grades g ON u.id = g.student_id
    WHERE 1=1
  `;
  const params = [];
  
  if (year) { sql += ' AND strftime("%Y", t.created_at) = ?'; params.push(year); }
  if (major) { sql += ' AND t.field = ?'; params.push(major); }
  
  const archives = db.prepare(sql + ' ORDER BY t.created_at DESC').all(...params);
  res.json(archives);
});

// Special Cases & Anomaly Handling
// POST /api/secretary/special-cases - report special case
router.post('/special-cases', authRequired, secretaryOnly, (req, res) => {
  const { type, topic_id, student_id, description } = req.body;
  if (!type || !description) {
    return res.status(400).json({ error: '请填写必填字段' });
  }
  
  try {
    const r = db.prepare(`
      INSERT INTO special_cases (type, topic_id, student_id, description, created_by)
      VALUES (?, ?, ?, ?, ?)
    `).run(type, topic_id || null, student_id || null, description, req.user.id);
    
    res.status(201).json({ id: r.lastInsertRowid, message: '特殊情况已记录' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// GET /api/secretary/special-cases - list special cases
router.get('/special-cases', authRequired, secretaryOnly, (req, res) => {
  const cases = db.prepare(`
    SELECT sc.id, sc.type, sc.description, sc.status, u.real_name, sc.created_at
    FROM special_cases sc
    LEFT JOIN users u ON sc.created_by = u.id
    ORDER BY sc.created_at DESC
  `).all();
  res.json(cases);
});

// PUT /api/secretary/special-cases/:id - resolve special case
router.put('/special-cases/:id', authRequired, secretaryOnly, (req, res) => {
  const { status, resolution } = req.body;
  const sc = db.prepare('SELECT * FROM special_cases WHERE id = ?').get(req.params.id);
  if (!sc) return res.status(404).json({ error: '特殊情况不存在' });
  
  db.prepare(`
    UPDATE special_cases SET status = ?, resolution = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).run(status || sc.status, resolution || sc.resolution, req.params.id);
  
  res.json({ success: true, message: '特殊情况已更新' });
});

export default router;
