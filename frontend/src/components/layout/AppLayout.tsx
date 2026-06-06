import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search, LayoutDashboard, FileText, CheckSquare, GraduationCap, History, Layers, LogOut, BookOpen, Users, Shield, TrendingUp, ClipboardList, Calendar, CalendarClock, Award, Globe, Building2, Printer } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';

const studentNav = [
  { icon: LayoutDashboard, label: '我的看板', path: '/student-dashboard' },
  { icon: Layers, label: '选题大厅', path: '/topics' },
  { icon: ClipboardList, label: '任务书', path: '/task-book' },
  { icon: FileText, label: '开题报告', path: '/opening-report' },
  { icon: Globe, label: '外文翻译', path: '/foreign-translation' },
  { icon: CheckSquare, label: '过程汇报', path: '/midterm' },
  { icon: BookOpen, label: '论文提交', path: '/thesis' },
  { icon: Calendar, label: '答辩安排', path: '/defense' },
  { icon: TrendingUp, label: '成绩查看', path: '/grades' },
  { icon: Building2, label: '校外申请', path: '/off-campus' },
  { icon: Printer, label: '材料打印', path: '/material-print' },
  { icon: History, label: '归档记录', path: '/archive' },
];

const teacherNav = [
  { icon: LayoutDashboard, label: '工作看板', path: '/dashboard' },
  { icon: Layers, label: '课题管理', path: '/topics' },
  { icon: ClipboardList, label: '任务书', path: '/task-book' },
  { icon: FileText, label: '开题审阅', path: '/opening-report' },
  { icon: Globe, label: '外文翻译', path: '/foreign-translation' },
  { icon: CheckSquare, label: '过程检查', path: '/midterm' },
  { icon: BookOpen, label: '论文评阅', path: '/thesis' },
  { icon: Calendar, label: '答辩管理', path: '/defense' },
  { icon: TrendingUp, label: '成绩录入', path: '/grades' },
  { icon: Printer, label: '材料打印', path: '/material-print' },
  { icon: History, label: '归档记录', path: '/archive' },
];

const adminNav = [
  { icon: LayoutDashboard, label: '管理看板', path: '/dashboard' },
  { icon: Layers, label: '课题审核', path: '/topics' },
  { icon: Users, label: '系统管理', path: '/admin' },
  { icon: CalendarClock, label: '教学秘书', path: '/teaching-secretary' },
  { icon: Award, label: '教学院长', path: '/teaching-dean' },
  { icon: CheckSquare, label: '过程管理', path: '/process' },
  { icon: Calendar, label: '答辩安排', path: '/defense' },
  { icon: TrendingUp, label: '成绩发布', path: '/grades' },
  { icon: Printer, label: '材料打印', path: '/material-print' },
  { icon: History, label: '归档记录', path: '/archive' },
  { icon: Shield, label: '通知中心', path: '/notifications' },
];

const teachingSecretaryNav = [
  { icon: LayoutDashboard, label: '管理看板', path: '/dashboard' },
  { icon: Layers, label: '课题审核', path: '/topics' },
  { icon: CalendarClock, label: '教学秘书', path: '/teaching-secretary' },
  { icon: CheckSquare, label: '过程管理', path: '/process' },
  { icon: Calendar, label: '答辩安排', path: '/defense' },
  { icon: TrendingUp, label: '成绩发布', path: '/grades' },
  { icon: History, label: '归档记录', path: '/archive' },
  { icon: Shield, label: '通知中心', path: '/notifications' },
];

const teachingDeanNav = [
  { icon: LayoutDashboard, label: '管理看板', path: '/dashboard' },
  { icon: Award, label: '教学院长', path: '/teaching-dean' },
  { icon: History, label: '归档记录', path: '/archive' },
  { icon: Shield, label: '通知中心', path: '/notifications' },
];

