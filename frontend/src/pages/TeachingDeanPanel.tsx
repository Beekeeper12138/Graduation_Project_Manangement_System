import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckSquare,
  Download,
  FileSpreadsheet,
  History,
  ShieldCheck,
  TrendingUp,
  Users,
  GraduationCap,
  BookOpen,
  Clock,
  Award,
  FileCheck,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts';
import { cn } from '../lib/utils';
import { teachingDeanApi } from '../services/api';
import * as XLSX from 'xlsx';

type Tab = 'overview' | 'topicReview' | 'progressQuality' | 'defenseSupervision' | 'excellentReview' | 'statistics' | 'archive' | 'exceptions';

const tabs: Array<{ key: Tab; label: string }> = [
  { key: 'overview', label: '全院监控' },
  { key: 'topicReview', label: '课题终审' },
  { key: 'progressQuality', label: '进度质量' },
  { key: 'defenseSupervision', label: '答辩监督' },
  { key: 'excellentReview', label: '评优审核' },
  { key: 'statistics', label: '统计分析' },
  { key: 'archive', label: '归档查询' },
  { key: 'exceptions', label: '异常处理' },
];

const gradeDataMap = [
  { key: 'excellent', name: '优', color: '#2563eb' },
  { key: 'good', name: '良', color: '#16a34a' },
  { key: 'medium', name: '中', color: '#ca8a04' },
  { key: 'pass', name: '及格', color: '#ea580c' },
  { key: 'fail', name: '不及格', color: '#dc2626' },
];

