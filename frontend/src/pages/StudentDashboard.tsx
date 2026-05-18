import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle, Clock, FileText, ChevronRight, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { statisticsApi } from '../services/api';
import type { DashboardData } from '../types';

export function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    statisticsApi.dashboard().then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20 text-on-surface-variant text-lg font-serif">加载中...</div>;
  }

  const steps = data?.progressSteps || [];
  const currentStep = steps.find(s => s.status === 'current');

  return (
    <div className="max-w-[1280px] mx-auto space-y-12 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">学业状态直通车</h1>
          <p className="text-on-surface-variant mt-2 max-w-xl text-sm leading-relaxed">
            欢迎回来，{user?.real_name}。以下是您的毕业设计最新进展和待办任务。
          </p>
        </div>
      </div>

      {/* Step Timeline */}
      <div className="relative py-8">
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-outline-variant hidden md:block"></div>
        <div className="absolute left-0 top-1/2 h-0.5 bg-primary hidden md:block"
          style={{ width: `${(steps.filter(s => s.status === 'completed').length / Math.max(steps.length - 1, 1)) * 100}%` }}></div>
        <h2 className="text-2xl font-serif text-on-surface mb-8 md:text-center">
          当前阶段：{currentStep?.title || '未开始'} {currentStep?.status === 'current' ? '进行中' : ''}
        </h2>

        <div className="flex flex-col md:flex-row justify-between items-stretch gap-4 relative">
          {steps.map((step, i) => (
            <div key={i} className="flex-1 flex md:flex-col items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center relative z-10 border-2 transition-all",
                step.status === 'completed' ? "bg-primary border-primary text-white shadow-lg" :
                step.status === 'current' ? "bg-surface border-primary text-primary shadow-md ring-4 ring-primary/10" :
                "bg-surface border-outline-variant text-outline-variant"
              )}>
                {step.status === 'completed' ? <CheckCircle className="w-5 h-5" strokeWidth={3} /> :
                 step.status === 'current' ? <span className="text-sm font-bold">{i + 1}</span> :
                 <span className="text-sm">{i + 1}</span>}
              </div>
              <div className="text-center md:text-center">
                <p className={cn("font-bold text-sm", step.status === 'current' ? "text-primary" : "text-on-surface-variant")}>{step.title}</p>
                <p className="text-[11px] text-on-surface-variant mt-0.5">{step.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-16 pt-4">
        {/* Current Status - Left 3/5 */}
        <section className="flex-[3] space-y-8">
          <div className="border-b border-outline-variant pb-3">
            <h2 className="text-2xl font-serif text-on-surface">当前状态</h2>
          </div>

          {data?.selection && (
            <div className="py-4 border-l-4 border-l-primary pl-6">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">已选课题</p>
              <h3 className="text-xl font-bold text-on-surface mb-1">{data.selection.title}</h3>
              <p className="text-sm text-on-surface-variant">指导教师：{data.selection.teacher_name} · {data.selection.field}</p>
            </div>
          )}

          {data?.opening && (
            <div className={cn(
              "py-4 pl-6 border-l-4",
              data.opening.status === 'approved' ? "border-l-primary" : "border-l-tertiary"
            )}>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">开题报告</p>
              <div className="flex items-baseline gap-3">
                <span className={cn("text-lg font-bold", data.opening.status === 'approved' ? "text-primary" : "text-tertiary")}>
                  {data.opening.status === 'approved' ? '已通过' : data.opening.status === 'submitted' ? '审核中' : '草稿'}
                </span>
                <Clock className="w-3.5 h-3.5 text-on-surface-variant" />
              </div>
              {data.opening.teacher_feedback && (
                <p className="text-sm text-on-surface-variant mt-2 italic border-l-2 border-secondary/30 pl-3">{data.opening.teacher_feedback}</p>
              )}
            </div>
          )}

          {data?.thesis && (
            <div className="py-4 pl-6 border-l-4 border-l-secondary">
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">论文提交</p>
              <div className="flex items-baseline gap-3">
                <span className="text-lg font-bold text-on-surface">{data.thesis.version === 'final' ? '定稿' : data.thesis.version === 'revision' ? '修改稿' : '初稿'}</span>
                <span className="text-sm text-on-surface-variant">{data.thesis.status === 'submitted' ? '已提交' : '草稿'}</span>
              </div>
              {data.thesis.plagiarism_rate > 0 && (
                <p className="text-sm text-on-surface-variant mt-1">查重率：<span className={cn("font-bold", data.thesis.plagiarism_rate < 30 ? "text-primary" : "text-error")}>{data.thesis.plagiarism_rate}%</span></p>
              )}
            </div>
          )}

          {data?.defense && (
            <div className="py-4 pl-6 border-l-4 border-l-secondary">
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2">答辩安排</p>
              <p className="text-lg font-bold text-on-surface">{data.defense.time?.slice(0, 16) || '待安排'}</p>
              <p className="text-sm text-on-surface-variant">{data.defense.room}</p>
            </div>
          )}

          {!data?.selection && (
            <div className="py-8 text-center">
              <p className="text-on-surface-variant text-sm mb-4">您还未选择毕业设计课题</p>
              <Link to="/topics" className="text-primary text-sm font-bold hover:underline flex items-center justify-center gap-1">
                前往选题大厅 <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </section>

        {/* Resources / Quick Actions - Right 2/5 */}
        <section className="flex-[2] space-y-8">
          <div className="border-b border-outline-variant pb-3">
            <h2 className="text-2xl font-serif text-on-surface">快捷入口</h2>
          </div>

          <div className="flex flex-col gap-4">
            <Link to="/topics" className="group flex items-center justify-between p-5 hover:pl-7 transition-all border border-outline-variant hover:border-primary/50">
              <div className="flex items-center gap-4">
                <BookOpen className="w-7 h-7 text-primary group-hover:scale-110 transition-transform" strokeWidth={1.5} />
                <div>
                  <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">选题大厅</h4>
                  <p className="text-xs text-on-surface-variant mt-0.5">浏览和选择毕业设计课题</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-outline group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </Link>

            <Link to="/opening-report" className="group flex items-center justify-between p-5 hover:pl-7 transition-all border border-outline-variant hover:border-primary/50">
              <div className="flex items-center gap-4">
                <FileText className="w-7 h-7 text-secondary group-hover:scale-110 transition-transform" strokeWidth={1.5} />
                <div>
                  <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">开题报告</h4>
                  <p className="text-xs text-on-surface-variant mt-0.5">提交和查看开题报告审阅意见</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-outline group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </Link>

            <Link to="/thesis" className="group flex items-center justify-between p-5 hover:pl-7 transition-all border border-outline-variant hover:border-primary/50">
              <div className="flex items-center gap-4">
                <BookOpen className="w-7 h-7 text-secondary group-hover:scale-110 transition-transform" strokeWidth={1.5} />
                <div>
                  <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">论文提交</h4>
                  <p className="text-xs text-on-surface-variant mt-0.5">提交论文初稿/修改稿/定稿</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-outline group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </Link>
          </div>

          {/* Notifications preview */}
          {(data?.notifications || []).length > 0 && (
            <div className="pt-6 border-t border-outline-variant">
              <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-4">最新消息</h3>
              <div className="space-y-3">
                {(data?.notifications || []).slice(0, 3).map(n => (
                  <div key={n.id} className={cn("text-sm py-2 border-l-2 pl-3", n.type === 'warning' ? "border-l-tertiary" : "border-l-primary/30")}>
                    <p className="font-medium text-on-surface">{n.title}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
