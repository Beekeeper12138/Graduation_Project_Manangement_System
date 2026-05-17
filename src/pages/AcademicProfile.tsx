import React from 'react';
import { Settings, HelpCircle, FileText, FileSignature, Clock, ChevronRight } from 'lucide-react';

export function AcademicProfile() {
  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-serif text-primary mb-4 font-bold tracking-tight">学业档案</h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          欢迎回来，江大学子。在这里审视您的学术进程，管理研究课题与系统偏好。
        </p>
        <div className="academic-rule mt-10"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-16 items-start">
        
        {/* Left Column: Progress Widget */}
        <section className="bg-white border border-outline-variant p-10 flex flex-col items-center justify-center relative card-shadow rounded-lg">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-secondary rounded-l-[7px]"></div>
          
          <h2 className="text-[13px] font-bold text-secondary uppercase tracking-widest mb-12">毕业进度与学术积分</h2>
          
          {/* Circular Progress */}
          <div className="relative flex items-center justify-center mb-16">
            <svg className="w-64 h-64 -rotate-90">
              <circle 
                className="text-surface-container stroke-current" 
                cx="128" cy="128" r="110" 
                strokeWidth="12" fill="transparent" 
              />
              <circle 
                className="text-primary stroke-current transition-all duration-1000 ease-out" 
                cx="128" cy="128" r="110" 
                strokeWidth="12" fill="transparent" 
                strokeLinecap="butt"
                style={{ strokeDasharray: 691.15, strokeDashoffset: 124.4 }} // ~82%
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-6xl font-serif font-bold text-on-surface mb-1">82%</span>
              <span className="text-sm font-medium text-on-surface-variant">学术达成度</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 w-full">
            <div className="border-l-2 border-secondary/30 pl-5">
              <p className="text-xs font-bold text-on-surface-variant mb-2">已获学分</p>
              <p className="text-3xl font-serif font-bold text-primary">142 <span className="text-xl text-on-surface-variant">/ 160</span></p>
            </div>
            <div className="border-l-2 border-secondary/30 pl-5">
              <p className="text-xs font-bold text-on-surface-variant mb-2">学术排名</p>
              <p className="text-3xl font-serif font-bold text-primary">Top 5%</p>
            </div>
          </div>
        </section>

        {/* Right Column: Menus */}
        <section className="space-y-12">
          
          {/* Group 1: Manage */}
          <div>
            <h3 className="text-[13px] font-bold text-on-surface-variant mb-6 uppercase tracking-widest">课题与管理</h3>
            <div className="space-y-4">
              
              <div className="group flex items-center justify-between p-6 bg-surface-container-low border border-transparent hover:border-outline-variant hover:bg-white transition-all cursor-pointer rounded-lg shadow-sm">
                <div className="flex items-center gap-6">
                  <FileText className="w-7 h-7 text-primary" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-xl font-serif font-bold text-on-surface group-hover:text-primary transition-colors mb-1">我的选题</h4>
                    <p className="text-sm text-on-surface-variant">查看已选择或正在申请的毕业设计课题</p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-outline-variant group-hover:translate-x-1 group-hover:text-primary transition-all" />
              </div>

              <div className="group flex items-center justify-between p-6 bg-surface-container-low border border-transparent hover:border-outline-variant hover:bg-white transition-all cursor-pointer rounded-lg shadow-sm">
                <div className="flex items-center gap-6">
                  <FileSignature className="w-7 h-7 text-primary" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-xl font-serif font-bold text-on-surface group-hover:text-primary transition-colors mb-1">我的合同</h4>
                    <p className="text-sm text-on-surface-variant">下载与签署相关的学术指导协议及诚信承诺书</p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-outline-variant group-hover:translate-x-1 group-hover:text-primary transition-all" />
              </div>

              <div className="group flex items-center justify-between p-6 bg-surface-container-low border border-transparent hover:border-outline-variant hover:bg-white transition-all cursor-pointer rounded-lg shadow-sm">
                <div className="flex items-center gap-6">
                  <Clock className="w-7 h-7 text-primary" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-xl font-serif font-bold text-on-surface group-hover:text-primary transition-colors mb-1">过程记录</h4>
                    <p className="text-sm text-on-surface-variant">回顾周报提交记录与导师批改意见</p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-outline-variant group-hover:translate-x-1 group-hover:text-primary transition-all" />
              </div>

            </div>
          </div>

          {/* Group 2: Settings */}
          <div>
            <h3 className="text-[13px] font-bold text-on-surface-variant mb-6 uppercase tracking-widest pt-4">偏好与设置</h3>
            <div className="space-y-4">
              
              <div className="group flex items-center justify-between p-6 border border-outline-variant bg-white hover:bg-surface-container-lowest transition-all cursor-pointer rounded-lg shadow-sm">
                <div className="flex items-center gap-6">
                  <Settings className="w-7 h-7 text-secondary" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-xl font-serif font-bold text-on-surface mb-1">系统设置</h4>
                    <p className="text-sm text-on-surface-variant">调整账户安全、通知偏好与界面语言</p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-outline-variant" />
              </div>

              <div className="group flex items-center justify-between p-6 border border-outline-variant bg-white hover:bg-surface-container-lowest transition-all cursor-pointer rounded-lg shadow-sm">
                <div className="flex items-center gap-6">
                  <HelpCircle className="w-7 h-7 text-secondary" strokeWidth={1.5} />
                  <div>
                    <h4 className="text-xl font-serif font-bold text-on-surface mb-1">学术支持</h4>
                    <p className="text-sm text-on-surface-variant">访问图书馆资源或咨询技术支持人员</p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-outline-variant" />
              </div>

            </div>
          </div>

        </section>
      </div>

    </div>
  );
}
