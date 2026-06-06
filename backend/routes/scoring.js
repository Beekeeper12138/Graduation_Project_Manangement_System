import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOnly = requireRole('admin');

// GET /api/scoring - list all criteria configs
router.get('/', authRequired, (req, res) => {
  const criteria = db.prepare('SELECT sc.*, u.real_name as creator_name FROM scoring_criteria sc LEFT JOIN users u ON sc.created_by = u.id ORDER BY sc.updated_at DESC').all();
  res.json(criteria);
});

// POST /api/scoring - create criteria config
router.post('/', authRequired, adminOnly, (req, res) => {
  const { name, criteria_json } = req.body;
  if (!name || !criteria_json) return res.status(400).json({ error: '请填写配置名称和评分指标' });
  let parsed;
  try { parsed = JSON.parse(typeof criteria_json === 'string' ? criteria_json : JSON.stringify(criteria_json)); } catch { return res.status(400).json({ error: '评分指标格式无效' }); }
  const r = db.prepare('INSERT INTO scoring_criteria (name, criteria_json, is_active, created_by) VALUES (?, ?, 0, ?)').run(name, JSON.stringify(parsed), req.user.id);
  res.status(201).json({ id: r.lastInsertRowid, name, criteria_json: JSON.stringify(parsed), is_active: 0 });
});

// PUT /api/scoring/:id - update criteria
router.put('/:id', authRequired, adminOnly, (req, res) => {
  const sc = db.prepare('SELECT * FROM scoring_criteria WHERE id = ?').get(req.params.id);
  if (!sc) return res.status(404).json({ error: '评分标准不存在' });
  const { name, criteria_json } = req.body;
  let json = sc.criteria_json;
  if (criteria_json) {
    try { json = typeof criteria_json === 'string' ? criteria_json : JSON.stringify(criteria_json); JSON.parse(json); } catch { return res.status(400).json({ error: '评分指标格式无效' }); }
  }
  db.prepare('UPDATE scoring_criteria SET name = ?, criteria_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(name || sc.name, json, req.params.id);
  res.json({ ...sc, name: name || sc.name, criteria_json: json });
});

// PUT /api/scoring/:id/activate - set as active
router.put('/:id/activate', authRequired, adminOnly, (req, res) => {
  const sc = db.prepare('SELECT * FROM scoring_criteria WHERE id = ?').get(req.params.id);
  if (!sc) return res.status(404).json({ error: '评分标准不存在' });
  db.prepare('UPDATE scoring_criteria SET is_active = 0').run();
  db.prepare('UPDATE scoring_criteria SET is_active = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(req.params.id);
  res.json({ message: '评分标准已激活', name: sc.name });
});

// DELETE /api/scoring/:id - delete criteria
router.delete('/:id', authRequired, adminOnly, (req, res) => {
  const sc = db.prepare('SELECT * FROM scoring_criteria WHERE id = ?').get(req.params.id);
  if (!sc) return res.status(404).json({ error: '评分标准不存在' });
  if (sc.is_active) return res.status(400).json({ error: '不能删除当前激活的评分标准' });
  db.prepare('DELETE FROM scoring_criteria WHERE id = ?').run(req.params.id);
  res.json({ message: '评分标准已删除' });
});

export default router;
