import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { GitCommit, Zap } from 'lucide-react';
import { statisticsApi } from '../services/api';
import type { DashboardData } from '../types';

export function ProcessManagement() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    statisticsApi.dashboard().then(setData).catch(console.error);
  }, []);

  const processData = (data?.processData || [
    { step: '开题准备', completed: 95, remaining: 5 },
    { step: '中期检查', completed: 60, remaining: 40 },
    { step: '终稿预审', completed: 30, remaining: 70 },
    { step: '答辩定稿', completed: 5, remaining: 95 },
  ]);

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">

      <div className="mb-20">
        <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight flex items-center gap-4">
          过程管理全景视图 <Zap className="w-8 h-8 text-academic-gold" />
        </h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          纵览关键里程碑。实时监控学生任务下达与完成情况。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={processData}
              margin={{ top: 0, right: 30, left: 20, bottom: 0 }}
              barSize={24}
            >
              <XAxis type="number" hide />
              <YAxis dataKey="step" type="category" axisLine={false} tickLine={false} tick={{ fill: '#181d17', fontSize: 14, fontWeight: 'bold' }} />
              <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }} />
              <Bar dataKey="completed" stackId="a" fill="#005217" radius={[0, 0, 0, 0]} />
              <Bar dataKey="remaining" stackId="a" fill="#eaf0e5" radius={[0, 4, 4, 0]} />
              <ReferenceLine x={50} stroke="#920009" strokeDasharray="3 3" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="relative pl-12 border-l-2 border-outline-variant space-y-12">
          <div className="absolute left-[-17px] top-6 w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shadow-lg">
            <GitCommit className="w-4 h-4" />
          </div>

          <div>
            <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">系统事件</h3>
            <p className="text-2xl font-serif text-on-surface mb-2 font-bold">中期检查通道已开启</p>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              全院学生已自动关联任务追踪器。教务处建议对完成度低于40%的对象进行预警干预。
            </p>
          </div>

          <div className="pt-8 border-t border-outline-variant/30">
            <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-6">关键节点执行率</h3>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-bold text-on-surface mb-2">
                  <span>开题报告通过率</span>
                  <span className="text-primary">{Math.round((processData[0]?.completed || 0) / ((processData[0]?.completed || 0) + (processData[0]?.remaining || 1)) * 100)}%</span>
                </div>
                <div className="w-full h-1 bg-surface-container overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${Math.round((processData[0]?.completed || 0) / ((processData[0]?.completed || 0) + (processData[0]?.remaining || 1)) * 100)}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold text-on-surface mb-2">
                  <span>中期进度反馈率</span>
                  <span className="text-secondary">{Math.round((processData[1]?.completed || 0) / ((processData[1]?.completed || 0) + (processData[1]?.remaining || 1)) * 100)}%</span>
                </div>
                <div className="w-full h-1 bg-surface-container overflow-hidden">
                  <div className="h-full bg-secondary" style={{ width: `${Math.round((processData[1]?.completed || 0) / ((processData[1]?.completed || 0) + (processData[1]?.remaining || 1)) * 100)}%` }}></div>
                </div>
              </div>
            </div>

            <div className="mt-10">
              <button className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-primary-container transition-colors">
                展开所有子流 <span className="text-lg leading-none">+</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
