import React, { useEffect, useState } from 'react';
import { Users, Plus, Trash2, Edit3, Shield, BarChart3, UserPlus, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import type { User as UserType } from '../types';

const API_BASE = '/api';

export function AdminPanel() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserType[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState<'users' | 'stats'>('users');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [form, setForm] = useState({
    username: '', password: '', real_name: '', role: 'student', department: '', student_id: '', phone: ''
  });

  const token = localStorage.getItem('token');

  const headers = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  });

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/users`, { headers: headers() });
      const data = await res.json();
      if (res.ok) setUsers(data);
    } catch (err) { console.error(err); }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`, { headers: headers() });
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const resetForm = () => {
    setForm({ username: '', password: '', real_name: '', role: 'student', department: '', student_id: '', phone: '' });
    setEditingUser(null);
    setShowForm(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        method: 'POST', headers: headers(), body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage('用户创建成功');
      resetForm();
      fetchUsers();
      fetchStats();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setMessage('');
    try {
      const body: any = {};
      if (form.real_name) body.real_name = form.real_name;
      if (form.role) body.role = form.role;
      if (form.department) body.department = form.department;
      if (form.student_id) body.student_id = form.student_id;
      if (form.phone) body.phone = form.phone;
      if (form.password) body.password = form.password;

      const res = await fetch(`${API_BASE}/admin/users/${editingUser.id}`, {
        method: 'PUT', headers: headers(), body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage('用户更新成功');
      resetForm();
      fetchUsers();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除此用户吗？')) return;
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, {
        method: 'DELETE', headers: headers(),
      });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); return; }
      setMessage('用户已删除');
      fetchUsers();
      fetchStats();
    } catch (err: any) { setMessage(err.message); }
  };

  const startEdit = (u: UserType) => {
    setEditingUser(u);
    setForm({
      username: u.username,
      password: '',
      real_name: u.real_name || '',
      role: u.role,
      department: u.department || '',
      student_id: u.student_id || '',
      phone: u.phone || '',
    });
    setShowForm(true);
  };

  const roleLabel = (r: string) => {
    switch (r) {
      case 'admin': return '管理员';
      case 'teacher': return '教师';
      case 'student': return '学生';
      case 'dept_head': return '系负责人';
      default: return r;
    }
  };

  const roleColor = (r: string) => {
    switch (r) {
      case 'admin': return 'bg-tertiary/10 text-tertiary';
      case 'teacher': return 'bg-primary/10 text-primary';
      case 'student': return 'bg-secondary/10 text-secondary';
      case 'dept_head': return 'bg-academic-gold/20 text-on-surface-variant';
      default: return 'bg-surface-container text-on-surface-variant';
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20 space-y-10">
      <div className="border-b border-outline-variant pb-6">
        <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">系统管理</h1>
        <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
          管理系统用户、角色权限以及全局统计数据。
        </p>
      </div>

      {message && (
        <div className="p-4 bg-surface-container border border-outline-variant text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="flex gap-6 mb-6">
        <button onClick={() => setTab('users')} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'users' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>用户管理</button>
        <button onClick={() => setTab('stats')} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'stats' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>统计概览</button>
      </div>

      {tab === 'users' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <div className="flex gap-4">
              <div className="text-sm text-on-surface-variant">
                共 <span className="font-bold text-on-surface">{users.length}</span> 位用户
              </div>
            </div>
            <button
              onClick={() => { resetForm(); setShowForm(!showForm); }}
              className="flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors"
            >
              <UserPlus className="w-4 h-4" /> 添加用户
            </button>
          </div>

          {showForm && (
            <form onSubmit={editingUser ? handleUpdate : handleCreate} className="p-6 border border-outline-variant bg-surface-container-lowest space-y-4">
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
                  <input
                    required disabled={!!editingUser}
                    value={form.username}
                    onChange={e => setForm({ ...form, username: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-on-surface-variant">密码 {editingUser ? '(留空不修改)' : '*'}</label>
                  <input
                    type="password" required={!editingUser}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                    placeholder={editingUser ? '留空则不改密码' : ''}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-on-surface-variant">姓名 *</label>
                  <input
                    required value={form.real_name}
                    onChange={e => setForm({ ...form, real_name: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-on-surface-variant">角色</label>
                  <select
                    value={form.role}
                    onChange={e => setForm({ ...form, role: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="student">学生</option>
                    <option value="teacher">教师</option>
                    <option value="dept_head">系负责人</option>
                    <option value="admin">管理员</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-on-surface-variant">院系</label>
                  <input
                    value={form.department}
                    onChange={e => setForm({ ...form, department: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-on-surface-variant">学号/教工号</label>
                  <input
                    value={form.student_id}
                    onChange={e => setForm({ ...form, student_id: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-on-surface-variant">电话</label>
                  <input
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <button type="submit" className="px-6 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
                {editingUser ? '保存修改' : '创建用户'}
              </button>
            </form>
          )}

          <div className="border border-outline-variant">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low">
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">ID</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">账号</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">姓名</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">角色</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">院系</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学/教工号</th>
                    <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">创建时间</th>
                    <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/30">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-surface-container-low transition-colors">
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
                      <td className="px-4 py-3 text-xs text-on-surface-variant">{u.created_at?.slice(0, 10)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => startEdit(u)} className="p-1.5 text-outline hover:text-primary transition-colors" title="编辑">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {u.id !== 1 && (
                            <button onClick={() => handleDelete(u.id)} className="p-1.5 text-outline hover:text-tertiary transition-colors" title="删除">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.usersByRole?.map((item: any) => (
            <div key={item.role} className="border-l-2 border-primary pl-6 py-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-primary" strokeWidth={1.5} />
                <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">{roleLabel(item.role)}</span>
              </div>
              <p className="text-4xl font-serif font-bold text-on-surface">{item.count}</p>
            </div>
          ))}

          <div className="border-l-2 border-secondary pl-6 py-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5 text-secondary" strokeWidth={1.5} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">总课题数</span>
            </div>
            <p className="text-4xl font-serif font-bold text-on-surface">
              {stats.topicsByStatus?.reduce((s: number, i: any) => s + i.count, 0) || 0}
            </p>
          </div>

          <div className="border-l-2 border-academic-gold pl-6 py-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-academic-gold" strokeWidth={1.5} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">论文提交</span>
            </div>
            <p className="text-4xl font-serif font-bold text-on-surface">{stats.totalTheses || 0}</p>
          </div>

          <div className="border-l-2 border-tertiary pl-6 py-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5 text-tertiary" strokeWidth={1.5} />
              <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">答辩安排</span>
            </div>
            <p className="text-4xl font-serif font-bold text-on-surface">{stats.totalDefenses || 0}</p>
          </div>
        </div>
      )}
    </div>
  );
}
