import React, { useState } from 'react';
import { FileText, FileSignature, Clock, ChevronRight, Lock, Key, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { authApi } from '../services/api';

export function AcademicProfile() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'profile' | 'security'>('profile');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const displayName = user?.real_name || '用户';
  const role = user?.role === 'student' ? '学生' : user?.role === 'teacher' ? '教师' : user?.role === 'admin' ? '管理员' : user?.role === 'dept_head' ? '系主任' : '';

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (newPassword !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (newPassword.length < 4) {
      setError('新密码至少4位');
      return;
    }
    try {
      await authApi.changePassword(oldPassword, newPassword);
      setMessage('密码修改成功');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || '密码修改失败');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20">
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-serif text-primary mb-4 font-bold tracking-tight">个人中心</h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          管理您的账户信息、安全设置与学术档案。
        </p>
        <div className="academic-rule mt-10"></div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-8 mb-12 border-b border-outline-variant">
        <button onClick={() => setTab('profile')}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 ${tab === 'profile' ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-on-surface'}`}>
          学业档案
        </button>
        <button onClick={() => setTab('security')}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 ${tab === 'security' ? 'text-primary border-primary' : 'text-on-surface-variant border-transparent hover:text-on-surface'}`}>
          安全设置
        </button>
      </div>

      {tab === 'profile' && (
        <div className="flex flex-col lg:flex-row gap-16 items-start">

          {/* Left: Progress visualization */}
          <section className="flex-[1] flex flex-col items-center justify-center relative py-16">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-secondary/30"></div>

            <h2 className="text-[13px] font-bold text-secondary uppercase tracking-widest mb-12">学术进度</h2>

            <div className="relative flex items-center justify-center mb-16">
              <svg className="w-64 h-64 -rotate-90">
                <circle className="text-surface-container stroke-current" cx="128" cy="128" r="110" strokeWidth="12" fill="transparent" />
                <circle className="text-primary stroke-current transition-all duration-1000 ease-out" cx="128" cy="128" r="110"
                  strokeWidth="12" fill="transparent" strokeLinecap="butt"
                  style={{ strokeDasharray: 691.15, strokeDashoffset: 124.4 }}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-6xl font-serif font-bold text-on-surface mb-1">82%</span>
                <span className="text-sm font-medium text-on-surface-variant">学术达成度</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 w-full max-w-sm">
              <div className="border-l-2 border-secondary/30 pl-5">
                <p className="text-xs font-bold text-on-surface-variant mb-2">角色</p>
                <p className="text-2xl font-serif font-bold text-primary">{role}</p>
              </div>
              <div className="border-l-2 border-secondary/30 pl-5">
                <p className="text-xs font-bold text-on-surface-variant mb-2">院系</p>
                <p className="text-lg font-serif font-bold text-primary">{user?.department || '-'}</p>
              </div>
            </div>
          </section>

          {/* Right: Quick links + account info */}
          <section className="flex-[1.5] space-y-8">
            <div>
              <h3 className="text-[13px] font-bold text-on-surface-variant mb-6 uppercase tracking-widest">快捷入口</h3>
              <div className="space-y-3">
                <Link to="/topics" className="group flex items-center justify-between p-5 bg-surface-container-low border border-transparent hover:border-outline-variant hover:bg-white transition-all cursor-pointer">
                  <div className="flex items-center gap-5">
                    <FileText className="w-6 h-6 text-primary" strokeWidth={1.5} />
                    <div>
                      <h4 className="text-lg font-serif font-bold text-on-surface group-hover:text-primary transition-colors">我的选题</h4>
                      <p className="text-xs text-on-surface-variant mt-0.5">查看已选择或正在申请的毕业设计课题</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-outline-variant group-hover:translate-x-1 group-hover:text-primary transition-all" />
                </Link>

                <Link to="/midterm" className="group flex items-center justify-between p-5 bg-surface-container-low border border-transparent hover:border-outline-variant hover:bg-white transition-all cursor-pointer">
                  <div className="flex items-center gap-5">
                    <Clock className="w-6 h-6 text-primary" strokeWidth={1.5} />
                    <div>
                      <h4 className="text-lg font-serif font-bold text-on-surface group-hover:text-primary transition-colors">过程记录</h4>
                      <p className="text-xs text-on-surface-variant mt-0.5">回顾周报提交记录与导师批改意见</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-outline-variant group-hover:translate-x-1 group-hover:text-primary transition-all" />
                </Link>

                <Link to="/thesis" className="group flex items-center justify-between p-5 bg-surface-container-low border border-transparent hover:border-outline-variant hover:bg-white transition-all cursor-pointer">
                  <div className="flex items-center gap-5">
                    <FileSignature className="w-6 h-6 text-primary" strokeWidth={1.5} />
                    <div>
                      <h4 className="text-lg font-serif font-bold text-on-surface group-hover:text-primary transition-colors">论文管理</h4>
                      <p className="text-xs text-on-surface-variant mt-0.5">提交和查看论文版本与评阅结果</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-outline-variant group-hover:translate-x-1 group-hover:text-primary transition-all" />
                </Link>
              </div>
            </div>

            <div className="pt-6 border-t border-outline-variant">
              <h3 className="text-[13px] font-bold text-on-surface-variant mb-6 uppercase tracking-widest">账户信息</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2.5 border-b border-outline-variant/30">
                  <span className="text-on-surface-variant">用户名</span>
                  <span className="font-medium text-on-surface">{user?.username}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-outline-variant/30">
                  <span className="text-on-surface-variant">姓名</span>
                  <span className="font-medium text-on-surface">{user?.real_name}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-outline-variant/30">
                  <span className="text-on-surface-variant">角色</span>
                  <span className="font-medium text-on-surface">{role}</span>
                </div>
                <div className="flex justify-between py-2.5 border-b border-outline-variant/30">
                  <span className="text-on-surface-variant">院系</span>
                  <span className="font-medium text-on-surface">{user?.department || '-'}</span>
                </div>
                {user?.student_id && (
                  <div className="flex justify-between py-2.5 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant">学号/教工号</span>
                    <span className="font-medium text-on-surface">{user.student_id}</span>
                  </div>
                )}
                {user?.phone && (
                  <div className="flex justify-between py-2.5 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant">电话</span>
                    <span className="font-medium text-on-surface">{user.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'security' && (
        <div className="max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <Shield className="w-8 h-8 text-primary" strokeWidth={1.5} />
            <div>
              <h2 className="text-2xl font-serif font-bold text-on-surface">修改密码</h2>
              <p className="text-sm text-on-surface-variant">定期更新密码以确保账户安全</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-error-container text-on-error-container text-sm border border-error/20">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-6 p-3 bg-primary/10 text-primary text-sm border border-primary/20">
              {message}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-6">
            <div className="group">
              <label className="text-sm font-medium text-on-surface">原密码</label>
              <div className="relative">
                <Lock className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="password" required value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  placeholder="输入当前密码"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="text-sm font-medium text-on-surface">新密码</label>
              <div className="relative">
                <Key className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="password" required value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="至少4位"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="text-sm font-medium text-on-surface">确认新密码</label>
              <div className="relative">
                <Key className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="password" required value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="再次输入新密码"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-8 py-3 bg-primary text-white font-medium text-sm hover:bg-primary-container transition-colors"
            >
              修改密码
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