const majorLeaderNav = [
  { icon: LayoutDashboard, label: '管理看板', path: '/dashboard' },
  { icon: Award, label: '专业负责人', path: '/major-leader' },
  { icon: Globe, label: '外文翻译', path: '/foreign-translation' },
  { icon: History, label: '归档记录', path: '/archive' },
  { icon: Shield, label: '通知中心', path: '/notifications' },
];

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = user?.role === 'student' ? studentNav :
                   user?.role === 'teaching_dean' ? teachingDeanNav :
                   user?.role === 'major_leader' ? majorLeaderNav :
                   user?.role === 'teaching_secretary' ? teachingSecretaryNav :
                   user?.role === 'admin' || user?.role === 'dept_head' ? adminNav :
                   teacherNav;

  const displayName = user?.real_name || '用户';
  const department = user?.department || '';
  const roleLabel = user?.role === 'student' ? '学生' :
                    user?.role === 'teacher' ? '教师' :
                    user?.role === 'admin' ? '管理员' :
                    user?.role === 'dept_head' ? '系主任' :
                    user?.role === 'teaching_secretary' ? '教学秘书' :
                    user?.role === 'teaching_dean' ? '教学院长' :
                    user?.role === 'major_leader' ? '专业负责人' :
                    user?.role === 'defense_recorder' ? '答辩录入员' : '';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const homePath = user?.role === 'student' ? '/student-dashboard' : '/dashboard';

  return (
    <div className="min-h-screen bg-surface">
      <header className="fixed top-0 w-full h-20 bg-surface border-b border-outline-variant flex justify-between items-center px-8 z-50">
        <div className="flex items-center gap-6">
          <Link to={homePath} className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" strokeWidth={1.5} />
            <span className="text-2xl font-serif font-bold text-primary tracking-tight">江苏大学毕设系统</span>
          </Link>
          <span className="hidden lg:inline text-xs font-bold text-on-surface-variant bg-surface-container-low px-3 py-1 uppercase tracking-wider">{roleLabel}</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="relative hidden md:block">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder="搜索..."
              className="bg-surface-container-low border-b border-outline-variant pl-10 pr-4 py-1.5 focus:outline-none focus:border-primary text-sm w-48 transition-colors"
            />
          </div>
          <div className="flex items-center gap-4 text-on-surface-variant">
            <Link to="/notifications" className="relative cursor-pointer hover:text-primary transition-colors">
              <Bell className="w-6 h-6" strokeWidth={1.5} />
            </Link>
            <button onClick={handleLogout} className="cursor-pointer hover:text-error transition-colors" title="退出登录">
              <LogOut className="w-6 h-6" strokeWidth={1.5} />
            </button>
          </div>
          <Link to="/profile" className="flex items-center gap-3 bg-surface-container-low px-4 py-1.5 rounded-full border border-outline-variant cursor-pointer hover:border-outline hover:bg-surface-container transition-colors">
            <span className="text-sm font-medium text-on-surface">{displayName}</span>
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden text-xs font-bold text-primary">
              {displayName[0]}
            </div>
          </Link>
        </div>
      </header>

      <aside className="fixed left-0 top-20 h-[calc(100vh-80px)] w-64 bg-surface border-r border-outline-variant hidden lg:flex flex-col py-8 z-40">
        <div className="px-6 mb-8">
          <h2 className="text-2xl font-serif text-primary">{user?.role === 'student' ? '学业台' : user?.role === 'admin' ? '管理台' : '工作台'}</h2>
          <p className="text-sm text-on-surface-variant opacity-80 mt-1">{department}</p>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={cn(
                  "flex items-center gap-4 py-3 pl-6 pr-4 transition-all duration-200",
                  isActive
                    ? "text-primary font-medium border-l-4 border-primary bg-surface-container-high"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface border-l-4 border-transparent"
                )}
              >
                <item.icon className="w-5 h-5" strokeWidth={isActive ? 2 : 1.5} />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-6 mt-auto pt-6 border-t border-outline-variant">
          <p className="text-[10px] text-outline uppercase tracking-wider">
            {user?.role === 'student' ? 'Student Console' : user?.role === 'admin' ? 'Admin Console' : 'Teacher Console'}
          </p>
        </div>
      </aside>

      <main className="lg:ml-64 pt-20 min-h-screen pb-16">
        <div className="p-8 lg:p-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
