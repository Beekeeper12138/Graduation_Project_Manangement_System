import React, { useState, useEffect } from 'react';
import { secretaryApi } from '../services/api';

export function TimeNodeManager() {
  const [nodes, setNodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ node_name: '', node_key: '', start_date: '', end_date: '', is_college_wide: true });
  const [error, setError] = useState('');

  useEffect(() => {
    loadNodes();
  }, []);

  const loadNodes = async () => {
    try {
      const data = await secretaryApi.listTimeNodes();
      setNodes(data);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await secretaryApi.createTimeNode(form);
      setForm({ node_name: '', node_key: '', start_date: '', end_date: '', is_college_wide: true });
      setShowForm(false);
      await loadNodes();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: number, start_date: string, end_date: string) => {
    try {
      await secretaryApi.updateTimeNode(id, { start_date, end_date });
      await loadNodes();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">时间节点管理</h1>
      <p className="mt-2 text-sm text-on-surface-variant">设置全院毕设关键时间，支持按专业/学生调整并留痕。</p>

      {error && <div className="mt-4 p-3 bg-error-container rounded text-sm">{error}</div>}

      <button onClick={() => setShowForm(!showForm)} className="mt-4 px-4 py-2 bg-primary text-white rounded">
        {showForm ? '取消' : '新增时间节点'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 p-4 border rounded bg-surface-container-low space-y-3">
          <input type="text" placeholder="节点名称（如：开题报告）" value={form.node_name} onChange={e => setForm({...form, node_name: e.target.value})} required className="w-full px-3 py-2 border rounded" />
          <input type="text" placeholder="节点键（如：opening_report）" value={form.node_key} onChange={e => setForm({...form, node_key: e.target.value})} required className="w-full px-3 py-2 border rounded" />
          <input type="date" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} required className="w-full px-3 py-2 border rounded" />
          <input type="date" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} required className="w-full px-3 py-2 border rounded" />
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_college_wide} onChange={e => setForm({...form, is_college_wide: e.target.checked})} /> 全院范围</label>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-primary text-white rounded">{loading ? '保存中...' : '保存'}</button>
        </form>
      )}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-surface-container-high">
            <tr>
              <th className="border p-2 text-left">节点名称</th>
              <th className="border p-2 text-left">开始日期</th>
              <th className="border p-2 text-left">结束日期</th>
              <th className="border p-2 text-left">范围</th>
              <th className="border p-2 text-left">操作</th>
            </tr>
          </thead>
          <tbody>
            {nodes.map(n => (
              <tr key={n.id} className="hover:bg-surface-container-low">
                <td className="border p-2">{n.node_name}</td>
                <td className="border p-2">{new Date(n.start_date).toLocaleDateString()}</td>
                <td className="border p-2">{new Date(n.end_date).toLocaleDateString()}</td>
                <td className="border p-2">{n.is_college_wide ? '全院' : '部分'}</td>
                <td className="border p-2">
                  <button onClick={() => { const new_date = prompt('新结束日期'); if (new_date) handleUpdate(n.id, n.start_date, new_date); }} className="text-primary hover:underline">编辑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
