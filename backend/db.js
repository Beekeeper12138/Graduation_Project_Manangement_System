import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(path.join(__dirname, 'data.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      real_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student','teacher','admin','dept_head','reviewer','teaching_secretary','defense_recorder','major_leader','teaching_dean')),
      department TEXT DEFAULT '',
      student_id TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      account_status TEXT DEFAULT 'active' CHECK(account_status IN ('active','inactive','locked')),
      last_login DATETIME,
      locked_reason TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      field TEXT DEFAULT '',
      type TEXT DEFAULT '',
      max_students INTEGER DEFAULT 1,
      teacher_id INTEGER REFERENCES users(id),
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','archived')),
      reject_reason TEXT DEFAULT '',
      year TEXT DEFAULT '2026',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS topic_selections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      rank INTEGER DEFAULT 1,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','confirmed','rejected')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS task_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      teacher_id INTEGER REFERENCES users(id),
      content TEXT DEFAULT '',
      file_url TEXT DEFAULT '',
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft','submitted','reviewed','approved')),
      version INTEGER DEFAULT 1,
      reviewer_id INTEGER REFERENCES users(id),
      review_comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS opening_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      content TEXT DEFAULT '',
      file_url TEXT DEFAULT '',
      teacher_feedback TEXT DEFAULT '',
      defense_score REAL DEFAULT 0,
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft','submitted','reviewing','approved','rejected')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS progress_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      week_number INTEGER DEFAULT 1,
      type TEXT DEFAULT 'weekly' CHECK(type IN ('weekly','monthly')),
      content TEXT DEFAULT '',
      teacher_check TEXT DEFAULT '',
      score REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS theses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      version TEXT DEFAULT 'draft' CHECK(version IN ('draft','revision','final')),
      file_url TEXT DEFAULT '',
      content TEXT DEFAULT '',
      plagiarism_rate REAL DEFAULT 0,
      teacher_score REAL DEFAULT 0,
      teacher_comment TEXT DEFAULT '',
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft','submitted','reviewing','approved','rejected')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS thesis_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thesis_id INTEGER REFERENCES theses(id),
      reviewer_id INTEGER REFERENCES users(id),
      dimension_scores TEXT DEFAULT '{}',
      comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS defense_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      time TEXT DEFAULT '',
      room TEXT DEFAULT '',
      panel_members TEXT DEFAULT '[]',
      secretary TEXT DEFAULT '',
      status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled','ongoing','completed','cancelled')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS defense_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      schedule_id INTEGER REFERENCES defense_schedules(id),
      scores TEXT DEFAULT '{}',
      comments TEXT DEFAULT '',
      transcript TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      guide_score REAL DEFAULT 0,
      review_score REAL DEFAULT 0,
      defense_score REAL DEFAULT 0,
      total_score REAL DEFAULT 0,
      letter_grade TEXT DEFAULT '',
      published INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      type TEXT DEFAULT 'info',
      related_id INTEGER DEFAULT 0,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS college_timeline_nodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      node_key TEXT NOT NULL,
      node_name TEXT NOT NULL,
      scope_type TEXT DEFAULT 'college' CHECK(scope_type IN ('college','major','student')),
      scope_value TEXT DEFAULT '',
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      adjusted_by INTEGER REFERENCES users(id),
      adjustment_reason TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS secretary_operation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operator_id INTEGER REFERENCES users(id),
      action TEXT NOT NULL,
      target_type TEXT DEFAULT '',
      target_id TEXT DEFAULT '',
      detail TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS grade_adjustment_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grade_id INTEGER REFERENCES grades(id),
      student_id INTEGER REFERENCES users(id),
      current_score REAL DEFAULT 0,
      requested_score REAL DEFAULT 0,
      reason TEXT DEFAULT '',
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      requested_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      review_comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS material_change_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      requester_id INTEGER REFERENCES users(id),
      student_id INTEGER REFERENCES users(id),
      material_type TEXT NOT NULL,
      reason TEXT DEFAULT '',
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','processing','approved','rejected')),
      handler_id INTEGER REFERENCES users(id),
      handler_comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS exception_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      related_student_id INTEGER REFERENCES users(id),
      status TEXT DEFAULT 'open' CHECK(status IN ('open','processing','resolved')),
      handler_id INTEGER REFERENCES users(id),
      resolution TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS colleges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      code TEXT UNIQUE DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS majors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT DEFAULT '',
      college_id INTEGER REFERENCES colleges(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      major_id INTEGER REFERENCES majors(id),
      grade TEXT DEFAULT '2026',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS foreign_translations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      teacher_id INTEGER REFERENCES users(id),
      original_title TEXT DEFAULT '',
      original_file_url TEXT DEFAULT '',
      translated_content TEXT DEFAULT '',
      translated_file_url TEXT DEFAULT '',
      source_language TEXT DEFAULT 'English',
      word_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft','submitted','reviewing','approved','rejected')),
      teacher_feedback TEXT DEFAULT '',
      submitted_at DATETIME,
      reviewed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS scoring_criteria (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      criteria_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER DEFAULT 0,
      created_by INTEGER REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS homepage_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      category TEXT NOT NULL CHECK(category IN ('news','regulation','notice','download')),
      file_url TEXT DEFAULT '',
      is_published INTEGER DEFAULT 0,
      created_by INTEGER REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS excellent_recommendations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('paper','teacher')),
      topic_id INTEGER REFERENCES topics(id),
      student_id INTEGER REFERENCES users(id),
      teacher_id INTEGER REFERENCES users(id),
      reason TEXT DEFAULT '',
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      college_quota INTEGER DEFAULT 0,
      submitted_by INTEGER REFERENCES users(id),
      reviewed_by INTEGER REFERENCES users(id),
      review_comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS off_campus_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER REFERENCES users(id),
      company_name TEXT NOT NULL,
      company_address TEXT DEFAULT '',
      supervisor_name TEXT DEFAULT '',
      supervisor_phone TEXT DEFAULT '',
      topic_title TEXT DEFAULT '',
      reason TEXT DEFAULT '',
      attachment_url TEXT DEFAULT '',
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      reviewed_by INTEGER REFERENCES users(id),
      review_comment TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sampling_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thesis_id INTEGER REFERENCES theses(id),
      reviewer_id INTEGER REFERENCES users(id),
      college_id INTEGER REFERENCES colleges(id),
      status TEXT DEFAULT 'assigned' CHECK(status IN ('assigned','reviewing','completed')),
      review_result TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS teacher_quotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      teacher_id INTEGER REFERENCES users(id) UNIQUE,
      max_topics INTEGER DEFAULT 5,
      max_students INTEGER DEFAULT 8,
      year TEXT DEFAULT '2026',
      updated_by INTEGER REFERENCES users(id),
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  ensureColumn('users', 'account_status', "TEXT DEFAULT 'active' CHECK(account_status IN ('active','inactive','locked'))");
  ensureColumn('users', 'last_login', 'DATETIME');
  ensureColumn('users', 'locked_reason', "TEXT DEFAULT ''");
  ensureColumn('users', 'class_id', 'INTEGER REFERENCES classes(id)');
  ensureColumn('topics', 'assignment_mode', "TEXT DEFAULT 'open' CHECK(assignment_mode IN ('open','blind','assigned'))");
  ensureColumn('topics', 'assigned_student_id', 'INTEGER REFERENCES users(id)');
  ensureColumn('topics', 'co_teacher_id', 'INTEGER REFERENCES users(id)');
  ensureUserRoleSchema();
}

