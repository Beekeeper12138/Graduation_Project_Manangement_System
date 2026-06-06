import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const adminOnly = requireRole('admin');

// GET /api/colleges - list all colleges with nested majors and classes
router.get('/', authRequired, (req, res) => {
  const colleges = db.prepare('SELECT * FROM colleges ORDER BY id').all();
  for (const c of colleges) {
    c.majors = db.prepare('SELECT * FROM majors WHERE college_id = ? ORDER BY id').all(c.id);
    for (const m of c.majors) {
      m.classes = db.prepare('SELECT * FROM classes WHERE major_id = ? ORDER BY id').all(m.id);
    }
  }
  res.json(colleges);
});

// POST /api/colleges - create college
router.post('/', authRequired, adminOnly, (req, res) => {
  const { name, code } = req.body;
  if (!name) return res.status(400).json({ error: '请输入学院名称' });
  try {
    const r = db.prepare('INSERT INTO colleges (name, code) VALUES (?, ?)').run(name, code || '');
    res.status(201).json({ id: r.lastInsertRowid, name, code });
  } catch (e) {
    res.status(400).json({ error: e.message.includes('UNIQUE') ? '学院名称或代码已存在' : e.message });
  }
});

// PUT /api/colleges/:id - update college
router.put('/:id', authRequired, adminOnly, (req, res) => {
  const { name, code } = req.body;
  const college = db.prepare('SELECT * FROM colleges WHERE id = ?').get(req.params.id);
  if (!college) return res.status(404).json({ error: '学院不存在' });
  db.prepare('UPDATE colleges SET name = ?, code = ? WHERE id = ?').run(name || college.name, code || college.code, req.params.id);
  res.json({ ...college, name: name || college.name, code: code || college.code });
});

// DELETE /api/colleges/:id - delete college
router.delete('/:id', authRequired, adminOnly, (req, res) => {
  const c = db.prepare('SELECT * FROM colleges WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: '学院不存在' });
  db.prepare('DELETE FROM classes WHERE major_id IN (SELECT id FROM majors WHERE college_id = ?)').run(req.params.id);
  db.prepare('DELETE FROM majors WHERE college_id = ?').run(req.params.id);
  db.prepare('DELETE FROM colleges WHERE id = ?').run(req.params.id);
  res.json({ message: '学院及关联专业、班级已删除' });
});

// POST /api/colleges/:collegeId/majors - create major under college
router.post('/:collegeId/majors', authRequired, adminOnly, (req, res) => {
  const { name, code } = req.body;
  if (!name) return res.status(400).json({ error: '请输入专业名称' });
  const college = db.prepare('SELECT * FROM colleges WHERE id = ?').get(req.params.collegeId);
  if (!college) return res.status(404).json({ error: '学院不存在' });
  const r = db.prepare('INSERT INTO majors (name, code, college_id) VALUES (?, ?, ?)').run(name, code || '', req.params.collegeId);
  res.status(201).json({ id: r.lastInsertRowid, name, code, college_id: Number(req.params.collegeId) });
});

// PUT /api/colleges/majors/:id - update major
router.put('/majors/:id', authRequired, adminOnly, (req, res) => {
  const { name, code } = req.body;
  const major = db.prepare('SELECT * FROM majors WHERE id = ?').get(req.params.id);
  if (!major) return res.status(404).json({ error: '专业不存在' });
  db.prepare('UPDATE majors SET name = ?, code = ? WHERE id = ?').run(name || major.name, code || major.code, req.params.id);
  res.json({ ...major, name: name || major.name, code: code || major.code });
});

// DELETE /api/colleges/majors/:id - delete major
router.delete('/majors/:id', authRequired, adminOnly, (req, res) => {
  const m = db.prepare('SELECT * FROM majors WHERE id = ?').get(req.params.id);
  if (!m) return res.status(404).json({ error: '专业不存在' });
  db.prepare('DELETE FROM classes WHERE major_id = ?').run(req.params.id);
  db.prepare('DELETE FROM majors WHERE id = ?').run(req.params.id);
  res.json({ message: '专业及关联班级已删除' });
});

// POST /api/colleges/majors/:majorId/classes - create class
router.post('/majors/:majorId/classes', authRequired, adminOnly, (req, res) => {
  const { name, grade } = req.body;
  if (!name) return res.status(400).json({ error: '请输入班级名称' });
  const major = db.prepare('SELECT * FROM majors WHERE id = ?').get(req.params.majorId);
  if (!major) return res.status(404).json({ error: '专业不存在' });
  const r = db.prepare('INSERT INTO classes (name, major_id, grade) VALUES (?, ?, ?)').run(name, req.params.majorId, grade || '2026');
  res.status(201).json({ id: r.lastInsertRowid, name, major_id: Number(req.params.majorId), grade: grade || '2026' });
});

// PUT /api/colleges/classes/:id - update class
router.put('/classes/:id', authRequired, adminOnly, (req, res) => {
  const { name, grade } = req.body;
  const cls = db.prepare('SELECT * FROM classes WHERE id = ?').get(req.params.id);
  if (!cls) return res.status(404).json({ error: '班级不存在' });
  db.prepare('UPDATE classes SET name = ?, grade = ? WHERE id = ?').run(name || cls.name, grade || cls.grade, req.params.id);
  res.json({ ...cls, name: name || cls.name, grade: grade || cls.grade });
});

// DELETE /api/colleges/classes/:id - delete class
router.delete('/classes/:id', authRequired, adminOnly, (req, res) => {
  const c = db.prepare('SELECT * FROM classes WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: '班级不存在' });
  db.prepare('DELETE FROM classes WHERE id = ?').run(req.params.id);
  res.json({ message: '班级已删除' });
});

// POST /api/colleges/import - Excel import (JSON array)
router.post('/import', authRequired, adminOnly, (req, res) => {
  const { colleges } = req.body;
  if (!Array.isArray(colleges) || colleges.length === 0) {
    return res.status(400).json({ error: '请提供有效的导入数据' });
  }
  let imported = 0, skipped = 0;
  for (const item of colleges) {
    try {
      if (!item.college) { skipped++; continue; }
      const c = db.prepare('INSERT OR IGNORE INTO colleges (name, code) VALUES (?, ?)').run(item.college, item.college_code || '');
      const collegeId = c.lastInsertRowid || db.prepare('SELECT id FROM colleges WHERE name = ?').get(item.college)?.id;
      if (!collegeId) { skipped++; continue; }
      if (item.major) {
        const m = db.prepare('INSERT OR IGNORE INTO majors (name, code, college_id) VALUES (?, ?, ?)').run(item.major, item.major_code || '', collegeId);
        const majorId = m.lastInsertRowid || db.prepare('SELECT id FROM majors WHERE name = ? AND college_id = ?').get(item.major, collegeId)?.id;
        if (majorId && item.class_name) {
          db.prepare('INSERT OR IGNORE INTO classes (name, major_id, grade) VALUES (?, ?, ?)').run(item.class_name, majorId, item.grade || '2026');
        }
      }
      imported++;
    } catch { skipped++; }
  }
  res.json({ imported, skipped, message: `成功导入 ${imported} 条记录${skipped > 0 ? `，跳过 ${skipped} 条` : ''}` });
});

export default router;
