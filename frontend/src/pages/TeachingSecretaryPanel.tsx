import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  BarChart3,
  Bell,
  CalendarClock,
  Download,
  FileSpreadsheet,
  History,
  Lock,
  Send,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '../lib/utils';
import { teachingSecretaryApi } from '../services/api';
import type { SecretaryOverview, TimelineNode, User } from '../types';
import * as XLSX from 'xlsx';

type Tab = 'overview' | 'accounts' | 'timeline' | 'grades' | 'reports' | 'exceptions' | 'logs';

const tabs: Array<{ key: Tab; label: string }> = [
  { key: 'overview', label: '全院监控' },
  { key: 'accounts', label: '账号权限' },
  { key: 'timeline', label: '时间节点' },
  { key: 'grades', label: '成绩发布' },
  { key: 'reports', label: '统计导出' },
  { key: 'exceptions', label: '异常处理' },
  { key: 'logs', label: '操作留痕' },
];

const roleOptions = [
  { value: 'student', label: '学生' },
  { value: 'teacher', label: '指导教师' },
  { value: 'reviewer', label: '评阅教师' },
  { value: 'defense_recorder', label: '答辩录入员' },
  { value: 'major_leader', label: '专业负责人' },
  { value: 'teaching_dean', label: '教学院长' },
  { value: 'teaching_secretary', label: '教学秘书' },
];

const exportTypes = [
  { type: 'topics', label: '课题统计表' },
  { type: 'students', label: '学生信息表' },
  { type: 'grades', label: '成绩汇总表' },
  { type: 'excellentTheses', label: '优秀论文表' },
  { type: 'archives', label: '毕设材料归档' },
];

const gradeDataMap = [
  { key: 'excellent', name: '优', color: '#2563eb' },
  { key: 'good', name: '良', color: '#16a34a' },
  { key: 'medium', name: '中', color: '#ca8a04' },
  { key: 'pass', name: '及格', color: '#ea580c' },
  { key: 'fail', name: '不及格', color: '#dc2626' },
];