function ensureColumn(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((c) => c.name === column)) {
    db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run();
  }
}

function ensureUserRoleSchema() {
  const schema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get()?.sql || '';
  if (schema.includes('teaching_secretary')) return;

  db.pragma('foreign_keys = OFF');
  try {
    db.exec(`
      BEGIN;
        CREATE TABLE users_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          real_name TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('student','teacher','admin','dept_head','reviewer','teaching_secretary','defense_recorder','major_leader','teaching_dean')),
          department TEXT DEFAULT '',
          student_id TEXT DEFAULT '',
          phone TEXT DEFAULT '',
          avatar TEXT DEFAULT '',
          account_status TEXT DEFAULT 'active' CHECK(account_status IN ('active','inactive','locked')),
          last_login DATETIME,
          locked_reason TEXT DEFAULT '',
          class_id INTEGER REFERENCES classes(id),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        INSERT INTO users_new (id, username, password_hash, real_name, role, department, student_id, phone, avatar, account_status, last_login, locked_reason, class_id, created_at)
        SELECT id, username, password_hash, real_name, role, department, student_id, phone, avatar,
          COALESCE(account_status, 'active'), last_login, COALESCE(locked_reason, ''), NULL, created_at
        FROM users;
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
      COMMIT;
    `);
  } catch (error) {
    db.exec('ROLLBACK;');
    throw error;
  } finally {
    db.pragma('foreign_keys = ON');
  }
}

