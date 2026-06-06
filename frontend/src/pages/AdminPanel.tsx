import React, { useEffect, useState } from 'react';
import {
  Users, Plus, Trash2, Edit3, Shield, BarChart3, UserPlus, X, Building2,
  BookOpen, GraduationCap, Settings, Clock, Globe, Award, FileSpreadsheet,
  Download, Archive, AlertCircle, CheckCircle, Lock, Unlock, UserCheck,
  Upload, RefreshCw, ChevronDown, ChevronRight, Save, Search, Filter
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import {
  collegesApi, scoringApi, homepageApi, excellentApi,
  samplingApi, exportsApi, adminApi
} from '../services/api';
import type { User as UserType, College, ScoringCriteria, HomepageArticle, ExcellentRecommendation, SamplingAssignment, TeacherQuota } from '../types';

const API_BASE = '/api';

type AdminTab = 'users' | 'colleges' | 'quotas' | 'scoring' | 'deadlines' | 'homepage' | 'excellent' | 'process-stats' | 'workflow' | 'exports' | 'archives' | 'special-cases';

export function AdminPanel() {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState<AdminTab>('users');
  const [message, setMessage] = useState('');

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      <div className="border-b border-outline-variant pb-6">
        <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">系统管理</h1>
        <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
          管理系统用户、学院专业、评分标准、首页内容、论文评优及数据导出。
        </p>
      </div>

      {message && (
        <div className="p-4 bg-surface-container border border-outline-variant text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* Tab 导航 */}
      <div className="flex flex-wrap gap-1 border-b border-outline-variant">
        {([
          ['users', '用户管理', Users],
          ['colleges', '学院/专业/班级', Building2],
          ['quotas', '教师限额', UserCheck],
          ['scoring', '评分指标', Settings],
          ['deadlines', '截止日期', Clock],
          ['homepage', '首页管理', Globe],
          ['excellent', '论文评优', Award],
          ['process-stats', '过程统计', BarChart3],
          ['workflow', '流程管理', RefreshCw],
          ['exports', '表格导出', FileSpreadsheet],
          ['archives', '历史归档', Archive],
          ['special-cases', '特殊情况', AlertCircle],
        ] as [AdminTab, string, React.FC<{ className?: string }>][]).map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
              tab === key ? "text-primary border-primary" : "text-on-surface-variant border-transparent hover:text-on-surface"
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab 内容 */}
      {tab === 'users' && <UserManagementTab />}
      {tab === 'colleges' && <CollegeManagementTab />}
      {tab === 'quotas' && <TeacherQuotaTab />}
      {tab === 'scoring' && <ScoringConfigTab />}
      {tab === 'deadlines' && <DeadlineSettingsTab />}
      {tab === 'homepage' && <HomepageManagerTab />}
      {tab === 'excellent' && <ExcellentManagementTab />}
      {tab === 'process-stats' && <ProcessStatsTab />}
      {tab === 'workflow' && <WorkflowTab />}
      {tab === 'exports' && <ExportsTab />}
      {tab === 'archives' && <ArchivesTab />}
      {tab === 'special-cases' && <SpecialCasesTab />}
    </div>
  );
}

// ==================== 1. 用户管理 ====================
function UserManagementTab() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [form, setForm] = useState({
    username: '', password: '', real_name: '', role: 'student', department: '', student_id: '', phone: ''
  });

  const token = localStorage.getItem('token');
  const headers = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/users`, { headers: headers() });
      const data = await res.json();
      if (res.ok) setUsers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter(u => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (search && !u.real_name?.includes(search) && !u.username?.includes(search) && !u.department?.includes(search)) return false;
    return true;
  });

  const resetForm = () => {
    setForm({ username: '', password: '', real_name: '', role: 'student', department: '', student_id: '', phone: '' });
    setEditingUser(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    const isEdit = !!editingUser;
    try {
      const url = isEdit ? `${API_BASE}/admin/users/${editingUser.id}` : `${API_BASE}/admin/users`;
      const method = isEdit ? 'PUT' : 'POST';
      const body: any = isEdit ? {} : { ...form };
      if (isEdit) {
        if (form.real_name) body.real_name = form.real_name;
        if (form.role) body.role = form.role;
        if (form.department !== undefined) body.department = form.department;
        if (form.student_id !== undefined) body.student_id = form.student_id;
        if (form.phone !== undefined) body.phone = form.phone;
        if (form.password) body.password = form.password;
      }
      const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage(isEdit ? '用户更新成功' : '用户创建成功');
      resetForm();
      fetchUsers();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除此用户吗？')) return;
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE', headers: headers() });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage('用户已删除');
      fetchUsers();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}/status`, {
        method: 'PUT', headers: headers(), body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage(data.message);
      fetchUsers();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleBatchStatus = async (status: string) => {
    if (selectedIds.size === 0) { setMessage('请先选择用户'); return; }
    try {
      const res = await fetch(`${API_BASE}/admin/users/batch-status`, {
        method: 'POST', headers: headers(), body: JSON.stringify({ ids: Array.from(selectedIds), status }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage(data.message);
      setSelectedIds(new Set());
      fetchUsers();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleRoleAssign = async (id: number, role: string) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}/role`, {
        method: 'PUT', headers: headers(), body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage(data.message);
      fetchUsers();
    } catch (err: any) { setMessage(err.message); }
  };

  const startEdit = (u: UserType) => {
    setEditingUser(u);
    setForm({
      username: u.username, password: '', real_name: u.real_name || '',
      role: u.role, department: u.department || '', student_id: u.student_id || '', phone: u.phone || '',
    });
    setShowForm(true);
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(u => u.id)));
    }
  };

  const roleLabel = (r: string) => {
    const map: Record<string, string> = {
      admin: '管理员', teacher: '教师', student: '学生', dept_head: '系负责人',
      reviewer: '评阅人', teaching_secretary: '教学秘书', teaching_dean: '教学院长',
      major_leader: '专业负责人', defense_recorder: '答辩录入员',
    };
    return map[r] || r;
  };

  const roleColor = (r: string) => {
    switch (r) {
      case 'admin': return 'bg-tertiary/10 text-tertiary';
      case 'teacher': return 'bg-primary/10 text-primary';
      case 'student': return 'bg-secondary/10 text-secondary';
      default: return 'bg-surface-container text-on-surface-variant';
    }
  };

  const statusColor = (s?: string) => {
    switch (s) {
      case 'active': return 'text-success';
      case 'inactive': return 'text-on-surface-variant';
      case 'locked': return 'text-error';
      default: return 'text-on-surface-variant';
    }
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* 工具栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              placeholder="搜索姓名/账号..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-surface border-b border-outline-variant text-sm focus:outline-none focus:border-primary w-48"
            />
          </div>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="bg-surface border-b border-outline-variant text-sm py-1.5 px-2 focus:outline-none focus:border-primary"
          >
            <option value="all">全部角色</option>
            <option value="student">学生</option>
            <option value="teacher">教师</option>
            <option value="admin">管理员</option>
          </select>
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant">已选 {selectedIds.size} 人</span>
              <button onClick={() => handleBatchStatus('active')} className="text-xs px-2 py-1 bg-success/10 text-success hover:bg-success/20">批量激活</button>
              <button onClick={() => handleBatchStatus('locked')} className="text-xs px-2 py-1 bg-error/10 text-error hover:bg-error/20">批量锁定</button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              try {
                const blob = await adminApi.exportUsers();
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = 'users.xlsx'; a.click();
                URL.revokeObjectURL(url);
              } catch (err: any) { setMessage(err.message); }
            }}
            className="flex items-center gap-1.5 px-4 py-1.5 border border-outline-variant text-sm text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <Download className="w-4 h-4" /> 导出
          </button>
          <button
            onClick={() => { resetForm(); setShowForm(!showForm); }}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors"
          >
            <UserPlus className="w-4 h-4" /> 添加用户
          </button>
        </div>
      </div>

      {/* 创建/编辑表单 */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 border border-outline-variant bg-surface-container-lowest space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-serif font-bold text-on-surface">
              {editingUser ? '编辑用户' : '创建用户'}
            </h3>
            <button type="button" onClick={resetForm} className="text-outline hover:text-on-surface">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-on-surface-variant">账号 *</label>
              <input required disabled={!!editingUser} value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary disabled:opacity-50" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">密码 {editingUser ? '(留空不修改)' : '*'}</label>
              <input type="password" required={!editingUser} value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary"
                placeholder={editingUser ? '留空则不改密码' : ''} />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">姓名 *</label>
              <input required value={form.real_name}
                onChange={e => setForm({ ...form, real_name: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">角色</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary">
                <option value="student">学生</option>
                <option value="teacher">教师</option>
                <option value="dept_head">系负责人</option>
                <option value="admin">管理员</option>
                <option value="reviewer">评阅人</option>
                <option value="teaching_secretary">教学秘书</option>
                <option value="teaching_dean">教学院长</option>
                <option value="major_leader">专业负责人</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">院系</label>
              <input value={form.department}
                onChange={e => setForm({ ...form, department: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">学号/教工号</label>
              <input value={form.student_id}
                onChange={e => setForm({ ...form, student_id: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">电话</label>
              <input value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-outline-variant px-0 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
          </div>
          <button type="submit" className="px-6 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            {editingUser ? '保存修改' : '创建用户'}
          </button>
        </form>
      )}

      {/* 用户表格 */}
      <div className="border border-outline-variant overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="text-left px-3 py-3 w-8">
                  <input type="checkbox" checked={selectedIds.size === filtered.length && filtered.length > 0}
                    onChange={toggleAll} className="rounded" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">ID</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">账号</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">姓名</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">角色</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">院系</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学/教工号</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">创建时间</th>
                <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="p-12 text-center text-on-surface-variant text-sm">暂无用户数据</td></tr>
              ) : (
                filtered.map(u => (
                  <tr key={u.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selectedIds.has(u.id)} onChange={() => toggleSelect(u.id)} className="rounded" />
                    </td>
                    <td className="px-4 py-3 font-mono text-outline text-xs">{u.id}</td>
                    <td className="px-4 py-3 font-medium text-on-surface">{u.username}</td>
                    <td className="px-4 py-3 text-on-surface">{u.real_name}</td>
                    <td className="px-4 py-3">
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 uppercase rounded", roleColor(u.role))}>
                        {roleLabel(u.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-on-surface-variant">{u.department || '-'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-on-surface-variant">{u.student_id || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs", statusColor(u.account_status))}>
                        {u.account_status === 'active' ? '正常' : u.account_status === 'inactive' ? '停用' : u.account_status === 'locked' ? '锁定' : '正常'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">{u.created_at?.slice(0, 10)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-0.5 flex-wrap">
                        <button onClick={() => startEdit(u)} className="p-1.5 text-outline hover:text-primary transition-colors" title="编辑">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {u.account_status !== 'active' ? (
                          <button onClick={() => handleStatusChange(u.id, 'active')} className="p-1.5 text-outline hover:text-success transition-colors" title="激活">
                            <Unlock className="w-4 h-4" />
                          </button>
                        ) : (
                          <button onClick={() => handleStatusChange(u.id, 'locked')} className="p-1.5 text-outline hover:text-error transition-colors" title="锁定">
                            <Lock className="w-4 h-4" />
                          </button>
                        )}
                        {u.id !== 1 && (
                          <button onClick={() => handleDelete(u.id)} className="p-1.5 text-outline hover:text-tertiary transition-colors" title="删除">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-xs text-on-surface-variant">共 {filtered.length} 位用户</p>
    </div>
  );
}

// ==================== 2. 学院/专业/班级管理 ====================
function CollegeManagementTab() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [expandedCollege, setExpandedCollege] = useState<number | null>(null);
  const [expandedMajor, setExpandedMajor] = useState<number | null>(null);
  const [showAddCollege, setShowAddCollege] = useState(false);
  const [showAddMajor, setShowAddMajor] = useState<{ collegeId: number; collegeName: string } | null>(null);
  const [showAddClass, setShowAddClass] = useState<{ majorId: number; majorName: string } | null>(null);
  const [collegeName, setCollegeName] = useState('');
  const [collegeCode, setCollegeCode] = useState('');
  const [majorName, setMajorName] = useState('');
  const [majorCode, setMajorCode] = useState('');
  const [className, setClassName] = useState('');
  const [classGrade, setClassGrade] = useState('2026');

  const fetchColleges = async () => {
    setLoading(true);
    try {
      const data = await collegesApi.list();
      setColleges(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchColleges(); }, []);

  const handleAddCollege = async () => {
    if (!collegeName.trim()) { setMessage('请输入学院名称'); return; }
    try {
      await collegesApi.create({ name: collegeName, code: collegeCode });
      setMessage('学院创建成功');
      setCollegeName(''); setCollegeCode(''); setShowAddCollege(false);
      fetchColleges();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDeleteCollege = async (id: number) => {
    if (!confirm('确定要删除此学院吗？将同时删除关联的专业和班级。')) return;
    try {
      await collegesApi.remove(id);
      setMessage('学院已删除');
      fetchColleges();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleAddMajor = async () => {
    if (!majorName.trim() || !showAddMajor) return;
    try {
      await collegesApi.createMajor(showAddMajor.collegeId, { name: majorName, code: majorCode });
      setMessage('专业创建成功');
      setMajorName(''); setMajorCode(''); setShowAddMajor(null);
      fetchColleges();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDeleteMajor = async (id: number) => {
    if (!confirm('确定要删除此专业吗？')) return;
    try {
      await collegesApi.deleteMajor(id);
      setMessage('专业已删除');
      fetchColleges();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleAddClass = async () => {
    if (!className.trim() || !showAddClass) return;
    try {
      await collegesApi.createClass(showAddClass.majorId, { name: className, grade: classGrade });
      setMessage('班级创建成功');
      setClassName(''); setClassGrade('2026'); setShowAddClass(null);
      fetchColleges();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDeleteClass = async (id: number) => {
    if (!confirm('确定要删除此班级吗？')) return;
    try {
      await collegesApi.deleteClass(id);
      setMessage('班级已删除');
      fetchColleges();
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="flex justify-between items-center border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">学院/专业/班级结构</h2>
        <button onClick={() => setShowAddCollege(true)}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
          <Plus className="w-4 h-4" /> 添加学院
        </button>
      </div>

      {/* 添加学院表单 */}
      {showAddCollege && (
        <div className="p-4 border border-outline-variant bg-surface-container-lowest space-y-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <label className="text-xs font-medium text-on-surface-variant">学院名称 *</label>
              <input value={collegeName} onChange={e => setCollegeName(e.target.value)}
                className="w-48 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">学院编码</label>
              <input value={collegeCode} onChange={e => setCollegeCode(e.target.value)}
                className="w-32 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <button onClick={handleAddCollege} className="px-4 py-1.5 bg-primary text-white text-sm">确认</button>
            <button onClick={() => setShowAddCollege(false)} className="px-4 py-1.5 border border-outline-variant text-sm">取消</button>
          </div>
        </div>
      )}

      {/* 添加专业表单 */}
      {showAddMajor && (
        <div className="p-4 border border-outline-variant bg-surface-container-lowest space-y-3">
          <p className="text-sm text-on-surface-variant">添加到：{showAddMajor.collegeName}</p>
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <label className="text-xs font-medium text-on-surface-variant">专业名称 *</label>
              <input value={majorName} onChange={e => setMajorName(e.target.value)}
                className="w-48 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">专业编码</label>
              <input value={majorCode} onChange={e => setMajorCode(e.target.value)}
                className="w-32 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <button onClick={handleAddMajor} className="px-4 py-1.5 bg-primary text-white text-sm">确认</button>
            <button onClick={() => setShowAddMajor(null)} className="px-4 py-1.5 border border-outline-variant text-sm">取消</button>
          </div>
        </div>
      )}

      {/* 添加班级表单 */}
      {showAddClass && (
        <div className="p-4 border border-outline-variant bg-surface-container-lowest space-y-3">
          <p className="text-sm text-on-surface-variant">添加到：{showAddClass.majorName}</p>
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <label className="text-xs font-medium text-on-surface-variant">班级名称 *</label>
              <input value={className} onChange={e => setClassName(e.target.value)}
                className="w-48 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">年级</label>
              <input value={classGrade} onChange={e => setClassGrade(e.target.value)}
                className="w-24 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <button onClick={handleAddClass} className="px-4 py-1.5 bg-primary text-white text-sm">确认</button>
            <button onClick={() => setShowAddClass(null)} className="px-4 py-1.5 border border-outline-variant text-sm">取消</button>
          </div>
        </div>
      )}

      {/* 学院列表（折叠面板） */}
      <div className="space-y-2">
        {colleges.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant text-sm">暂无学院数据</div>
        ) : (
          colleges.map(college => {
            const isCollegeExpanded = expandedCollege === college.id;
            return (
              <div key={college.id} className="border border-outline-variant">
                {/* 学院标题行 */}
                <div
                  className="flex items-center justify-between px-4 py-3 bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
                  onClick={() => setExpandedCollege(isCollegeExpanded ? null : college.id)}
                >
                  <div className="flex items-center gap-3">
                    {isCollegeExpanded ? <ChevronDown className="w-4 h-4 text-on-surface-variant" /> : <ChevronRight className="w-4 h-4 text-on-surface-variant" />}
                    <Building2 className="w-5 h-5 text-primary" strokeWidth={1.5} />
                    <span className="font-medium text-on-surface">{college.name}</span>
                    {college.code && <span className="text-xs text-on-surface-variant">({college.code})</span>}
                    <span className="text-xs text-on-surface-variant">
                      {college.majors?.length || 0} 个专业
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); setShowAddMajor({ collegeId: college.id, collegeName: college.name }); }}
                      className="text-xs px-2 py-1 text-primary hover:bg-primary/10">+ 专业</button>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteCollege(college.id); }}
                      className="p-1 text-outline hover:text-error"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* 学院展开内容：专业列表 */}
                {isCollegeExpanded && (
                  <div className="border-t border-outline-variant">
                    {college.majors && college.majors.length > 0 ? (
                      college.majors.map(major => {
                        const isMajorExpanded = expandedMajor === major.id;
                        return (
                          <div key={major.id} className="border-b border-outline-variant/50 last:border-b-0">
                            <div
                              className="flex items-center justify-between px-8 py-2.5 hover:bg-surface-container-low/50 cursor-pointer transition-colors"
                              onClick={() => setExpandedMajor(isMajorExpanded ? null : major.id)}
                            >
                              <div className="flex items-center gap-3">
                                {isMajorExpanded ? <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" /> : <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" />}
                                <BookOpen className="w-4 h-4 text-on-surface-variant" strokeWidth={1.5} />
                                <span className="text-sm text-on-surface">{major.name}</span>
                                {major.code && <span className="text-xs text-on-surface-variant">({major.code})</span>}
                                <span className="text-xs text-on-surface-variant">
                                  {major.classes?.length || 0} 个班级
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button onClick={(e) => { e.stopPropagation(); setShowAddClass({ majorId: major.id, majorName: major.name }); }}
                                  className="text-xs px-2 py-1 text-primary hover:bg-primary/10">+ 班级</button>
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteMajor(major.id); }}
                                  className="p-1 text-outline hover:text-error"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                            {/* 班级列表 */}
                            {isMajorExpanded && (
                              <div className="border-t border-outline-variant/30">
                                {major.classes && major.classes.length > 0 ? (
                                  major.classes.map(cls => (
                                    <div key={cls.id} className="flex items-center justify-between px-12 py-2 hover:bg-surface-container-low/30 transition-colors">
                                      <div className="flex items-center gap-3">
                                        <GraduationCap className="w-4 h-4 text-on-surface-variant" strokeWidth={1.5} />
                                        <span className="text-sm text-on-surface-variant">{cls.name}</span>
                                        {cls.grade && <span className="text-xs text-on-surface-variant/70">{cls.grade}级</span>}
                                      </div>
                                      <button onClick={() => handleDeleteClass(cls.id)}
                                        className="p-1 text-outline hover:text-error"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                  ))
                                ) : (
                                  <div className="px-12 py-4 text-xs text-on-surface-variant">暂无班级</div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="px-8 py-6 text-xs text-on-surface-variant">暂无专业</div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ==================== 3. 教师限额配置 ====================
function TeacherQuotaTab() {
  const [quotas, setQuotas] = useState<TeacherQuota[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [teachers, setTeachers] = useState<UserType[]>([]);

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [qRes, tRes] = await Promise.all([
          fetch(`${API_BASE}/admin/teacher-quotas`, { headers: headers() }),
          fetch(`${API_BASE}/admin/users`, { headers: headers() }),
        ]);
        const [qData, tData] = await Promise.all([qRes.json(), tRes.json()]);
        if (qRes.ok) setQuotas(qData);
        if (tRes.ok) setTeachers(tData.filter((u: UserType) => u.role === 'teacher'));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const handleSetQuota = async (teacherId: number, max_topics: number, max_students: number) => {
    try {
      const res = await fetch(`${API_BASE}/admin/teacher-quotas/${teacherId}`, {
        method: 'PUT', headers: headers(), body: JSON.stringify({ max_topics, max_students }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage('限额设置成功');
      const qRes = await fetch(`${API_BASE}/admin/teacher-quotas`, { headers: headers() });
      const qData = await qRes.json();
      if (qRes.ok) setQuotas(qData);
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  const teachersWithoutQuota = teachers.filter(t => !quotas.find(q => q.teacher_id === t.id));

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">教师带教限额配置</h2>
        <p className="text-xs text-on-surface-variant mt-1">设置每位教师可带的课题数上限和学生数上限</p>
      </div>

      {teachersWithoutQuota.length > 0 && (
        <div className="border-b border-outline-variant pb-4">
          <h3 className="text-sm font-medium text-on-surface mb-2">未设置限额的教师</h3>
          <div className="flex flex-wrap gap-2">
            {teachersWithoutQuota.map(t => (
              <button key={t.id}
                onClick={() => handleSetQuota(t.id, 5, 8)}
                className="text-xs px-3 py-1.5 border border-outline-variant hover:bg-surface-container transition-colors">
                {t.real_name} ({t.department || '未分配院系'}) — 点击设置默认限额(5/8)
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border border-outline-variant overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">教师</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">院系</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">课题上限</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学生上限</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">年度</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {quotas.length === 0 ? (
              <tr><td colSpan={6} className="p-12 text-center text-on-surface-variant">暂无限额配置</td></tr>
            ) : (
              quotas.map(q => (
                <QuotaRow key={q.id} quota={q} onSave={handleSetQuota} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuotaRow({ quota, onSave }: { quota: TeacherQuota; onSave: (teacherId: number, topics: number, students: number) => void }) {
  const [topics, setTopics] = useState(quota.max_topics);
  const [students, setStudents] = useState(quota.max_students);
  const [editing, setEditing] = useState(false);

  return (
    <tr className="hover:bg-surface-container-low transition-colors">
      <td className="px-4 py-3 font-medium text-on-surface">{quota.teacher_name}</td>
      <td className="px-4 py-3 text-on-surface-variant">{quota.teacher_name ? '' : '-'}</td>
      <td className="px-4 py-3">
        {editing ? (
          <input type="number" value={topics} onChange={e => setTopics(Number(e.target.value))}
            className="w-16 bg-transparent border-b border-outline-variant py-1 text-sm focus:outline-none focus:border-primary" />
        ) : (
          <span>{quota.max_topics}</span>
        )}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <input type="number" value={students} onChange={e => setStudents(Number(e.target.value))}
            className="w-16 bg-transparent border-b border-outline-variant py-1 text-sm focus:outline-none focus:border-primary" />
        ) : (
          <span>{quota.max_students}</span>
        )}
      </td>
      <td className="px-4 py-3 text-xs text-on-surface-variant">{quota.year}</td>
      <td className="px-4 py-3">
        {editing ? (
          <div className="flex gap-2">
            <button onClick={() => { onSave(quota.teacher_id, topics, students); setEditing(false); }}
              className="text-xs text-primary hover:underline"><Save className="w-3.5 h-3.5 inline" /> 保存</button>
            <button onClick={() => { setTopics(quota.max_topics); setStudents(quota.max_students); setEditing(false); }}
              className="text-xs text-on-surface-variant hover:underline">取消</button>
          </div>
        ) : (
          <button onClick={() => setEditing(true)}
            className="text-xs text-primary hover:underline"><Edit3 className="w-3.5 h-3.5 inline" /> 编辑</button>
        )}
      </td>
    </tr>
  );
}

// ==================== 4. 评分指标与权重 ====================
function ScoringConfigTab() {
  const [criteria, setCriteria] = useState<ScoringCriteria[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [criteriaJson, setCriteriaJson] = useState('');

  useEffect(() => {
    scoringApi.list().then(setCriteria).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!name.trim() || !criteriaJson.trim()) { setMessage('请填写完整信息'); return; }
    try {
      if (editingId) {
        await scoringApi.update(editingId, { name, criteria_json: criteriaJson });
        setMessage('评分标准更新成功');
      } else {
        await scoringApi.create({ name, criteria_json: criteriaJson });
        setMessage('评分标准创建成功');
      }
      setShowForm(false); setEditingId(null); setName(''); setCriteriaJson('');
      const data = await scoringApi.list();
      setCriteria(data);
    } catch (err: any) { setMessage(err.message); }
  };

  const handleActivate = async (id: number) => {
    try {
      await scoringApi.activate(id);
      setMessage('已激活该评分标准');
      const data = await scoringApi.list();
      setCriteria(data);
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除吗？')) return;
    try {
      await scoringApi.remove(id);
      setMessage('已删除');
      const data = await scoringApi.list();
      setCriteria(data);
    } catch (err: any) { setMessage(err.message); }
  };

  const startEdit = (c: ScoringCriteria) => {
    setEditingId(c.id);
    setName(c.name);
    setCriteriaJson(c.criteria_json);
    setShowForm(true);
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="flex justify-between items-center border-b border-outline-variant pb-4">
        <div>
          <h2 className="text-lg font-serif font-bold text-on-surface">评分指标与权重配置</h2>
          <p className="text-xs text-on-surface-variant mt-1">设置选题质量、研究能力、论文质量、答辩表现等维度的评分权重</p>
        </div>
        <button onClick={() => { setEditingId(null); setName(''); setCriteriaJson(''); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
          <Plus className="w-4 h-4" /> 新增标准
        </button>
      </div>

      {showForm && (
        <div className="p-4 border border-outline-variant bg-surface-container-lowest space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium text-on-surface">{editingId ? '编辑评分标准' : '新增评分标准'}</h3>
            <button onClick={() => setShowForm(false)} className="text-outline hover:text-on-surface"><X className="w-4 h-4" /></button>
          </div>
          <div>
            <label className="text-xs font-medium text-on-surface-variant">标准名称 *</label>
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="例如：2026届毕业设计评分标准"
              className="w-full bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs font-medium text-on-surface-variant">评分维度JSON *</label>
            <textarea value={criteriaJson} onChange={e => setCriteriaJson(e.target.value)}
              placeholder='[{"name":"选题质量","weight":20},{"name":"研究能力","weight":20},{"name":"论文质量","weight":30},{"name":"答辩表现","weight":30}]'
              rows={4}
              className="w-full bg-transparent border border-outline-variant p-2 text-sm focus:outline-none focus:border-primary font-mono" />
          </div>
          <button onClick={handleSubmit} className="px-4 py-1.5 bg-primary text-white text-sm">{editingId ? '保存修改' : '创建'}</button>
        </div>
      )}

      <div className="border border-outline-variant overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">名称</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">评分维度</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">创建时间</th>
              <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {criteria.length === 0 ? (
              <tr><td colSpan={5} className="p-12 text-center text-on-surface-variant">暂无评分标准</td></tr>
            ) : (
              criteria.map(c => {
                let dimensions: any[] = [];
                try { dimensions = JSON.parse(c.criteria_json); } catch { }
                return (
                  <tr key={c.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-medium text-on-surface">{c.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {dimensions.map((d: any, i: number) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-on-surface-variant">
                            {d.name}: {d.weight}%
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs", c.is_active ? "text-success font-medium" : "text-on-surface-variant")}>
                        {c.is_active ? '● 启用中' : '○ 未启用'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">{c.created_at?.slice(0, 10)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {!c.is_active && (
                          <button onClick={() => handleActivate(c.id)}
                            className="text-xs text-success hover:underline">启用</button>
                        )}
                        <button onClick={() => startEdit(c)}
                          className="text-xs text-primary hover:underline">编辑</button>
                        <button onClick={() => handleDelete(c.id)}
                          className="text-xs text-error hover:underline">删除</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==================== 5. 截止日期设置 ====================
function DeadlineSettingsTab() {
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  useEffect(() => {
    fetch(`${API_BASE}/teaching-secretary/timeline`, { headers: headers() })
      .then(r => r.json()).then(setTimeline).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleUpdate = async (id: number, start_date: string, end_date: string) => {
    try {
      const res = await fetch(`${API_BASE}/teaching-secretary/timeline/${id}`, {
        method: 'PUT', headers: headers(), body: JSON.stringify({ start_date, end_date }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage('截止日期已更新');
      const r = await fetch(`${API_BASE}/teaching-secretary/timeline`, { headers: headers() });
      setTimeline(await r.json());
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">截止日期设置</h2>
        <p className="text-xs text-on-surface-variant mt-1">管理各阶段时间节点，控制流程进度</p>
      </div>

      <div className="border border-outline-variant overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">节点名称</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">开始日期</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">结束日期</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">范围</th>
              <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {timeline.length === 0 ? (
              <tr><td colSpan={5} className="p-12 text-center text-on-surface-variant">暂无时间节点</td></tr>
            ) : (
              timeline.map((node: any) => (
                <DeadlineRow key={node.id} node={node} onSave={handleUpdate} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DeadlineRow({ node, onSave }: { node: any; onSave: (id: number, start: string, end: string) => void }) {
  const [start, setStart] = useState(node.start_date?.slice(0, 10) || '');
  const [end, setEnd] = useState(node.end_date?.slice(0, 10) || '');
  const [editing, setEditing] = useState(false);

  const isExpired = node.end_date && new Date(node.end_date) < new Date();

  return (
    <tr className={cn("hover:bg-surface-container-low transition-colors", isExpired && "opacity-60")}>
      <td className="px-4 py-3 font-medium text-on-surface">
        {node.node_name}
        {isExpired && <span className="ml-2 text-[10px] text-error">已过期</span>}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <input type="date" value={start} onChange={e => setStart(e.target.value)}
            className="bg-transparent border-b border-outline-variant py-1 text-sm focus:outline-none focus:border-primary" />
        ) : (node.start_date?.slice(0, 10) || '-')}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <input type="date" value={end} onChange={e => setEnd(e.target.value)}
            className="bg-transparent border-b border-outline-variant py-1 text-sm focus:outline-none focus:border-primary" />
        ) : (node.end_date?.slice(0, 10) || '-')}
      </td>
      <td className="px-4 py-3 text-xs text-on-surface-variant">{node.scope_type || '-'}</td>
      <td className="px-4 py-3 text-right">
        {editing ? (
          <div className="flex justify-end gap-2">
            <button onClick={() => { onSave(node.id, start, end); setEditing(false); }}
              className="text-xs px-2 py-1 bg-primary text-white">保存</button>
            <button onClick={() => { setStart(node.start_date?.slice(0, 10) || ''); setEnd(node.end_date?.slice(0, 10) || ''); setEditing(false); }}
              className="text-xs px-2 py-1 border border-outline-variant">取消</button>
          </div>
        ) : (
          <button onClick={() => setEditing(true)}
            className="text-xs text-primary hover:underline"><Edit3 className="w-3.5 h-3.5 inline" /> 修改</button>
        )}
      </td>
    </tr>
  );
}

// ==================== 6. 首页管理 ====================
function HomepageManagerTab() {
  const [articles, setArticles] = useState<HomepageArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [form, setForm] = useState({ title: '', content: '', category: 'news', file_url: '' });

  useEffect(() => {
    homepageApi.list().then(setArticles).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!form.title.trim()) { setMessage('请输入标题'); return; }
    try {
      if (editingId) {
        await homepageApi.update(editingId, form);
        setMessage('文章更新成功');
      } else {
        await homepageApi.create(form);
        setMessage('文章创建成功');
      }
      setShowForm(false); setEditingId(null); setForm({ title: '', content: '', category: 'news', file_url: '' });
      const data = await homepageApi.list();
      setArticles(data);
    } catch (err: any) { setMessage(err.message); }
  };

  const handlePublish = async (id: number) => {
    try {
      await homepageApi.publish(id);
      setMessage('发布状态已切换');
      const data = await homepageApi.list();
      setArticles(data);
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除吗？')) return;
    try {
      await homepageApi.remove(id);
      setMessage('已删除');
      const data = await homepageApi.list();
      setArticles(data);
    } catch (err: any) { setMessage(err.message); }
  };

  const startEdit = (a: HomepageArticle) => {
    setEditingId(a.id);
    setForm({ title: a.title, content: a.content || '', category: a.category, file_url: a.file_url || '' });
    setShowForm(true);
  };

  const categoryLabel = (c: string) => ({ news: '新闻', regulation: '规章', notice: '通知', download: '下载' })[c] || c;
  const filtered = categoryFilter === 'all' ? articles : articles.filter(a => a.category === categoryFilter);

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="flex justify-between items-center border-b border-outline-variant pb-4">
        <div>
          <h2 className="text-lg font-serif font-bold text-on-surface">首页内容管理</h2>
          <p className="text-xs text-on-surface-variant mt-1">管理首页新闻、规章制度、通知公告和下载资源</p>
        </div>
        <button onClick={() => { setEditingId(null); setForm({ title: '', content: '', category: 'news', file_url: '' }); setShowForm(true); }}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
          <Plus className="w-4 h-4" /> 新增文章
        </button>
      </div>

      <div className="flex gap-2">
        {['all', 'news', 'regulation', 'notice', 'download'].map(c => (
          <button key={c} onClick={() => setCategoryFilter(c)}
            className={cn("text-xs px-3 py-1.5 border border-outline-variant transition-colors",
              categoryFilter === c ? "bg-primary text-white border-primary" : "hover:bg-surface-container")}>
            {c === 'all' ? '全部' : categoryLabel(c)}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="p-4 border border-outline-variant bg-surface-container-lowest space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium text-on-surface">{editingId ? '编辑文章' : '新增文章'}</h3>
            <button onClick={() => setShowForm(false)} className="text-outline hover:text-on-surface"><X className="w-4 h-4" /></button>
          </div>
          <div>
            <label className="text-xs font-medium text-on-surface-variant">标题 *</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs font-medium text-on-surface-variant">分类</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="bg-transparent border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary">
              <option value="news">新闻</option>
              <option value="regulation">规章制度</option>
              <option value="notice">通知公告</option>
              <option value="download">下载资源</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-on-surface-variant">内容</label>
            <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
              rows={4}
              className="w-full bg-transparent border border-outline-variant p-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-xs font-medium text-on-surface-variant">文件链接</label>
            <input value={form.file_url} onChange={e => setForm({ ...form, file_url: e.target.value })}
              className="w-full bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="可选的附件下载链接" />
          </div>
          <button onClick={handleSubmit} className="px-4 py-1.5 bg-primary text-white text-sm">{editingId ? '保存修改' : '创建'}</button>
        </div>
      )}

      <div className="border border-outline-variant overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">标题</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">分类</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">创建时间</th>
              <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="p-12 text-center text-on-surface-variant">暂无内容</td></tr>
            ) : (
              filtered.map(a => (
                <tr key={a.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3 font-medium text-on-surface max-w-xs truncate">{a.title}</td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-on-surface-variant">
                      {categoryLabel(a.category)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("text-xs", a.is_published ? "text-success" : "text-on-surface-variant")}>
                      {a.is_published ? '已发布' : '草稿'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-on-surface-variant">{a.created_at?.slice(0, 10)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handlePublish(a.id)}
                        className={cn("text-xs hover:underline", a.is_published ? "text-on-surface-variant" : "text-primary")}>
                        {a.is_published ? '下架' : '发布'}
                      </button>
                      <button onClick={() => startEdit(a)} className="text-xs text-primary hover:underline">编辑</button>
                      <button onClick={() => handleDelete(a.id)} className="text-xs text-error hover:underline">删除</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==================== 7. 论文评优管理 ====================
function ExcellentManagementTab() {
  const [applications, setApplications] = useState<ExcellentRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'papers' | 'teachers' | 'quotas'>('papers');

  useEffect(() => {
    excellentApi.list().then(setApplications).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleReview = async (id: number, status: string) => {
    try {
      await excellentApi.review(id, { status, review_comment: status === 'approved' ? '审核通过' : '审核未通过' });
      setMessage(status === 'approved' ? '已批准' : '已拒绝');
      const data = await excellentApi.list();
      setApplications(data);
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  const papers = applications.filter(a => a.type === 'paper');
  const teachers = applications.filter(a => a.type === 'teacher');

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">论文评优管理</h2>
        <p className="text-xs text-on-surface-variant mt-1">审核优秀论文和优秀指导教师推荐申请</p>
      </div>

      <div className="flex gap-1 border-b border-outline-variant">
        {[
          { key: 'papers' as const, label: '优秀论文', count: papers.length },
          { key: 'teachers' as const, label: '优秀教师', count: teachers.length },
        ].map(({ key, label, count }) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={cn("px-4 py-2 text-sm font-medium border-b-2 transition-colors",
              activeTab === key ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>
            {label} ({count})
          </button>
        ))}
      </div>

      <div className="border border-outline-variant overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">推荐人/课题</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">理由</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">提交时间</th>
              <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {(activeTab === 'papers' ? papers : teachers).length === 0 ? (
              <tr><td colSpan={5} className="p-12 text-center text-on-surface-variant">暂无推荐记录</td></tr>
            ) : (
              (activeTab === 'papers' ? papers : teachers).map(a => (
                <tr key={a.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-on-surface">
                      {activeTab === 'papers' ? (a.student_name || a.title || '-') : (a.teacher_name || '-')}
                    </div>
                    {a.title && <div className="text-xs text-on-surface-variant">{a.title}</div>}
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant max-w-xs truncate">{a.reason || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={cn("text-xs", a.status === 'approved' ? "text-success" : a.status === 'rejected' ? "text-error" : "text-on-surface-variant")}>
                      {a.status === 'approved' ? '已通过' : a.status === 'rejected' ? '已拒绝' : '待审核'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-on-surface-variant">{a.created_at?.slice(0, 10)}</td>
                  <td className="px-4 py-3 text-right">
                    {a.status === 'pending' ? (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleReview(a.id, 'approved')}
                          className="text-xs text-success hover:underline"><CheckCircle className="w-3.5 h-3.5 inline" /> 通过</button>
                        <button onClick={() => handleReview(a.id, 'rejected')}
                          className="text-xs text-error hover:underline"><X className="w-3.5 h-3.5 inline" /> 拒绝</button>
                      </div>
                    ) : (
                      <span className="text-xs text-on-surface-variant">
                        {a.review_comment || (a.status === 'approved' ? '已审核' : '已拒绝')}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==================== 8. 过程信息统计 ====================
function ProcessStatsTab() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/statistics/process-status`, { headers: headers() }).then(r => r.json()),
      fetch(`${API_BASE}/admin/stats/process`, { headers: headers() }).then(r => r.json()),
    ]).then(([status, process]) => {
      setStats({ status, process });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-8">
      <div className="border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">过程信息统计</h2>
        <p className="text-xs text-on-surface-variant mt-1">各学院毕业设计过程进度统计</p>
      </div>

      {/* 各学院进度统计 */}
      <div>
        <h3 className="text-sm font-medium text-on-surface mb-3 border-b border-outline-variant/30 pb-2">学院进度统计（来自 statistics/process-status）</h3>
        <div className="border border-outline-variant overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学院</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">总学生</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">已选题</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">开题提交</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">开题通过</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">中期完成</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">论文提交</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">答辩安排</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {(stats?.status || []).length === 0 ? (
                <tr><td colSpan={8} className="p-12 text-center text-on-surface-variant">暂无数据</td></tr>
              ) : (
                (stats?.status || []).map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-medium text-on-surface">{row.college}</td>
                    <td className="px-4 py-3">{row.total_students}</td>
                    <td className="px-4 py-3">{row.selected}</td>
                    <td className="px-4 py-3">{row.opening_submitted}</td>
                    <td className="px-4 py-3">{row.opening_approved}</td>
                    <td className="px-4 py-3">{row.progress_done}</td>
                    <td className="px-4 py-3">{row.thesis_submitted}</td>
                    <td className="px-4 py-3">{row.defense_scheduled}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 详细过程统计 */}
      {stats?.process?.colleges && (
        <div>
          <h3 className="text-sm font-medium text-on-surface mb-3 border-b border-outline-variant/30 pb-2">详细进度（来自 admin/stats/process）</h3>
          <div className="border border-outline-variant overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学院</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">总学生</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">已选题</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">开题完成</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">论文提交</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">答辩安排</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">成绩发布</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {stats.process.colleges.map((row: any, i: number) => (
                  <tr key={i} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-medium">{row.college}</td>
                    <td className="px-4 py-3">{row.total_students}</td>
                    <td className="px-4 py-3">{row.selected}</td>
                    <td className="px-4 py-3">{row.opening_done}</td>
                    <td className="px-4 py-3">{row.thesis_done}</td>
                    <td className="px-4 py-3">{row.defense_scheduled}</td>
                    <td className="px-4 py-3">{row.grade_published}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== 9. 流程管理 ====================
function WorkflowTab() {
  const [summary, setSummary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  useEffect(() => {
    fetch(`${API_BASE}/admin/work-summary`, { headers: headers() })
      .then(r => r.json()).then(setSummary).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleArchive = async () => {
    const year = prompt('请输入要归档的年份（如2025）：', '2025');
    if (!year) return;
    try {
      const res = await fetch(`${API_BASE}/admin/archive/${year}`, {
        method: 'POST', headers: headers(),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage(data.message);
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-8">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* 学院工作总结 */}
      <div>
        <h3 className="text-sm font-medium text-on-surface mb-3 border-b border-outline-variant/30 pb-2">学院工作总结</h3>
        <div className="border border-outline-variant overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学院</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">总课题数</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">已通过</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">平均分</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">优秀数</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {summary.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-on-surface-variant">暂无数据</td></tr>
              ) : (
                summary.map((s: any, i: number) => (
                  <tr key={i} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-medium">{s.college_name}</td>
                    <td className="px-4 py-3">{s.total_topics}</td>
                    <td className="px-4 py-3">{s.approved_topics}</td>
                    <td className="px-4 py-3">{s.avg_score ? Number(s.avg_score).toFixed(1) : '-'}</td>
                    <td className="px-4 py-3">{s.excellent_count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 归档操作 */}
      <div>
        <h3 className="text-sm font-medium text-on-surface mb-3 border-b border-outline-variant/30 pb-2">数据归档</h3>
        <div className="space-y-3">
          <p className="text-sm text-on-surface-variant">将指定年份的所有课题状态标记为"已归档"，以便进行历史数据管理。</p>
          <button onClick={handleArchive}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            <Archive className="w-4 h-4" /> 归档年份数据
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== 10. 表格导出 ====================
function ExportsTab() {
  const [message, setMessage] = useState('');
  const [studentId, setStudentId] = useState('');

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  const handleExport = async (type: string) => {
    try {
      const blob = await exportsApi.downloadXlsx(type);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `${type}-${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('导出成功');
    } catch (err: any) { setMessage(err.message); }
  };

  const handleExportStudentMaterials = async () => {
    if (!studentId.trim()) { setMessage('请输入学生ID'); return; }
    try {
      const blob = await exportsApi.studentMaterials(Number(studentId));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `student-materials-${studentId}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('导出成功');
    } catch (err: any) { setMessage(err.message); }
  };

  const exportItems = [
    { type: 'topic-summary', label: '课题汇总表', desc: '导出所有课题信息，包括选题状态、指导教师等' },
    { type: 'comprehensive', label: '综合统计报表', desc: '导出综合统计数据，包括各阶段完成率' },
    { type: 'grade-summary', label: '成绩汇总表', desc: '导出所有学生成绩数据' },
    { type: 'excellent-summary', label: '评优汇总表', desc: '导出优秀论文和优秀教师评选结果' },
  ];

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">表格导出</h2>
        <p className="text-xs text-on-surface-variant mt-1">统一导出各类毕业设计管理报表</p>
      </div>

      <div className="space-y-3">
        {exportItems.map(item => (
          <div key={item.type} className="flex items-center justify-between py-3 px-4 border-b border-outline-variant/30 hover:bg-surface-container-low/50 transition-colors">
            <div>
              <span className="text-sm font-medium text-on-surface">{item.label}</span>
              <p className="text-xs text-on-surface-variant mt-0.5">{item.desc}</p>
            </div>
            <button onClick={() => handleExport(item.type)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary hover:bg-primary/10 transition-colors">
              <Download className="w-4 h-4" /> 导出Excel
            </button>
          </div>
        ))}
      </div>

      {/* 学生材料导出 */}
      <div className="border-t border-outline-variant pt-6">
        <h3 className="text-sm font-medium text-on-surface mb-3">学生材料汇总导出</h3>
        <div className="flex items-center gap-3">
          <div>
            <label className="text-xs font-medium text-on-surface-variant">学生ID</label>
            <input value={studentId} onChange={e => setStudentId(e.target.value)}
              placeholder="输入学生ID"
              className="w-32 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <button onClick={handleExportStudentMaterials}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-white text-sm hover:bg-primary-container transition-colors">
            <Download className="w-4 h-4" /> 导出材料
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== 11. 历史归档查询 ====================
function ArchivesTab() {
  const [years, setYears] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [archives, setArchives] = useState<any[]>([]);

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  useEffect(() => {
    fetch(`${API_BASE}/admin/archived-years`, { headers: headers() })
      .then(r => r.json()).then(setYears).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleLoadYear = async (year: string) => {
    setSelectedYear(year);
    try {
      const res = await fetch(`${API_BASE}/archives?year=${year}`, { headers: headers() });
      const data = await res.json();
      if (res.ok) setArchives(data.archives || data || []);
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-6">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="border-b border-outline-variant pb-4">
        <h2 className="text-lg font-serif font-bold text-on-surface">历史归档查询</h2>
        <p className="text-xs text-on-surface-variant mt-1">查看往年已归档的毕业设计数据</p>
      </div>

      <div className="flex flex-wrap gap-3 border-b border-outline-variant/30 pb-4">
        {years.length === 0 ? (
          <span className="text-sm text-on-surface-variant">暂无归档年份</span>
        ) : (
          years.map(y => (
            <button key={y.year} onClick={() => handleLoadYear(y.year)}
              className={cn("px-4 py-2 text-sm border transition-colors",
                selectedYear === y.year ? "bg-primary text-white border-primary" : "border-outline-variant hover:bg-surface-container")}>
              {y.year}年 ({y.count} 个课题)
            </button>
          ))
        )}
      </div>

      {selectedYear && (
        <div>
          <h3 className="text-sm font-medium text-on-surface mb-3">{selectedYear}年归档课题</h3>
          <div className="border border-outline-variant overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">课题名称</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">专业方向</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
                  <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">年份</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {archives.length === 0 ? (
                  <tr><td colSpan={4} className="p-12 text-center text-on-surface-variant">暂无归档数据</td></tr>
                ) : (
                  archives.map((a: any) => (
                    <tr key={a.id} className="hover:bg-surface-container-low transition-colors">
                      <td className="px-4 py-3 font-medium text-on-surface">{a.title}</td>
                      <td className="px-4 py-3 text-on-surface-variant">{a.field || '-'}</td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-on-surface-variant">已归档</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{a.year}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== 12. 特殊情况处理 ====================
function SpecialCasesTab() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showAssign, setShowAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({ topic_id: '', student_id: '' });

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  useEffect(() => {
    fetch(`${API_BASE}/teaching-secretary/exceptions`, { headers: headers() })
      .then(r => r.json()).then(setCases).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleAssign = async () => {
    if (!assignForm.topic_id || !assignForm.student_id) { setMessage('请填写课题ID和学生ID'); return; }
    try {
      const res = await fetch(`${API_BASE}/selections/assign`, {
        method: 'POST', headers: headers(), body: JSON.stringify(assignForm),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage(data.message);
      setShowAssign(false);
      setAssignForm({ topic_id: '', student_id: '' });
    } catch (err: any) { setMessage(err.message); }
  };

  if (loading) return <div className="p-12 text-center text-on-surface-variant text-sm">加载中...</div>;

  return (
    <div className="space-y-8">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}<button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* 直接分配课题 */}
      <div>
        <div className="flex justify-between items-center border-b border-outline-variant pb-4 mb-4">
          <div>
            <h3 className="text-sm font-medium text-on-surface">直接课题分配</h3>
            <p className="text-xs text-on-surface-variant mt-1">管理员或教师直接将学生分配到指定课题</p>
          </div>
          <button onClick={() => setShowAssign(!showAssign)}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            <UserCheck className="w-4 h-4" /> 分配课题
          </button>
        </div>
        {showAssign && (
          <div className="p-4 border border-outline-variant bg-surface-container-lowest space-y-3">
            <div className="flex items-center gap-4 flex-wrap">
              <div>
                <label className="text-xs font-medium text-on-surface-variant">课题ID *</label>
                <input value={assignForm.topic_id} onChange={e => setAssignForm({ ...assignForm, topic_id: e.target.value })}
                  className="w-32 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-xs font-medium text-on-surface-variant">学生ID *</label>
                <input value={assignForm.student_id} onChange={e => setAssignForm({ ...assignForm, student_id: e.target.value })}
                  className="w-32 bg-transparent border-0 border-b border-outline-variant py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <button onClick={handleAssign} className="px-4 py-1.5 bg-primary text-white text-sm">确认分配</button>
              <button onClick={() => setShowAssign(false)} className="px-4 py-1.5 border border-outline-variant text-sm">取消</button>
            </div>
          </div>
        )}
      </div>

      {/* 特殊情况记录 */}
      <div>
        <h3 className="text-sm font-medium text-on-surface mb-3 border-b border-outline-variant/30 pb-2">特殊情况记录</h3>
        <div className="border border-outline-variant overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">类型</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">标题</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">描述</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
                <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">创建时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {cases.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-on-surface-variant">暂无特殊情况记录</td></tr>
              ) : (
                cases.map((c: any) => (
                  <tr key={c.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-[10px] px-2 py-0.5 bg-surface-container rounded-full text-on-surface-variant">
                        {c.case_type || c.type || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-on-surface">{c.title || '-'}</td>
                    <td className="px-4 py-3 text-on-surface-variant max-w-xs truncate">{c.description || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs", c.status === 'resolved' ? "text-success" : "text-on-surface-variant")}>
                        {c.status === 'pending' ? '待处理' : c.status === 'resolved' ? '已解决' : c.status || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-on-surface-variant">{c.created_at?.slice(0, 10)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
