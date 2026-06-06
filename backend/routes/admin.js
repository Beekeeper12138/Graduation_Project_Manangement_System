import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOnly = requireRole('admin');

// GET /api/admin/users — list all users
router.get('/users', authRequired, adminOnly, (req, res) => {
  const users = db.prepare(
    'SELECT id, username, real_name, role, department, student_id, phone, created_at FROM users ORDER BY role, id'
  ).all();
  res.json(users);
});

// POST /api/admin/users — create user
router.post('/users', authRequired, adminOnly, (req, res) => {
  const { username, password, real_name, role, department } = req.body;
  if (!username || !password || !real_name || !role) {
    return res.status(400).json({ error: '请填写所有必填字段' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) return res.status(409).json({ error: '账号已存在' });

  const hash = bcrypt.hashSync(password, 10);
  const r = db.prepare(
    'INSERT INTO users (username, password_hash, real_name, role, department) VALUES (?, ?, ?, ?, ?)'
  ).run(username, hash, real_name, role, department || '');
  const user = db.prepare('SELECT id, username, real_name, role, department, created_at FROM users WHERE id = ?').get(r.lastInsertRowid);
  res.status(201).json(user);
});

// PUT /api/admin/users/:id — update user
router.put('/users/:id', authRequired, adminOnly, (req, res) => {
  const { real_name, role, department, student_id, phone, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });

  let sql = 'UPDATE users SET ';
  const params = [];
  const sets = [];
  if (real_name) { sets.push('real_name=?'); params.push(real_name); }
  if (role) { sets.push('role=?'); params.push(role); }
  if (department !== undefined) { sets.push('department=?'); params.push(department); }
  if (student_id !== undefined) { sets.push('student_id=?'); params.push(student_id); }
  if (phone !== undefined) { sets.push('phone=?'); params.push(phone); }
  if (password) { sets.push('password_hash=?'); params.push(bcrypt.hashSync(password, 10)); }
  if (sets.length === 0) return res.status(400).json({ error: '无可更新字段' });

  sql += sets.join(', ') + ' WHERE id=?';
  params.push(req.params.id);
  db.prepare(sql).run(...params);
  res.json(db.prepare('SELECT id, username, real_name, role, department, student_id, phone, created_at FROM users WHERE id = ?').get(req.params.id));
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', authRequired, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  if (id === 1) return res.status(400).json({ error: '不能删除系统管理员' });
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ success: true });
});

// GET /api/admin/stats — overview stats
router.get('/stats', authRequired, adminOnly, (req, res) => {
  const usersByRole = db.prepare(
    "SELECT role, COUNT(*) as count FROM users GROUP BY role"
  ).all();
  const topicsByStatus = db.prepare(
    "SELECT status, COUNT(*) as count FROM topics GROUP BY status"
  ).all();
  const totalTheses = db.prepare('SELECT COUNT(*) as c FROM theses').get().c;
  const totalDefenses = db.prepare('SELECT COUNT(*) as c FROM defense_schedules').get().c;
  res.json({ usersByRole, topicsByStatus, totalTheses, totalDefenses });
});

import ExcelJS from 'exceljs';

// POST /api/admin/users/import — bulk import users via file
router.post('/users/import', authRequired, adminOnly, async (req, res) => {
  try {
    const accounts = req.body.accounts || [];
    const insert = db.prepare(
      `INSERT OR IGNORE INTO users (username, password_hash, real_name, role, department, student_id, phone, account_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`
    );
    let imported = 0;
    let skipped = 0;
    const errors = [];
    
    accounts.forEach((row, index) => {
      if (!row.username || !row.real_name || !row.role) {
        errors.push(`第${index + 1}行：缺少必填字段`);
        skipped++;
        return;
      }
      const result = insert.run(row.username, bcrypt.hashSync(row.password || '123456', 10), row.real_name, row.role, row.department || '', row.student_id || '', row.phone || '');
      if (result.changes > 0) imported++;
      else skipped++;
    });
    
    res.json({ imported, skipped, errors });
  } catch (error) {
    res.status(500).json({ error: '导入失败: ' + error.message });
  }
});

