import React from 'react';
import { UploadCloud, Megaphone, MessageSquare, AlertTriangle, BookOpen, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

export function NotificationCenter() {
  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <header className="mb-20">
        <div className="h-1 w-12 bg-secondary mb-6"></div>
        <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight">消息通知中心</h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          实时追踪您的学术进度。从开题审核到进度预警，每一条通知都是您迈向学术卓越的见证。
        </p>
      </header>

      {/* Asymmetric Timeline Layout */}
      <div className="relative">
        {/* Center Line for desktop */}
        <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 h-full w-px bg-gradient-to-b from-primary via-academic-gold to-transparent opacity-30"></div>

        {/* Section: Today */}
        <section className="mb-32 relative">
          <div className="flex justify-center mb-16 relative z-10">
            <span className="bg-secondary-container text-on-secondary-container px-6 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm">
              今天 / TODAY
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-12">
            {/* Left Item */}
            <div className="lg:pr-8 flex flex-col items-end">
              <div className="w-full max-w-lg bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-primary/10 shadow-sm border-l-4 border-l-primary hover:-translate-y-1 transition-transform duration-300">
                <div className="flex gap-5 items-start">
                  <div className="bg-primary/10 text-primary p-3 rounded-full shrink-0">
                    <CheckCircleIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-primary mb-2">开题报告审核通过</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
                      您的开题报告《基于深度学习的农作物病虫害识别系统研究》已由导师张教授审核通过。请根据专家建议完善研究路线。
                    </p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-on-surface-variant font-mono">10:24 AM</span>
                      <button className="text-primary font-bold hover:underline">查看详情</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Item */}
            <div className="lg:pl-8 lg:mt-32">
              <div className="w-full max-w-lg bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-secondary/20 shadow-sm border-l-4 border-l-secondary hover:-translate-y-1 transition-transform duration-300">
                <div className="flex gap-5 items-start">
                  <div className="bg-secondary/10 text-secondary p-3 rounded-full shrink-0">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-secondary mb-2">导师留言</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
                      李同学，看到你提交的第三章初稿了。数据量还需要增加，本周五组会详细讨论一下。
                    </p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-on-surface-variant font-mono">09:15 AM</span>
                      <button className="text-secondary font-bold hover:underline">回复导师</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section: This Week */}
        <section className="mb-20 relative">
          <div className="flex justify-center mb-16 relative z-10">
            <span className="bg-surface-container text-on-surface-variant px-6 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm">
              本周 / THIS WEEK
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-12">
            
            {/* Right Item (Warning) */}
            <div className="lg:col-start-2 lg:pl-8">
              <div className="w-full max-w-lg bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-error/20 shadow-sm border-l-4 border-l-error hover:-translate-y-1 transition-transform duration-300">
                <div className="flex gap-5 items-start">
                  <div className="bg-error/10 text-error p-3 rounded-full shrink-0">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-error mb-2">中期检查进度预警</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
                      距离中期检查截止日期仅剩 5 天。您当前的任务进度落后于预定计划，请尽快提交相关支撑材料。
                    </p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-on-surface-variant font-mono">周三 15:40</span>
                      <button className="text-error font-bold hover:underline">立即处理</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Left Item */}
            <div className="lg:col-start-1 lg:row-start-1 lg:pr-8 flex flex-col items-end lg:mt-24">
              <div className="w-full max-w-sm bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-outline-variant/50 shadow-sm border-l-4 border-l-outline hover:-translate-y-1 transition-transform duration-300">
                <div className="flex gap-5 items-start">
                  <div className="bg-surface-container text-on-surface p-3 rounded-full shrink-0">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold text-on-surface mb-2">学术资源更新</h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
                      系统已同步最新的 IEEE 毕业论文撰写规范，请前往资料区下载参考。
                    </p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-on-surface-variant font-mono">周二 11:20</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>
      </div>

    </div>
  );
}

// Custom specialized icon for the verified look
function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="M9 12l2 2 4-4" />
      <path d="M12 18v.01" />
    </svg>
  );
}