export function seedData() {
  const count = db.prepare('SELECT COUNT(*) as c FROM users').get();
  if (count.c > 0) {
    // Users already exist, but seed new tables that may be empty
    seedNewTables();
    return;
  }

  const insertUser = db.prepare(
    'INSERT INTO users (username, password_hash, real_name, role, department) VALUES (?, ?, ?, ?, ?)'
  );

  const hash = (p) => bcrypt.hashSync(p, 10);

  insertUser.run('admin', hash('admin123'), '系统管理员', 'admin', '教务处');
  insertUser.run('wang', hash('123456'), '王教授', 'teacher', '计算机科学与工程学院');
  insertUser.run('li', hash('123456'), '李教授', 'teacher', '计算机科学与工程学院');
  insertUser.run('zhang', hash('123456'), '张导师', 'teacher', '计算机科学与工程学院');
  insertUser.run('chen', hash('123456'), '陈教授', 'teacher', '计算机科学与工程学院');
  insertUser.run('zhao', hash('123456'), '赵副教授', 'teacher', '计算机科学与工程学院');
  insertUser.run('liu', hash('123456'), '刘老师', 'reviewer', '计算机科学与工程学院');
  insertUser.run('director', hash('123456'), '系主任', 'dept_head', '计算机科学与工程学院');
insertUser.run('secretary', hash('123456'), '教学秘书', 'teaching_secretary', '教务处');
insertUser.run('dean', hash('123456'), '教学院长', 'teaching_dean', '教务处');
  insertUser.run('student1', hash('123456'), '张明远', 'student', '计算机科学与工程学院');
  insertUser.run('student2', hash('123456'), '李思涵', 'student', '计算机科学与工程学院');
  insertUser.run('student3', hash('123456'), '王梦琪', 'student', '计算机科学与工程学院');
  insertUser.run('student4', hash('123456'), '赵宇轩', 'student', '计算机科学与工程学院');
  insertUser.run('student5', hash('123456'), '刘星宇', 'student', '计算机科学与工程学院');
  insertUser.run('student6', hash('123456'), '陈浩然', 'student', '计算机科学与工程学院');

  // Update student_id for students
  db.prepare('UPDATE users SET student_id = ? WHERE id = ?').run('2020280145', 9);
  db.prepare('UPDATE users SET student_id = ? WHERE id = ?').run('2020280122', 10);
  db.prepare('UPDATE users SET student_id = ? WHERE id = ?').run('2020280156', 11);
  db.prepare('UPDATE users SET student_id = ? WHERE id = ?').run('2020280178', 12);
  db.prepare('UPDATE users SET student_id = ? WHERE id = ?').run('2020280190', 13);
  db.prepare('UPDATE users SET student_id = ? WHERE id = ?').run('2020280201', 14);

  // Seed topics
  const insertTopic = db.prepare(
    'INSERT INTO topics (title, description, field, type, max_students, teacher_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertTopic.run('基于大模型的知识库构建与语义检索研究', '利用大语言模型构建领域知识库，实现高效的语义检索功能', '人工智能', '工程实践', 3, 2, 'approved');
  insertTopic.run('分布式系统一致性协议及其在金融系统中的应用', '研究Raft/Paxos等一致性协议在金融场景的应用', '软件工程', '系统开发', 2, 3, 'approved');
  insertTopic.run('基于深度学习的医学图像分割系统设计与实现', '利用U-Net等深度学习模型实现医学图像分割', '人工智能', '工程实践', 3, 4, 'approved');
  insertTopic.run('微服务架构下的高可用电商后台系统研发', '设计并实现基于微服务架构的电商后台系统', '软件工程', '系统开发', 2, 2, 'approved');
  insertTopic.run('一种面向物联网的时间序列数据压缩算法研究', '研究面向IoT场景的高效时间序列数据压缩算法', '大数据', '理论研究', 1, 3, 'approved');
  insertTopic.run('基于区块链的学籍信息防伪管理溯源系统', '利用区块链技术实现学籍信息的防伪与溯源', '信息安全', '系统开发', 3, 5, 'pending');
  insertTopic.run('融合多模态特征的情感分析模型及其应用', '研究多模态特征融合在情感分析中的应用', '人工智能', '理论研究', 2, 6, 'approved');
  insertTopic.run('跨模态视频检索系统', '实现基于文本到视频的跨模态检索系统', '人工智能', '工程实践', 2, 2, 'approved');
  insertTopic.run('轻量化目标检测框架研究', '设计面向边缘设备的轻量化目标检测框架', '人工智能', '理论研究', 1, 4, 'approved');
  insertTopic.run('无服务器架构的性能分析与优化', '对无服务器架构进行性能基准测试与优化研究', '软件工程', '理论研究', 2, 3, 'pending');

  // Seed topic selections
  const insertSelection = db.prepare(
    'INSERT INTO topic_selections (topic_id, student_id, rank, status) VALUES (?, ?, ?, ?)'
  );
  insertSelection.run(1, 9, 1, 'confirmed');
  insertSelection.run(2, 10, 1, 'confirmed');
  insertSelection.run(8, 11, 1, 'confirmed');
  insertSelection.run(9, 12, 1, 'confirmed');
  insertSelection.run(5, 13, 1, 'confirmed');
  insertSelection.run(7, 14, 1, 'pending');

  // Seed opening reports
  const insertOpening = db.prepare(
    'INSERT INTO opening_reports (topic_id, student_id, content, status) VALUES (?, ?, ?, ?)'
  );
  insertOpening.run(1, 9, '开题报告：基于大模型的知识库构建与语义检索研究\n\n第一章 绪论\n随着深度学习技术的演进，计算机视觉在农业领域的应用展现出巨大潜力...', 'submitted');
  insertOpening.run(2, 10, '开题报告：分布式系统一致性协议研究\n\n本研究探讨了分布式一致性协议在金融系统中的实际应用场景...', 'approved');
  insertOpening.run(8, 11, '开题报告：跨模态视频检索系统\n\n本研究旨在构建高效的跨模态视频检索系统...', 'submitted');

  // Seed progress reports
  const insertProgress = db.prepare(
    'INSERT INTO progress_reports (topic_id, student_id, week_number, type, content) VALUES (?, ?, ?, ?, ?)'
  );
  insertProgress.run(1, 9, 1, 'weekly', '完成文献调研，确定研究方向和方法');
  insertProgress.run(1, 9, 2, 'weekly', '搭建实验环境，初步完成数据预处理');
  insertProgress.run(2, 10, 1, 'weekly', '阅读Raft协议相关论文，完成文献综述初稿');
  insertProgress.run(8, 11, 1, 'weekly', '收集视频检索相关数据集，进行初步分析');

  // Seed theses
  const insertThesis = db.prepare(
    'INSERT INTO theses (topic_id, student_id, version, content, status, plagiarism_rate) VALUES (?, ?, ?, ?, ?, ?)'
  );
  insertThesis.run(1, 9, 'revision', '论文初稿：基于大模型的知识库构建...', 'submitted', 12.5);
  insertThesis.run(2, 10, 'draft', '论文初稿：分布式系统一致性协议研究...', 'draft', 0);

  // Seed defense schedules
  const insertDefense = db.prepare(
    'INSERT INTO defense_schedules (topic_id, student_id, time, room, panel_members, secretary, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertDefense.run(2, 10, '2026-06-10 08:30', '主楼A-301', JSON.stringify(['王教授','陈教授','赵副教授']), '刘老师', 'scheduled');
  insertDefense.run(8, 11, '2026-06-10 09:15', '主楼A-301', JSON.stringify(['王教授','陈教授','赵副教授']), '刘老师', 'scheduled');
  insertDefense.run(1, 9, '2026-06-10 10:00', '主楼A-301', JSON.stringify(['王教授','陈教授','赵副教授']), '刘老师', 'scheduled');
  insertDefense.run(9, 12, '2026-06-10 10:45', '主楼A-301', JSON.stringify(['王教授','陈教授','赵副教授']), '刘老师', 'scheduled');
  insertDefense.run(5, 13, '2026-06-10 14:00', '主楼A-301', JSON.stringify(['王教授','陈教授','赵副教授']), '刘老师', 'scheduled');

  // Seed grades for some students
  const insertGrade = db.prepare(
    'INSERT INTO grades (topic_id, student_id, guide_score, review_score, defense_score, total_score, letter_grade, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertGrade.run(2, 10, 88, 85, 90, 87.7, 'B+', 0);
  insertGrade.run(8, 11, 92, 88, 95, 91.7, 'A-', 0);

  // Seed notifications
  const insertNotif = db.prepare(
    'INSERT INTO notifications (user_id, title, content, type) VALUES (?, ?, ?, ?)'
  );
  insertNotif.run(2, '新提交待审', '李思涵上传了开题报告，请在48小时内审核', 'review');
  insertNotif.run(2, '院系通知', '2026年春季学期中期检查标准已更新，请各指导老师注意传达', 'announcement');
  insertNotif.run(9, '开题报告审核通过', '您的开题报告已由导师审核通过', 'success');
  insertNotif.run(9, '导师留言', '关于第三章的数据图表，我有一点疑问...', 'message');
  insertNotif.run(10, '中期检查进度预警', '距离中期检查截止日期仅剩5天，请尽快提交相关支撑材料', 'warning');
  insertNotif.run(11, '导师留言', '看到你提交的第三章初稿了，数据量还需要增加', 'message');
  insertNotif.run(12, '中期检查进度预警', '距离中期检查截止日期仅剩5天', 'warning');

  // Seed colleges, majors, classes
  const insertCollege = db.prepare('INSERT INTO colleges (name, code) VALUES (?, ?)');
  const insertMajor = db.prepare('INSERT INTO majors (name, code, college_id) VALUES (?, ?, ?)');
  const insertClass = db.prepare('INSERT INTO classes (name, major_id, grade) VALUES (?, ?, ?)');
  insertCollege.run('计算机科学与工程学院', 'CS');
  insertCollege.run('电子信息工程学院', 'EE');
  insertCollege.run('机械工程学院', 'ME');
  insertMajor.run('计算机科学与技术', 'CS01', 1);
  insertMajor.run('软件工程', 'CS02', 1);
  insertMajor.run('人工智能', 'CS03', 1);
  insertMajor.run('信息安全', 'CS04', 1);
  insertMajor.run('电子信息工程', 'EE01', 2);
  insertMajor.run('机械设计制造及其自动化', 'ME01', 3);
  insertClass.run('计科2101', 1, '2026');
  insertClass.run('计科2102', 1, '2026');
  insertClass.run('软件2101', 2, '2026');
  insertClass.run('软件2102', 2, '2026');
  insertClass.run('智能2101', 3, '2026');
  insertClass.run('信安2101', 4, '2026');

  // Seed scoring criteria
  db.prepare('INSERT INTO scoring_criteria (name, criteria_json, is_active, created_by) VALUES (?, ?, ?, ?)').run(
    '2026届毕设评分标准',
    JSON.stringify([
      { name: '选题质量', weight: 0.20, max_score: 100 },
      { name: '研究能力', weight: 0.20, max_score: 100 },
      { name: '论文质量', weight: 0.30, max_score: 100 },
      { name: '答辩表现', weight: 0.30, max_score: 100 },
    ]),
    1, 1
  );

  // Seed homepage articles
  const insertArticle = db.prepare('INSERT INTO homepage_articles (title, content, category, is_published, created_by) VALUES (?, ?, ?, ?, ?)');
  insertArticle.run('关于做好2026届毕业设计（论文）工作的通知', '各学院：根据学校教学工作安排，2026届毕业设计（论文）工作已正式启动...', 'notice', 1, 1);
  insertArticle.run('毕业设计管理系统操作指南', '本系统支持学生、教师、管理员等多种角色协同工作...', 'news', 1, 1);
  insertArticle.run('毕业设计（论文）撰写规范', '毕业论文应包含封面、摘要、目录、正文、参考文献等部分...', 'regulation', 1, 1);
  insertArticle.run('毕业设计论文模板下载', '', 'download', 1, 1);

  // Seed teacher quotas for existing teachers
  const insertQuota = db.prepare('INSERT OR IGNORE INTO teacher_quotas (teacher_id, max_topics, max_students, year, updated_by) VALUES (?, ?, ?, ?, ?)');
  insertQuota.run(2, 5, 8, '2026', 1);
  insertQuota.run(3, 5, 8, '2026', 1);
  insertQuota.run(4, 5, 8, '2026', 1);
  insertQuota.run(5, 5, 8, '2026', 1);
  insertQuota.run(6, 5, 8, '2026', 1);
}

// Seed new tables that were added after initial data migration
function seedNewTables() {
  // Colleges
  const collegeCount = db.prepare('SELECT COUNT(*) as c FROM colleges').get();
  if (collegeCount.c === 0) {
    const insertCollege = db.prepare('INSERT INTO colleges (name, code) VALUES (?, ?)');
    const insertMajor = db.prepare('INSERT INTO majors (name, code, college_id) VALUES (?, ?, ?)');
    const insertClass = db.prepare('INSERT INTO classes (name, major_id, grade) VALUES (?, ?, ?)');
    insertCollege.run('计算机科学与工程学院', 'CS');
    insertCollege.run('电子信息工程学院', 'EE');
    insertCollege.run('机械工程学院', 'ME');
    insertMajor.run('计算机科学与技术', 'CS01', 1);
    insertMajor.run('软件工程', 'CS02', 1);
    insertMajor.run('人工智能', 'CS03', 1);
    insertMajor.run('信息安全', 'CS04', 1);
    insertMajor.run('电子信息工程', 'EE01', 2);
    insertMajor.run('机械设计制造及其自动化', 'ME01', 3);
    insertClass.run('计科2101', 1, '2026');
    insertClass.run('计科2102', 1, '2026');
    insertClass.run('软件2101', 2, '2026');
    insertClass.run('软件2102', 2, '2026');
    insertClass.run('智能2101', 3, '2026');
    insertClass.run('信安2101', 4, '2026');
    console.log('Seeded colleges, majors, classes');
  }

  // Scoring criteria
  const scoringCount = db.prepare('SELECT COUNT(*) as c FROM scoring_criteria').get();
  if (scoringCount.c === 0) {
    db.prepare('INSERT INTO scoring_criteria (name, criteria_json, is_active, created_by) VALUES (?, ?, ?, ?)').run(
      '2026届毕设评分标准',
      JSON.stringify([
        { name: '选题质量', weight: 0.20, max_score: 100 },
        { name: '研究能力', weight: 0.20, max_score: 100 },
        { name: '论文质量', weight: 0.30, max_score: 100 },
        { name: '答辩表现', weight: 0.30, max_score: 100 },
      ]),
      1, 1
    );
    console.log('Seeded scoring criteria');
  }

  // Homepage articles
  const articlesCount = db.prepare('SELECT COUNT(*) as c FROM homepage_articles').get();
  if (articlesCount.c === 0) {
    const insertArticle = db.prepare('INSERT INTO homepage_articles (title, content, category, is_published, created_by) VALUES (?, ?, ?, ?, ?)');
    insertArticle.run('关于做好2026届毕业设计（论文）工作的通知', '各学院：根据学校教学工作安排，2026届毕业设计（论文）工作已正式启动...', 'notice', 1, 1);
    insertArticle.run('毕业设计管理系统操作指南', '本系统支持学生、教师、管理员等多种角色协同工作...', 'news', 1, 1);
    insertArticle.run('毕业设计（论文）撰写规范', '毕业论文应包含封面、摘要、目录、正文、参考文献等部分...', 'regulation', 1, 1);
    insertArticle.run('毕业设计论文模板下载', '', 'download', 1, 1);
    console.log('Seeded homepage articles');
  }

  // Teacher quotas
  const quotaCount = db.prepare('SELECT COUNT(*) as c FROM teacher_quotas').get();
  if (quotaCount.c === 0) {
    const insertQuota = db.prepare('INSERT OR IGNORE INTO teacher_quotas (teacher_id, max_topics, max_students, year, updated_by) VALUES (?, ?, ?, ?, ?)');
    insertQuota.run(2, 5, 8, '2026', 1);
    insertQuota.run(3, 5, 8, '2026', 1);
    insertQuota.run(4, 5, 8, '2026', 1);
    insertQuota.run(5, 5, 8, '2026', 1);
    insertQuota.run(6, 5, 8, '2026', 1);
    console.log('Seeded teacher quotas');
  }
}

export default db;
