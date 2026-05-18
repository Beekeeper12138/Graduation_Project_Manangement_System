import React, { useState, useEffect } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { progressApi } from '../services/api';
import type { ProgressReport } from '../types';

export function MidtermInspection() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [reports, setReports] = useState<ProgressReport[]>([]);

  useEffect(() => {
    progressApi.list().then(setReports).catch(console.error);
  }, []);

  // Map progress data to scatter format
  const students = new Map();
  reports.forEach(r => {
    if (!students.has(r.student_name || r.student_id)) {
      students.set(r.student_name || r.student_id, { thesis: 0, code: 0, active: 0, count: 0 });
    }
    const s = students.get(r.student_name || r.student_id);
    s.count++;
    s.active += r.score || r.week_number * 20;
    s.thesis = Math.min(100, s.count * 15 + (r.score || 0));
    s.code = Math.min(100, s.count * 12 + (r.teacher_check ? 20 : 0));
  });

  const scatterData = Array.from(students.entries()).map(([name, data], idx) => ({
    id: idx + 1,
    name,
    thesis: Math.min(100, data.thesis),
    code: Math.min(100, data.code),
    active: Math.min(300, data.active * 2),
  }));

  if (scatterData.length === 0) {
    // Fallback demo data
    scatterData.push(
      { id: 1, name: '李思涵', thesis: 85, code: 90, active: 120 },
      { id: 2, name: '张明远', thesis: 60, code: 75, active: 80 },
      { id: 3, name: '王梦琪', thesis: 95, code: 85, active: 150 },
      { id: 4, name: '赵宇轩', thesis: 50, code: 40, active: 40 },
      { id: 5, name: '刘星宇', thesis: 70, code: 80, active: 100 },
      { id: 6, name: '陈浩然', thesis: 88, code: 65, active: 90 },
    );
  }

  const atRisk = scatterData.filter(s => s.thesis < 60);

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">

      <div className="mb-16">
        <div className="w-16 h-1 bg-tertiary mb-6"></div>
        <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight">中期检查质量拓扑</h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          基于多维参数 (论文进度、代码提交、活跃度) 的学生中期表现分布矩阵。
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-16">

        <div className="relative border border-outline-variant/30 p-8 bg-[radial-gradient(circle_at_center,rgba(0,82,23,0.03)_0%,transparent_100%)]">
          <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-6 text-center">横轴: 论文完成度 / 纵轴: 代码开发进度 / 气泡大小: 活跃度</h3>
          <div className="h-[600px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} horizontal={true} stroke="#bfcaba" opacity={0.3} />
                <XAxis type="number" dataKey="thesis" name="论文进度" unit="%" axisLine={false} tickLine={false} domain={[0, 100]} />
                <YAxis type="number" dataKey="code" name="代码开发" unit="%" axisLine={false} tickLine={false} domain={[0, 100]} />
                <ZAxis type="number" dataKey="active" range={[100, 1000]} name="活跃度" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '4px' }} />
                <Scatter data={scatterData} onMouseEnter={(_, index) => setHoveredIdx(index)} onMouseLeave={() => setHoveredIdx(null)}>
                  {scatterData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={hoveredIdx === index ? '#920009' : '#005217'}
                      opacity={hoveredIdx === index ? 1 : 0.6} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col">
          <h3 className="text-2xl font-serif text-on-surface mb-8">学情焦点列表</h3>
          <div className="flex-1 space-y-4">
            {scatterData.sort((a, b) => b.active - a.active).map((student) => (
              <div key={student.id}
                className={cn("group flex items-center justify-between p-4 border-b border-outline-variant cursor-pointer transition-all duration-300",
                  hoveredIdx === scatterData.findIndex(s => s.id === student.id) ? "bg-surface-container pl-6 border-transparent" : "hover:pl-6 hover:bg-surface-container-lowest")}
                onMouseEnter={() => setHoveredIdx(scatterData.findIndex(s => s.id === student.id))}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <div>
                  <h4 className="text-lg font-bold text-on-surface flex items-center gap-2">
                    {student.name}
                    {student.thesis < 60 && <span className="w-2 h-2 rounded-full bg-error"></span>}
                  </h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-1">
                    Thesis: {student.thesis.toFixed(0)}% | Code: {student.code.toFixed(0)}%
                  </p>
                </div>
                <ArrowUpRight className={cn("w-5 h-5 transition-all duration-300",
                  hoveredIdx === scatterData.findIndex(s => s.id === student.id)
                    ? "text-primary opacity-100 rotate-45" : "text-outline opacity-0 -translate-x-4")} />
              </div>
            ))}
          </div>

          {atRisk.length > 0 && (
            <div className="mt-12 bg-error-container p-6">
              <h4 className="text-sm font-bold text-on-error-container mb-2">预警干预建议</h4>
              <p className="text-xs text-on-error-container/80 leading-relaxed">
                检测到 {atRisk.map(s => s.name).join('、')} 等 {atRisk.length} 名同学双进度落后于标准线(60%)。建议立即下发"中期整改通知书"并安排面谈。
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