function roleLabel(role: string) {
  return roleOptions.find((item) => item.value === role)?.label || role;
}

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function TeachingSecretaryPanel() {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<SecretaryOverview | null>(null);
  const [accounts, setAccounts] = useState<User[]>([]);
  const [timeline, setTimeline] = useState<TimelineNode[]>([]);
  const [warnings, setWarnings] = useState<Array<TimelineNode & { daysLeft: number; level: string }>>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [requests, setRequests] = useState<{ gradeAdjustments: any[]; materialChanges: any[]; exceptions: any[] }>({ gradeAdjustments: [], materialChanges: [], exceptions: [] });
  const [logs, setLogs] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [accountForm, setAccountForm] = useState({ username: '', password: '123456', real_name: '', role: 'student', department: '计算机科学与工程学院', student_id: '', phone: '' });
  const [timelineReason, setTimelineReason] = useState('');
  const [exceptionForm, setExceptionForm] = useState({ case_type: '答辩冲突', title: '', description: '', related_student_id: '' });

  const gradeChart = useMemo(() => gradeDataMap.map((item) => ({
    name: item.name,
    value: overview?.gradeDistribution?.[item.key] || 0,
    color: item.color,
  })), [overview]);

  const loadAll = async () => {
    try {
      const calls = [
        teachingSecretaryApi.overview(),
        teachingSecretaryApi.accounts(),
        teachingSecretaryApi.timeline(),
        teachingSecretaryApi.warnings(),
        teachingSecretaryApi.grades(),
        teachingSecretaryApi.requests(),
        teachingSecretaryApi.logs(),
      ];
      const results = await Promise.allSettled(calls);

      if (results[0].status === 'fulfilled') setOverview(results[0].value as SecretaryOverview);
      else console.error('overview failed:', (results[0] as PromiseRejectedResult).reason);
      
      if (results[1].status === 'fulfilled') setAccounts(results[1].value as User[]);
      else console.error('accounts failed:', (results[1] as PromiseRejectedResult).reason);
      
      if (results[2].status === 'fulfilled') setTimeline(results[2].value as TimelineNode[]);
      else console.error('timeline failed:', (results[2] as PromiseRejectedResult).reason);
      
      if (results[3].status === 'fulfilled') setWarnings(results[3].value as any[]);
      else console.error('warnings failed:', (results[3] as PromiseRejectedResult).reason);
      
      if (results[4].status === 'fulfilled') setGrades(results[4].value as any[]);
      else console.error('grades failed:', (results[4] as PromiseRejectedResult).reason);
      
      if (results[5].status === 'fulfilled') setRequests(results[5].value as any);
      else console.error('requests failed:', (results[5] as PromiseRejectedResult).reason);
      
      if (results[6].status === 'fulfilled') setLogs(results[6].value as any[]);
      else console.error('logs failed:', (results[6] as PromiseRejectedResult).reason);

      const firstError = results.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;
      if (firstError) setMessage((firstError as PromiseRejectedResult).reason?.message || '部分数据加载失败');
    } catch (err: any) {
      setMessage(err.message || '加载出错');
    }
  };

  useEffect(() => {
    loadAll().catch((err) => setMessage(err.message));
  }, []);

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await teachingSecretaryApi.createAccount(accountForm as any);
      setMessage('账号已创建');
      setAccountForm({ ...accountForm, username: '', real_name: '', student_id: '', phone: '' });
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const updateAccountStatus = async (user: User, account_status: 'active' | 'inactive' | 'locked') => {
    try {
      await teachingSecretaryApi.updateAccount(user.id, { account_status, locked_reason: account_status === 'locked' ? '教学秘书手动锁定' : '' });
      setMessage(account_status === 'active' ? '账号已激活' : account_status === 'inactive' ? '账号已停用' : '账号已锁定');
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const importSampleAccounts = async () => {
    try {
      const result = await teachingSecretaryApi.importAccounts([
        { username: `student${Date.now().toString().slice(-4)}`, real_name: '批量导入学生', role: 'student', department: '计算机科学与工程学院', password: '123456' },
        { username: `recorder${Date.now().toString().slice(-4)}`, real_name: '答辩录入员', role: 'defense_recorder', department: '计算机科学与工程学院', password: '123456' },
      ]);
      setMessage(`批量导入完成：${result.imported} 个账号`);
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const [parsedAccounts, setParsedAccounts] = useState<Array<Record<string, any>>>([]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      try {
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: '' }) as Array<Record<string, any>>;
        // Map columns heuristically to expected fields
        const mapped = rows.map((r) => ({
          username: r.username || r.账号 || r.工号 || r['User'] || r['用户名'] || r['账号'] || String(r['学号'] || '').trim(),
          real_name: r.real_name || r.姓名 || r['Name'] || r['真实姓名'] || '',
          role: (String(r.role || r.角色 || '').toLowerCase() || 'student'),
          department: r.department || r.学院 || r['Department'] || '',
          student_id: r.student_id || r.学号 || r['Student ID'] || '',
          phone: r.phone || r.电话 || r['Phone'] || '',
          password: r.password || '123456',
        }));
        setParsedAccounts(mapped.filter((m) => m.username && m.real_name));
        setMessage(`解析 ${mapped.length} 行，预览 ${mapped.filter((m) => m.username && m.real_name).length} 条可导入记录。`);
      } catch (err: any) {
        setMessage('解析文件失败：' + err.message);
      }
    };
    reader.readAsArrayBuffer(file);
    // clear input
    e.currentTarget.value = '';
  };

  const confirmImport = async () => {
    if (!parsedAccounts.length) return setMessage('暂无可导入数据');
    try {
      const result = await teachingSecretaryApi.importAccounts(parsedAccounts.map((p) => ({ username: p.username, real_name: p.real_name, role: p.role, department: p.department, student_id: p.student_id, phone: p.phone, password: p.password })));
      setMessage(`已导入 ${result.imported} 个账号`);
      setParsedAccounts([]);
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const updateTimeline = async (node: TimelineNode, field: 'start_date' | 'end_date', value: string) => {
    try {
      await teachingSecretaryApi.updateTimeline(node.id, { ...node, [field]: value, adjustment_reason: timelineReason || '教学秘书调整' });
      setMessage('时间节点已调整并记录留痕');
      await loadAll();
    } catch (err: any) {
      setMessage(err.message);
    }
  };

  const remind = async (nodeName?: string) => {
    try {
      const result = await teachingSecretaryApi.remind({ node_name: nodeName });
      setMessage(`已发送 ${result.reminded} 条催办提醒`);
      await loadAll();
    } catch (err: any) {
      setMessage('催办发送失败: ' + (err.message || '未知错误'));
    }
  };

  const publishGrades = async () => {
    const result = await teachingSecretaryApi.publishAllGrades();
    setMessage(`已发布 ${result.published} 条成绩`);
    // 立即更新本地状态，让界面即时刷新
    setGrades(grades.map(g => ({ ...g, published: 1 })));
    await loadAll();
  };

  const exportReport = async (type: string) => {
    try {
      const blob = await teachingSecretaryApi.exportXlsx(type);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-${new Date().toISOString().slice(0,10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('报表已导出为 Excel (.xlsx)');
    } catch (err: any) {
      // fallback to JSON
      const data = await teachingSecretaryApi.exportRows(type);
      downloadJson(`${type}-${new Date().toISOString().slice(0, 10)}.json`, data.rows);
      setMessage('导出为 Excel 失败，已导出 JSON 作为回退：' + (err.message || '未知错误'));
    }
  };

  const createException = async (e: React.FormEvent) => {
    e.preventDefault();
    await teachingSecretaryApi.createException({
      case_type: exceptionForm.case_type,
      title: exceptionForm.title,
      description: exceptionForm.description,
      related_student_id: exceptionForm.related_student_id ? Number(exceptionForm.related_student_id) : undefined,
    });
    setExceptionForm({ case_type: '答辩冲突', title: '', description: '', related_student_id: '' });
    setMessage('异常问题已登记');
    await loadAll();
  };

  return (
    <div className="max-w-[1440px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      <div className="border-b border-outline-variant pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">教学秘书工作台</h1>
            <p className="text-on-surface-variant max-w-2xl text-sm leading-relaxed">
              面向学院毕设全流程的账号权限、时间节点、进度质量、成绩发布、归档导出与异常协调。
            </p>
          </div>
          <button onClick={() => remind()} className="inline-flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            <Bell className="w-4 h-4" /> 一键批量催办
          </button>
        </div>
      </div>

      {message && (
        <div className="border border-outline-variant bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="flex gap-5 overflow-x-auto border-b border-outline-variant">
        {tabs.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={cn('pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors', tab === item.key ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-on-surface')}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && overview && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
            {[
              { icon: Users, label: '全院学生', value: overview.metrics.totalStudents },
              { icon: ShieldCheck, label: '指导与评阅教师', value: overview.metrics.totalTeachers },
              { icon: UserPlus, label: '已激活账号', value: overview.metrics.activeAccounts },
              { icon: Lock, label: '锁定账号', value: overview.metrics.lockedAccounts },
            ].map((metric) => (
              <div key={metric.label} className="border-l-2 border-primary pl-5 py-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                  <metric.icon className="w-4 h-4 text-primary" /> {metric.label}
                </div>
                <p className="text-4xl font-serif font-bold text-on-surface mt-3">{metric.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-10">
            <section className="border-t border-outline-variant pt-5">
              <h2 className="text-xl font-serif font-bold text-on-surface mb-5">全局进度视图</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.progress}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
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

          <section className="border-t border-outline-variant pt-5">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-4">材料状态监控</h2>
            <div className="overflow-x-auto border border-outline-variant">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">材料</th>
                    <th className="text-left px-4 py-3">提交</th>
                    <th className="text-left px-4 py-3">审核/评价完成</th>
                    <th className="text-left px-4 py-3">待处理</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {overview.materialStatus.map((item) => (
                    <tr key={item.material}>
                      <td className="px-4 py-3 font-medium text-on-surface">{item.material}</td>
                      <td className="px-4 py-3">{item.submitted}</td>
                      <td className="px-4 py-3 text-primary">{item.approved}</td>
                      <td className={cn('px-4 py-3', item.pending > 0 && 'text-tertiary font-medium')}>{item.pending}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'accounts' && (
        <div className="space-y-8">
          <form onSubmit={createAccount} className="border border-outline-variant p-5 bg-surface-container-lowest">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-serif font-bold text-on-surface">本院账号管理</h2>
              <div className="flex items-center gap-2">
                <input id="fileInput" type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{ display: 'none' }} />
                <button type="button" onClick={() => (document.getElementById('fileInput') as HTMLInputElement).click()} className="inline-flex items-center gap-2 px-4 py-2 border border-outline-variant text-sm hover:bg-surface-container">
                  <Upload className="w-4 h-4" /> 选择文件导入
                </button>
                <button type="button" onClick={importSampleAccounts} className="inline-flex items-center gap-2 px-4 py-2 border border-outline-variant text-sm hover:bg-surface-container">
                  <Upload className="w-4 h-4" /> 模拟导入
                </button>
                {parsedAccounts.length > 0 && (
                  <button type="button" onClick={confirmImport} className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm hover:bg-primary-container">
                    导入 {parsedAccounts.length} 条
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <input required placeholder="账号" value={accountForm.username} onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              <input required placeholder="姓名" value={accountForm.real_name} onChange={(e) => setAccountForm({ ...accountForm, real_name: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              <select value={accountForm.role} onChange={(e) => setAccountForm({ ...accountForm, role: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary">
                {roleOptions.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
              </select>
              <input placeholder="学院/专业" value={accountForm.department} onChange={(e) => setAccountForm({ ...accountForm, department: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              <input placeholder="学号/教工号" value={accountForm.student_id} onChange={(e) => setAccountForm({ ...accountForm, student_id: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              <input placeholder="电话" value={accountForm.phone} onChange={(e) => setAccountForm({ ...accountForm, phone: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              <input placeholder="初始密码" value={accountForm.password} onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              <button className="inline-flex items-center justify-center gap-2 bg-primary text-white px-4 py-2 text-sm hover:bg-primary-container"><UserPlus className="w-4 h-4" /> 新增账号</button>
            </div>
          </form>

          <div className="border border-outline-variant overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="text-left px-4 py-3">账号</th>
                  <th className="text-left px-4 py-3">姓名</th>
                  <th className="text-left px-4 py-3">角色</th>
                  <th className="text-left px-4 py-3">院系</th>
                  <th className="text-left px-4 py-3">状态</th>
                  <th className="text-left px-4 py-3">最近使用</th>
                  <th className="text-right px-4 py-3">快速处理</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {accounts.map((account) => (
                  <tr key={account.id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-mono text-xs">{account.username}</td>
                    <td className="px-4 py-3 font-medium">{account.real_name}</td>
                    <td className="px-4 py-3">{roleLabel(account.role)}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{account.department || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={cn('px-2 py-1 text-[10px] font-bold rounded', account.account_status === 'locked' ? 'bg-tertiary/10 text-tertiary' : account.account_status === 'inactive' ? 'bg-outline/10 text-outline' : 'bg-primary/10 text-primary')}>
                        {account.account_status === 'locked' ? '锁定' : account.account_status === 'inactive' ? '停用' : '激活'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">{account.last_login?.slice(0, 19) || '未登录'}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => updateAccountStatus(account, 'active')} className="px-3 py-1 border border-outline-variant hover:bg-surface-container">激活</button>
                        <button onClick={() => updateAccountStatus(account, 'inactive')} className="px-3 py-1 border border-outline-variant hover:bg-surface-container">停用</button>
                        <button onClick={() => updateAccountStatus(account, 'locked')} className="px-3 py-1 border border-outline-variant hover:bg-surface-container">锁定</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_0.65fr] gap-10">
          <section className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h2 className="text-xl font-serif font-bold text-on-surface">全流程时间节点</h2>
              <input value={timelineReason} onChange={(e) => setTimelineReason(e.target.value)} placeholder="本次调整原因" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary md:w-72" />
            </div>
            <div className="border border-outline-variant overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="text-left px-4 py-3">节点</th>
                    <th className="text-left px-4 py-3">开始</th>
                    <th className="text-left px-4 py-3">结束</th>
                    <th className="text-left px-4 py-3">调整范围</th>
                    <th className="text-left px-4 py-3">留痕</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {timeline.map((node) => (
                    <tr key={node.id}>
                      <td className="px-4 py-3 font-medium">{node.node_name}</td>
                      <td className="px-4 py-3"><input type="date" value={node.start_date} onChange={(e) => updateTimeline(node, 'start_date', e.target.value)} className="bg-transparent border-b border-outline-variant py-1" /></td>
                      <td className="px-4 py-3"><input type="date" value={node.end_date} onChange={(e) => updateTimeline(node, 'end_date', e.target.value)} className="bg-transparent border-b border-outline-variant py-1" /></td>
                      <td className="px-4 py-3 text-on-surface-variant">{node.scope_type === 'college' ? '全院' : node.scope_value || node.scope_type}</td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{node.adjustment_reason || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="border-t border-outline-variant pt-5">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-4">节点预警</h2>
            <div className="space-y-3">
              {warnings.length === 0 && <p className="text-sm text-on-surface-variant">暂无逾期或即将逾期节点。</p>}
              {warnings.map((warning) => (
                <div key={warning.id} className="border-l-2 border-tertiary pl-4 py-3 bg-surface-container-lowest">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-tertiary" />
                      <span className="font-medium text-on-surface">{warning.node_name}</span>
                    </div>
                    <button onClick={() => remind(warning.node_name)} className="p-1 text-primary hover:bg-surface-container" title="催办"><Send className="w-4 h-4" /></button>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-2">{warning.daysLeft < 0 ? `已逾期 ${Math.abs(warning.daysLeft)} 天` : `${warning.daysLeft} 天后截止`}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'grades' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-on-surface">成绩汇总与发布</h2>
            <button onClick={publishGrades} className="inline-flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm hover:bg-primary-container"><ShieldCheck className="w-4 h-4" /> 一键发布全院成绩</button>
          </div>
          <div className="border border-outline-variant overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th className="text-left px-4 py-3">学生</th>
                  <th className="text-left px-4 py-3">论文题目</th>
                  <th className="text-left px-4 py-3">指导评分</th>
                  <th className="text-left px-4 py-3">评阅评分</th>
                  <th className="text-left px-4 py-3">答辩评分</th>
                  <th className="text-left px-4 py-3">最终成绩</th>
                  <th className="text-left px-4 py-3">发布</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {grades.map((grade) => (
                  <tr key={grade.id}>
                    <td className="px-4 py-3 font-medium">{grade.student_name}</td>
                    <td className="px-4 py-3 max-w-md truncate">{grade.title}</td>
                    <td className="px-4 py-3">{grade.guide_score}</td>
                    <td className="px-4 py-3">{grade.review_score}</td>
                    <td className="px-4 py-3">{grade.defense_score}</td>
                    <td className="px-4 py-3 text-primary font-bold">{grade.weighted_score} / {grade.weighted_grade}</td>
                    <td className="px-4 py-3">{grade.published ? '已发布' : '未发布'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reports' && overview && (
        <div className="space-y-10">
          <section className="border-t border-outline-variant pt-5">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">教师工作量统计</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={overview.teacherWorkload}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="real_name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="student_count" name="指导学生数" stroke="#2563eb" strokeWidth={2} />
                  <Line type="monotone" dataKey="evaluation_rate" name="评价完成率" stroke="#16a34a" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="border-t border-outline-variant pt-5">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-5">批量导出</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
              {exportTypes.map((item) => (
                <button key={item.type} onClick={() => exportReport(item.type)} className="flex items-center justify-between border border-outline-variant px-4 py-4 hover:bg-surface-container text-left">
                  <span className="text-sm font-medium">{item.label}</span>
                  <Download className="w-4 h-4 text-primary" />
                </button>
              ))}
            </div>
          </section>

          <section className="border-t border-outline-variant pt-5">
            <h2 className="text-xl font-serif font-bold text-on-surface mb-4">论文抽检任务</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {overview.inspectionTasks.map((task) => (
                <div key={task.id} className="border border-outline-variant p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium text-on-surface">{task.title}</p>
                      <p className="text-xs text-on-surface-variant mt-1">{task.student_name} · 查重率 {task.plagiarism_rate}%</p>
                    </div>
                    <FileSpreadsheet className="w-5 h-5 text-primary" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'exceptions' && (
        <div className="grid grid-cols-1 xl:grid-cols-[0.8fr_1.2fr] gap-10">
          <form onSubmit={createException} className="border border-outline-variant p-5 space-y-4">
            <h2 className="text-xl font-serif font-bold text-on-surface">特殊情况与异常处理</h2>
            <select value={exceptionForm.case_type} onChange={(e) => setExceptionForm({ ...exceptionForm, case_type: e.target.value })} className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary">
              <option>课题调整</option>
              <option>指导教师调整</option>
              <option>团队调整</option>
              <option>材料修改审批</option>
              <option>答辩冲突</option>
              <option>材料丢失</option>
            </select>
            <input required placeholder="问题标题" value={exceptionForm.title} onChange={(e) => setExceptionForm({ ...exceptionForm, title: e.target.value })} className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <input placeholder="关联学生 ID" value={exceptionForm.related_student_id} onChange={(e) => setExceptionForm({ ...exceptionForm, related_student_id: e.target.value })} className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <textarea placeholder="处理说明" value={exceptionForm.description} onChange={(e) => setExceptionForm({ ...exceptionForm, description: e.target.value })} className="w-full min-h-28 bg-surface border border-outline-variant p-3 text-sm focus:outline-none focus:border-primary" />
            <button className="inline-flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm hover:bg-primary-container"><AlertTriangle className="w-4 h-4" /> 登记并流转</button>
          </form>

          <section className="space-y-5">
            <h2 className="text-xl font-serif font-bold text-on-surface">待处理事项</h2>
            {[...requests.materialChanges, ...requests.exceptions, ...requests.gradeAdjustments].slice(0, 12).map((item, index) => (
              <div key={`${item.id}-${index}`} className="border-l-2 border-primary pl-4 py-3 bg-surface-container-lowest">
                <p className="font-medium text-on-surface">{item.title || item.material_type || '成绩调整申请'}</p>
                <p className="text-xs text-on-surface-variant mt-1">{item.student_name || '未关联学生'} · {item.status || 'pending'} · {item.created_at?.slice(0, 10)}</p>
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'logs' && (
        <div className="border border-outline-variant overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th className="text-left px-4 py-3">时间</th>
                <th className="text-left px-4 py-3">操作人</th>
                <th className="text-left px-4 py-3">动作</th>
                <th className="text-left px-4 py-3">对象</th>
                <th className="text-left px-4 py-3">详情</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 text-xs text-on-surface-variant">{log.created_at?.slice(0, 19)}</td>
                  <td className="px-4 py-3">{log.operator_name || '-'}</td>
                  <td className="px-4 py-3 font-medium">{log.action}</td>
                  <td className="px-4 py-3">{log.target_type} #{log.target_id}</td>
                  <td className="px-4 py-3 text-on-surface-variant">{log.detail || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!logs.length && (
            <div className="py-12 text-center text-sm text-on-surface-variant">
              <History className="w-6 h-6 mx-auto mb-2 text-outline" /> 暂无操作记录
            </div>
          )}
        </div>
      )}
    </div>
  );
}
