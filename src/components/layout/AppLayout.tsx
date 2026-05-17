import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Bell, Settings, Search, BookOpen, LayoutDashboard, FileText, CheckSquare, GraduationCap, History, Layers } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: '我的看板', path: '/dashboard' },
  { icon: Layers, label: '选题大厅', path: '/topics' },
  { icon: FileText, label: '开题报告', path: '/opening-report' },
  { icon: CheckSquare, label: '中期检查', path: '/midterm' },
  { icon: BookOpen, label: '论文提交', path: '/thesis' },
  { icon: GraduationCap, label: '答辩管理', path: '/defense' },
  { icon: History, label: '归档记录', path: '/archive' },
];

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-surface">
      {/* Top Header */}
      <header className="fixed top-0 w-full h-20 bg-surface border-b border-outline-variant flex justify-between items-center px-8 z-50">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" strokeWidth={1.5} />
            <span className="text-2xl font-serif font-bold text-primary tracking-tight">江苏大学毕设系统</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-8 ml-8">
            <Link to="/dashboard" className={cn("text-[15px] pb-1 transition-colors relative", (location.pathname === '/dashboard' || location.pathname === '/student-dashboard') ? "text-primary font-medium border-b-2 border-primary" : "text-on-surface-variant hover:text-primary")}>首页</Link>
            <Link to="/topics" className={cn("text-[15px] pb-1 transition-colors relative", location.pathname === '/topics' ? "text-primary font-medium border-b-2 border-primary" : "text-on-surface-variant hover:text-primary")}>课题申报</Link>
            <Link to="/process" className={cn("text-[15px] pb-1 transition-colors relative", location.pathname === '/process' ? "text-primary font-medium border-b-2 border-primary" : "text-on-surface-variant hover:text-primary")}>过程管理</Link>
            <Link to="/thesis-review" className={cn("text-[15px] pb-1 transition-colors relative", location.pathname === '/thesis-review' ? "text-primary font-medium border-b-2 border-primary" : "text-on-surface-variant hover:text-primary")}>论文评阅</Link>
            <Link to="/grades" className={cn("text-[15px] pb-1 transition-colors relative", location.pathname === '/grades' ? "text-primary font-medium border-b-2 border-primary" : "text-on-surface-variant hover:text-primary")}>成绩统计</Link>
          </nav>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="relative hidden md:block">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input 
              type="text" 
              placeholder="搜索资源或学生..." 
              className="bg-surface-container-low border-b border-outline-variant pl-10 pr-4 py-1.5 focus:outline-none focus:border-primary text-sm w-64 transition-colors"
            />
          </div>
          <div className="flex items-center gap-4 text-on-surface-variant">
            <Link to="/notifications" className="relative cursor-pointer hover:text-primary transition-colors">
              <Bell className="w-6 h-6" strokeWidth={1.5} />
              <div className="absolute top-0 right-0 w-2 h-2 bg-tertiary rounded-full ring-2 ring-surface"></div>
            </Link>
            <Settings className="w-6 h-6 cursor-pointer hover:text-primary transition-colors" strokeWidth={1.5} />
          </div>
          <Link to="/profile" className="flex items-center gap-3 bg-surface-container-low px-4 py-1.5 rounded-full border border-outline-variant cursor-pointer hover:border-outline hover:bg-surface-container transition-colors">
            <span className="text-sm font-medium text-on-surface">个人中心</span>
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
               <img src="https://ui-avatars.com/api/?name=王教授&background=005217&color=fff&font-size=0.4" alt="avatar" />
            </div>
          </Link>
        </div>
      </header>

      {/* Sidebar */}
      <aside className="fixed left-0 top-20 h-[calc(100vh-80px)] w-64 bg-surface border-r border-outline-variant hidden lg:flex flex-col py-8 z-40">
        <div className="px-6 mb-8">
          <h2 className="text-2xl font-serif text-primary">工作台</h2>
          <p className="text-sm text-on-surface-variant opacity-80 mt-1">计算机科学与工程学院</p>
        </div>
        
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <Link 
              key={item.label}
              to={item.path}
              className={cn(
                "flex items-center gap-4 py-3 pl-6 pr-4 transition-all duration-200",
                (location.pathname === item.path || (location.pathname === '/student-dashboard' && item.path === '/dashboard'))
                  ? "text-primary font-medium border-l-4 border-primary bg-surface-container-high" 
                  : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface border-l-4 border-transparent"
              )}
            >
              <item.icon className="w-5 h-5" strokeWidth={(location.pathname === item.path || (location.pathname === '/student-dashboard' && item.path === '/dashboard')) ? 2 : 1.5} />
              <span className="text-sm">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-6 mt-auto">
          <button className="w-full py-2.5 bg-primary text-white rounded font-medium text-sm hover:bg-primary-container transition-colors shadow-sm">
            发起申请
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="lg:ml-64 pt-20 min-h-screen pb-16">
        <div className="p-8 lg:p-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
