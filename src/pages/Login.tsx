import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, Lock, User } from 'lucide-react';
import { cn } from '../lib/utils';

export function Login() {
  const [role, setRole] = useState<'student' | 'teacher' | 'admin'>('teacher');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'student') {
      navigate('/student-dashboard');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <main className="relative flex flex-col lg:flex-row min-h-screen bg-surface">
      {/* Background Section (Desktop) */}
      <div className="hidden lg:flex w-full absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" 
          alt="Library Background" 
          className="w-full h-full object-cover"
        />
        {/* Overlay gradient using Academic Prestige logic */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-surface-inverse/80 backdrop-blur-sm"></div>
      </div>

      {/* Hero Content (Desktop) */}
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

      {/* Login Card Section */}
      <div className="relative z-20 w-full min-h-screen flex items-center justify-center lg:justify-end lg:pr-[10%] px-6">
        <div className="bg-white/95 backdrop-blur-md rounded-xl p-10 w-full max-w-[450px] shadow-2xl border border-white/20">
          <div className="lg:hidden flex justify-center mb-8 gap-2 items-center">
             <GraduationCap className="h-10 w-10 text-primary" />
             <h2 className="text-2xl font-serif font-bold text-primary">江苏大学</h2>
          </div>
          
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-serif text-primary mb-1">用户登录</h2>
            <p className="text-sm text-on-surface-variant tracking-wider uppercase">User Login</p>
          </div>

          {/* Role Selection Tabs */}
          <div className="flex border-b border-outline-variant mb-8">
            <button 
              onClick={() => setRole('student')}
              className={cn("flex-1 pb-3 text-sm font-medium transition-all group", role === 'student' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary')}
            >
              学生 <span className="block text-[10px] uppercase opacity-70 group-hover:opacity-100 mt-1">Student</span>
            </button>
            <button 
              onClick={() => setRole('teacher')}
              className={cn("flex-1 pb-3 text-sm font-medium transition-all group", role === 'teacher' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary')}
            >
              教师 <span className="block text-[10px] uppercase opacity-70 group-hover:opacity-100 mt-1">Teacher</span>
            </button>
            <button 
              onClick={() => setRole('admin')}
              className={cn("flex-1 pb-3 text-sm font-medium transition-all group", role === 'admin' ? 'text-primary border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary')}
            >
              管理员 <span className="block text-[10px] uppercase opacity-70 group-hover:opacity-100 mt-1">Admin</span>
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="group">
              <label className="flex justify-between items-end mb-1">
                <span className="text-sm font-medium text-on-surface">学号/账号</span>
              </label>
              <div className="relative">
                <User className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input 
                  type="text" 
                  required
                  placeholder="请输入您的账号" 
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group">
              <label className="flex justify-between items-end mb-1">
                <span className="text-sm font-medium text-on-surface">登录密码</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                <input 
                  type="password" 
                  required
                  placeholder="请输入您的密码" 
                  className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                />
              </div>
            </div>

            <div className="group pt-2">
               <div className="flex gap-4 items-end">
                  <div className="relative flex-grow">
                    <ShieldCheck className="absolute left-0 bottom-2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" strokeWidth={1.5} />
                    <input 
                      type="text" 
                      required
                      placeholder="验证码" 
                      className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-2 focus:ring-0 focus:border-primary transition-all text-on-surface placeholder:text-outline/50"
                    />
                  </div>
                  <div className="w-24 h-10 bg-surface-container flex items-center justify-center rounded border border-outline-variant cursor-pointer hover:border-primary shrink-0 relative overflow-hidden text-lg font-bold tracking-widest text-secondary opacity-80 backdrop-blur-sm shadow-inner">
                    <div className="absolute inset-0 bg-noise opacity-10"></div>
                     4K2M
                  </div>
               </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-4">
              <label className="flex items-center space-x-2 cursor-pointer text-on-surface-variant hover:text-on-surface">
                <input type="checkbox" className="rounded-sm border-outline text-primary focus:ring-primary w-3.5 h-3.5" />
                <span>记住我 <span className="opacity-60 text-[10px] uppercase ml-1">Remember Me</span></span>
              </label>
              <a href="#" className="text-primary hover:underline hover:text-primary-container font-medium">忘记密码?</a>
            </div>

            <button type="submit" className="w-full py-3.5 mt-2 bg-primary text-white rounded font-medium text-lg tracking-widest shadow-md hover:bg-primary-container active:scale-[0.98] transition-all flex flex-col items-center justify-center group overflow-hidden relative">
              <span className="relative z-10 flex items-center gap-2">立即登录 <span className="text-[10px] uppercase opacity-70 font-normal tracking-wide">Sign in now</span></span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-on-surface-variant">
            遇到问题? <a href="#" className="text-primary hover:underline px-1">登录指南</a> 或 <a href="#" className="text-primary hover:underline px-1">联系教务</a>
          </p>
        </div>
      </div>
      
      {/* Footer (Desktop) */}
      <footer className="absolute bottom-6 w-full z-10 hidden lg:flex justify-between items-center px-12 text-white/70 text-xs pointer-events-none">
        <div className="flex space-x-6">
          <a href="#" className="hover:text-white pointer-events-auto">帮助中心 Help Center</a>
          <a href="#" className="hover:text-white pointer-events-auto">联系我们 Contact Us</a>
        </div>
        <p>Copyright © 2024 江苏大学教务处. All Rights Reserved.</p>
      </footer>
    </main>
  );
}
