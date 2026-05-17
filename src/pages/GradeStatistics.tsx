import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Award, Users } from 'lucide-react';

const gradeData = [
  { group: '60分以下', value: 2 },
  { group: '60-69分', value: 8 },
  { group: '70-79分', value: 25 },
  { group: '80-89分', value: 45 },
  { group: '90-100分', value: 20 },
];

export function GradeStatistics() {
  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">
      <div className="mb-16">
        <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight">成绩统计与图谱</h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          全链路学术成果量化分析，通过全局视角掌控本届毕业生整体答辩表现。
        </p>
      </div>

      {/* Asymmetric Core Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* Left: Vast Chart Area */}
        <div className="lg:col-span-8 relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-surface-container-low to-transparent -z-10 rounded-3xl opacity-50"></div>
          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gradeData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#005217" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#005217" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#bfcaba" opacity={0.4} />
                <XAxis dataKey="group" axisLine={false} tickLine={false} tick={{fill: '#3f493d', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#3f493d', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', border: 'none', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  itemStyle={{ color: '#005217', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="value" stroke="#005217" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-between items-center mt-8 px-6">
             <div className="flex items-center gap-2 text-sm text-on-surface-variant font-medium">
               <div className="w-3 h-3 rounded-full bg-primary"></div>
               全院成绩分布正态曲线拟合
             </div>
             <button className="text-sm font-bold text-primary hover:underline uppercase tracking-widest flex items-center gap-1">
               导出原始报表 <TrendingUp className="w-4 h-4" />
             </button>
          </div>
        </div>

        {/* Right: Typographic Stats (No Cards) */}
        <div className="lg:col-span-4 flex flex-col justify-center space-y-16 pl-8 border-l border-outline-variant">
          
          <div className="group">
            <div className="flex items-center gap-3 mb-2 text-secondary">
              <Award className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-sm font-bold uppercase tracking-widest">优秀率 (90分以上)</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-serif font-bold text-on-surface">20</span>
              <span className="text-2xl text-on-surface-variant">%</span>
            </div>
            <div className="mt-4 h-1 w-full bg-surface-container overflow-hidden">
              <div className="h-full bg-secondary w-[20%]"></div>
            </div>
          </div>

          <div className="group">
            <div className="flex items-center gap-3 mb-2 text-primary">
              <Users className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-sm font-bold uppercase tracking-widest">参评总人数</h3>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-serif font-bold text-on-surface">100</span>
              <span className="text-2xl text-on-surface-variant">人</span>
            </div>
            <p className="mt-3 text-sm text-on-surface-variant italic">包含软件工程与计算机科学系</p>
          </div>

          <div>
             <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-4">评阅专家意见基调</h3>
             <div className="flex flex-wrap gap-2">
               {['创新性强', '工作量饱满', '逻辑严密', '格式规范', '代码健壮'].map(tag => (
                 <span key={tag} className="px-4 py-2 border border-outline-variant text-on-surface hover:bg-primary hover:text-white hover:border-primary transition-colors cursor-pointer text-sm">
                   {tag}
                 </span>
               ))}
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
