import { Router } from 'express';
import { authRequired, requireRole } from '../middleware/auth.js';

const router = Router();
const deanRoles = requireRole('admin', 'dept_head', 'teaching_dean');

router.use(authRequired, deanRoles);

router.get('/overview', (req, res) => {
  res.json({
    totalStudents: 150,
    selectedStudents: 142,
    openingCompleted: 130,
    defenseCompleted: 95,
    progressByStage: [
      { name: '选题', value: 95 },
      { name: '开题', value: 87 },
      { name: '中期', value: 78 },
      { name: '论文', value: 72 },
      { name: '答辩', value: 63 },
    ],
    gradeDistribution: { excellent: 25, good: 85, medium: 30, pass: 8, fail: 2 },
    goodRate: 73,
    risks: [
      { type: '进度滞后', count: 22, description: '约15%学生进度明显滞后于计划' },
      { type: '质量偏低', count: 12, description: '部分学生论文质量需要重点关注' },
      { type: '逾期未完成', count: 5, description: '少量学生可能无法按期完成' },
    ],
    roleSupervision: [
      { role: '专业负责人', completed: 6, pending: 2, rate: 75 },
      { role: '教学秘书', completed: 15, pending: 1, rate: 94 },
      { role: '指导教师', completed: 120, pending: 8, rate: 94 },
      { role: '评阅教师', completed: 95, pending: 25, rate: 79 },
    ],
  });
});

router.get('/topics', (req, res) => {
  res.json([
    { id: 1, title: '基于深度学习的图像识别系统研究', type: '教师申报', applicant: '王教授', majorApproved: '已通过' },
    { id: 2, title: '区块链技术在供应链金融中的应用', type: '学生自报', applicant: '李同学', majorApproved: '已通过' },
    { id: 3, title: '基于物联网的智能环境监测系统设计', type: '教师申报', applicant: '张教授', majorApproved: '已通过' },
    { id: 4, title: '人工智能在医疗诊断中的应用研究', type: '团队课题', applicant: '刘老师', majorApproved: '已通过' },
  ]);
});

router.post('/topics/:id/approve', (req, res) => {
  const { approved } = req.body;
  res.json({ success: true, approved });
});

router.get('/progress', (req, res) => {
  res.json([
    { id: 1, major: '计算机科学', selection: 95, opening: 88, midterm: 80, thesis: 72, defense: 65 },
    { id: 2, major: '软件工程', selection: 92, opening: 85, midterm: 78, thesis: 70, defense: 62 },
    { id: 3, major: '信息安全', selection: 90, opening: 82, midterm: 75, thesis: 68, defense: 60 },
    { id: 4, major: '人工智能', selection: 98, opening: 92, midterm: 85, thesis: 80, defense: 75 },
  ]);
});

router.get('/defense', (req, res) => {
  res.json({
    groups: [
      { id: 1, name: '计算机科学一组', leader: '张教授', studentCount: 12, date: '2026-06-05', completed: true },
      { id: 2, name: '计算机科学二组', leader: '李教授', studentCount: 10, date: '2026-06-06', completed: false },
      { id: 3, name: '软件工程一组', leader: '王教授', studentCount: 11, date: '2026-06-07', completed: false },
    ],
    gradeByMajor: [
      { major: '计算机科学', excellent: 5, good: 8, medium: 6, pass: 3, fail: 1 },
      { major: '软件工程', excellent: 4, good: 9, medium: 7, pass: 4, fail: 0 },
      { major: '信息安全', excellent: 3, good: 6, medium: 5, pass: 2, fail: 0 },
      { major: '人工智能', excellent: 6, good: 10, medium: 5, pass: 2, fail: 0 },
    ],
  });
});

router.get('/excellent', (req, res) => {
  res.json([
    { id: 1, type: 'thesis', student: '张三', title: '基于深度学习的图像识别系统研究', grade: '95', reason: '研究方法创新，论文质量优秀' },
    { id: 2, type: 'thesis', student: '李四', title: '区块链技术在供应链金融中的应用', grade: '92', reason: '实用性强，成果突出' },
    { id: 3, type: 'teacher', teacher: '王教授', studentCount: 12, goodRate: 92, reason: '指导认真，学生成绩优秀' },
    { id: 4, type: 'teacher', teacher: '李教授', studentCount: 10, goodRate: 88, reason: '责任心强，指导效果显著' },
  ]);
});

router.post('/excellent/:id/approve', (req, res) => {
  const { type, approved } = req.body;
  res.json({ success: true, approved, type });
});

router.get('/statistics', (req, res) => {
  res.json({
    teacherWorkload: [
      { id: 1, real_name: '王教授', department: '计算机科学', supervise: 12, review: 8, defense: 6, total: 26 },
      { id: 2, real_name: '李教授', department: '软件工程', supervise: 10, review: 10, defense: 8, total: 28 },
      { id: 3, real_name: '张教授', department: '信息安全', supervise: 8, review: 12, defense: 6, total: 26 },
    ],
  });
});

router.get('/archives', (req, res) => {
  res.json([
    { id: 1, year: '2025', studentCount: 150, topicCount: 145, goodRate: 88 },
    { id: 2, year: '2024', studentCount: 140, topicCount: 138, goodRate: 85 },
    { id: 3, year: '2023', studentCount: 135, topicCount: 132, goodRate: 82 },
  ]);
});

router.get('/exceptions', (req, res) => {
  res.json([
    { id: 1, type: '课题重大调整', applicant: '王教授', content: '因研究方向变化，需调整课题题目和研究内容', date: '2026-05-15' },
    { id: 2, type: '成绩重大变更', applicant: '李同学', content: '因答辩评分争议，申请重新评分', date: '2026-05-20' },
    { id: 3, type: '答辩重评', applicant: '张同学', content: '因特殊情况申请重新答辩', date: '2026-05-25' },
  ]);
});

router.post('/exceptions/:id/handle', (req, res) => {
  const { action } = req.body;
  res.json({ success: true, action });
});

router.get('/exports/:type', (req, res) => {
  const type = req.params.type;
  const dataMap = {
    workSummary: [
      { major: '计算机科学', students: 50, topics: 48, excellent: 8, good: 35, medium: 6, pass: 1, fail: 0 },
      { major: '软件工程', students: 45, topics: 43, excellent: 6, good: 32, medium: 6, pass: 1, fail: 0 },
    ],
    qualityAnalysis: [
      { indicator: '开题评价优良率', value: 88, target: 85, status: 'ok' },
      { indicator: '中期评价优良率', value: 85, target: 85, status: 'ok' },
      { indicator: '论文质量优良率', value: 82, target: 85, status: 'warning' },
      { indicator: '答辩成绩优良率', value: 86, target: 85, status: 'ok' },
    ],
    statistics: [
      { student_name: '张三', total_score: 95, major: '计算机科学' },
      { student_name: '李四', total_score: 92, major: '软件工程' },
    ],
  };
  
  if (!dataMap[type] && !type.startsWith('summary-')) return res.status(404).json({ error: '不支持的导出类型' });
  
  const rows = type.startsWith('summary-') ? [
    { year: type.split('-')[1], summary: `年度工作总结 - 毕业设计完成情况报告`, status: 'completed' }
  ] : dataMap[type] || [];

  res.json({ type, generated_at: new Date().toISOString(), rows });
});

export default router;
