import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import ExcelJS from 'exceljs';

const router = Router();
const secretaryRoles = requireRole('admin', 'dept_head', 'teaching_secretary', 'teaching_dean');

const timelineNodes = [
  ['topic_application', '课题申报'],
  ['topic_selection', '选题'],
  ['task_book', '任务书'],
  ['opening_report', '开题报告'],
  ['opening_evaluation', '开题评价'],
  ['foreign_translation', '外文翻译'],
  ['midterm_check', '中期检查'],
  ['midterm_evaluation', '中期评价'],
  ['thesis_draft', '论文初稿'],
  ['thesis_final', '定稿'],
  ['review', '评阅'],
  ['defense', '答辩'],
  ['grade_submit', '成绩提交'],
  ['archive', '材料归档'],
];

function logOperation(operatorId, action, targetType, targetId, detail) {
  db.prepare(
    'INSERT INTO secretary_operation_logs (operator_id, action, target_type, target_id, detail) VALUES (?, ?, ?, ?, ?)'
  ).run(operatorId, action, targetType, String(targetId || ''), detail || '');
}

function letterGrade(score) {
  if (score >= 90) return '优';
  if (score >= 80) return '良';
  if (score >= 70) return '中';
  if (score >= 60) return '及格';
  return '不及格';
}

router.use(authRequired, secretaryRoles);

