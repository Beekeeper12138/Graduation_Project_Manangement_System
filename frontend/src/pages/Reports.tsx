import React, { useState, useEffect } from 'react';
import { secretaryApi } from '../services/api';

export function Reports() {
  const [quality, setQuality] = useState<any>(null);
  const [workload, setWorkload] = useState<any>(null);
  const [tab, setTab] = useState<'quality' | 'workload'>('quality');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [q, w] = await Promise.all([secretaryApi.getQualityReport(), secretaryApi.getTeacherWorkload()]);
        setQuality(q);
        setWorkload(w);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold">统计报表</h1>
      <p className="mt-2 text-sm text-on-surface-variant">全院质量统计、教师工作量统计与可视化展示。</p>

      <div className="mt-6 flex gap-4 border-b">
        <button onClick={() => setTab('quality')} className={`pb-3 px-4 ${tab === 'quality' ? 'border-b-2 border-primary text-primary' : 'text-on-surface-variant'}`}>
          成绩质量统计
        </button>
        <button onClick={() => setTab('workload')} className={`pb-3 px-4 ${tab === 'workload' ? 'border-b-2 border-primary text-primary' : 'text-on-surface-variant'}`}>
          教师工作量
        </button>
      </div>

      {tab === 'quality' && quality && (
        <div className="mt-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-4 bg-surface-container rounded text-center">
              <div className="text-2xl font-bold text-primary">{quality.distribution?.filter((d: any) => d.letter_grade === 'A').reduce((sum: number, d: any) => sum + d.count, 0) || 0}</div>
              <div className="text-xs mt-1">优秀(90-100)</div>
            </div>
            <div className="p-4 bg-surface-container rounded text-center">
              <div className="text-2xl font-bold text-primary">{quality.distribution?.filter((d: any) => d.letter_grade === 'B').reduce((sum: number, d: any) => sum + d.count, 0) || 0}</div>
              <div className="text-xs mt-1">良好(80-89)</div>
            </div>
            <div className="p-4 bg-surface-container rounded text-center">
              <div className="text-2xl font-bold text-primary">{quality.distribution?.filter((d: any) => d.letter_grade === 'C').reduce((sum: number, d: any) => sum + d.count, 0) || 0}</div>
              <div className="text-xs mt-1">中等(70-79)</div>
            </div>
            <div className="p-4 bg-surface-container rounded text-center">
              <div className="text-2xl font-bold text-primary">{quality.distribution?.filter((d: any) => d.letter_grade === 'D').reduce((sum: number, d: any) => sum + d.count, 0) || 0}</div>
              <div className="text-xs mt-1">及格(60-69)</div>
            </div>
            <div className="p-4 bg-surface-container rounded text-center">
              <div className="text-2xl font-bold text-error">{quality.distribution?.filter((d: any) => d.letter_grade === 'F').reduce((sum: number, d: any) => sum + d.count, 0) || 0}</div>
              <div className="text-xs mt-1">不及格(&lt;60)</div>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-surface-container-high">
                <tr><th className="border p-2 text-left">学院</th><th className="border p-2">学生数</th><th className="border p-2">平均分</th></tr>
              </thead>
              <tbody>
                {quality.by_department?.map((d: any, i: number) => (
                  <tr key={i} className="hover:bg-surface-container-low">
                    <td className="border p-2">{d.department || '未分配'}</td>
                    <td className="border p-2 text-center">{d.total}</td>
                    <td className="border p-2 text-center">{d.avg_score?.toFixed(1) || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'workload' && workload && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-surface-container-high">
              <tr>
                <th className="border p-2 text-left">教师姓名</th>
                <th className="border p-2 text-center">指导学生数</th>
                <th className="border p-2 text-center">优秀人数</th>
                <th className="border p-2 text-center">及格人数</th>
                <th className="border p-2 text-center">平均分</th>
              </tr>
            </thead>
            <tbody>
              {workload.map((t: any, i: number) => (
                <tr key={i} className="hover:bg-surface-container-low">
                  <td className="border p-2">{t.real_name}</td>
                  <td className="border p-2 text-center">{t.guided_students}</td>
                  <td className="border p-2 text-center">{t.excellent_count || 0}</td>
                  <td className="border p-2 text-center">{t.pass_count || 0}</td>
                  <td className="border p-2 text-center">{t.avg_score?.toFixed(1) || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6">
        <button className="px-4 py-2 bg-surface-container-high rounded border">导出Excel</button>
        <button className="ml-2 px-4 py-2 bg-surface-container-high rounded border">导出PDF</button>
      </div>
    </div>
  );
}
