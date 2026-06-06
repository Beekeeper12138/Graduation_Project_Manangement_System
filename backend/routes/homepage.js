import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOnly = requireRole('admin');

// GET /api/homepage/articles - list articles (public can see published)
router.get('/articles', (req, res) => {
  const { category } = req.query;
  let sql = 'SELECT ha.*, u.real_name as author_name FROM homepage_articles ha LEFT JOIN users u ON ha.created_by = u.id WHERE ha.is_published = 1';
  const params = [];
  if (category) { sql += ' AND ha.category = ?'; params.push(category); }
  sql += ' ORDER BY ha.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

// GET /api/homepage/articles/all - admin view (all including unpublished)
router.get('/articles/all', authRequired, adminOnly, (req, res) => {
  const articles = db.prepare('SELECT ha.*, u.real_name as author_name FROM homepage_articles ha LEFT JOIN users u ON ha.created_by = u.id ORDER BY ha.created_at DESC').all();
  res.json(articles);
});

// POST /api/homepage/articles - create article
router.post('/articles', authRequired, adminOnly, (req, res) => {
  const { title, content, category, file_url } = req.body;
  if (!title || !category) return res.status(400).json({ error: '请填写标题和分类' });
  if (!['news', 'regulation', 'notice', 'download'].includes(category)) return res.status(400).json({ error: '分类无效' });
  const r = db.prepare('INSERT INTO homepage_articles (title, content, category, file_url, is_published, created_by) VALUES (?, ?, ?, ?, 0, ?)').run(title, content || '', category, file_url || '', req.user.id);
  res.status(201).json({ id: r.lastInsertRowid, message: '文章创建成功' });
});

// PUT /api/homepage/articles/:id - update article
router.put('/articles/:id', authRequired, adminOnly, (req, res) => {
  const article = db.prepare('SELECT * FROM homepage_articles WHERE id = ?').get(req.params.id);
  if (!article) return res.status(404).json({ error: '文章不存在' });
  const { title, content, category, file_url } = req.body;
  db.prepare('UPDATE homepage_articles SET title=?, content=?, category=?, file_url=?, updated_at=CURRENT_TIMESTAMP WHERE id=?').run(
    title || article.title, content !== undefined ? content : article.content, category || article.category, file_url !== undefined ? file_url : article.file_url, req.params.id
  );
  res.json({ message: '文章更新成功' });
});

// PUT /api/homepage/articles/:id/publish - toggle publish
router.put('/articles/:id/publish', authRequired, adminOnly, (req, res) => {
  const article = db.prepare('SELECT * FROM homepage_articles WHERE id = ?').get(req.params.id);
  if (!article) return res.status(404).json({ error: '文章不存在' });
  const newStatus = article.is_published ? 0 : 1;
  db.prepare('UPDATE homepage_articles SET is_published = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newStatus, req.params.id);
  res.json({ message: newStatus ? '文章已发布' : '文章已取消发布', is_published: newStatus });
});

// DELETE /api/homepage/articles/:id - delete article
router.delete('/articles/:id', authRequired, adminOnly, (req, res) => {
  const article = db.prepare('SELECT * FROM homepage_articles WHERE id = ?').get(req.params.id);
  if (!article) return res.status(404).json({ error: '文章不存在' });
  db.prepare('DELETE FROM homepage_articles WHERE id = ?').run(req.params.id);
  res.json({ message: '文章已删除' });
});

export default router;
