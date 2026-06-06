import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, User, Mail, Building, ArrowLeft } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { authApi } from '../services/api';

type Mode = 'login' | 'register' | 'forgot';

export function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [role, setRole] = useState<'student' | 'teacher' | 'admin' | 'teaching_secretary' | 'teaching_dean' | 'major_leader'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [realName, setRealName] = useState('');
  const [department, setDepartment] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, user, loading: authLoading } = useAuth();

  React.useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'student') navigate('/student-dashboard', { replace: true });
      else if (user.role === 'teaching_dean') navigate('/teaching-dean', { replace: true });
      else if (user.role === 'major_leader') navigate('/major-leader', { replace: true });
      else if (user.role === 'teaching_secretary') navigate('/teaching-secretary', { replace: true });
      else navigate('/dashboard', { replace: true });
    }
  }, [authLoading]);

  const resetForm = (newMode: Mode) => {
    setMode(newMode);
    setError('');
    setSuccess('');
    setUsername('');
    setPassword('');
    setRealName('');
    setDepartment('');
    if (newMode === 'register') setRole('student');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(username, password);
      if (loggedInUser.role === 'student') navigate('/student-dashboard', { replace: true });
      else if (loggedInUser.role === 'teaching_dean') navigate('/teaching-dean', { replace: true });
      else if (loggedInUser.role === 'major_leader') navigate('/major-leader', { replace: true });
      else if (loggedInUser.role === 'teaching_secretary') navigate('/teaching-secretary', { replace: true });
      else navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!username || !password || !realName) {
      setError('请填写所有必填字段');
      return;
    }
    setLoading(true);
    try {
      await authApi.register({ username, password, real_name: realName, role, department });
      setSuccess('注册成功！请切换到登录页面进行登录。');
      setUsername('');
      setPassword('');
      setRealName('');
      setDepartment('');
    } catch (err: any) {
      setError(err.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    if (mode === 'login') {
      return (
        <>
          <div className="flex border-b border-outline-variant mb-8">
            {(['student', 'teacher', 'admin', 'teaching_secretary', 'teaching_dean', 'major_leader'] as const).map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={cn(
                  "flex-1 pb-3 text-sm font-medium transition-all group",
                  role === r ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'
                )}
              >
                {r === 'student' ? '学生' : r === 'teacher' ? '教师' : r === 'teaching_secretary' ? '教学秘书' : r === 'teaching_dean' ? '教学院长' : r === 'major_leader' ? '专业负责人' : '管理员'}
                <span className="block text-[10px] uppercase opacity-70 group-hover:opacity-100 mt-1">
                  {r === 'student' ? 'Student' : r === 'teacher' ? 'Teacher' : r === 'teaching_secretary' ? 'Secretary' : r === 'teaching_dean' ? 'Dean' : r === 'major_leader' ? 'Major Leader' : 'Admin'}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="group">
              <label className="text-sm font-medium text-on-surface">账号</label>
              <div className="relative">
                <User className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="text" required value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="请输入您的账号"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="text-sm font-medium text-on-surface">登录密码</label>
              <div className="relative">
                <Lock className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="password" required value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="请输入您的密码"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 mt-2 bg-primary text-white rounded font-medium text-lg tracking-widest shadow-md hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? '登录中...' : '立即登录'}
            </button>
          </form>

          <div className="mt-8 flex justify-between text-xs">
            <button onClick={() => resetForm('register')} className="text-on-surface-variant hover:text-primary transition-colors">
              还没有账号？<span className="underline">立即注册</span>
            </button>
            <button onClick={() => resetForm('forgot')} className="text-on-surface-variant hover:text-primary transition-colors">
              忘记密码？
            </button>
          </div>
        </>
      );
    }

    if (mode === 'register') {
      return (
        <>
          <button onClick={() => resetForm('login')} className="flex items-center gap-1 text-sm text-on-surface-variant hover:text-primary transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" /> 返回登录
          </button>

          <div className="flex border-b border-outline-variant mb-8">
            {(['student', 'teacher', 'teaching_secretary', 'teaching_dean', 'major_leader'] as const).map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={cn(
                  "flex-1 pb-3 text-sm font-medium transition-all",
                  role === r ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'
                )}
              >
                {r === 'student' ? '学生注册' : r === 'teacher' ? '教师注册' : r === 'teaching_secretary' ? '教学秘书注册' : r === 'teaching_dean' ? '教学院长注册' : '专业负责人注册'}
              </button>
            ))}
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div className="group">
              <label className="text-sm font-medium text-on-surface">账号 *</label>
              <div className="relative">
                <User className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="text" required value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder={role === 'student' ? '学号' : role === 'teacher' ? '教工号' : role === 'teaching_secretary' ? '工号或用户名' : role === 'teaching_dean' ? '工号或用户名' : '工号或用户名'}
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="text-sm font-medium text-on-surface">姓名 *</label>
              <div className="relative">
                <Mail className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="text" required value={realName}
                  onChange={e => setRealName(e.target.value)}
                  placeholder="真实姓名"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="text-sm font-medium text-on-surface">密码 *</label>
              <div className="relative">
                <Lock className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="password" required value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="至少4位密码"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="text-sm font-medium text-on-surface">院系</label>
              <div className="relative">
                <Building className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input
                  type="text" value={department}
                  onChange={e => setDepartment(e.target.value)}
                  placeholder="如：计算机科学与技术学院"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full py-3.5 mt-2 bg-primary text-white rounded font-medium text-lg tracking-widest shadow-md hover:bg-primary-container active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {loading ? '注册中...' : '立即注册'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs">
            <button onClick={() => resetForm('login')} className="text-on-surface-variant hover:text-primary transition-colors">
              已有账号？<span className="underline">立即登录</span>
            </button>
          </div>
        </>
      );
    }

    // forgot password
    return (
      <>
        <button onClick={() => resetForm('login')} className="flex items-center gap-1 text-sm text-on-surface-variant hover:text-primary transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> 返回登录
        </button>

        <div className="space-y-6 text-center">
          <div className="py-8">
            <Lock className="w-16 h-16 text-primary/30 mx-auto mb-4" strokeWidth={1} />
            <p className="text-on-surface-variant leading-relaxed">
              请联系系统管理员重置密码。
            </p>
            <p className="text-sm text-outline mt-3">
              管理员邮箱：admin@ujs.edu.cn
            </p>
          </div>
          <button
            onClick={() => resetForm('login')}
            className="w-full py-3 border border-outline-variant text-on-surface-variant rounded font-medium text-sm hover:bg-surface-container transition-colors"
          >
            返回登录
          </button>
        </div>
      </>
    );
  };

  return (
    <main className="relative flex flex-col lg:flex-row min-h-screen bg-surface">
      <div className="hidden lg:flex w-full absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
          alt="Library Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-surface-inverse/80 backdrop-blur-sm"></div>
      </div>

      <div className="hidden lg:flex absolute left-[10%] top-1/2 -translate-y-1/2 z-10 flex-col text-white max-w-xl">
        <h1 className="text-5xl font-serif font-bold leading-tight drop-shadow-lg mb-4">
          江苏大学毕业设计<br/>管理系统
        </h1>
        <p className="text-xl font-light opacity-90 tracking-wide mb-8 drop-shadow-md">
          Graduation Project Management System
        </p>
        <div className="w-24 h-1 bg-academic-gold mb-8 rounded"></div>
        <p className="text-lg italic opacity-80 font-light font-serif">
          "博学、求是、明德"
        </p>
      </div>

      <div className="relative z-20 w-full min-h-screen flex items-center justify-center lg:justify-end lg:pr-[10%] px-6">
        <div className="bg-white/95 backdrop-blur-md rounded-xl p-10 w-full max-w-[450px] shadow-2xl border border-white/20">
          <div className="lg:hidden flex justify-center mb-8 gap-2 items-center">
            <GraduationCap className="h-10 w-10 text-primary" />
            <h2 className="text-2xl font-serif font-bold text-primary">江苏大学</h2>
          </div>

          <div className="mb-8 text-center">
            <h2 className="text-3xl font-serif text-primary mb-1">
              {mode === 'login' ? '用户登录' : mode === 'register' ? '账号注册' : '找回密码'}
            </h2>
            <p className="text-sm text-on-surface-variant tracking-wider uppercase">
              {mode === 'login' ? 'User Login' : mode === 'register' ? 'Register' : 'Reset Password'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-error-container text-on-error-container text-sm rounded border border-error/20">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-6 p-3 bg-primary/10 text-primary text-sm rounded border border-primary/20">
              {success}
            </div>
          )}

          {renderForm()}
        </div>
      </div>

      <footer className="absolute bottom-6 w-full z-10 hidden lg:flex justify-between items-center px-12 text-white/70 text-xs pointer-events-none">
        <div className="flex space-x-6">
          <a href="#" className="hover:text-white pointer-events-auto">帮助中心</a>
          <a href="#" className="hover:text-white pointer-events-auto">联系我们</a>
        </div>
        <p>Copyright 2024 江苏大学教务处. All Rights Reserved.</p>
      </footer>
    </main>
  );
}