// GET /api/admin/users/export — export users as Excel
router.get('/users/export', authRequired, adminOnly, async (req, res) => {
  try {
    const rows = db.prepare(
      "SELECT username, real_name, role, department, student_id, phone FROM users ORDER BY role, department, real_name"
    ).all();
    
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('users');
    sheet.columns = [
      { header: '用户名', key: 'username' },
      { header: '姓名', key: 'real_name' },
      { header: '角色', key: 'role' },
      { header: '院系', key: 'department' },
      { header: '学号', key: 'student_id' },
      { header: '电话', key: 'phone' },
    ];
    rows.forEach((r) => sheet.addRow(r));
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="users-${new Date().toISOString().slice(0,10)}.xlsx"`);
    const buffer = await workbook.xlsx.writeBuffer();
    res.send(Buffer.from(buffer));
  } catch (error) {
    res.status(500).json({ error: '导出失败: ' + error.message });
  }
});

// GET /api/admin/import-jobs — get import job history
router.get('/import-jobs', authRequired, adminOnly, (req, res) => {
  const rows = db.prepare(
    `SELECT l.*, u.real_name as operator_name FROM secretary_operation_logs l
     LEFT JOIN users u ON l.operator_id = u.id
     WHERE l.action LIKE '%导入%' ORDER BY l.created_at DESC LIMIT 20`
  ).all();
  res.json(rows);
});

// PUT /api/admin/users/:id/status — toggle account status
router.put('/users/:id/status', authRequired, adminOnly, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  if (user.id === 1) return res.status(400).json({ error: '不能修改系统管理员状态' });
  const { status } = req.body;
  if (!status || !['active', 'inactive', 'locked'].includes(status)) return res.status(400).json({ error: '无效的状态值' });
  const lockReason = status === 'locked' ? (req.body.locked_reason || '管理员锁定') : '';
  db.prepare('UPDATE users SET account_status = ?, locked_reason = ? WHERE id = ?').run(status, lockReason, req.params.id);
  res.json({ id: Number(req.params.id), status, message: status === 'active' ? '账号已激活' : status === 'inactive' ? '账号已停用' : '账号已锁定' });
});

// POST /api/admin/users/batch-status — batch status change
router.post('/users/batch-status', authRequired, adminOnly, (req, res) => {
  const { ids, status } = req.body;
  if (!Array.isArray(ids) || !status) return res.status(400).json({ error: '请提供用户ID列表和目标状态' });
  if (!['active', 'inactive', 'locked'].includes(status)) return res.status(400).json({ error: '无效的状态值' });
  let count = 0;
  const update = db.prepare('UPDATE users SET account_status = ? WHERE id = ? AND id != 1');
  for (const id of ids) {
    const r = update.run(status, id);
    count += r.changes;
  }
  res.json({ updated: count, message: `成功更新 ${count} 个账号状态` });
});

// PUT /api/admin/users/:id/role — assign special role
router.put('/users/:id/role', authRequired, adminOnly, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  if (user.id === 1) return res.status(400).json({ error: '不能修改系统管理员角色' });
  const { role, college_id, major_id } = req.body;
  const allowedRoles = ['teacher', 'student', 'reviewer', 'teaching_secretary', 'teaching_dean', 'major_leader', 'defense_recorder'];
  if (!role || !allowedRoles.includes(role)) return res.status(400).json({ error: '无效的角色值' });
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
  // If setting as major_leader, record the major they're responsible for
  if (role === 'major_leader' && major_id) {
    // The major_id can be stored in department field or a separate record
    const major = db.prepare('SELECT * FROM majors WHERE id = ?').get(major_id);
    if (major) {
      db.prepare('UPDATE users SET department = ? WHERE id = ?').run(major.name, req.params.id);
    }
  }
  res.json({ id: Number(req.params.id), role, message: `角色已更新为${role}` });
});

// GET /api/admin/teacher-quotas — list all teacher quotas
router.get('/teacher-quotas', authRequired, adminOnly, (req, res) => {
  const quotas = db.prepare(`
    SELECT tq.*, u.real_name as teacher_name, u.department
    FROM teacher_quotas tq
    JOIN users u ON tq.teacher_id = u.id
    ORDER BY u.department, u.real_name
  `).all();
  res.json(quotas);
});

// PUT /api/admin/teacher-quotas/:teacherId — set teacher quota
router.put('/teacher-quotas/:teacherId', authRequired, adminOnly, (req, res) => {
  const teacher = db.prepare('SELECT * FROM users WHERE id = ? AND role = ?').get(req.params.teacherId, 'teacher');
  if (!teacher) return res.status(404).json({ error: '教师不存在' });
  const { max_topics, max_students } = req.body;
  const existing = db.prepare('SELECT * FROM teacher_quotas WHERE teacher_id = ?').get(req.params.teacherId);
  if (existing) {
    db.prepare('UPDATE teacher_quotas SET max_topics = ?, max_students = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE teacher_id = ?').run(
      max_topics || existing.max_topics, max_students || existing.max_students, req.user.id, req.params.teacherId
    );
  } else {
    db.prepare('INSERT INTO teacher_quotas (teacher_id, max_topics, max_students, year, updated_by) VALUES (?, ?, ?, ?, ?)').run(
      req.params.teacherId, max_topics || 5, max_students || 8, '2026', req.user.id
    );
  }
  res.json({ message: '教师限额设置成功' });
});

// GET /api/admin/stats/process — detailed process statistics
router.get('/stats/process', authRequired, adminOnly, (req, res) => {
  const collegeStats = db.prepare(`
    SELECT c.name as college,
      COUNT(DISTINCT u.id) as total_students,
      COUNT(DISTINCT CASE WHEN ts.id IS NOT NULL THEN u.id END) as selected,
      COUNT(DISTINCT CASE WHEN orpt.status = 'submitted' THEN u.id END) as opening_done,
      COUNT(DISTINCT CASE WHEN th.status = 'submitted' THEN u.id END) as thesis_done,
      COUNT(DISTINCT CASE WHEN ds.id IS NOT NULL THEN u.id END) as defense_scheduled,
      COUNT(DISTINCT CASE WHEN g.published = 1 THEN u.id END) as grade_published
    FROM colleges c
    LEFT JOIN users u ON u.role = 'student'
    LEFT JOIN topic_selections ts ON u.id = ts.student_id AND ts.status = 'confirmed'
    LEFT JOIN topics t ON ts.topic_id = t.id
    LEFT JOIN opening_reports orpt ON u.id = orpt.student_id
    LEFT JOIN theses th ON u.id = th.student_id
    LEFT JOIN defense_schedules ds ON u.id = ds.student_id
    LEFT JOIN grades g ON u.id = g.student_id
    GROUP BY c.id ORDER BY c.name
  `).all();
  res.json({ colleges: collegeStats });
});

// GET /api/admin/work-summary — college work summaries
router.get('/work-summary', authRequired, adminOnly, (req, res) => {
  const summaries = db.prepare(`
    SELECT c.name as college_name,
      COUNT(DISTINCT t.id) as total_topics,
      COUNT(DISTINCT CASE WHEN t.status = 'approved' THEN t.id END) as approved_topics,
      AVG(g.total_score) as avg_score,
      COUNT(DISTINCT CASE WHEN g.letter_grade IN ('A-','A','A+') THEN g.id END) as excellent_count
    FROM colleges c
    LEFT JOIN users u ON u.role = 'teacher'
    LEFT JOIN topics t ON t.teacher_id = u.id
    LEFT JOIN grades g ON g.topic_id = t.id
    GROUP BY c.id ORDER BY c.name
  `).all();
  res.json(summaries);
});

// POST /api/admin/archive/:year — archive year data
router.post('/archive/:year', authRequired, adminOnly, (req, res) => {
  const year = req.params.year;
  // Mark all topics of that year as archived
  const updated = db.prepare("UPDATE topics SET status = 'archived' WHERE year = ? AND status != 'archived'").run(year);
  // Record operation
  db.prepare('INSERT INTO secretary_operation_logs (operator_id, action, target_type, target_id, detail) VALUES (?, ?, ?, ?, ?)').run(
    req.user.id, 'archive_year', 'year', year, `归档${year}年数据，共归档${updated.changes}个课题`
  );
  res.json({ archived: updated.changes, message: `${year}年数据归档成功，共归档 ${updated.changes} 个课题` });
});

// GET /api/admin/archived-years — list archived years
router.get('/archived-years', authRequired, adminOnly, (req, res) => {
  const years = db.prepare("SELECT DISTINCT year, COUNT(*) as count FROM topics WHERE status = 'archived' GROUP BY year ORDER BY year DESC").all();
  res.json(years);
});

export default router;
