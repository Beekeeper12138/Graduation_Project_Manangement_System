import React from 'react';
import { BookOpen, CheckCircle, Clock, FileText, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export function StudentDashboard() {
  return (
    <div className="max-w-[1280px] mx-auto space-y-12 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">学业状态直通车</h1>
          <p className="text-on-surface-variant mt-2 max-w-xl text-sm leading-relaxed">
            欢迎回来，张明远。以下是您的毕业设计最新进展和待办任务。
          </p>
        </div>
      </div>

       {/* Step Timeline */}
       <div className="bg-white rounded-lg border border-outline-variant p-8 shadow-sm card-shadow overflow-hidden relative">
         <div className="absolute top-0 right-0 p-8 opacity-5">
            <BookOpen className="w-64 h-64 text-primary" />
         </div>
         <h2 className="text-2xl font-serif text-on-surface mb-8 relative z-10">当前阶段：开题报告审核中</h2>
         
         <div className="flex flex-col md:flex-row justify-between items-stretch gap-4 relative z-10">
           {/* Steps */}
           {[
             { title: '选题阶段', status: 'completed', date: '3月15日' },
             { title: '开题阶段', status: 'current', date: '进行中' },
             { title: '中期检查', status: 'pending', date: '预计5月初' },
             { title: '论文答辩', status: 'pending', date: '预计6月中' }
           ].map((step, i) => (
             <div key={i} className="flex-1 relative">
                {/* Connector */}
                {i < 3 && <div className={cn("hidden md:block absolute top-[15px] left-[50%] right-[-50%] h-[2px]", step.status === 'completed' ? 'bg-primary' : 'bg-outline-variant')} />}
                
                <div className="flex flex-col items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center relative z-10 shadow-sm border-2",
                    step.status === 'completed' ? "bg-primary border-primary text-white" : 
                    step.status === 'current' ? "bg-surface border-primary text-primary shadow-lg" : 
                    "bg-surface border-outline-variant text-outline-variant"
                  )}>
                    {step.status === 'completed' ? <CheckCircle className="w-4 h-4" strokeWidth={3} /> : <span className="text-sm font-bold">{i + 1}</span>}
                  </div>
                  <div className="text-center">
                    <p className={cn("font-bold text-sm", step.status === 'current' ? "text-primary" : "text-on-surface-variant")}>{step.title}</p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">{step.date}</p>
                  </div>
                </div>
             </div>
           ))}
         </div>
       </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4">
        {/* Current Task */}
        <section className="space-y-6">
          <div className="border-b border-outline-variant pb-3">
             <h2 className="text-2xl font-serif text-on-surface">当前任务</h2>
          </div>
          <div className="bg-white p-6 rounded-lg border-l-4 border-l-tertiary border border-outline-variant shadow-sm card-shadow hover:shadow-md transition-shadow">
             <div className="flex justify-between items-start mb-4">
               <h3 className="text-lg font-bold text-on-surface">等待指导导师审核开题报告</h3>
               <span className="px-2 py-1 bg-tertiary/10 text-tertiary text-[10px] font-bold rounded uppercase tracking-wider border border-tertiary/20 flex items-center gap-1">
                 <Clock className="w-3 h-3" /> 审核中
               </span>
             </div>
             <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
               您已于昨日提交《基于大模型的知识库构建与语义检索研究》开题报告，王教授正在进行审核。预计还需要 1-2 个工作日。
             </p>
             <div className="flex gap-4">
               <button className="flex-1 py-2 border border-outline-variant text-on-surface-variant text-sm font-bold rounded hover:bg-surface-container transition-colors shadow-sm">
                 查看我提交的报告
               </button>
             </div>
          </div>
        </section>

        {/* Resources & Shortcuts */}
        <section className="space-y-6">
          <div className="border-b border-outline-variant pb-3">
             <h2 className="text-2xl font-serif text-on-surface">实用资源</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <a href="#" className="bg-white p-6 rounded-lg border border-outline-variant card-shadow flex flex-col justify-center items-center text-center hover:border-primary/50 group transition-colors">
               <FileText className="w-8 h-8 text-secondary mb-3 group-hover:scale-110 transition-transform" />
               <h4 className="text-sm font-bold text-on-surface">论文格式模板</h4>
               <p className="text-[11px] text-on-surface-variant mt-1">2024版最新Word模板</p>
             </a>
             <Link to="/topics" className="bg-white p-6 rounded-lg border border-outline-variant card-shadow flex flex-col justify-center items-center text-center hover:border-primary/50 group transition-colors">
               <BookOpen className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
               <h4 className="text-sm font-bold text-on-surface">查看课题详情</h4>
               <p className="text-[11px] text-on-surface-variant mt-1">回顾您的选题任务书</p>
             </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