const exportTypes = [
  { type: 'workSummary', label: '工作总结' },
  { type: 'qualityAnalysis', label: '质量分析报告' },
  { type: 'statistics', label: '统计报表' },
];

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function TeachingDeanPanel() {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [topics, setTopics] = useState<any[]>([]);
  const [progress, setProgress] = useState<any[]>([]);
  const [defense, setDefense] = useState<any>(null);
  const [excellent, setExcellent] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [archives, setArchives] = useState<any[]>([]);
  const [exceptions, setExceptions] = useState<any[]>([]);
  const [message, setMessage] = useState('');

  const gradeChart = useMemo(() => gradeDataMap.map((item) => ({
    name: item.name,
    value: overview?.gradeDistribution?.[item.key] || 0,
    color: item.color,
  })), [overview]);

  const loadAll = async () => {
    try {
      const calls = [
        teachingDeanApi.overview(),
        teachingDeanApi.topics(),
        teachingDeanApi.progress(),
        teachingDeanApi.defense(),
        teachingDeanApi.excellent(),
        teachingDeanApi.statistics(),
        teachingDeanApi.archives(),
        teachingDeanApi.exceptions(),
      ];
      const results = await Promise.allSettled(calls);

      if (results[0].status === 'fulfilled') setOverview(results[0].value);
      if (results[1].status === 'fulfilled') setTopics(results[1].value);
      if (results[2].status === 'fulfilled') setProgress(results[2].value);
      if (results[3].status === 'fulfilled') setDefense(results[3].value);
      if (results[4].status === 'fulfilled') setExcellent(results[4].value);
      if (results[5].status === 'fulfilled') setStatistics(results[5].value);
      if (results[6].status === 'fulfilled') setArchives(results[6].value);
      if (results[7].status === 'fulfilled') setExceptions(results[7].value);

      const firstError = results.find((r) => r.status === 'rejected');
      if (firstError) setMessage('部分数据加载失败');
    } catch (err: any) {
      setMessage(err.message || '加载出错');
    }
  };

  useEffect(() => {
    loadAll().catch((err) => setMessage(err.message));
  }, []);

  const approveTopic = async (topicId: number, approved: boolean) => {
    try {
      await teachingDeanApi.approveTopic(topicId, { approved });
      setMessage(approved ? '课题已终审发布' : '课题已驳回');
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const approveExcellent = async (id: number, type: 'thesis' | 'teacher', approved: boolean) => {
    try {
      await teachingDeanApi.approveExcellent(id, { type, approved });
      setMessage(approved ? '已通过评优审核' : '已驳回评优申请');
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const handleException = async (id: number, action: 'approve' | 'reject') => {
    try {
      await teachingDeanApi.handleException(id, { action });
      setMessage(action === 'approve' ? '异常申请已批准' : '异常申请已驳回');
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const exportReport = async (type: string) => {
    try {
      const blob = await teachingDeanApi.exportXlsx(type);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('报表已导出为 Excel (.xlsx)');
    } catch (err: any) {
      const data = await teachingDeanApi.exportRows(type);
      downloadJson(`${type}-${new Date().toISOString().slice(0, 10)}.json`, data.rows);
      setMessage('导出为 Excel 失败，已导出 JSON 作为回退');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      <div className="border-b border-outline-variant pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">教学院长工作台</h1>
            <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
              面向全院毕业设计的顶层审批、全局监控、质量把控与决策支持。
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

      {tab === 'overview' && overview && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-8">
            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: '全院学生', value: overview.totalStudents, icon: Users },
                  { label: '已选题', value: overview.selectedStudents, icon: CheckSquare },
                  { label: '已开题', value: overview.openingCompleted, icon: BookOpen },
                  { label: '已答辩', value: overview.defenseCompleted, icon: GraduationCap },
                ].map((stat, i) => (
                  <div key={i} className="border-l-4 border-primary pl-4 py-2">
                    <p className="text-sm text-on-surface-variant">{stat.label}</p>
                    <p className="text-3xl font-serif text-on-surface mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="border-t border-outline-variant pt-5">
              <h2 className="text-xl font-serif font-bold text-on-surface mb-5">全院进度视图</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={overview.progressByStage}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Line type="monotone" dataKey="value" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="border-t border-outline-variant pt-5">
              <h2 className="text-xl font-serif font-bold text-on-surface mb-5">质量统计</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={gradeChart} dataKey="value" nameKey="name" innerRadius={52} outerRadius={92} paddingAngle={3}>
                      {gradeChart.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <p className="text-sm text-on-surface-variant">优良率：<span className="text-primary font-bold">{overview.goodRate}%</span></p>
            </section>
          </div>

          <div className="space-y-6">
            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <h2 className="text-xl font-serif font-bold text-on-surface mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-tertiary" /> 风险预警
              </h2>
              <div className="space-y-3">
                {overview.risks && overview.risks.length > 0 ? overview.risks.map((risk: any, i: number) => (
                  <div key={i} className="border-l-2 border-tertiary pl-4 py-3 bg-surface-container-low">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-on-surface">{risk.type}</span>
                      <span className="text-xs text-tertiary font-bold">{risk.count} 项</span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1">{risk.description}</p>
                  </div>
                )) : <p className="text-sm text-on-surface-variant">暂无风险预警</p>}
              </div>
            </section>

            <section className="border border-outline-variant p-6 bg-surface-container-lowest">
              <h2 className="text-xl font-serif font-bold text-on-surface mb-4">角色工作监督</h2>
              <div className="overflow-x-auto border border-outline-variant">
                <table className="w-full text-sm">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th className="text-left px-4 py-3">角色</th>
                      <th className="text-left px-4 py-3">完成数</th>
                      <th className="text-left px-4 py-3">待处理</th>
                      <th className="text-left px-4 py-3">完成率</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/30">
                    {overview.roleSupervision && overview.roleSupervision.map((item: any, i: number) => (
                      <tr key={i}>
                        <td className="px-4 py-3 font-medium text-on-surface">{item.role}</td>
                        <td className="px-4 py-3">{item.completed}</td>
                        <td className="px-4 py-3">{item.pending}</td>
                        <td className="px-4 py-3">
                          <span className={cn(item.rate < 80 ? 'text-tertiary' : 'text-primary', 'font-bold')}>{item.rate}%</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === 'topicReview' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">待终审课题</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">课题名称</th>
                    <th className="text-left px-4 py-3">申报人</th>
                    <th className="text-left px-4 py-3">类型</th>
                    <th className="text-left px-4 py-3">专业负责人审核</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {topics.length > 0 ? topics.map((topic) => (
                    <tr key={topic.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{topic.title}</td>
                      <td className="px-4 py-3">{topic.applicant}</td>
                      <td className="px-4 py-3">{topic.type}</td>
                      <td className="px-4 py-3">
                        <span className={topic.majorApproved ? 'text-primary' : 'text-outline'}>
                          {topic.majorApproved ? '已通过' : '待审核'}
                        </span>
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => approveTopic(topic.id, true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">通过</button>
                        <button onClick={() => approveTopic(topic.id, false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无需终审课题</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'progressQuality' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">各专业进度详情</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">专业</th>
                    <th className="text-left px-4 py-3">选题</th>
                    <th className="text-left px-4 py-3">开题</th>
                    <th className="text-left px-4 py-3">中期</th>
                    <th className="text-left px-4 py-3">论文</th>
                    <th className="text-left px-4 py-3">答辩</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {progress.length > 0 ? progress.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.major}</td>
                      <td className="px-4 py-3">{item.selection}%</td>
                      <td className="px-4 py-3">{item.opening}%</td>
                      <td className="px-4 py-3">{item.midterm}%</td>
                      <td className="px-4 py-3">{item.thesis}%</td>
                      <td className="px-4 py-3">{item.defense}%</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无数据</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'defenseSupervision' && defense && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">答辩分组情况</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">分组</th>
                    <th className="text-left px-4 py-3">组长</th>
                    <th className="text-left px-4 py-3">学生数</th>
                    <th className="text-left px-4 py-3">答辩时间</th>
                    <th className="text-left px-4 py-3">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {defense.groups && defense.groups.length > 0 ? defense.groups.map((group: any) => (
                    <tr key={group.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{group.name}</td>
                      <td className="px-4 py-3">{group.leader}</td>
                      <td className="px-4 py-3">{group.studentCount}</td>
                      <td className="px-4 py-3">{group.date}</td>
                      <td className="px-4 py-3">
                        <span className={group.completed ? 'text-primary' : 'text-outline'}>
                          {group.completed ? '已完成' : '进行中'}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无答辩分组</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">答辩成绩分布</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">专业</th>
                    <th className="text-left px-4 py-3">优秀</th>
                    <th className="text-left px-4 py-3">良好</th>
                    <th className="text-left px-4 py-3">中等</th>
                    <th className="text-left px-4 py-3">及格</th>
                    <th className="text-left px-4 py-3">不及格</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {defense.gradeByMajor && defense.gradeByMajor.length > 0 ? defense.gradeByMajor.map((item: any, i: number) => (
                    <tr key={i}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.major}</td>
                      <td className="px-4 py-3">{item.excellent}</td>
                      <td className="px-4 py-3">{item.good}</td>
                      <td className="px-4 py-3">{item.medium}</td>
                      <td className="px-4 py-3">{item.pass}</td>
                      <td className="px-4 py-3">{item.fail}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={6} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无数据</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'excellentReview' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">优秀毕业设计推荐</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">学生</th>
                    <th className="text-left px-4 py-3">课题</th>
                    <th className="text-left px-4 py-3">成绩</th>
                    <th className="text-left px-4 py-3">推荐理由</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {excellent.filter(e => e.type === 'thesis').length > 0 ? excellent.filter(e => e.type === 'thesis').map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.student}</td>
                      <td className="px-4 py-3">{item.title}</td>
                      <td className="px-4 py-3">{item.grade}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{item.reason}</td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => approveExcellent(item.id, 'thesis', true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">通过</button>
                        <button onClick={() => approveExcellent(item.id, 'thesis', false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无数优秀毕设推荐</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">优秀指导教师推荐</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">教师</th>
                    <th className="text-left px-4 py-3">指导学生数</th>
                    <th className="text-left px-4 py-3">优良率</th>
                    <th className="text-left px-4 py-3">推荐理由</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {excellent.filter(e => e.type === 'teacher').length > 0 ? excellent.filter(e => e.type === 'teacher').map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.teacher}</td>
                      <td className="px-4 py-3">{item.studentCount}</td>
                      <td className="px-4 py-3">{item.goodRate}%</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{item.reason}</td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => approveExcellent(item.id, 'teacher', true)} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">通过</button>
                        <button onClick={() => approveExcellent(item.id, 'teacher', false)} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无数优秀教师推荐</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'statistics' && statistics && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            {exportTypes.map((type) => (
              <button key={type.type} onClick={() => exportReport(type.type)} className="flex items-center gap-2 px-4 py-2 border border-outline-variant text-sm hover:bg-surface-container">
                <Download className="w-4 h-4" /> {type.label}
              </button>
            ))}
          </div>

          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">教师工作量统计</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">教师</th>
                    <th className="text-left px-4 py-3">指导学生</th>
                    <th className="text-left px-4 py-3">评阅数</th>
                    <th className="text-left px-4 py-3">答辩数</th>
                    <th className="text-left px-4 py-3">总工作量</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {statistics.teacherWorkload && statistics.teacherWorkload.length > 0 ? statistics.teacherWorkload.map((item: any, i: number) => (
                    <tr key={i}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.teacher}</td>
                      <td className="px-4 py-3">{item.supervise}</td>
                      <td className="px-4 py-3">{item.review}</td>
                      <td className="px-4 py-3">{item.defense}</td>
                      <td className="px-4 py-3 font-bold text-primary">{item.total}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无数据</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'archive' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">历年归档查询</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">年度</th>
                    <th className="text-left px-4 py-3">学生数</th>
                    <th className="text-left px-4 py-3">课题数</th>
                    <th className="text-left px-4 py-3">优良率</th>
                    <th className="text-left px-4 py-3">工作总结</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {archives.length > 0 ? archives.map((archive) => (
                    <tr key={archive.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{archive.year}</td>
                      <td className="px-4 py-3">{archive.studentCount}</td>
                      <td className="px-4 py-3">{archive.topicCount}</td>
                      <td className="px-4 py-3">{archive.goodRate}%</td>
                      <td className="px-4 py-3">
                        <button onClick={() => exportReport(`summary-${archive.year}`)} className="text-primary hover:underline text-xs">
                          <FileCheck className="w-4 h-4 inline mr-1" /> 查看/下载
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无归档数据</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'exceptions' && (
        <div className="space-y-6">
          <section className="border border-outline-variant p-6 bg-surface-container-lowest">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">重大异常审批</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">类型</th>
                    <th className="text-left px-4 py-3">申请人</th>
                    <th className="text-left px-4 py-3">内容</th>
                    <th className="text-left px-4 py-3">申请时间</th>
                    <th className="text-left px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {exceptions.length > 0 ? exceptions.map((exc) => (
                    <tr key={exc.id}>
                      <td className="px-4 py-3 font-medium text-on-surface">{exc.type}</td>
                      <td className="px-4 py-3">{exc.applicant}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{exc.content}</td>
                      <td className="px-4 py-3">{exc.date}</td>
                      <td className="px-4 py-3 flex gap-2">
                        <button onClick={() => handleException(exc.id, 'approve')} className="px-3 py-1 bg-primary text-white text-xs hover:bg-primary-container">批准</button>
                        <button onClick={() => handleException(exc.id, 'reject')} className="px-3 py-1 border border-outline-variant text-xs hover:bg-surface-container">驳回</button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="px-4 py-8 text-center text-on-surface-variant text-sm">暂无异常审批</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
