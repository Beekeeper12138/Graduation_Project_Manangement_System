import React from 'react';
import { ArrowRight, ChevronRight, UploadCloud, Megaphone, MessageSquare, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export function TeacherDashboard() {
  return (
    <div className="max-w-[1280px] mx-auto space-y-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">工作台</h1>
          <p className="text-on-surface-variant mt-2 max-w-xl text-sm leading-relaxed">
            欢迎回来，王教授。这里是您指导学生的实时状态以及待处理的行政任务。
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-x-12 gap-y-8">
        <div className="space-y-3">
          <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">指导学生总数</p>
          <div className="text-5xl font-serif text-primary">14</div>
          <div className="h-1 w-full bg-surface-container rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[80%] rounded-full"></div>
          </div>
        </div>
        
        <div className="space-y-3">
          <p className="text-xs font-bold text-tertiary tracking-widest uppercase">待办事项</p>
          <div className="text-5xl font-serif text-tertiary">03</div>
          <p className="text-xs text-tertiary font-medium flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> 2 个紧急截止日期
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">已进入中期</p>
          <div className="text-5xl font-serif text-on-surface">08</div>
          <p className="text-xs text-on-surface-variant">进度正常</p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase">完成率预期</p>
          <div className="text-5xl font-serif text-on-surface">68%</div>
          <p className="text-xs text-on-surface-variant">当前学期进度估算</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-4">
        {/* Student Progress List */}
        <section className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-end border-b border-outline-variant pb-3">
            <h2 className="text-2xl font-serif text-on-surface">学生实时追踪</h2>
            <button className="text-primary text-xs font-bold uppercase tracking-wider hover:underline flex items-center gap-1 transition-all">
              完整名单 <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Student 1 */}
            <div className="bg-white p-6 rounded-lg border border-outline-variant card-shadow hover:border-primary/30 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-on-surface">张明远</h3>
                  <p className="text-xs text-on-surface-variant mt-1">计算机科学与技术 2021级 · 2020280145</p>
                </div>
                <span className="px-2.5 py-1 bg-surface-container-high text-primary text-[10px] font-bold rounded uppercase tracking-wider border border-primary/10">中期检查中</span>
              </div>
              <div className="mb-5">
                <p className="text-sm font-medium text-on-surface truncate">基于大模型的知识库构建与语义检索研究</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 mr-4">
                  <div className="flex justify-between text-[11px] mb-1.5 font-medium text-on-surface-variant">
                    <span>开题报告审核</span>
                    <span>100%</span>
                  </div>
                  <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden flex gap-0.5">
                    <div className="h-full bg-primary flex-1"></div>
                    <div className="h-full bg-primary flex-1"></div>
                    <div className="h-full bg-primary flex-1 opacity-80"></div>
                    <div className="h-full bg-primary flex-1 opacity-60"></div>
                    <div className="h-full bg-surface-container-highest flex-1"></div>
                  </div>
                </div>
                <button className="text-primary hover:bg-surface-container p-2 rounded-full transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Student 2 */}
            <div className="bg-white p-6 rounded-lg border border-outline-variant card-shadow hover:border-primary/30 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-on-surface">李思涵</h3>
                  <p className="text-xs text-on-surface-variant mt-1">软件工程 2021级 · 2020280122</p>
                </div>
                <span className="px-2.5 py-1 bg-secondary-container/50 text-secondary-container-on text-[10px] font-bold rounded uppercase tracking-wider border border-secondary/20">文献综述已完成</span>
              </div>
              <div className="mb-5">
                <p className="text-sm font-medium text-on-surface truncate">分布式系统一致性协议及其在金融系统中的应用</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 mr-4">
                  <div className="flex justify-between text-[11px] mb-1.5 font-medium text-on-surface-variant">
                    <span>文献综述审核</span>
                    <span>100%</span>
                  </div>
                  <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden flex gap-0.5">
                    <div className="h-full bg-primary flex-1"></div>
                    <div className="h-full bg-primary flex-1"></div>
                    <div className="h-full bg-outline-variant flex-1"></div>
                    <div className="h-full bg-surface-container-highest flex-1"></div>
                    <div className="h-full bg-surface-container-highest flex-1"></div>
                  </div>
                </div>
                <button className="text-primary hover:bg-surface-container p-2 rounded-full transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Activity */}
        <section className="space-y-6">
          <div className="border-b border-outline-variant pb-3">
             <h2 className="text-2xl font-serif text-on-surface">动态通知</h2>
          </div>

          <div className="bg-white rounded-lg border border-outline-variant shadow-sm card-shadow">
            <div className="p-6 space-y-8">
              {/* Timeline Item 1 */}
              <div className="relative flex gap-4 before:absolute before:left-[19px] before:top-10 before:bottom-[-24px] before:w-px before:bg-outline-variant last:before:hidden">
                <div className="z-10 w-10 h-10 shrink-0 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                  <UploadCloud className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-bold text-on-surface">新提交</h4>
                    <span className="text-[10px] text-on-surface-variant">10分钟前</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1.5">李思涵上传了<strong>开题报告</strong>。请在48小时内审核。</p>
                  <button className="mt-2 text-[11px] font-bold text-primary hover:underline">立即审核</button>
                </div>
              </div>

               {/* Timeline Item 2 */}
              <div className="relative flex gap-4 before:absolute before:left-[19px] before:top-10 before:bottom-[-20px] before:w-px before:bg-outline-variant last:before:hidden">
                <div className="z-10 w-10 h-10 shrink-0 rounded-full bg-tertiary/10 text-tertiary border border-tertiary/20 flex items-center justify-center">
                  <Megaphone className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-bold text-on-surface">院系通知</h4>
                    <span className="text-[10px] text-on-surface-variant">2小时前</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1.5">2024年春季学期中期检查标准已更新，请各指导老师注意传达。</p>
                </div>
              </div>

               {/* Timeline Item 3 */}
               <div className="relative flex gap-4 last:before:hidden">
                <div className="z-10 w-10 h-10 shrink-0 rounded-full bg-secondary/10 text-secondary border border-secondary/20 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" strokeWidth={2} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="text-sm font-bold text-on-surface">收到留言</h4>
                    <span className="text-[10px] text-on-surface-variant">4小时前</span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1.5 italic border-l-2 border-secondary/30 pl-2">“教授，关于第三章的数据图表，我有一点疑问...”</p>
                  <button className="mt-2 text-[11px] font-bold text-secondary hover:underline">回复消息</button>
                </div>
              </div>
            </div>
            <button className="w-full py-3.5 bg-surface-container-low text-xs font-bold text-on-surface-variant hover:bg-surface-container hover:text-primary transition-all border-t border-outline-variant rounded-b-lg">
              查看全部动态
            </button>
          </div>

        </section>
      </div>
    </div>
  );
}
