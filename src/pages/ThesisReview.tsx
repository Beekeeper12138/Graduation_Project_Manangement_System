import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { CheckCircle2, PlusCircle, AlertCircle, BarChart3, FileSignature } from 'lucide-react';
import { cn } from '../lib/utils';

const radarData = [
  { subject: '内容深度\nDepth of Content', A: 90, fullMark: 100 },
  { subject: '创新性\nInnovation', A: 70, fullMark: 100 },
  { subject: '学术规范\nNorms', A: 85, fullMark: 100 },
  { subject: '文献引用\nCitations', A: 80, fullMark: 100 },
  { subject: '格式质量\nFormatting', A: 95, fullMark: 100 },
];

export function ThesisReview() {
  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20">
      {/* Hero Section */}
      <section className="mb-20 max-w-5xl">
        <div className="academic-rule mb-4"></div>
        <h1 className="text-4xl md:text-5xl font-serif text-primary mb-2 font-bold tracking-tight">面向深空探测的轻量化结构拓扑优化设计研究</h1>
        <p className="text-2xl font-serif text-academic-gold italic mb-8">Lightweight Structural Topology Optimization for Deep Space Exploration</p>
        
        <div className="flex gap-16 mt-8">
          <div>
            <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">学生姓名</p>
            <p className="text-2xl font-serif font-bold">张文瑞</p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">指导教师</p>
            <p className="text-2xl font-serif font-bold">李华 教授</p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">提交版本</p>
            <p className="text-2xl font-serif font-bold">v3.2 (终稿预审)</p>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="flex flex-col xl:flex-row gap-12 xl:gap-24 items-start">
        
        {/* Radar Chart Section */}
        <div className="flex-1 w-full">
          <div className="mb-12">
            <h2 className="text-3xl font-serif text-on-surface flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-primary" strokeWidth={1.5} />
              评阅维度分析
            </h2>
            <p className="text-on-surface-variant mt-3 max-w-2xl leading-relaxed">
              基于学术专家库的深度文本挖掘与质量评估，当前版本的学术影响力分布如下。建议针对“创新性”维度进一步强化理论支撑。
            </p>
          </div>
          
          <div className="relative aspect-square max-w-2xl mx-auto flex items-center justify-center bg-[radial-gradient(circle,transparent_30%,rgba(217,196,156,0.1)_31%,transparent_32%,transparent_50%,rgba(217,196,156,0.1)_51%,transparent_52%,transparent_70%,rgba(217,196,156,0.1)_71%,transparent_72%)]">
            <ResponsiveContainer width="100%" height="100%" className="-ml-6 mt-4">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#bfcaba" strokeWidth={1} strokeDasharray="3 3"/>
                <PolarAngleAxis 
                  dataKey="subject" 
                  tick={{ fill: '#005217', fontSize: 13, fontWeight: 'bold' }} 
                  tickFormatter={(value) => value.split('\n')[0]}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Student Data"
                  dataKey="A"
                  stroke="#005217"
                  strokeWidth={2}
                  fill="#005217"
                  fillOpacity={0.15}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Timeline Section */}
        <div className="w-full xl:w-96 flex-shrink-0 relative">
          <div className="academic-rule mb-6 hidden xl:block"></div>
          <h3 className="text-2xl font-serif text-on-surface mb-10">提交流程</h3>
          
          <div className="relative pl-8 border-l-2 border-outline-variant space-y-12 pb-8">
            
            {/* Timeline Item 1 */}
            <div className="relative">
              <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-primary ring-4 ring-background"></div>
              <p className="text-xs font-bold text-primary mb-1 font-mono tracking-wider">2024.03.15</p>
              <p className="text-lg font-bold mb-1">初稿提交</p>
              <p className="text-sm text-on-surface-variant leading-relaxed">指导教师审核通过，进入系统评阅环节。</p>
            </div>

            {/* Timeline Item 2 */}
            <div className="relative">
              <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-primary ring-4 ring-background"></div>
              <p className="text-xs font-bold text-primary mb-1 font-mono tracking-wider">2024.04.02</p>
              <p className="text-lg font-bold mb-1">中期反馈</p>
              <p className="text-sm text-on-surface-variant leading-relaxed">专家建议针对仿真模型参数进行优化。</p>
            </div>

            {/* Timeline Item 3 */}
            <div className="relative">
              <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-academic-gold animate-pulse ring-4 ring-background"></div>
              <p className="text-xs font-bold text-[#b8860b] mb-1 font-mono tracking-wider">进行中</p>
              <p className="text-lg font-bold text-[#b8860b] mb-1">终稿预审</p>
              <p className="text-sm text-on-surface-variant leading-relaxed">当前版本正在进行多维度学术质量评估。</p>
            </div>

            {/* Timeline Item 4 */}
            <div className="relative">
              <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-surface-variant ring-4 ring-background"></div>
              <p className="text-xs font-bold text-on-surface-variant mb-1 font-mono tracking-wider">待开始</p>
              <p className="text-lg font-bold text-on-surface-variant opacity-50 mb-1">正式答辩</p>
              <p className="text-sm text-on-surface-variant opacity-50 leading-relaxed">预计于5月下旬开展线下答辩。</p>
            </div>

          </div>

          <div className="mt-16 bg-surface-container-lowest border-l-4 border-academic-gold p-6 shadow-sm">
            <h4 className="text-[13px] font-bold text-[#b8860b] uppercase tracking-widest flex items-center gap-2 mb-3">
               <AlertCircle className="w-4 h-4" /> 特别提醒
            </h4>
            <p className="text-sm italic text-on-surface-variant leading-relaxed">
              "严谨治学，追求卓越。请在提交终稿前确认所有文献引用的有效性与格式规范。"
            </p>
          </div>
          
        </div>
      </div>

      {/* Floating Action Button */}
      <button className="fixed bottom-12 right-12 flex items-center gap-3 bg-primary text-white px-8 py-4 rounded-full shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all z-40 group">
        <PlusCircle className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" strokeWidth={2} />
        <span className="font-serif text-lg font-bold">提交新版本</span>
      </button>

      {/* Background Accent */}
      <div className="fixed top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none -z-10"></div>
    </div>
  );
}
