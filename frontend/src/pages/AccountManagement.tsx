import React, { useState } from 'react';
import { adminApi } from '../services/api';

export function AccountManagement() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleImport = async () => {
    if (!file) return alert('请选择 Excel 文件');
    setLoading(true);
    setResult(null);
    try {
      const res = await adminApi.importUsers(file);
      setResult(`导入完成：成功 ${res.imported || 0}，跳过 ${res.skipped || 0}` + (res.errors && res.errors.length ? `，错误 ${res.errors.length} 条` : ''));
    } catch (e: any) {
      setResult(`导入失败：${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      const blob = await adminApi.exportUsers();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'users.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e: any) {
      alert('导出失败：' + e.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    (async () => {
      try {
        const h = await adminApi.getImportJobs();
        setHistory(h);
      } catch (e) { /* ignore */ }
    })();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">账号管理</h1>
      <p className="mt-2 text-sm text-on-surface-variant">支持批量导入/新增/修改/激活/停用学生、教师、答辩录入员（Excel）。</p>

      <div className="mt-4 flex items-center gap-4">
        <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} />
        <button onClick={handleImport} disabled={loading} className="px-4 py-2 bg-primary text-white rounded">{loading ? '导入中...' : '批量导入（Excel）'}</button>
        <button onClick={handleExport} disabled={loading} className="px-4 py-2 bg-surface-container-high rounded border">{loading ? '导出中...' : '导出账号（Excel）'}</button>
      </div>

      {result && <div className="mt-4 p-3 bg-surface-container-low rounded text-sm">{result}</div>}

      <div className="mt-6">
        <h2 className="text-lg font-medium">导入历史</h2>
        {history.length === 0 && <div className="text-sm text-on-surface-variant mt-2">无导入记录</div>}
        {history.length > 0 && (
          <ul className="mt-2 space-y-2 text-sm">
            {history.map(h => (
              <li key={h.id} className="p-2 border rounded bg-surface-container-low">
                <div><strong>ID:</strong> {h.id} <strong className="ml-4">操作人ID:</strong> {h.actor_id}</div>
                <div className="text-xs text-on-surface-variant">时间: {new Date(h.created_at).toLocaleString()}</div>
                <pre className="mt-1 text-xs">{h.details}</pre>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
