import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/notifications
router.get('/', authRequired, (req, res) => {
  const notifs = db.prepare(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50'
  ).all(req.user.id);
  res.json(notifs);
});

// PUT /api/notifications/:id/read
router.put('/:id/read', authRequired, (req, res) => {
  db.prepare('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// POST /api/notifications - (system internal use)
router.post('/', authRequired, (req, res) => {
  const { user_id, title, content, type, related_id } = req.body;
  const result = db.prepare(
    'INSERT INTO notifications (user_id, title, content, type, related_id) VALUES (?, ?, ?, ?, ?)'
  ).run(user_id, title, content || '', type || 'info', related_id || 0);
  res.status(201).json(db.prepare('SELECT * FROM notifications WHERE id = ?').get(result.lastInsertRowid));
});

// POST /api/notifications/broadcast - 广播通知
router.post('/broadcast', authRequired, requireRole('admin'), (req, res) => {
  const { title, content, type, roles } = req.body;
  if (!title || !content) return res.status(400).json({ error: '请填写通知标题和内容' });
  let users;
  if (roles && Array.isArray(roles) && roles.length > 0) {
    const placeholders = roles.map(() => '?').join(',');
    users = db.prepare(`SELECT id FROM users WHERE role IN (${placeholders})`).all(...roles);
  } else {
    users = db.prepare('SELECT id FROM users').all();
  }
  const insert = db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)');
  for (const u of users) {
    insert.run(u.id, title, content, type || 'announcement');
  }
  res.json({ sent: users.length, message: `已向 ${users.length} 名用户发送通知` });
});

export default router;
