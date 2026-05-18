import { Router } from 'express';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/defense-schedules
router.get('/schedules', authRequired, (req, res) => {
  let sql, params;
  if (req.user.role === 'student') {
    sql = `SELECT ds.*, t.title FROM defense_schedules ds JOIN topics t ON ds.topic_id = t.id WHERE ds.student_id = ? ORDER BY ds.time`;
    params = [req.user.id];
  } else {
    sql = `SELECT ds.*, t.title, u.real_name as student_name FROM defense_schedules ds
           JOIN topics t ON ds.topic_id = t.id JOIN users u ON ds.student_id = u.id ORDER BY ds.time`;
    params = [];
  }
  res.json(db.prepare(sql).all(...params));
});

// POST /api/defense-schedules
router.post('/schedules', authRequired, requireRole('admin', 'dept_head'), (req, res) => {
  const { topic_id, student_id, time, room, panel_members, secretary } = req.body;
  const result = db.prepare(
    'INSERT INTO defense_schedules (topic_id, student_id, time, room, panel_members, secretary, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(topic_id, student_id, time || '', room || '', JSON.stringify(panel_members || []), secretary || '', 'scheduled');

  db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)').run(
    student_id, '答辩时间已安排', `您的答辩已安排在 ${time}，地点：${room}`, 'info'
  );

  res.status(201).json(db.prepare('SELECT * FROM defense_schedules WHERE id = ?').get(result.lastInsertRowid));
});

// PUT /api/defense-schedules/:id
router.put('/schedules/:id', authRequired, requireRole('admin', 'dept_head'), (req, res) => {
  const { time, room, panel_members, secretary, status } = req.body;
  const schedule = db.prepare('SELECT * FROM defense_schedules WHERE id = ?').get(req.params.id);
  db.prepare('UPDATE defense_schedules SET time=?, room=?, panel_members=?, secretary=?, status=? WHERE id=?').run(
    time || schedule.time, room || schedule.room, panel_members || schedule.panel_members, secretary || schedule.secretary, status || schedule.status, req.params.id
  );
  res.json(db.prepare('SELECT * FROM defense_schedules WHERE id = ?').get(req.params.id));
});

// POST /api/defense-records
router.post('/records', authRequired, requireRole('teacher', 'admin'), (req, res) => {
  const { schedule_id, scores, comments, transcript } = req.body;
  const result = db.prepare(
    'INSERT INTO defense_records (schedule_id, scores, comments, transcript) VALUES (?, ?, ?, ?)'
  ).run(schedule_id, JSON.stringify(scores || {}), comments || '', transcript || '');

  db.prepare('UPDATE defense_schedules SET status=? WHERE id=?').run('completed', schedule_id);

  // Update grade with defense score
  const schedule = db.prepare('SELECT * FROM defense_schedules WHERE id = ?').get(schedule_id);
  if (schedule) {
    const defenseAvg = scores ? Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length : 0;
    const existing = db.prepare('SELECT * FROM grades WHERE topic_id=? AND student_id=?').get(schedule.topic_id, schedule.student_id);
    if (existing) {
      const total = (existing.guide_score + existing.review_score + defenseAvg) / 3;
      let letter = 'F';
      if (total >= 90) letter = 'A';
      else if (total >= 80) letter = 'B';
      else if (total >= 70) letter = 'C';
      else if (total >= 60) letter = 'D';
      db.prepare('UPDATE grades SET defense_score=?, total_score=?, letter_grade=? WHERE id=?').run(defenseAvg, total, letter, existing.id);
    } else {
      const total = defenseAvg / 3;
      db.prepare('INSERT INTO grades (topic_id, student_id, defense_score, total_score, letter_grade) VALUES (?, ?, ?, ?, ?)').run(
        schedule.topic_id, schedule.student_id, defenseAvg, total, total >= 60 ? 'D' : 'F'
      );
    }
  }

  res.status(201).json(db.prepare('SELECT * FROM defense_records WHERE id = ?').get(result.lastInsertRowid));
});

export default router;
