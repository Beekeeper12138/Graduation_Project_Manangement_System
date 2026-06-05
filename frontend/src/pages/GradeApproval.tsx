import React, { useState, useEffect } from 'react';
import { secretaryApi } from '../services/api';

export function GradeApproval() {
  const [summary, setSummary] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await secretaryApi.getGradesSummary();
        setSummary(data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const handlePublish = async () => {
    if (selectedIds.length === 0) return alert('请选择要发布的成绩');
    try {
      await secretaryApi.publishGrades(selectedIds);
      alert('成绩已发布');
      setSelectedIds([]);
      // Reload data
      const data = await secretaryApi.getGradesSummary();
      setSummary(data);
    } catch (e: any) {
      alert('发布失败：' + e.message);
    }
  };

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold">成绩审核与发布</h1>
      <p className="mt-2 text-sm text-on-surface-variant">成绩汇总与一键发布全院学生成绩。</p>

      {summary && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-surface-container rounded text-center">
            <div className="text-2xl font-bold">{summary.total_students}</div>
            <div className="text-xs mt-1">总人数</div>
          </div>
          <div className="p-4 bg-surface-container rounded text-center">
            <div className="text-2xl font-bold text-primary">{summary.excellent || 0}</div>
            <div className="text-xs mt-1">优秀(&gt;=90)</div>
          </div>
          <div className="p-4 bg-surface-container rounded text-center">
            <div className="text-2xl font-bold text-primary">{summary.good || 0}</div>
            <div className="text-xs mt-1">良好(80-89)</div>
          </div>
          <div className="p-4 bg-surface-container rounded text-center">
            <div className="text-2xl font-bold">{summary.published || 0}</div>
            <div className="text-xs mt-1">已发布</div>
          </div>
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-lg font-medium">成绩分布</h2>
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-4 text-sm">
            <span className="w-24">优秀 (90-100):</span>
            <div className="flex-1 bg-surface-container rounded h-6 relative" style={{width: '100%'}}>
              <div className="bg-primary h-6 rounded" style={{width: summary?.excellent ? (summary.excellent / summary.total_students * 100) + '%' : '0%'}}></div>
            </div>
            <span className="w-12 text-right">{summary?.excellent || 0}</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="w-24">良好 (80-89):</span>
            <div className="flex-1 bg-surface-container rounded h-6 relative" style={{width: '100%'}}>
              <div className="bg-primary h-6 rounded" style={{width: summary?.good ? (summary.good / summary.total_students * 100) + '%' : '0%'}}></div>
            </div>
            <span className="w-12 text-right">{summary?.good || 0}</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="w-24">中等 (70-79):</span>
            <div className="flex-1 bg-surface-container rounded h-6 relative" style={{width: '100%'}}>
              <div className="bg-primary h-6 rounded" style={{width: summary?.average ? (summary.average / summary.total_students * 100) + '%' : '0%'}}></div>
            </div>
            <span className="w-12 text-right">{summary?.average || 0}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <input type="number" placeholder="输入成绩ID" className="px-3 py-2 border rounded flex-1" onChange={e => {
          if (e.target.value) setSelectedIds([parseInt(e.target.value)]);
        }} />
        <button onClick={handlePublish} className="px-6 py-2 bg-primary text-white rounded">发布选中成绩</button>
      </div>

      <div className="mt-6 p-4 bg-primary/10 rounded border border-primary/20 text-sm">
        <strong>说明：</strong>确认无误后，点击"发布"按钮一键发布全院学生最终成绩。发布后学生可在成绩查看页面查看自己的成绩。
      </div>
    </div>
  );
}
