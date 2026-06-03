import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { generateToken, authRequired } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '请输入账号和密码' });
  }
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) {
    return res.status(401).json({ error: '账号或密码错误' });
  }
  if (!bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: '账号或密码错误' });
  }
  if (user.account_status === 'inactive') {
    return res.status(403).json({ error: '账号已停用，请联系教学秘书或管理员' });
  }
  if (user.account_status === 'locked') {
    return res.status(403).json({ error: user.locked_reason || '账号已锁定，请联系教学秘书或管理员' });
  }
  db.prepare('UPDATE users SET last_login=CURRENT_TIMESTAMP WHERE id=?').run(user.id);
  const { password_hash, ...safeUser } = user;
  const token = generateToken(user);
  res.json({ token, user: safeUser });
});

// GET /api/auth/me
router.get('/me', authRequired, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: '用户不存在' });
  const { password_hash, ...safeUser } = user;
  res.json(safeUser);
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { username, password, real_name, role, department } = req.body;
  if (!username || !password || !real_name) {
    return res.status(400).json({ error: '请填写必填字段' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) return res.status(409).json({ error: '该账号已存在' });

  const hash = bcrypt.hashSync(password, 10);
  const r = db.prepare(
    'INSERT INTO users (username, password_hash, real_name, role, department) VALUES (?, ?, ?, ?, ?)'
  ).run(username, hash, real_name, role || 'student', department || '');
  res.status(201).json({ id: r.lastInsertRowid, message: '注册成功，请登录' });
});

// PUT /api/auth/change-password
router.put('/change-password', authRequired, (req, res) => {
  const { old_password, new_password } = req.body;
  if (!old_password || !new_password) return res.status(400).json({ error: '请填写所有字段' });
  if (new_password.length < 4) return res.status(400).json({ error: '新密码至少4位' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!bcrypt.compareSync(old_password, user.password_hash)) {
    return res.status(400).json({ error: '原密码不正确' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(new_password, 10), req.user.id);
  res.json({ message: '密码修改成功' });
});

export default router;
