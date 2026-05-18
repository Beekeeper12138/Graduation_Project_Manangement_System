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

export default router;
