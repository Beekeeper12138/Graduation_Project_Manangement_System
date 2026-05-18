import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, ChevronDown, Plus, Clock, Mic, Edit3 } from 'lucide-react';
import { cn } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { defenseApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { DefenseSchedule } from '../types';

export function DefenseManagement() {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState<DefenseSchedule[]>([]);
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    time: '', room: '', student_name: '', title: '', panel_members: '',
  });

  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin = user?.role === 'admin' || user?.role === 'dept_head';

  useEffect(() => {
    defenseApi.schedules().then(setSchedules).catch(console.error);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await defenseApi.createSchedule({
        ...form,
        panel_members: form.panel_members,
      } as any);
      setMessage('答辩安排已创建');
      setShowForm(false);
      setForm({ time: '', room: '', student_name: '', title: '', panel_members: '' });
      defenseApi.schedules().then(setSchedules);
    } catch (err: any) { setMessage(err.message); }
  };

  const handleRecord = async (scheduleId: number) => {
    const scores: Record<string, number> = {};
    const panelMembers = typeof schedules.find(s => s.id === scheduleId)?.panel_members === 'string'
      ? JSON.parse((schedules.find(s => s.id === scheduleId)?.panel_members as string) || '[]')
      : [];
    panelMembers.forEach((m: string) => { scores[m] = 85; });
    try {
      await defenseApi.createRecord({ schedule_id: scheduleId, scores, comments: '答辩表现良好' });
      setMessage('答辩记录已保存');
      defenseApi.schedules().then(setSchedules);
    } catch (err: any) { setMessage(err.message); }
  };

  const displaySchedules = schedules.length > 0 ? schedules : [
    { id: 1, time: '2026-06-10 08:30', student_name: '张明远', title: '基于大模型的知识库构建', status: 'scheduled', room: '主楼A-301', panel_members: '["王教授","陈教授","赵副教授"]' },
    { id: 2, time: '2026-06-10 09:15', student_name: '李思涵', title: '分布式一致性协议研究', status: 'scheduled', room: '主楼A-301', panel_members: '["王教授","陈教授","赵副教授"]' },
    { id: 3, time: '2026-06-10 10:00', student_name: '王梦琪', title: '跨模态视频检索系统', status: 'scheduled', room: '主楼A-301', panel_members: '["王教授","陈教授","赵副教授"]' },
  ] as DefenseSchedule[];

  const roomData = (() => {
    const map: Record<string, number> = {};
    displaySchedules.forEach(s => { if (s.room) map[s.room] = (map[s.room] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  })();

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 border-b border-outline-variant pb-8">
        <div className="lg:w-2/3">
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">
            {isStudent ? '答辩安排' : isTeacher ? '答辩评审' : '答辩管理'}
          </h1>
          <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
            {isStudent ? '查看您的答辩时间安排与评审专家信息。' :
             isTeacher ? '参与答辩评审，录入答辩记录与评分。' :
             '安排答辩日程，分配评审专家，管理答辩全流程。'}
          </p>
        </div>

        <div className="flex gap-6 text-right">
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">答辩场次</p>
            <p className="text-3xl font-serif text-primary">{displaySchedules.length}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">答辩地点</p>
            <p className="text-xl font-serif text-primary">{[...new Set(displaySchedules.map(s => s.room))].join(' / ')}</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-surface-container border border-outline-variant text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* Admin/Teacher: Create schedule form */}
      {(isAdmin) && (
        <div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            <Plus className="w-4 h-4" /> 新增答辩安排
          </button>
          {showForm && (
            <form onSubmit={handleCreate} className="mt-4 p-6 border border-outline-variant bg-surface-container-lowest space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input required value={form.student_name} onChange={e => setForm({...form, student_name: e.target.value})} placeholder="学生姓名" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="论文题目" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
                <input required type="datetime-local" value={form.time} onChange={e => setForm({...form, time: e.target.value})} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
                <input value={form.room} onChange={e => setForm({...form, room: e.target.value})} placeholder="答辩地点" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
                <input value={form.panel_members} onChange={e => setForm({...form, panel_members: e.target.value})} placeholder='评审专家 (JSON数组，如: ["王教授","李教授"])' className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <button type="submit" className="px-5 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">确认安排</button>
            </form>
          )}
        </div>
      )}

      {/* Main layout */}
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Schedule timeline */}
        <div className="flex-[5]">
          <div className="relative">
            <div className="absolute left-[120px] top-0 bottom-0 w-px bg-outline-variant/20 hidden md:block"></div>

            <div className="flex flex-col gap-0 border-t border-outline-variant">
              <div className="flex px-4 md:px-0 py-4 mb-2">
                <div className="w-8"></div>
                <div className="w-[100px] font-bold text-xs uppercase tracking-widest text-on-surface-variant hidden md:block">时间</div>
                <div className="flex-1 font-bold text-xs uppercase tracking-widest text-on-surface-variant pl-8 md:pl-12">答辩信息</div>
              </div>

              {displaySchedules.map((item, idx) => {
                const timeParts = (item.time || '').split('T');
                const displayTime = timeParts.length > 1
                  ? timeParts[1].slice(0, 5)
                  : (item.time?.split(' ')[1] || item.time?.slice(11, 16) || '');
                const dateStr = timeParts[0] || item.time?.split(' ')[0] || '';
                return (
                  <div key={item.id || idx}
                    className="group relative flex flex-col md:flex-row border-b border-outline-variant/30 hover:bg-surface-container-low transition-colors cursor-pointer"
                    onClick={() => setExpandedRow(expandedRow === idx ? null : idx)}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-transparent group-hover:bg-primary transition-colors"></div>

                    <div className="w-full md:w-[120px] py-5 px-6 md:px-0 flex flex-row md:flex-col items-center md:items-start justify-between md:justify-start gap-2">
                      <div className="text-2xl font-serif text-primary font-bold">{displayTime || dateStr.slice(5)}</div>
                      <div className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{dateStr}</div>
                    </div>

                    <div className="flex-1 pl-6 md:pl-12 py-5 pr-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-bold text-on-surface mb-1">{item.student_name}</h3>
                          <p className="text-base font-serif text-on-surface-variant">{item.title}</p>
                        </div>
                        <ChevronDown className={cn("w-5 h-5 text-outline transition-transform duration-300", expandedRow === idx ? "rotate-180" : "")} />
                      </div>

                      <div className={cn("overflow-hidden transition-all duration-500 ease-in-out",
                        expandedRow === idx ? "max-h-[400px] opacity-100 mt-6" : "max-h-0 opacity-0")}>
                        <div className="flex flex-wrap gap-6 py-4 border-t border-outline-variant border-dashed">
                          <div className="flex items-center gap-2 text-sm text-on-surface">
                            <MapPin className="w-4 h-4 text-primary" /> {item.room}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-on-surface">
                            <Users className="w-4 h-4 text-primary" />
                            评审: {(() => {
                              try { const pm: any = item.panel_members; return JSON.parse(pm).join("、"); }
                              catch { return String(item.panel_members || '待定'); }
                            })()}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-on-surface">
                            <Clock className="w-4 h-4 text-primary" /> 状态: {item.status === 'scheduled' ? '已安排' : item.status === 'completed' ? '已完成' : item.status || '待安排'}
                          </div>
                        </div>

                        <div className="flex gap-3 mt-4">
                          {(isTeacher || isAdmin) && item.status !== 'completed' && (
                            <button onClick={(e) => { e.stopPropagation(); handleRecord(item.id!); }}
                              className="flex items-center gap-1 px-5 py-2 bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors">
                              <Mic className="w-3.5 h-3.5" /> 录入答辩记录
                            </button>
                          )}
                          {isAdmin && (
                            <button className="flex items-center gap-1 px-5 py-2 border border-outline-variant text-on-surface-variant text-xs font-bold hover:bg-surface-container transition-colors">
                              <Edit3 className="w-3.5 h-3.5" /> 编辑安排
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="flex-[2] space-y-10">
          {/* Room distribution chart */}
          {roomData.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-on-surface mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-secondary" /> 场地分布
              </h3>
              <div className="h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={roomData} layout="vertical" margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#3f493d' }} width={70} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={12}>
                      {roomData.map((_, i) => <Cell key={i} fill={['#005217', '#6c5c3c', '#920009'][i % 3]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Quick reference */}
          <div className="border-t border-outline-variant pt-8">
            <Calendar className="w-6 h-6 text-primary mb-3" strokeWidth={1.5} />
            <h3 className="text-lg font-serif font-bold text-on-surface mb-2">答辩须知</h3>
            <div className="space-y-3 text-xs text-on-surface-variant leading-relaxed mt-4">
              <p>1. 每位学生答辩时间为20分钟（陈述10分钟+提问10分钟）</p>
              <p>2. 答辩前请准备好PPT及演示环境</p>
              <p>3. 评审团由3-5位专家组成</p>
              <p>4. 答辩成绩由评审专家投票决定</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
