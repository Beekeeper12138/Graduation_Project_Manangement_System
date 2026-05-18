import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, UploadCloud, Megaphone, MessageSquare, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { statisticsApi } from '../services/api';
import type { DashboardData } from '../types';

const iconMap: Record<string, React.ElementType> = {
  review: UploadCloud, announcement: Megaphone, message: MessageSquare,
  success: UploadCloud, warning: AlertCircle, info: MessageSquare,
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  return `${Math.floor(hours / 24)}天前`;
}

export function TeacherDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statisticsApi.dashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20 text-on-surface-variant text-lg font-serif">加载中...</div>;
  }

  return (
    <div className="max-w-[1280px] mx-auto space-y-12 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">工作台</h1>
          <p className="text-on-surface-variant mt-2 max-w-xl text-sm leading-relaxed">
            欢迎回来，{user?.real_name}。这里是您指导学生的实时状态以及待处理的行政任务。
          </p>
        </div>
      </div>

      {/* Stats - Asymmetric numeric layout */}
      <section className="flex flex-wrap gap-x-16 gap-y-8">
        <div className="space-y-2">
          <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">指导学生</p>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-serif text-primary">{data?.studentCount || 0}</span>
            <span className="text-sm text-on-surface-variant">人</span>
          </div>
          <div className="h-0.5 w-16 bg-primary/40 mt-2"></div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-tertiary tracking-widest uppercase">待办事项</p>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-serif text-tertiary">{String(data?.pendingCount || 0).padStart(2, '0')}</span>
            <span className="text-sm text-on-surface-variant">项</span>
          </div>
          <div className="h-0.5 w-16 bg-tertiary/40 mt-2"></div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">已入中期</p>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-serif text-on-surface">{String(data?.midtermCount || 0).padStart(2, '0')}</span>
            <span className="text-sm text-on-surface-variant">人</span>
          </div>
          <div className="h-0.5 w-16 bg-on-surface/20 mt-2"></div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">完成率</p>
          <div className="flex items-baseline gap-2">
            <span className="text-6xl font-serif text-on-surface">{data?.completionRate || 0}%</span>
          </div>
          <div className="h-0.5 w-16 bg-secondary/40 mt-2"></div>
        </div>
      </section>

      <div className="flex flex-col lg:flex-row gap-16 pt-4">
        {/* Student Progress List - Left 2/3 */}
        <section className="flex-[2] space-y-6">
          <div className="flex justify-between items-end border-b border-outline-variant pb-3">
            <h2 className="text-2xl font-serif text-on-surface">学生实时追踪</h2>
            <button className="text-primary text-xs font-bold uppercase tracking-wider hover:underline flex items-center gap-1 transition-all">
              完整名单 <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-6">
            {[
              { name: '张明远', dept: '计算机科学与技术 2021级', id: '2020280145', topic: '基于大模型的知识库构建与语义检索研究', status: '中期检查中', progress: 60 },
              { name: '李思涵', dept: '软件工程 2021级', id: '2020280122', topic: '分布式系统一致性协议及其在金融系统中的应用', status: '文献综述已完成', progress: 45 },
            ].map((student, idx) => (
              <div key={idx} className="group relative pl-6 py-4 border-l-2 border-outline-variant hover:border-primary transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-on-surface group-hover:text-primary transition-colors">{student.name}</h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">{student.dept} · {student.id}</p>
                  </div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider border border-primary/20 px-2 py-0.5">
                    {student.status}
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant mb-4">{student.topic}</p>
                <div>
                  <div className="flex justify-between text-[11px] mb-1 text-on-surface-variant font-medium">
                    <span>总体进度</span>
                    <span>{student.progress}%</span>
                  </div>
                  <div className="h-1 w-full bg-surface-container rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${student.progress}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Notifications - Right 1/3 */}
        <section className="flex-[1] space-y-6">
          <div className="border-b border-outline-variant pb-3">
            <h2 className="text-2xl font-serif text-on-surface">动态通知</h2>
          </div>

          <div className="space-y-8">
            {(data?.notifications || []).slice(0, 5).map((n, i) => {
              const Icon = iconMap[n.type] || MessageSquare;
              return (
                <div key={n.id} className="relative flex gap-4 before:absolute before:left-[19px] before:top-10 before:bottom-[-24px] before:w-px before:bg-outline-variant last:before:hidden">
                  <div className={cn("z-10 w-10 h-10 shrink-0 rounded-full flex items-center justify-center border",
                    n.type === 'warning' ? "bg-tertiary/10 text-tertiary border-tertiary/20" :
                    n.type === 'success' ? "bg-primary/10 text-primary border-primary/20" :
                    "bg-secondary/10 text-secondary border-secondary/20"
                  )}>
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="flex justify-between items-start">
                      <h4 className="text-sm font-bold text-on-surface">{n.title}</h4>
                      <span className="text-[10px] text-on-surface-variant whitespace-nowrap ml-2">{timeAgo(n.created_at)}</span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{n.content}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="w-full py-3 text-xs font-bold text-on-surface-variant hover:text-primary transition-all border-t border-outline-variant pt-6">
            查看全部动态
          </button>
        </section>
      </div>
    </div>
  );
}
