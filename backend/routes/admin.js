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

export default router;
