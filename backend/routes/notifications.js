import { Router } from 'express';
import db from '../db.js';
import { authRequired } from '../middleware/auth.js';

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

export default router;
