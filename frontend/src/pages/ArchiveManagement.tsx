import React, { useState } from 'react';
import { secretaryApi } from '../services/api';

export function ArchiveManagement() {
  const [archives, setArchives] = useState<any[]>([]);
  const [filters, setFilters] = useState({ year: '', major: '' });
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const data = await secretaryApi.getArchives(filters.year || filters.major ? filters : undefined);
      setArchives(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleExport = () => {
    const csv = [
      ['论文题目', '学生姓名', '学号', '最终成绩', '等级'].join(','),
      ...archives.map(a => [a.title, a.real_name, a.student_id, a.total_score || '-', a.letter_grade || '-'].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `archives_${new Date().getTime()}.csv`;
    a.click();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">归档管理</h1>
      <p className="mt-2 text-sm text-on-surface-variant">批量导出、按年份/专业查询历史归档数据。</p>

      <div className="mt-6 flex gap-4">
        <input type="number" placeholder="年份（如2026）" value={filters.year} onChange={e => setFilters({...filters, year: e.target.value})} className="px-3 py-2 border rounded" />
        <input type="text" placeholder="专业（如人工智能）" value={filters.major} onChange={e => setFilters({...filters, major: e.target.value})} className="px-3 py-2 border rounded" />
        <button onClick={handleSearch} disabled={loading} className="px-4 py-2 bg-primary text-white rounded">{loading ? '查询中...' : '查询'}</button>
        <button onClick={handleExport} disabled={archives.length === 0} className="px-4 py-2 bg-surface-container-high rounded border">导出CSV</button>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-surface-container-high">
            <tr>
              <th className="border p-2 text-left">论文题目</th>
              <th className="border p-2 text-left">学生姓名</th>
              <th className="border p-2">学号</th>
              <th className="border p-2">成绩</th>
              <th className="border p-2">等级</th>
              <th className="border p-2">日期</th>
            </tr>
          </thead>
          <tbody>
            {archives.map((a, i) => (
              <tr key={i} className="hover:bg-surface-container-low">
                <td className="border p-2 text-left">{a.title}</td>
                <td className="border p-2 text-left">{a.real_name || '-'}</td>
                <td className="border p-2">{a.student_id || '-'}</td>
                <td className="border p-2">{a.total_score || '-'}</td>
                <td className="border p-2">{a.letter_grade || '-'}</td>
                <td className="border p-2 text-xs">{a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {archives.length === 0 && <div className="mt-4 text-center text-on-surface-variant">暂无数据</div>}
    </div>
  );
}
