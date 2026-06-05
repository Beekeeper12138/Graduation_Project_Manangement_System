import React, { useState, useEffect } from 'react';
import { secretaryApi } from '../services/api';

export function SpecialCases() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: '', description: '', topic_id: '', student_id: '' });

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      const data = await secretaryApi.listSpecialCases();
      setCases(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await secretaryApi.createSpecialCase({
        type: form.type,
        description: form.description,
        topic_id: form.topic_id ? parseInt(form.topic_id) : undefined,
        student_id: form.student_id ? parseInt(form.student_id) : undefined,
      });
      setForm({ type: '', description: '', topic_id: '', student_id: '' });
      setShowForm(false);
      await loadCases();
    } catch (e) { console.error(e); }
  };

  const handleResolve = async (id: number, status: string) => {
    try {
      await secretaryApi.updateSpecialCase(id, { status });
      await loadCases();
    } catch (e) { console.error(e); }
  };

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold">特殊情况处理</h1>
      <p className="mt-2 text-sm text-on-surface-variant">协助学生调整课题、调整指导教师、修改申请审批等异常问题处理。</p>

      <button onClick={() => setShowForm(!showForm)} className="mt-4 px-4 py-2 bg-primary text-white rounded">
        {showForm ? '取消' : '报告特殊情况'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 p-4 border rounded bg-surface-container-low space-y-3">
          <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} required className="w-full px-3 py-2 border rounded">
            <option value="">-- 选择情况类型 --</option>
            <option value="topic_change">课题调整</option>
            <option value="teacher_change">指导教师调整</option>
            <option value="team_adjust">团队调整</option>
            <option value="material_change">材料修改申请</option>
            <option value="defense_conflict">答辩冲突</option>
            <option value="material_lost">材料丢失</option>
            <option value="other">其他</option>
          </select>
          <input type="number" placeholder="学生ID（可选）" value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} className="w-full px-3 py-2 border rounded" />
          <input type="number" placeholder="课题ID（可选）" value={form.topic_id} onChange={e => setForm({...form, topic_id: e.target.value})} className="w-full px-3 py-2 border rounded" />
          <textarea placeholder="详细描述..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} required rows={4} className="w-full px-3 py-2 border rounded"></textarea>
          <button type="submit" className="px-4 py-2 bg-primary text-white rounded">提交</button>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {cases.map(c => (
          <div key={c.id} className="p-4 border rounded bg-surface-container-low">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium text-sm">
                  {c.type === 'topic_change' ? '课题调整' : 
                   c.type === 'teacher_change' ? '指导教师调整' :
                   c.type === 'team_adjust' ? '团队调整' :
                   c.type === 'material_change' ? '材料修改申请' :
                   c.type === 'defense_conflict' ? '答辩冲突' :
                   c.type === 'material_lost' ? '材料丢失' : '其他'}
                </div>
                <div className="text-sm text-on-surface-variant mt-1">{c.description}</div>
                <div className="text-xs text-outline mt-2">{new Date(c.created_at).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-1 rounded ${
                  c.status === 'open' ? 'bg-primary/10 text-primary' :
                  c.status === 'processing' ? 'bg-primary/20 text-primary' :
                  'bg-primary/30 text-primary'
                }`}>
                  {c.status === 'open' ? '待处理' : c.status === 'processing' ? '处理中' : '已解决'}
                </span>
              </div>
            </div>
            {c.status === 'open' && (
              <div className="mt-3 flex gap-2">
                <button onClick={() => handleResolve(c.id, 'processing')} className="text-xs px-3 py-1 bg-primary text-white rounded">开始处理</button>
                <button onClick={() => handleResolve(c.id, 'resolved')} className="text-xs px-3 py-1 bg-surface-container rounded">已解决</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {cases.length === 0 && <div className="mt-4 text-center text-on-surface-variant">暂无特殊情况记录</div>}
    </div>
  );
}
