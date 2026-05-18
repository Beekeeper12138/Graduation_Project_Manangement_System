import React, { useEffect, useState } from 'react';
import { FileText, Clock, CheckCircle, XCircle, Upload, Send } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { taskBooksApi, topicsApi } from '../services/api';
import type { TaskBook, Topic } from '../types';

export function TaskBook() {
  const { user } = useAuth();
  const [taskBooks, setTaskBooks] = useState<TaskBook[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'list' | 'create'>('list');

  useEffect(() => {
    topicsApi.list({ limit: '100' })
      .then(res => setTopics(res.topics))
      .catch(console.error);
  }, []);

  const fetchTaskBooks = (topicId: number) => {
    setSelectedTopicId(topicId);
    taskBooksApi.get(topicId)
      .then(setTaskBooks)
      .catch(() => setTaskBooks([]));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopicId) return;
    setMessage('');
    setLoading(true);
    try {
      await taskBooksApi.create({ topic_id: selectedTopicId, content: content || undefined, file_url: fileUrl || undefined });
      setMessage('任务书提交成功');
      setContent('');
      setFileUrl('');
      fetchTaskBooks(selectedTopicId);
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id: number, action: 'approved' | 'rejected') => {
    try {
      await taskBooksApi.review(id, { status: action });
      if (selectedTopicId) fetchTaskBooks(selectedTopicId);
      setMessage(`任务书已${action === 'approved' ? '通过' : '驳回'}`);
    } catch (err: any) { setMessage(err.message); }
  };

  const isTeacher = user?.role === 'teacher';
  const isStudent = user?.role === 'student';
  const isAdmin = user?.role === 'admin' || user?.role === 'dept_head';

  const teacherTopics = topics.filter(t => t.teacher_id === user?.id);
  const displayTopics = isTeacher ? teacherTopics : topics;

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20 space-y-10">
      <div className="border-b border-outline-variant pb-6">
        <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">任务书管理</h1>
        <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
          {isTeacher ? '为课题编写任务书，审核学生提交的任务书。' :
           isStudent ? '查看导师下发的任务书并提交完成情况。' :
           '浏览和管理所有课题的任务书。'}
        </p>
      </div>

      {message && (
        <div className="p-4 bg-surface-container border border-outline-variant text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-12">
        <aside className="lg:w-72 flex-shrink-0">
          <h3 className="text-sm font-bold text-on-surface-variant uppercase tracking-widest mb-4">选择课题</h3>
          <div className="space-y-1 max-h-96 overflow-y-auto border border-outline-variant divide-y divide-outline-variant/30">
            {displayTopics.filter(t => t.status === 'approved').map(topic => (
              <button
                key={topic.id}
                onClick={() => { fetchTaskBooks(topic.id); setTab('list'); }}
                className={cn(
                  "w-full text-left px-4 py-3 text-sm transition-colors",
                  selectedTopicId === topic.id
                    ? "bg-primary/5 border-l-2 border-primary text-primary font-medium"
                    : "hover:bg-surface-container-low text-on-surface-variant"
                )}
              >
                <p className="truncate">{topic.title}</p>
                <p className="text-xs text-outline mt-0.5">{topic.teacher_name}</p>
              </button>
            ))}
            {displayTopics.filter(t => t.status === 'approved').length === 0 && (
              <p className="px-4 py-6 text-sm text-on-surface-variant text-center">暂无已通过课题</p>
            )}
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {!selectedTopicId ? (
            <div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
              <FileText className="w-16 h-16 text-outline-variant mb-4" strokeWidth={1} />
              <p className="text-lg">请选择课题查看任务书</p>
            </div>
          ) : (
            <>
              <div className="flex gap-6 mb-6">
                <button onClick={() => setTab('list')} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'list' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>任务书列表</button>
                {(isTeacher || isAdmin) && (
                  <button onClick={() => setTab('create')} className={cn("pb-2 text-sm font-medium border-b-2 transition-colors", tab === 'create' ? "text-primary border-primary" : "text-on-surface-variant border-transparent")}>编写任务书</button>
                )}
              </div>

              {tab === 'list' && (
                <div className="space-y-6">
                  {taskBooks.length === 0 ? (
                    <p className="py-12 text-center text-on-surface-variant">该课题暂无任务书</p>
                  ) : (
                    taskBooks.map(tb => (
                      <div key={tb.id} className="border border-outline-variant p-6 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-mono text-outline">版本 v{tb.version || 1}</span>
                              <span className={cn("text-[10px] font-bold px-2 py-0.5 uppercase rounded",
                                tb.status === 'approved' ? 'bg-primary/10 text-primary' :
                                tb.status === 'rejected' ? 'bg-tertiary/10 text-tertiary' :
                                'bg-secondary/10 text-secondary'
                              )}>
                                {tb.status === 'approved' ? '已通过' : tb.status === 'rejected' ? '已驳回' : '待审核'}
                              </span>
                            </div>
                            <p className="text-sm text-on-surface-variant">
                              <Clock className="w-3.5 h-3.5 inline mr-1" />
                              提交时间：{tb.created_at?.slice(0, 10)}
                            </p>
                          </div>

                          {isTeacher && tb.status === 'pending' && (
                            <div className="flex gap-2">
                              <button onClick={() => handleReview(tb.id, 'approved')} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors">
                                <CheckCircle className="w-3.5 h-3.5" /> 通过
                              </button>
                              <button onClick={() => handleReview(tb.id, 'rejected')} className="flex items-center gap-1 px-3 py-1.5 border border-outline-variant text-on-surface-variant text-xs font-bold hover:bg-surface-container transition-colors">
                                <XCircle className="w-3.5 h-3.5" /> 驳回
                              </button>
                            </div>
                          )}
                        </div>

                        {tb.content && (
                          <div className="bg-surface-container-low p-4 text-sm text-on-surface leading-relaxed whitespace-pre-wrap">
                            {tb.content}
                          </div>
                        )}

                        {tb.file_url && (
                          <a href={tb.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                            <Upload className="w-3.5 h-3.5" /> 查看附件
                          </a>
                        )}

                        {tb.review_comment && (
                          <div className="border-l-2 border-academic-gold pl-4 text-sm text-on-surface-variant italic">
                            审核意见：{tb.review_comment}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'create' && (isTeacher || isAdmin) && (
                <form onSubmit={handleCreate} className="p-6 border border-outline-variant bg-surface-container-lowest space-y-4">
                  <h3 className="text-lg font-serif font-bold text-on-surface mb-4">编写任务书</h3>
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    placeholder="任务书内容：课题目标、技术要求、参考文献、时间安排等..."
                    rows={8}
                    className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary resize-none"
                  />
                  <div className="group">
                    <label className="text-sm font-medium text-on-surface">附件链接（可选）</label>
                    <input
                      type="text" value={fileUrl}
                      onChange={e => setFileUrl(e.target.value)}
                      placeholder="文件URL"
                      className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors disabled:opacity-60">
                    <Send className="w-4 h-4" /> {loading ? '提交中...' : '提交任务书'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