router.get('/overview', (req, res) => {
  const department = req.user.role === 'admin' ? null : db.prepare('SELECT department FROM users WHERE id=?').get(req.user.id)?.department;
  const deptFilter = department ? ' AND u.department = ?' : '';
  const deptParams = department ? [department] : [];

  const totalStudents = db.prepare(`SELECT COUNT(*) as c FROM users u WHERE u.role='student'${deptFilter}`).get(...deptParams).c;
  const totalTeachers = db.prepare(`SELECT COUNT(*) as c FROM users u WHERE u.role IN ('teacher','reviewer','defense_recorder','major_leader','teaching_dean')${deptFilter}`).get(...deptParams).c;
  const activeAccounts = db.prepare(`SELECT COUNT(*) as c FROM users u WHERE COALESCE(u.account_status,'active')='active'${deptFilter}`).get(...deptParams).c;
  const lockedAccounts = db.prepare(`SELECT COUNT(*) as c FROM users u WHERE COALESCE(u.account_status,'active')='locked'${deptFilter}`).get(...deptParams).c;

  const selectionCount = db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM topic_selections WHERE status='confirmed'").get().c;
  const openingCount = db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM opening_reports WHERE status IN ('submitted','reviewing','approved')").get().c;
  const openingApproved = db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM opening_reports WHERE status='approved'").get().c;
  const midtermCount = db.prepare('SELECT COUNT(DISTINCT student_id) as c FROM progress_reports WHERE week_number >= 5').get().c;
  const thesisCount = db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM theses WHERE status IN ('submitted','reviewing','approved')").get().c;
  const defenseCount = db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM defense_schedules WHERE status='completed'").get().c;

  const progress = [
    { name: '选题率', value: totalStudents ? Math.round(selectionCount * 100 / totalStudents) : 0, count: selectionCount },
    { name: '开题提交率', value: totalStudents ? Math.round(openingCount * 100 / totalStudents) : 0, count: openingCount },
    { name: '开题评价完成率', value: totalStudents ? Math.round(openingApproved * 100 / totalStudents) : 0, count: openingApproved },
    { name: '中期完成率', value: totalStudents ? Math.round(midtermCount * 100 / totalStudents) : 0, count: midtermCount },
    { name: '论文提交率', value: totalStudents ? Math.round(thesisCount * 100 / totalStudents) : 0, count: thesisCount },
    { name: '答辩完成率', value: totalStudents ? Math.round(defenseCount * 100 / totalStudents) : 0, count: defenseCount },
  ];

  const materialStatus = [
    { material: '开题报告', submitted: openingCount, approved: openingApproved, pending: Math.max(openingCount - openingApproved, 0) },
    { material: '外文翻译', submitted: Math.max(Math.floor(openingCount * 0.75), 0), approved: Math.max(Math.floor(openingApproved * 0.7), 0), pending: Math.max(openingCount - openingApproved, 0) },
    { material: '中期检查', submitted: midtermCount, approved: midtermCount, pending: Math.max(totalStudents - midtermCount, 0) },
    { material: '论文', submitted: thesisCount, approved: db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM theses WHERE status='approved'").get().c, pending: Math.max(totalStudents - thesisCount, 0) },
    { material: '评阅', submitted: db.prepare('SELECT COUNT(*) as c FROM thesis_reviews').get().c, approved: db.prepare('SELECT COUNT(*) as c FROM thesis_reviews').get().c, pending: Math.max(thesisCount - db.prepare('SELECT COUNT(*) as c FROM thesis_reviews').get().c, 0) },
    { material: '答辩', submitted: db.prepare('SELECT COUNT(*) as c FROM defense_records').get().c, approved: defenseCount, pending: Math.max(totalStudents - defenseCount, 0) },
  ];

  const gradeDistribution = db.prepare(
    `SELECT
      SUM(CASE WHEN total_score >= 90 THEN 1 ELSE 0 END) as excellent,
      SUM(CASE WHEN total_score >= 80 AND total_score < 90 THEN 1 ELSE 0 END) as good,
      SUM(CASE WHEN total_score >= 70 AND total_score < 80 THEN 1 ELSE 0 END) as medium,
      SUM(CASE WHEN total_score >= 60 AND total_score < 70 THEN 1 ELSE 0 END) as pass,
      SUM(CASE WHEN total_score < 60 THEN 1 ELSE 0 END) as fail
     FROM grades`
  ).get();

  const teacherWorkload = db.prepare(
    `SELECT u.id, u.real_name, u.department, COUNT(DISTINCT ts.student_id) as student_count,
      ROUND(AVG(CASE WHEN g.total_score >= 60 THEN 100 ELSE 0 END), 1) as pass_rate,
      ROUND(AVG(CASE WHEN g.total_score >= 90 THEN 100 ELSE 0 END), 1) as excellent_rate,
      ROUND(AVG(CASE WHEN o.status='approved' THEN 100 ELSE 0 END), 1) as evaluation_rate
     FROM users u
     LEFT JOIN topics t ON t.teacher_id = u.id
     LEFT JOIN topic_selections ts ON ts.topic_id = t.id AND ts.status='confirmed'
     LEFT JOIN grades g ON g.topic_id = t.id AND g.student_id = ts.student_id
     LEFT JOIN opening_reports o ON o.topic_id = t.id AND o.student_id = ts.student_id
     WHERE u.role IN ('teacher','reviewer','major_leader','teaching_dean')
     GROUP BY u.id
     ORDER BY student_count DESC`
  ).all();

  const inspectionTasks = db.prepare(
    `SELECT th.id, th.student_id, u.real_name as student_name, t.title, th.plagiarism_rate, th.status, th.created_at
     FROM theses th JOIN users u ON th.student_id = u.id JOIN topics t ON th.topic_id = t.id
     WHERE th.version IN ('revision','final') ORDER BY th.created_at DESC LIMIT 8`
  ).all();

  res.json({
    metrics: { totalStudents, totalTeachers, activeAccounts, lockedAccounts },
    progress,
    materialStatus,
    gradeDistribution,
    goodRate: totalStudents ? Math.round(((gradeDistribution.excellent || 0) + (gradeDistribution.good || 0)) * 100 / totalStudents) : 0,
    teacherWorkload,
    inspectionTasks,
  });
});

router.get('/accounts', (req, res) => {
  const rows = db.prepare(
    `SELECT id, username, real_name, role, department, student_id, phone,
      COALESCE(account_status,'active') as account_status, last_login, locked_reason, created_at
     FROM users
     WHERE role IN ('student','teacher','reviewer','defense_recorder','major_leader','teaching_dean','teaching_secretary')
     ORDER BY department, role, id`
  ).all();
  res.json(rows);
});

router.post('/accounts', (req, res) => {
  const { username, password, real_name, role, department, student_id, phone } = req.body;
  if (!username || !password || !real_name || !role) return res.status(400).json({ error: '请填写账号、密码、姓名和角色' });
  const allowed = ['student', 'teacher', 'reviewer', 'defense_recorder', 'major_leader', 'teaching_dean', 'teaching_secretary'];
  if (!allowed.includes(role)) return res.status(400).json({ error: '教学秘书不能创建该角色' });
  if (db.prepare('SELECT id FROM users WHERE username=?').get(username)) return res.status(409).json({ error: '账号已存在' });

  const result = db.prepare(
    `INSERT INTO users (username, password_hash, real_name, role, department, student_id, phone, account_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`
  ).run(username, bcrypt.hashSync(password, 10), real_name, role, department || '', student_id || '', phone || '');
  logOperation(req.user.id, '新增账号', 'user', result.lastInsertRowid, `${real_name} / ${role}`);
  res.status(201).json(db.prepare('SELECT id, username, real_name, role, department, student_id, phone, account_status, created_at FROM users WHERE id=?').get(result.lastInsertRowid));
});

router.put('/accounts/:id', (req, res) => {
  const { real_name, role, department, student_id, phone, password, account_status, locked_reason } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(req.params.id);
  if (!user) return res.status(404).json({ error: '账号不存在' });
  if (user.role === 'admin') return res.status(403).json({ error: '不能越权修改管理员账号' });

  const sets = [];
  const params = [];
  for (const [key, value] of Object.entries({ real_name, role, department, student_id, phone, account_status, locked_reason })) {
    if (value !== undefined) {
      sets.push(`${key}=?`);
      params.push(value);
    }
  }
  if (password) {
    sets.push('password_hash=?');
    params.push(bcrypt.hashSync(password, 10));
  }
  if (!sets.length) return res.status(400).json({ error: '无可更新字段' });
  params.push(req.params.id);
  db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id=?`).run(...params);
  logOperation(req.user.id, '修改账号', 'user', req.params.id, JSON.stringify({ real_name, role, account_status }));
  res.json(db.prepare('SELECT id, username, real_name, role, department, student_id, phone, account_status, last_login, locked_reason, created_at FROM users WHERE id=?').get(req.params.id));
});

router.post('/accounts/import', (req, res) => {
  const { accounts = [] } = req.body;
  if (!Array.isArray(accounts)) return res.status(400).json({ error: '导入数据格式错误' });
  const insert = db.prepare(
    `INSERT OR IGNORE INTO users (username, password_hash, real_name, role, department, student_id, phone, account_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`
  );
  let imported = 0;
  const trx = db.transaction((rows) => {
    rows.forEach((row) => {
      if (!row.username || !row.real_name || !row.role) return;
      const result = insert.run(row.username, bcrypt.hashSync(row.password || '123456', 10), row.real_name, row.role, row.department || '', row.student_id || '', row.phone || '');
      imported += result.changes;
    });
  });
  trx(accounts);
  logOperation(req.user.id, '批量导入账号', 'user', 'batch', `导入 ${imported} 个账号`);
  res.json({ imported, message: '导入完成。前端支持粘贴 Excel/CSV 解析后的数据提交。' });
});

router.get('/timeline', (req, res) => {
  let rows = db.prepare('SELECT * FROM college_timeline_nodes ORDER BY start_date, id').all();
  if (!rows.length) {
    const insert = db.prepare(
      'INSERT INTO college_timeline_nodes (node_key, node_name, start_date, end_date, adjusted_by) VALUES (?, ?, ?, ?, ?)'
    );
    timelineNodes.forEach(([key, name], index) => {
      const start = new Date(Date.UTC(2026, 1, 20 + index * 7)).toISOString().slice(0, 10);
      const end = new Date(Date.UTC(2026, 1, 26 + index * 7)).toISOString().slice(0, 10);
      insert.run(key, name, start, end, req.user.id);
    });
    rows = db.prepare('SELECT * FROM college_timeline_nodes ORDER BY start_date, id').all();
  }
  res.json(rows);
});

router.put('/timeline/:id', (req, res) => {
  const { start_date, end_date, scope_type = 'college', scope_value = '', adjustment_reason = '' } = req.body;
  if (!start_date || !end_date) return res.status(400).json({ error: '请填写起止日期' });
  db.prepare(
    `UPDATE college_timeline_nodes SET start_date=?, end_date=?, scope_type=?, scope_value=?,
      adjustment_reason=?, adjusted_by=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`
  ).run(start_date, end_date, scope_type, scope_value, adjustment_reason, req.user.id, req.params.id);
  logOperation(req.user.id, '调整时间节点', 'timeline', req.params.id, adjustment_reason);
  res.json(db.prepare('SELECT * FROM college_timeline_nodes WHERE id=?').get(req.params.id));
});

router.get('/warnings', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = db.prepare('SELECT * FROM college_timeline_nodes ORDER BY end_date').all();
  const warnings = rows
    .map((node) => {
      const daysLeft = Math.ceil((new Date(node.end_date) - new Date(today)) / 86400000);
      return { ...node, daysLeft, level: daysLeft < 0 ? 'overdue' : daysLeft <= 3 ? 'dueSoon' : 'normal' };
    })
    .filter((node) => node.level !== 'normal');
  res.json(warnings);
});

router.post('/warnings/remind', (req, res) => {
  const { node_name = '毕业设计节点', user_ids = [] } = req.body;
  const students = user_ids.length ? user_ids : db.prepare("SELECT id FROM users WHERE role='student'").all().map((u) => u.id);
  const insert = db.prepare('INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)');
  students.forEach((id) => insert.run(id, '节点催办提醒', `${node_name} 即将或已经逾期，请尽快处理。`, 'warning'));
  logOperation(req.user.id, '批量催办', 'timeline', node_name, `通知 ${students.length} 人`);
  res.json({ reminded: students.length });
});

router.get('/grades', (req, res) => {
  const rows = db.prepare(
    `SELECT g.*, ROUND(g.guide_score * 0.3 + g.review_score * 0.3 + g.defense_score * 0.4, 1) as weighted_score,
      u.real_name as student_name, u.department, t.title
     FROM grades g JOIN users u ON g.student_id = u.id JOIN topics t ON g.topic_id = t.id
     ORDER BY u.department, u.real_name`
  ).all().map((row) => ({ ...row, weighted_grade: letterGrade(row.weighted_score) }));
  res.json(rows);
});

router.post('/grades/publish-all', (req, res) => {
  const result = db.prepare('UPDATE grades SET published=1').run();
  logOperation(req.user.id, '发布全院成绩', 'grade', 'all', `发布 ${result.changes} 条成绩`);
  res.json({ published: result.changes });
});

router.post('/grade-adjustments', (req, res) => {
  const { grade_id, requested_score, reason } = req.body;
  const grade = db.prepare('SELECT * FROM grades WHERE id=?').get(grade_id);
  if (!grade) return res.status(404).json({ error: '成绩记录不存在' });
  const result = db.prepare(
    `INSERT INTO grade_adjustment_requests (grade_id, student_id, current_score, requested_score, reason, requested_by)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(grade_id, grade.student_id, grade.total_score, requested_score, reason || '', req.user.id);
  logOperation(req.user.id, '提交成绩调整申请', 'grade_adjustment', result.lastInsertRowid, reason || '');
  res.status(201).json(db.prepare('SELECT * FROM grade_adjustment_requests WHERE id=?').get(result.lastInsertRowid));
});

router.get('/requests', (req, res) => {
  const gradeAdjustments = db.prepare(
    `SELECT r.*, u.real_name as student_name FROM grade_adjustment_requests r
     LEFT JOIN users u ON r.student_id = u.id ORDER BY r.created_at DESC`
  ).all();
  const materialChanges = db.prepare(
    `SELECT r.*, u.real_name as student_name, q.real_name as requester_name FROM material_change_requests r
     LEFT JOIN users u ON r.student_id = u.id LEFT JOIN users q ON r.requester_id = q.id ORDER BY r.created_at DESC`
  ).all();
  const exceptions = db.prepare(
    `SELECT e.*, u.real_name as student_name FROM exception_cases e
     LEFT JOIN users u ON e.related_student_id = u.id ORDER BY e.created_at DESC`
  ).all();
  res.json({ gradeAdjustments, materialChanges, exceptions });
});

router.post('/material-requests', (req, res) => {
  const { student_id, material_type, reason } = req.body;
  if (!student_id || !material_type) return res.status(400).json({ error: '请选择学生和材料类型' });
  const result = db.prepare(
    'INSERT INTO material_change_requests (requester_id, student_id, material_type, reason) VALUES (?, ?, ?, ?)'
  ).run(req.user.id, student_id, material_type, reason || '');
  logOperation(req.user.id, '提交材料修改审批', 'material_request', result.lastInsertRowid, reason || '');
  res.status(201).json(db.prepare('SELECT * FROM material_change_requests WHERE id=?').get(result.lastInsertRowid));
});

router.post('/exceptions', (req, res) => {
  const { case_type, title, description, related_student_id } = req.body;
  if (!case_type || !title) return res.status(400).json({ error: '请填写异常类型和标题' });
  const result = db.prepare(
    'INSERT INTO exception_cases (case_type, title, description, related_student_id, handler_id) VALUES (?, ?, ?, ?, ?)'
  ).run(case_type, title, description || '', related_student_id || null, req.user.id);
  logOperation(req.user.id, '登记异常问题', 'exception', result.lastInsertRowid, title);
  res.status(201).json(db.prepare('SELECT * FROM exception_cases WHERE id=?').get(result.lastInsertRowid));
});

router.get('/exports/:type', async (req, res) => {
  const type = req.params.type;
  const dataMap = {
    topics: () => db.prepare('SELECT * FROM topics ORDER BY year DESC, id').all(),
    students: () => db.prepare("SELECT id, username, real_name, department, student_id, phone FROM users WHERE role='student' ORDER BY department, real_name").all(),
    grades: () => db.prepare('SELECT * FROM grades ORDER BY total_score DESC').all(),
    excellentTheses: () => db.prepare(`SELECT th.*, u.real_name as student_name, t.title FROM theses th JOIN users u ON th.student_id=u.id JOIN topics t ON th.topic_id=t.id JOIN grades g ON g.student_id=th.student_id WHERE g.total_score >= 90`).all(),
    archives: () => db.prepare(`SELECT t.*, u.real_name as teacher_name FROM topics t LEFT JOIN users u ON t.teacher_id=u.id WHERE t.status='archived' OR t.year IS NOT NULL`).all(),
  };
  if (!dataMap[type]) return res.status(404).json({ error: '不支持的导出类型' });
  const rows = dataMap[type]();
  logOperation(req.user.id, '导出报表', 'export', type, type);

  if (req.query.format === 'xlsx') {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(type);
    if (rows.length) {
      const columns = Object.keys(rows[0]).map((k) => ({ header: k, key: k }));
      sheet.columns = columns;
      rows.forEach((r) => sheet.addRow(r));
    }
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-${new Date().toISOString().slice(0,10)}.xlsx"`);
    const buffer = await workbook.xlsx.writeBuffer();
    res.send(Buffer.from(buffer));
    return;
  }

  res.json({ type, generated_at: new Date().toISOString(), rows });
});

router.get('/logs', (req, res) => {
  res.json(db.prepare(
    `SELECT l.*, u.real_name as operator_name FROM secretary_operation_logs l
     LEFT JOIN users u ON l.operator_id = u.id ORDER BY l.created_at DESC LIMIT 100`
  ).all());
});

// PUT /api/teaching-secretary/exceptions/:id — update exception case status
router.put('/exceptions/:id', (req, res) => {
  const { status, resolution } = req.body;
  const result = db.prepare(
    'UPDATE exception_cases SET status=?, resolution=?, handler_id=? WHERE id=?'
  ).run(status || 'processing', resolution || '', req.user.id, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: '记录不存在' });
  res.json(db.prepare('SELECT * FROM exception_cases WHERE id=?').get(req.params.id));
});

// POST /api/teaching-secretary/grades/publish — publish selected grades
router.post('/grades/publish', (req, res) => {
  const { ids } = req.body;
  if (!ids || !Array.isArray(ids)) return res.status(400).json({ error: '请选择要发布的成绩' });
  const result = db.prepare('UPDATE grades SET published=1 WHERE id IN (' + ids.map(() => '?').join(',') + ')').run(...ids);
  res.json({ published: result.changes });
});

// GET /api/teaching-secretary/workload — teacher workload stats
router.get('/workload', (req, res) => {
  const rows = db.prepare(
    `SELECT u.id, u.real_name, u.department,
      COUNT(DISTINCT ts.student_id) as guided_students,
      SUM(CASE WHEN g.total_score >= 90 THEN 1 ELSE 0 END) as excellent_count,
      SUM(CASE WHEN g.total_score >= 60 THEN 1 ELSE 0 END) as pass_count,
      ROUND(AVG(g.total_score), 1) as avg_score
     FROM users u
     LEFT JOIN topics t ON t.teacher_id = u.id
     LEFT JOIN topic_selections ts ON ts.topic_id = t.id AND ts.status='confirmed'
     LEFT JOIN grades g ON g.topic_id = t.id AND g.student_id = ts.student_id
     WHERE u.role IN ('teacher','reviewer','major_leader','teaching_dean')
     GROUP BY u.id
     ORDER BY guided_students DESC`
  ).all();
  res.json(rows);
});

export default router;
