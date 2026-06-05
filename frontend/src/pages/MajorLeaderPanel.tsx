import React, { useState, useEffect } from 'react';
import { Users, CheckSquare, BookOpen, FileText, Award, AlertTriangle, Download, Calendar, ClipboardList, TrendingUp, History, Shield, Edit2, Trash2, Eye, CheckCircle, XCircle, Clock, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { topicsApi } from '../services/api';
import type { Topic } from '../types';

const tabs = [
  { key: 'overview', label: '专业全景' },
  { key: 'topicReview', label: '课题审核' },
  { key: 'taskBook', label: '任务书管理' },
  { key: 'evaluation', label: '过程评价' },
  { key: 'thesisReview', label: '论文评阅' },
  { key: 'defense', label: '答辩管理' },
  { key: 'progress', label: '进度监控' },
  { key: 'archives', label: '材料归档' },
];

export function MajorLeaderPanel() {
  const [tab, setTab] = useState('overview');
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'topic' | 'taskBook' | 'evaluation' | 'thesis'>('topic');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTopics = async () => {
    setLoading(true);
    try {
      const res = await topicsApi.list({ status: 'pending' });
      const formattedTopics = res.topics.map(t => ({
        id: t.id,
        title: t.title,
        type: t.type || '教师申报',
        applicant: t.teacher_name || '未知',
        status: t.status === 'pending' ? '待审核' : t.status === 'approved' ? '已通过' : '已驳回',
        reason: t.reject_reason || '待审核',
        description: t.description,
        field: t.field,
        max_students: t.max_students,
      }));
      setTopics(formattedTopics);
    } catch (err: any) {
      setMessage('获取课题列表失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  // 模拟数据
  const mockOverview = {
    totalStudents: 50,
    selectedStudents: 48,
    openingCompleted: 42,
    midtermCompleted: 38,
    thesisSubmitted: 35,
    defenseCompleted: 30,
    goodRate: 85,
    excellentCount: 8,
    warningCount: 3,
    progressByStage: [
      { name: '选题', value: 96 },
      { name: '开题', value: 84 },
      { name: '中期', value: 76 },
      { name: '论文', value: 70 },
      { name: '答辩', value: 60 },
    ],
    gradeDistribution: { excellent: 8, good: 28, medium: 10, pass: 3, fail: 1 },
  };

  const mockTopics = [
    { id: 1, title: '基于深度学习的图像识别系统研究', type: '教师申报', applicant: '王教授', status: '待审核', reason: '选题贴合实际，技术可行' },
    { id: 2, title: '区块链技术在供应链金融中的应用', type: '学生自报', applicant: '李同学', status: '待审核', reason: '工作量合理，难度适中' },
    { id: 3, title: '基于物联网的智能环境监测系统设计', type: '教师申报', applicant: '张教授', status: '已通过', reason: '技术方案完善' },
    { id: 4, title: '人工智能在医疗诊断中的应用研究', type: '团队课题', applicant: '刘老师', status: '已驳回', reason: '内容较陈旧' },
    { id: 5, title: '大数据分析平台设计与实现', type: '教师申报', applicant: '陈教授', status: '待审核', reason: '难度适中' },
  ];

  const mockTaskBooks = [
    { id: 1, student: '张三', topic: '基于深度学习的图像识别系统研究', teacher: '王教授', status: '待审核', workload: '均衡', schedule: '合理' },
    { id: 2, student: '李四', topic: '区块链技术在供应链金融中的应用', teacher: '李教授', status: '已通过', workload: '均衡', schedule: '合理' },
    { id: 3, student: '王五', topic: '基于物联网的智能环境监测系统', teacher: '张教授', status: '待修改', workload: '偏轻', schedule: '合理' },
  ];

  const mockEvaluations = {
    opening: [
      { id: 1, student: '张三', topic: '基于深度学习的图像识别', mainReviewer: '李教授', reviewer: '王教授', status: '已完成', score: 92, comment: '开题报告完整，研究方案可行' },
      { id: 2, student: '李四', topic: '区块链技术应用研究', mainReviewer: '张教授', reviewer: '刘教授', status: '已完成', score: 88, comment: '研究内容充实，目标明确' },
      { id: 3, student: '王五', topic: '智能环境监测系统', mainReviewer: '陈教授', reviewer: '赵教授', status: '待评价', score: null, comment: '' },
    ],
    midterm: [
      { id: 1, student: '张三', topic: '基于深度学习的图像识别', reviewer: '李教授', status: '已完成', score: 85, comment: '进度良好，成果显著' },
      { id: 2, student: '李四', topic: '区块链技术应用研究', reviewer: '张教授', status: '待评价', score: null, comment: '' },
    ],
  };

  const mockThesisReviews = [
    { id: 1, student: '张三', topic: '基于深度学习的图像识别系统', teacher: '王教授', reviewer: '李教授', status: '已完成', score: 90, comment: '论文质量优秀' },
    { id: 2, student: '李四', topic: '区块链技术应用研究', teacher: '李教授', reviewer: '张教授', status: '待评阅', score: null, comment: '' },
    { id: 3, student: '王五', topic: '智能环境监测系统', teacher: '张教授', reviewer: '', status: '待分配', score: null, comment: '' },
  ];

  const mockDefenseGroups = [
    { id: 1, name: '第一组', chair: '王教授', members: ['李教授', '张教授'], recorder: '赵老师', studentCount: 15, date: '2026-06-10', status: '未开始' },
    { id: 2, name: '第二组', chair: '刘教授', members: ['陈教授', '周教授'], recorder: '孙老师', studentCount: 13, date: '2026-06-11', status: '未开始' },
  ];

  const mockStudentProgress = [
    { id: 1, name: '张三', topic: '基于深度学习的图像识别', stage: '论文', progress: 90, teacher: '王教授', status: '正常' },
    { id: 2, name: '李四', topic: '区块链技术应用研究', stage: '论文', progress: 75, teacher: '李教授', status: '正常' },
    { id: 3, name: '王五', topic: '智能环境监测系统', stage: '中期', progress: 60, teacher: '张教授', status: '滞后' },
    { id: 4, name: '赵六', topic: '大数据分析平台', stage: '开题', progress: 85, teacher: '陈教授', status: '正常' },
  ];

  const mockArchives = [
    { id: 1, year: '2025', studentCount: 48, topicCount: 45, fileCount: 192 },
    { id: 2, year: '2024', studentCount: 45, topicCount: 43, fileCount: 180 },
    { id: 3, year: '2023', studentCount: 42, topicCount: 40, fileCount: 168 },
  ];

  const mockExceptions = [
    { id: 1, type: '课题调整', applicant: '王五', content: '申请更换课题指导教师', date: '2026-05-20', status: '待审批' },
    { id: 2, type: '材料修改', applicant: '赵六', content: '申请修改开题报告', date: '2026-05-18', status: '已批准' },
  ];

  const [overview, setOverview] = useState(mockOverview);
  const [taskBooks, setTaskBooks] = useState(mockTaskBooks);
  const [evaluations, setEvaluations] = useState(mockEvaluations);
  const [thesisReviews, setThesisReviews] = useState(mockThesisReviews);
  const [defenseGroups, setDefenseGroups] = useState(mockDefenseGroups);
  const [studentProgress, setStudentProgress] = useState(mockStudentProgress);
  const [archives, setArchives] = useState(mockArchives);
  const [exceptions, setExceptions] = useState(mockExceptions);

  const approveTopic = async (topicId: number, approved: boolean) => {
    try {
      await topicsApi.review(topicId, { status: approved ? 'approved' : 'rejected' });
      setTopics(prev => prev.map(t => 
        t.id === topicId ? { ...t, status: approved ? '已通过' : '已驳回' } : t
      ));
      setMessage(approved ? '课题已通过审核' : '课题已驳回');
    } catch (err: any) {
      setMessage('审核失败: ' + err.message);
    }
  };

  const approveTaskBook = (id: number, approved: boolean) => {
    setTaskBooks(prev => prev.map(t => 
      t.id === id ? { ...t, status: approved ? '已通过' : '待修改' } : t
    ));
    setMessage(approved ? '任务书已通过审核' : '任务书需要修改');
  };

  const approveException = (id: number, approved: boolean) => {
    setExceptions(prev => prev.map(e => 
      e.id === id ? { ...e, status: approved ? '已批准' : '已驳回' } : e
    ));
    setMessage(approved ? '异常申请已批准' : '异常申请已驳回');
  };

  const confirmMatching = (id: number) => {
    setTopics(prev => prev.map(t => 
      t.id === id ? { ...t, status: '已确认' } : t
    ));
    setMessage('双选结果已确认');
  };

  const approveTaskBookChange = (id: number, approved: boolean) => {
    setTaskBooks(prev => prev.map(t => 
      t.id === id ? { ...t, status: approved ? '已通过' : '已驳回' } : t
    ));
    setMessage(approved ? '任务书修改申请已批准' : '任务书修改申请已驳回');
  };

  const assignReviewer = (id: number) => {
    setThesisReviews(prev => prev.map(r => 
      r.id === id ? { ...r, reviewer: '分配中...', status: '待评阅' } : r
    ));
    setMessage('正在分配评阅教师...');
    setTimeout(() => {
      setThesisReviews(prev => prev.map(r => 
        r.id === id ? { ...r, reviewer: '赵教授', status: '待评阅' } : r
      ));
      setMessage('评阅教师已分配');
    }, 500);
  };

  const remindReviewer = (id: number) => {
    setMessage('已发送催办通知');
  };

  const viewReviewResult = (id: number) => {
    const result = thesisReviews.find(r => r.id === id);
    if (result) {
      setMessage(`查看评阅结果：${result.student} - ${result.score}分`);
    }
  };

  const viewArchive = (year: string) => {
    setMessage(`查看${year}年度归档材料`);
  };

  const exportArchive = (year: string) => {
    setMessage(`${year}年度归档材料导出中...`);
    setTimeout(() => {
      setMessage(`${year}年度归档材料已导出`);
    }, 500);
  };

  const submitRecommendation = (id: number) => {
    setMessage('评优推荐已提交教学院长审核');
  };

  const viewTopicDetail = (topic: any) => {
    setSelectedItem(topic);
    setModalType('topic');
    setShowModal(true);
  };

  const viewTaskBookDetail = (taskBook: any) => {
    setSelectedItem(taskBook);
    setModalType('taskBook');
    setShowModal(true);
  };

  const viewEvaluationDetail = (evaluation: any) => {
    setSelectedItem(evaluation);
    setModalType('evaluation');
    setShowModal(true);
  };

  const viewThesisDetail = (thesis: any) => {
    setSelectedItem(thesis);
    setModalType('thesis');
    setShowModal(true);
  };

  const downloadJson = (filename: string, data: any[]) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('报表已导出成功');
  };

  const exportReport = (type: string) => {
    const exportData: Record<string, any[]> = {
      topics: topics,
      taskBooks: taskBooks,
      evaluations: [...evaluations.opening, ...evaluations.midterm],
      thesisReviews: thesisReviews,
    };
    downloadJson(`${type}-${new Date().toISOString().slice(0, 10)}.json`, exportData[type] || []);
  };

  return (
    <>
      <div className="max-w-[1440px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
        <div className="border-b border-outline-variant pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">专业负责人工作台</h1>
            <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
              管理本专业毕业设计全流程，包括课题审核、任务书管理、过程评价、论文评阅和答辩组织。
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div className="bg-surface-container-low border border-outline-variant px-5 py-3 text-sm text-on-surface-variant flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-outline hover:text-on-surface">×</button>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-colors",
              tab === t.key ? "text-primary border-b-2 border-primary" : "text-outline hover:text-on-surface"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 专业全景 */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <button onClick={() => {
                setSelectedItem({ title: '测试课题', type: '教师申报', applicant: '王教授', reason: '测试', status: '待审核' });
                setModalType('topic');
                setShowModal(true);
              }} className="px-4 py-2 bg-primary text-white text-sm mb-4">测试模态框</button>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: '专业学生', value: overview.totalStudents, icon: Users },
                  { label: '已选题', value: overview.selectedStudents, icon: CheckSquare },
                  { label: '已开题', value: overview.openingCompleted, icon: BookOpen },
                  { label: '已中期', value: overview.midtermCompleted, icon: FileText },
                  { label: '已提交论文', value: overview.thesisSubmitted, icon: FileText },
                  { label: '已答辩', value: overview.defenseCompleted, icon: Award },
                ].map((stat, i) => (
                  <div key={i} className="border-l-4 border-primary pl-4 py-3">
                    <div className="flex items-center gap-2 mb-1">
                      <stat.icon className="w-4 h-4 text-primary" />
                      <span className="text-xs text-on-surface-variant">{stat.label}</span>
                    </div>
                    <p className="text-2xl font-bold text-on-surface">{stat.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <h2 className="text-lg font-serif font-bold text-on-surface mb-4">进度概览</h2>
              <div className="space-y-3">
                {overview.progressByStage.map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-on-surface-variant">{item.name}</span>
                      <span className="font-medium text-on-surface">{item.value}%</span>
                    </div>
                    <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <h2 className="text-lg font-serif font-bold text-on-surface mb-4">成绩分布</h2>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { label: '优秀', value: overview.gradeDistribution.excellent, color: 'bg-amber-500' },
                  { label: '良好', value: overview.gradeDistribution.good, color: 'bg-primary' },
                  { label: '中等', value: overview.gradeDistribution.medium, color: 'bg-blue-500' },
                  { label: '及格', value: overview.gradeDistribution.pass, color: 'bg-green-500' },
                  { label: '不及格', value: overview.gradeDistribution.fail, color: 'bg-error' },
                ].map((item, i) => (
                  <div key={i} className="text-center p-3 border border-outline-variant rounded">
                    <div className={`w-full ${item.color} rounded mb-2`} style={{ height: `${item.value * 4}px` }} />
                    <p className="text-sm font-bold text-on-surface">{item.value}</p>
                    <p className="text-xs text-on-surface-variant">{item.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <h2 className="text-lg font-serif font-bold text-on-surface mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-tertiary" /> 风险预警
              </h2>
              {overview.warningCount > 0 ? (
                <div className="space-y-3">
                  {[
                    { type: '进度滞后', count: 2, description: '部分学生进度明显滞后' },
                    { type: '质量偏低', count: 1, description: '论文质量需要关注' },
                  ].map((risk, i) => (
                    <div key={i} className="border-l-2 border-tertiary pl-4 py-2 bg-surface-container-low">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-on-surface">{risk.type}</span>
                        <span className="text-xs text-tertiary font-bold">{risk.count} 项</span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1">{risk.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-on-surface-variant">暂无风险预警</p>
              )}
            </section>
          </div>
        </div>
      )}

      {/* 课题审核 */}
      {tab === 'topicReview' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">待审核课题</h2>
            {loading ? (
              <div className="py-12 text-center text-on-surface-variant">加载中...</div>
            ) : topics.length === 0 ? (
              <div className="py-12 text-center text-on-surface-variant">暂无待审核课题</div>
            ) : (
              <div className="overflow-x-auto border border-outline-variant">
                <table className="w-full text-sm">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th className="text-left px-4 py-3">课题名称</th>
                      <th className="text-left px-4 py-3">申报类型</th>
                      <th className="text-left px-4 py-3">申报人</th>
                      <th className="text-left px-4 py-3">审核意见</th>
                      <th className="text-left px-4 py-3">状态</th>
                      <th className="text-left px-4 py-3">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/30">
                    {topics.map((topic) => (
                    <tr key={topic.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{topic.title}</td>
                      <td className="px-4 py-3">{topic.type}</td>
                      <td className="px-4 py-3">{topic.applicant}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant max-w-xs">{topic.reason}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          topic.status === '已通过' ? 'bg-primary/10 text-primary' :
                          topic.status === '已驳回' ? 'bg-error/10 text-error' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {topic.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => viewTopicDetail(topic)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container flex items-center gap-1">
                          <Eye className="w-3 h-3" /> 详情
                        </button>
                        {topic.status === '待审核' && (
                          <>
                            <button onClick={() => approveTopic(topic.id, true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">通过</button>
                            <button onClick={() => approveTopic(topic.id, false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                          </>
                        )}
                        {topic.status !== '待审核' && (
                          <button className="px-3 py-1 text-xs text-on-surface-variant">已处理</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">双选结果审核</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">导师</th>
                    <th className="text-left px-4 py-3">匹配状态</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {[
                    { id: 1, student: '张三', topic: '基于深度学习的图像识别', teacher: '王教授', status: '已确认' },
                    { id: 2, student: '李四', topic: '区块链技术应用研究', teacher: '李教授', status: '已确认' },
                    { id: 3, student: '王五', topic: '智能环境监测系统', teacher: '张教授', status: '待确认' },
                  ].map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.teacher}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已确认' ? 'bg-primary/10 text-primary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {item.status === '待确认' && (
                          <button onClick={() => confirmMatching(item.id)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">确认</button>
                        )}
                        {item.status === '已确认' && (
                          <button className="px-3 py-1 text-xs text-on-surface-variant">已确认</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 任务书管理 */}
      {tab === 'taskBook' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">任务书审核</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">指导教师</th>
                    <th className="text-left px-4 py-3">工作量评估</th>
                    <th className="text-left px-4 py-3">进度安排</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {taskBooks.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.teacher}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.workload === '均衡' ? 'bg-primary/10 text-primary' :
                          'bg-tertiary/10 text-tertiary'
                        )}>
                          {item.workload}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.schedule === '合理' ? 'bg-primary/10 text-primary' :
                          'bg-tertiary/10 text-tertiary'
                        )}>
                          {item.schedule}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已通过' ? 'bg-primary/10 text-primary' :
                          item.status === '待修改' ? 'bg-tertiary/10 text-tertiary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => viewTaskBookDetail(item)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container flex items-center gap-1">
                          <Eye className="w-3 h-3" /> 详情
                        </button>
                        {item.status === '待审核' && (
                          <>
                            <button onClick={() => approveTaskBook(item.id, true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">通过</button>
                            <button onClick={() => approveTaskBook(item.id, false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">要求修改</button>
                          </>
                        )}
                        {item.status !== '待审核' && (
                          <button className="px-3 py-1 text-xs text-on-surface-variant">已处理</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">任务书修改申请</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">修改原因</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {[
                    { id: 1, student: '王五', topic: '智能环境监测系统', reason: '任务量需要调整', status: '待审批' },
                  ].map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{item.reason}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 text-xs rounded bg-surface-container-high text-on-surface-variant">
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => approveTaskBookChange(item.id, true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">批准</button>
                        <button onClick={() => approveTaskBookChange(item.id, false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 过程评价 */}
      {tab === 'evaluation' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">开题评价管理</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">主评教师</th>
                    <th className="text-left px-4 py-3">复核教师</th>
                    <th className="text-left px-4 py-3">成绩</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">评语</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {evaluations.opening.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.mainReviewer}</td>
                      <td className="px-4 py-3">{item.reviewer}</td>
                      <td className="px-4 py-3">{item.score || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已完成' ? 'bg-primary/10 text-primary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant max-w-xs">{item.comment || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">中期评价管理</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">评价教师</th>
                    <th className="text-left px-4 py-3">成绩</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">评语</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {evaluations.midterm.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.reviewer}</td>
                      <td className="px-4 py-3">{item.score || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已完成' ? 'bg-primary/10 text-primary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant max-w-xs">{item.comment || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 论文评阅 */}
      {tab === 'thesisReview' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">评阅分配</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">指导教师</th>
                    <th className="text-left px-4 py-3">评阅教师</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {thesisReviews.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.teacher}</td>
                      <td className="px-4 py-3">{item.reviewer || '待分配'}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已完成' ? 'bg-primary/10 text-primary' :
                          item.status === '待评阅' ? 'bg-tertiary/10 text-tertiary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {item.status === '待分配' && (
                          <button onClick={() => assignReviewer(item.id)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">分配评阅教师</button>
                        )}
                        {item.status === '待评阅' && (
                          <button onClick={() => remindReviewer(item.id)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">催办</button>
                        )}
                        {item.status === '已完成' && (
                          <button onClick={() => viewReviewResult(item.id)} className="px-3 py-1 text-xs text-on-surface-variant">查看结果</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">评阅结果审核</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">评阅教师</th>
                    <th className="text-left px-4 py-3">评阅分数</th>
                    <th className="text-left px-4 py-3">评阅意见</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {thesisReviews.filter(r => r.status === '已完成').map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.reviewer}</td>
                      <td className="px-4 py-3 font-bold text-primary">{item.score}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant max-w-xs">{item.comment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 答辩管理 */}
      {tab === 'defense' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">答辩组管理</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">答辩组</th>
                    <th className="text-left px-4 py-3">主席</th>
                    <th className="text-left px-4 py-3">委员</th>
                    <th className="text-left px-4 py-3">录入员</th>
                    <th className="text-left px-4 py-3">学生数</th>
                    <th className="text-left px-4 py-3">答辩日期</th>
                    <th className="text-left px-4 py-3">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {defenseGroups.map((group) => (
                    <tr key={group.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{group.name}</td>
                      <td className="px-4 py-3">{group.chair}</td>
                      <td className="px-4 py-3 text-xs">{group.members.join(', ')}</td>
                      <td className="px-4 py-3">{group.recorder}</td>
                      <td className="px-4 py-3">{group.studentCount}</td>
                      <td className="px-4 py-3">{group.date}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          group.status === '已完成' ? 'bg-primary/10 text-primary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {group.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">答辩安排</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { time: '09:00-12:00', room: '教学楼A301', group: '第一组', students: '张三, 李四, 王五' },
                { time: '14:00-17:00', room: '教学楼A302', group: '第一组', students: '赵六, 钱七, 孙八' },
                { time: '09:00-12:00', room: '教学楼B201', group: '第二组', students: '周九, 吴十' },
              ].map((item, i) => (
                <div key={i} className="border border-outline-variant p-4 bg-surface-container-lowest">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-medium text-on-surface">{item.group}</span>
                    <span className="text-xs text-on-surface-variant">{item.room}</span>
                  </div>
                  <div className="text-sm text-primary mb-2">{item.time}</div>
                  <div className="text-xs text-on-surface-variant">{item.students}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 进度监控 */}
      {tab === 'progress' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">学生进度监控</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">指导教师</th>
                    <th className="text-left px-4 py-3">当前阶段</th>
                    <th className="text-left px-4 py-3">进度</th>
                    <th className="text-left px-4 py-3">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {studentProgress.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.name}</td>
                      <td className="px-4 py-3">{item.topic}</td>
                      <td className="px-4 py-3">{item.teacher}</td>
                      <td className="px-4 py-3">{item.stage}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-surface-container-high rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                'h-full rounded-full',
                                item.progress >= 80 ? 'bg-primary' : item.progress >= 60 ? 'bg-tertiary' : 'bg-error'
                              )}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{item.progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '正常' ? 'bg-primary/10 text-primary' :
                          'bg-error/10 text-error'
                        )}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">教师指导监控</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">教师</th>
                    <th className="text-left px-4 py-3">指导学生数</th>
                    <th className="text-left px-4 py-3">开题完成率</th>
                    <th className="text-left px-4 py-3">中期完成率</th>
                    <th className="text-left px-4 py-3">平均成绩</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {[
                    { teacher: '王教授', students: 8, openingRate: 100, midtermRate: 100, avgScore: 90 },
                    { teacher: '李教授', students: 6, openingRate: 100, midtermRate: 83, avgScore: 85 },
                    { teacher: '张教授', students: 7, openingRate: 100, midtermRate: 71, avgScore: 82 },
                  ].map((item, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.teacher}</td>
                      <td className="px-4 py-3">{item.students}</td>
                      <td className="px-4 py-3">{item.openingRate}%</td>
                      <td className="px-4 py-3">{item.midtermRate}%</td>
                      <td className="px-4 py-3 font-bold text-primary">{item.avgScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 材料归档 */}
      {tab === 'archives' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <button onClick={() => exportReport('topics')} className="flex items-center gap-2 px-4 py-2 border border-outline-variant text-sm hover:bg-surface-container">
              <Download className="w-4 h-4" /> 导出课题数据
            </button>
            <button onClick={() => exportReport('taskBooks')} className="flex items-center gap-2 px-4 py-2 border border-outline-variant text-sm hover:bg-surface-container">
              <Download className="w-4 h-4" /> 导出任务书数据
            </button>
          </div>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">历年归档查询</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">年度</th>
                    <th className="text-left px-4 py-3">学生数</th>
                    <th className="text-left px-4 py-3">课题数</th>
                    <th className="text-left px-4 py-3">归档文件数</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {archives.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.year}</td>
                      <td className="px-4 py-3">{item.studentCount}</td>
                      <td className="px-4 py-3">{item.topicCount}</td>
                      <td className="px-4 py-3">{item.fileCount}</td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => viewArchive(item.year)} className="px-3 py-1 text-xs text-primary hover:bg-primary/10">查看</button>
                        <button onClick={() => exportArchive(item.year)} className="px-3 py-1 text-xs text-on-surface-variant hover:bg-surface-container">导出</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">特殊情况处理</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">类型</th>
                    <th className="text-left px-4 py-3">申请人</th>
                    <th className="text-left px-4 py-3">内容</th>
                    <th className="text-left px-4 py-3">日期</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {exceptions.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{item.type}</td>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.applicant}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant max-w-xs">{item.content}</td>
                      <td className="px-4 py-3">{item.date}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已批准' ? 'bg-primary/10 text-primary' :
                          item.status === '已驳回' ? 'bg-error/10 text-error' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        {item.status === '待审批' && (
                          <>
                            <button onClick={() => approveException(item.id, true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">批准</button>
                            <button onClick={() => approveException(item.id, false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                          </>
                        )}
                        {item.status !== '待审批' && (
                          <button className="px-3 py-1 text-xs text-on-surface-variant">已处理</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-lg font-serif font-bold text-on-surface mb-5">评优推荐</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">类型</th>
                    <th className="text-left px-4 py-3">姓名</th>
                    <th className="text-left px-4 py-3">推荐理由</th>
                    <th className="text-left px-4 py-3">状态</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {[
                    { id: 1, type: '优秀毕设', name: '张三', reason: '研究方法创新，论文质量优秀', status: '待提交' },
                    { id: 2, type: '优秀教师', name: '王教授', reason: '指导认真，学生成绩优秀', status: '待提交' },
                  ].map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{item.type}</td>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.name}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{item.reason}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'px-2 py-1 text-xs rounded',
                          item.status === '已提交' ? 'bg-primary/10 text-primary' :
                          'bg-surface-container-high text-on-surface-variant'
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {item.status === '待提交' && (
                          <button onClick={() => submitRecommendation(item.id)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">提交审核</button>
                        )}
                        {item.status === '已提交' && (
                          <button className="px-3 py-1 text-xs text-on-surface-variant">已提交</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
    {showModal && selectedItem && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b border-outline-variant">
            <h3 className="text-lg font-serif font-bold text-on-surface">
              {modalType === 'topic' ? '课题详情' : 
               modalType === 'taskBook' ? '任务书详情' :
               modalType === 'evaluation' ? '评价详情' : '论文详情'}
            </h3>
            <button onClick={() => setShowModal(false)} className="text-outline hover:text-on-surface text-2xl">×</button>
          </div>
          
          <div className="p-6 space-y-4">
            {modalType === 'topic' && (
              <>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">课题名称</label>
                  <p className="text-on-surface font-medium">{selectedItem.title}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">申报类型</label>
                    <p className="text-on-surface">{selectedItem.type}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">申报人</label>
                    <p className="text-on-surface">{selectedItem.applicant}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">审核意见</label>
                  <p className="text-on-surface">{selectedItem.reason}</p>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">课题状态</label>
                  <span className={cn(
                    'px-2 py-1 text-xs rounded',
                    selectedItem.status === '已通过' ? 'bg-primary/10 text-primary' :
                    selectedItem.status === '已驳回' ? 'bg-error/10 text-error' :
                    'bg-surface-container-high text-on-surface-variant'
                  )}>
                    {selectedItem.status}
                  </span>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">课题简介</label>
                  <p className="text-on-surface text-sm leading-relaxed">
                    本课题旨在研究和探索相关领域的前沿技术，通过理论分析和实践验证，提出创新性的解决方案。课题具有较高的理论价值和实际应用意义，能够培养学生的科研能力和创新思维。
                  </p>
                </div>
              </>
            )}

            {modalType === 'taskBook' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">学生</label>
                    <p className="text-on-surface font-medium">{selectedItem.student}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">指导教师</label>
                    <p className="text-on-surface">{selectedItem.teacher}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">课题名称</label>
                  <p className="text-on-surface">{selectedItem.topic}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">工作量评估</label>
                    <span className={cn(
                      'px-2 py-1 text-xs rounded',
                      selectedItem.workload === '均衡' ? 'bg-primary/10 text-primary' :
                      'bg-tertiary/10 text-tertiary'
                    )}>
                      {selectedItem.workload}
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">进度安排</label>
                    <span className={cn(
                      'px-2 py-1 text-xs rounded',
                      selectedItem.schedule === '合理' ? 'bg-primary/10 text-primary' :
                      'bg-tertiary/10 text-tertiary'
                    )}>
                      {selectedItem.schedule}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">任务要求</label>
                  <p className="text-on-surface text-sm leading-relaxed">
                    1. 完成课题相关文献综述和理论研究；<br/>
                    2. 设计并实现核心算法或系统；<br/>
                    3. 进行实验验证和结果分析；<br/>
                    4. 撰写毕业论文，确保学术规范。
                  </p>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">成果要求</label>
                  <p className="text-on-surface text-sm leading-relaxed">
                    完成符合要求的毕业论文一篇，以及相关的源代码、实验数据和演示文档。
                  </p>
                </div>
              </>
            )}

            {modalType === 'evaluation' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">学生</label>
                    <p className="text-on-surface font-medium">{selectedItem.student}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">课题</label>
                    <p className="text-on-surface">{selectedItem.topic}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">评价教师</label>
                    <p className="text-on-surface">{selectedItem.reviewer || selectedItem.mainReviewer}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">评价成绩</label>
                    <p className="text-on-surface font-bold text-primary">{selectedItem.score || '待评价'}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">评价状态</label>
                  <span className={cn(
                    'px-2 py-1 text-xs rounded',
                    selectedItem.status === '已完成' ? 'bg-primary/10 text-primary' :
                    'bg-surface-container-high text-on-surface-variant'
                  )}>
                    {selectedItem.status}
                  </span>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">评价评语</label>
                  <p className="text-on-surface text-sm leading-relaxed">{selectedItem.comment || '暂无评语'}</p>
                </div>
              </>
            )}

            {modalType === 'thesis' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">学生</label>
                    <p className="text-on-surface font-medium">{selectedItem.student}</p>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-variant mb-1">指导教师</label>
                    <p className="text-on-surface">{selectedItem.teacher}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">课题名称</label>
                  <p className="text-on-surface">{selectedItem.topic}</p>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">评阅教师</label>
                  <p className="text-on-surface">{selectedItem.reviewer || '待分配'}</p>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-variant mb-1">评阅状态</label>
                  <span className={cn(
                    'px-2 py-1 text-xs rounded',
                    selectedItem.status === '已完成' ? 'bg-primary/10 text-primary' :
                    selectedItem.status === '待评阅' ? 'bg-tertiary/10 text-tertiary' :
                    'bg-surface-container-high text-on-surface-variant'
                  )}>
                    {selectedItem.status}
                  </span>
                </div>
                {selectedItem.score && (
                  <>
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">评阅分数</label>
                      <p className="text-on-surface font-bold text-primary text-xl">{selectedItem.score}</p>
                    </div>
                    <div>
                      <label className="block text-xs text-on-surface-variant mb-1">评阅意见</label>
                      <p className="text-on-surface text-sm leading-relaxed">{selectedItem.comment}</p>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          <div className="p-4 border-t border-outline-variant flex justify-end">
            <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-primary text-white text-sm hover:bg-primary-container">
              关闭
            </button>
          </div>
        </div>
      </div>
    )}
      </>
  );
}
