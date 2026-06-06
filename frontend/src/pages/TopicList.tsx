import React, { useState, useEffect } from 'react';
import { Search, Plus, BarChart3, CheckCircle, XCircle, Clock, FileText, UserPlus, Filter, Edit3, UserCheck, Users } from 'lucide-react';
import { cn } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { topicsApi, selectionsApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Topic, TopicSelection } from '../types';

export function TopicList() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selections, setSelections] = useState<TopicSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', field: '', type: '', max_students: 1 });
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [selfProposedForm, setSelfProposedForm] = useState({ title: '', description: '', field: '', teacher_id: '' });
  const [showSelfProposed, setShowSelfProposed] = useState(false);
  const [assignmentMode, setAssignmentMode] = useState<'open' | 'blind' | 'assigned'>('open');
  const [coTeacherId, setCoTeacherId] = useState<number | undefined>(undefined);
  const [assignStudentId, setAssignStudentId] = useState<{ topicId: number; value: string }>({ topicId: 0, value: '' });
  const [modifyRequest, setModifyRequest] = useState<{ topicId: number; reason: string }>({ topicId: 0, reason: '' });

  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin = user?.role === 'admin' || user?.role === 'dept_head' || user?.role === 'teaching_secretary' || user?.role === 'major_leader';

  const fetchTopics = () => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: '10' };
    if (tab === 'mine' && isTeacher) params.teacher_id = String(user!.id);
    if (tab === 'pending' && isAdmin) params.status = 'pending';
    if (tab === 'my_selections' && isStudent) params.my_selections = '1';
    if (search) params.search = search;
    topicsApi.list(params)
      .then(res => { setTopics(res.topics); setTotal(res.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const fetchSelections = () => {
    if (isTeacher || isAdmin || isStudent) {
      selectionsApi.list().then(setSelections).catch(() => {});
    }
  };

  useEffect(() => { fetchTopics(); fetchSelections(); }, [page, tab]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await topicsApi.create({ ...form, assignment_mode: assignmentMode, co_teacher_id: coTeacherId });
      setMessage('课题申报成功，等待审核');
      setShowForm(false);
      setForm({ title: '', description: '', field: '', type: '', max_students: 1 });
      setAssignmentMode('open');
      setCoTeacherId(undefined);
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleSelfProposed = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await topicsApi.selfProposed({
        title: selfProposedForm.title,
        description: selfProposedForm.description,
        field: selfProposedForm.field,
        teacher_id: selfProposedForm.teacher_id ? Number(selfProposedForm.teacher_id) : undefined,
      });
      setMessage('自拟课题已提交，等待教师审核');
      setShowSelfProposed(false);
      setSelfProposedForm({ title: '', description: '', field: '', teacher_id: '' });
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleSetMode = async (id: number, mode: 'open' | 'blind' | 'assigned') => {
    try {
      await topicsApi.setMode(id, mode);
      setMessage('选题模式已更新');
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleAssignStudent = async (topicId: number) => {
    if (!assignStudentId.value) { setMessage('请输入学生ID'); return; }
    try {
      await topicsApi.assign(topicId, Number(assignStudentId.value));
      setMessage('学生已分配');
      setAssignStudentId({ topicId: 0, value: '' });
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleModifyRequest = async (topicId: number) => {
    if (!modifyRequest.reason) { setMessage('请填写修改理由'); return; }
    try {
      await topicsApi.modifyRequest(topicId, modifyRequest.reason);
      setMessage('修改申请已提交');
      setModifyRequest({ topicId: 0, reason: '' });
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleSelect = async (id: number) => {
    try {
      await topicsApi.select(id);
      setMessage('选题申请已提交，请等待教师确认');
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleReview = async (id: number, status: string) => {
    try {
      await topicsApi.review(id, { status, reject_reason: status === 'rejected' ? rejectReason : undefined });
      setRejectingId(null);
      setRejectReason('');
      setMessage(status === 'approved' ? '课题已通过审核' : '课题已驳回');
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleConfirmSelection = async (selectionId: number) => {
    try {
      await selectionsApi.confirm(selectionId);
      setMessage('已确认该学生选题');
      fetchSelections();
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleCancelSelection = async (selectionId: number) => {
    try {
      await selectionsApi.cancel(selectionId);
      setMessage('已取消选题，可以重新选择课题');
      fetchSelections();
      fetchTopics();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleRejectSelection = async (selectionId: number) => {
    try {
      await selectionsApi.reject(selectionId);
      setMessage('已拒绝该学生选题');
      fetchSelections();
    } catch (err: any) { setMessage(err.message); }
  };

  const statusData = [
    { name: '已通过', value: topics.filter(t => t.status === 'approved').length, color: '#005217' },
    { name: '待审核', value: topics.filter(t => t.status === 'pending').length, color: '#6c5c3c' },
    { name: '已驳回', value: topics.filter(t => t.status === 'rejected').length, color: '#920009' },
  ].filter(d => d.value > 0);

  const fieldData = (() => {
    const map: Record<string, number> = {};
    topics.forEach(t => { if (t.field) map[t.field] = (map[t.field] || 0) + 1; });
    return Object.entries(map).map(([name, v]) => ({ name, v }));
  })();

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 space-y-10">
      {/* Header - asymmetric */}
      <div className="flex flex-col lg:flex-row justify-between items-start gap-8 border-b border-outline-variant pb-8">
        <div className="lg:w-2/3">
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">
            {isStudent ? '选题大厅' : isTeacher ? '课题管理' : '课题审核'}
          </h1>
          <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
            {isStudent ? '浏览全院发布的毕业设计课题，选择心仪的研究方向。' :
             isTeacher ? '管理您发布的毕业设计课题，确认学生的选题申请。' :
             '审核教师申报的毕业设计课题，确保课题质量与规范性。'}
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text" value={search}
              onChange={e => { setSearch(e.target.value); }}
              onKeyDown={e => { if (e.key === 'Enter') fetchTopics(); }}
              placeholder="搜索课题..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-surface-container-low border-b border-outline-variant focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          {isTeacher && (
            <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-5 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-all">
              <Plus className="w-4 h-4" />申报新题
            </button>
          )}
          {isStudent && (
            <button onClick={() => setShowSelfProposed(!showSelfProposed)} className="flex items-center gap-2 px-5 py-2 border border-outline-variant text-on-surface-variant text-sm font-medium hover:bg-surface-container transition-colors">
              <Edit3 className="w-4 h-4" />自拟课题
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className="p-4 bg-surface-container border border-outline-variant text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* Create form for teachers */}
      {showForm && isTeacher && (
        <form onSubmit={handleCreate} className="p-6 border border-outline-variant bg-surface-container-lowest space-y-4">
          <h3 className="text-lg font-serif font-bold text-on-surface">申报新课题</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="课题名称" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <input value={form.field} onChange={e => setForm({...form, field: e.target.value})} placeholder="研究方向 (如: 人工智能)" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <input value={form.type} onChange={e => setForm({...form, type: e.target.value})} placeholder="课题类型 (工程实践/理论研究/系统开发)" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <input type="number" min="1" max="5" value={form.max_students} onChange={e => setForm({...form, max_students: Number(e.target.value)})} placeholder="最大学生数" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <select value={assignmentMode} onChange={e => setAssignmentMode(e.target.value as 'open' | 'blind' | 'assigned')} className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary">
              <option value="open">开放选题</option>
              <option value="blind">盲选模式</option>
              <option value="assigned">指定学生</option>
            </select>
            <input type="number" value={coTeacherId || ''} onChange={e => setCoTeacherId(e.target.value ? Number(e.target.value) : undefined)} placeholder="协同教师ID（可选）" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="课题描述、技术要求、预期成果等..." rows={3} className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary resize-none" />
          <button type="submit" className="px-6 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">提交申报</button>
        </form>
      )}

      {/* Self-proposed form for students */}
      {showSelfProposed && isStudent && (
        <form onSubmit={handleSelfProposed} className="p-6 border border-outline-variant bg-surface-container-lowest space-y-4">
          <h3 className="text-lg font-serif font-bold text-on-surface">自拟课题</h3>
          <p className="text-xs text-on-surface-variant">提交您自己设计的毕设课题，需经过教师审核</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required value={selfProposedForm.title} onChange={e => setSelfProposedForm({...selfProposedForm, title: e.target.value})} placeholder="课题名称 *" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <input value={selfProposedForm.field} onChange={e => setSelfProposedForm({...selfProposedForm, field: e.target.value})} placeholder="研究方向" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            <input value={selfProposedForm.teacher_id} onChange={e => setSelfProposedForm({...selfProposedForm, teacher_id: e.target.value})} placeholder="意向导师ID（可选）" className="bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <textarea value={selfProposedForm.description} onChange={e => setSelfProposedForm({...selfProposedForm, description: e.target.value})} placeholder="课题描述、研究内容、预期目标等..." rows={3} className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary resize-none" />
          <div className="flex gap-2">
            <button type="submit" className="px-6 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
              <Edit3 className="w-3.5 h-3.5 inline mr-1" />提交自拟课题
            </button>
            <button type="button" onClick={() => setShowSelfProposed(false)} className="px-6 py-2 border border-outline-variant text-sm text-on-surface-variant hover:bg-surface-container transition-colors">取消</button>
          </div>
        </form>
      )}

      {/* Tabs */}
      <div className="flex gap-6">
        {isStudent && (
          <>
            <button onClick={() => { setTab('all'); setPage(1); }} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'all' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>全部课题</button>
            <button onClick={() => { setTab('my_selections'); setPage(1); }} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'my_selections' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>我的选题</button>
          </>
        )}
        {isTeacher && (
          <>
            <button onClick={() => { setTab('all'); setPage(1); }} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'all' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>全部课题</button>
            <button onClick={() => { setTab('mine'); setPage(1); }} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'mine' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>我发布的</button>
          </>
        )}
        {isAdmin && (
          <>
            <button onClick={() => { setTab('pending'); setPage(1); }} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'pending' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>待审核</button>
            <button onClick={() => { setTab('all'); setPage(1); }} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'all' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>全部课题</button>
          </>
        )}
      </div>

      {/* Main content area - asymmetric layout */}
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Topic list - takes more space */}
        <section className="flex-[5]">
          {loading ? (
            <div className="py-20 text-center text-on-surface-variant text-lg font-serif">加载中...</div>
          ) : topics.length === 0 ? (
            <div className="py-20 text-center text-on-surface-variant">
              <FileText className="w-12 h-12 mx-auto mb-4 text-outline-variant" strokeWidth={1} />
              <p>暂无课题数据</p>
            </div>
          ) : (
            <div className="space-y-0 border-t border-outline-variant/30">
              {topics.map((topic, idx) => (
                <div key={topic.id} className="group flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-5 border-b border-outline-variant/30 hover:bg-surface-container-low transition-colors px-2 -mx-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-[10px] text-outline">#{String(topic.id).padStart(3, '0')}</span>
                      <span className={cn("text-[9px] font-bold px-1.5 py-0.5 uppercase rounded",
                        topic.status === 'approved' ? 'bg-primary/10 text-primary' :
                        topic.status === 'pending' ? 'bg-secondary/10 text-secondary' :
                        topic.status === 'rejected' ? 'bg-tertiary/10 text-tertiary' :
                        'bg-surface-container text-on-surface-variant'
                      )}>
                        {topic.status === 'approved' ? '已通过' : topic.status === 'pending' ? '待审' : topic.status === 'rejected' ? '已驳回' : topic.status}
                      </span>
                      {topic.selected_count !== undefined && topic.max_students && (
                        <span className="text-[10px] text-on-surface-variant">
                          {topic.selected_count}/{topic.max_students}人
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-on-surface group-hover:text-primary transition-colors truncate">{topic.title}</h3>
                    <div className="flex gap-4 mt-1.5 text-xs text-on-surface-variant">
                      {topic.field && <span>{topic.field}</span>}
                      {topic.type && <span>{topic.type}</span>}
                      <span>导师: {topic.teacher_name}</span>
                      {topic.created_at && <span className="hidden md:inline">{topic.created_at.slice(0, 10)}</span>}
                    </div>
                    {topic.description && (
                      <p className="mt-2 text-xs text-on-surface-variant/70 line-clamp-2 leading-relaxed">{topic.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Student actions */}
                    {isStudent && topic.status === 'approved' && (() => {
                      const mySelection = selections.find(s => s.topic_id === topic.id && s.student_id === user?.id);
                      const hasOtherSelection = selections.some(s => s.student_id === user?.id && s.topic_id !== topic.id);
                      const isFull = (topic.selected_count || 0) >= (topic.max_students || 1);
                      
                      if (mySelection) {
                        return (
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-bold flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> 
                              {mySelection.status === 'confirmed' ? '已确认' : '待确认'}
                            </span>
                            {mySelection.status !== 'confirmed' && (
                              <button 
                                onClick={() => handleCancelSelection(mySelection.id)} 
                                className="px-3 py-1.5 border border-outline-variant text-on-surface-variant text-xs hover:bg-surface-container transition-colors"
                              >
                                取消
                              </button>
                            )}
                          </div>
                        );
                      }
                      if (hasOtherSelection) {
                        return (
                          <span className="px-3 py-1.5 bg-surface-container text-on-surface-variant text-xs flex items-center gap-1">
                            <Clock className="w-3 h-3" /> 已选其他课题
                          </span>
                        );
                      }
                      if (isFull) {
                        return (
                          <span className="px-3 py-1.5 bg-surface-container text-on-surface-variant text-xs">
                            名额已满
                          </span>
                        );
                      }
                      return (
                        <button onClick={() => handleSelect(topic.id)} className="px-4 py-1.5 bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors">
                          选择此课题
                        </button>
                      );
                    })()}
                    {isStudent && topic.status === 'pending' && (
                      <span className="text-xs text-on-surface-variant flex items-center gap-1">
                        <Clock className="w-3 h-3" /> 审核中
                      </span>
                    )}

                    {/* Admin actions */}
                    {isAdmin && topic.status === 'pending' && (
                      <div className="flex gap-2 items-center">
                        <button onClick={() => handleReview(topic.id, 'approved')} className="px-3 py-1.5 bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors">
                          通过
                        </button>
                        {rejectingId === topic.id ? (
                          <div className="flex gap-1 items-center">
                            <input
                              autoFocus
                              value={rejectReason}
                              onChange={e => setRejectReason(e.target.value)}
                              placeholder="驳回理由"
                              className="w-32 text-xs border-b border-outline-variant px-1 py-1 focus:outline-none focus:border-tertiary"
                              onKeyDown={e => { if (e.key === 'Enter') handleReview(topic.id, 'rejected'); if (e.key === 'Escape') setRejectingId(null); }}
                            />
                            <button onClick={() => handleReview(topic.id, 'rejected')} className="px-2 py-1 text-xs text-tertiary font-bold">确认</button>
                            <button onClick={() => setRejectingId(null)} className="px-1 py-1 text-xs text-outline">取消</button>
                          </div>
                        ) : (
                          <button onClick={() => setRejectingId(topic.id)} className="px-3 py-1.5 border border-outline-variant text-on-surface-variant text-xs font-bold hover:bg-surface-container transition-colors">
                            驳回
                          </button>
                        )}
                      </div>
                    )}

                    {/* Teacher actions for own topics */}
                    {isTeacher && topic.teacher_id === user?.id && topic.status === 'approved' && (
                      <div className="flex gap-2 items-center">
                        {assignStudentId.topicId === topic.id ? (
                          <div className="flex gap-1 items-center">
                            <input type="text" value={assignStudentId.value}
                              onChange={e => setAssignStudentId({ topicId: topic.id, value: e.target.value })}
                              placeholder="学生ID" className="w-20 text-xs border-b border-outline-variant px-1 py-1 focus:outline-none focus:border-primary" />
                            <button onClick={() => handleAssignStudent(topic.id)} className="px-2 py-1 text-xs bg-primary text-white">确认</button>
                            <button onClick={() => setAssignStudentId({ topicId: 0, value: '' })} className="px-1 py-1 text-xs text-outline">取消</button>
                          </div>
                        ) : (
                          <button onClick={() => setAssignStudentId({ topicId: topic.id, value: '' })}
                            className="px-2 py-1 text-xs text-primary hover:bg-primary/10 flex items-center gap-1">
                            <UserCheck className="w-3 h-3" /> 指定学生
                          </button>
                        )}
                        {modifyRequest.topicId === topic.id ? (
                          <div className="flex gap-1 items-center">
                            <input type="text" value={modifyRequest.reason}
                              onChange={e => setModifyRequest({ topicId: topic.id, reason: e.target.value })}
                              placeholder="修改理由" className="w-24 text-xs border-b border-outline-variant px-1 py-1 focus:outline-none focus:border-primary" />
                            <button onClick={() => handleModifyRequest(topic.id)} className="px-2 py-1 text-xs bg-primary text-white">确认</button>
                            <button onClick={() => setModifyRequest({ topicId: 0, reason: '' })} className="px-1 py-1 text-xs text-outline">取消</button>
                          </div>
                        ) : (
                          <button onClick={() => setModifyRequest({ topicId: topic.id, reason: '' })}
                            className="px-2 py-1 text-xs text-on-surface-variant hover:bg-surface-container flex items-center gap-1">
                            <Edit3 className="w-3 h-3" /> 修改
                          </button>
                        )}
                      </div>
                    )}
                    {isTeacher && topic.teacher_id === user?.id && topic.status === 'pending' && (
                      <div className="flex gap-2">
                        <select onChange={e => handleSetMode(topic.id, e.target.value as 'open' | 'blind' | 'assigned')}
                          defaultValue="" className="text-xs border-b border-outline-variant py-1 focus:outline-none focus:border-primary">
                          <option value="" disabled>设置模式</option>
                          <option value="open">开放</option>
                          <option value="blind">盲选</option>
                          <option value="assigned">指定</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="mt-8 flex justify-between items-center text-xs text-on-surface-variant">
            <span>共 {total} 条记录</span>
            <div className="flex gap-1">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-1 border border-outline-variant hover:bg-surface-container disabled:opacity-30">上一页</button>
              <span className="px-3 py-1 text-on-surface">{page}</span>
              <button onClick={() => setPage(page + 1)} disabled={page * 10 >= total} className="px-3 py-1 border border-outline-variant hover:bg-surface-container disabled:opacity-30">下一页</button>
            </div>
          </div>
        </section>

        {/* Sidebar - charts and stats */}
        <aside className="flex-[2] space-y-10">
          {/* Status distribution pie chart */}
          {statusData.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-on-surface mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" /> 状态分布
              </h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={35} outerRadius={70} paddingAngle={2} dataKey="value">
                      {statusData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ border: 'none', borderRadius: '4px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-4 justify-center mt-2">
                {statusData.map(d => (
                  <div key={d.name} className="flex items-center gap-1 text-[10px] text-on-surface-variant">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></span>
                    {d.name} {d.value}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Field distribution bar chart */}
          {fieldData.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-on-surface mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4 text-secondary" /> 方向分布
              </h3>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={fieldData} layout="vertical" margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#3f493d' }} width={80} />
                    <Bar dataKey="v" radius={[0, 4, 4, 0]} barSize={10}>
                      {fieldData.map((_, i) => <Cell key={i} fill={['#005217', '#026e22', '#7d957c', '#6c5c3c', '#d9c49c'][i % 5]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Quick stats */}
          <div className="border-t border-outline-variant pt-8">
            <div className="flex gap-8">
              <div>
                <p className="text-4xl font-serif font-bold text-primary">{total}</p>
                <p className="text-xs text-on-surface-variant mt-1">总课题数</p>
              </div>
              <div>
                <p className="text-4xl font-serif font-bold text-on-surface">{topics.filter(t => t.status === 'pending').length}</p>
                <p className="text-xs text-on-surface-variant mt-1">待审核</p>
              </div>
              {isTeacher && (
                <div>
                  <p className="text-4xl font-serif font-bold text-secondary">{selections.filter(s => s.status === 'pending_confirm').length}</p>
                  <p className="text-xs text-on-surface-variant mt-1">待确认选题</p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Teacher: Selection requests section */}
      {isTeacher && selections.length > 0 && (
        <div className="border-t border-outline-variant pt-10 mt-4">
          <h2 className="text-2xl font-serif text-on-surface mb-6 flex items-center gap-3">
            <UserPlus className="w-6 h-6 text-primary" strokeWidth={1.5} />
            选题确认
          </h2>
          <div className="space-y-0 border-t border-outline-variant/30">
            {selections.map(sel => (
              <div key={sel.id} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 py-4 border-b border-outline-variant/30 hover:bg-surface-container-low transition-colors px-2 -mx-2">
                <div>
                  <p className="font-bold text-on-surface">{sel.student_name}</p>
                  <p className="text-sm text-on-surface-variant">{sel.topic_title}</p>
                  <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded mt-1 inline-block",
                    sel.status === 'pending_confirm' ? 'bg-secondary/10 text-secondary' :
                    sel.status === 'confirmed' ? 'bg-primary/10 text-primary' : 'bg-tertiary/10 text-tertiary'
                  )}>
                    {sel.status === 'pending_confirm' ? '待确认' : sel.status === 'confirmed' ? '已确认' : '已拒绝'}
                  </span>
                </div>
                {sel.status === 'pending_confirm' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleConfirmSelection(sel.id)} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors">
                      <CheckCircle className="w-3.5 h-3.5" /> 确认
                    </button>
                    <button onClick={() => handleRejectSelection(sel.id)} className="flex items-center gap-1 px-3 py-1.5 border border-outline-variant text-on-surface-variant text-xs font-bold hover:bg-surface-container transition-colors">
                      <XCircle className="w-3.5 h-3.5" /> 拒绝
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
