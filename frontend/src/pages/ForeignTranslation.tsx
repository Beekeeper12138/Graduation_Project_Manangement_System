import { useState, useEffect } from 'react';
import { FileText, Send, CheckCircle, Clock, Globe, Edit2, ChevronDown, ChevronUp, AlertCircle, X, Upload } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { translationsApi } from '../services/api';
import type { ForeignTranslation as FT } from '../types';

export function ForeignTranslation() {
  const { user } = useAuth();
  const [translations, setTranslations] = useState<FT[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [reviewForm, setReviewForm] = useState<{ id: number; feedback: string; status: string }>({ id: 0, feedback: '', status: 'approved' });
  const [submitForm, setSubmitForm] = useState({
    topic_id: '', original_title: '', source_language: 'English', translated_content: '', translated_file_url: ''
  });

  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin = ['admin', 'dept_head', 'teaching_secretary', 'teaching_dean', 'major_leader'].includes(user?.role || '');

  const fetchTranslations = async () => {
    setLoading(true);
    try {
      const data = await translationsApi.list();
      setTranslations(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTranslations(); }, []);

  const filtered = translations.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    return true;
  });

  const handleSubmitTranslation = async () => {
    if (!submitForm.topic_id || !submitForm.original_title || !submitForm.translated_content) {
      setMessage('请填写课题ID、原文标题和翻译内容');
      return;
    }
    try {
      await translationsApi.create({
        topic_id: Number(submitForm.topic_id),
        original_title: submitForm.original_title,
        translated_content: submitForm.translated_content,
        source_language: submitForm.source_language,
        translated_file_url: submitForm.translated_file_url,
      });
      setMessage('外文翻译提交成功，等待导师审核');
      setShowSubmitForm(false);
      setSubmitForm({ topic_id: '', original_title: '', source_language: 'English', translated_content: '', translated_file_url: '' });
      fetchTranslations();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleReview = async (id: number, status: string, feedback: string) => {
    try {
      await translationsApi.review(id, { status, teacher_feedback: feedback || (status === 'approved' ? '翻译通过' : '需要修改') });
      setMessage(status === 'approved' ? '审核通过' : '已驳回');
      setReviewForm({ id: 0, feedback: '', status: 'approved' });
      fetchTranslations();
    } catch (err: any) { setMessage(err.message); }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'draft': return { label: '草稿', className: 'text-on-surface-variant' };
      case 'submitted': return { label: '已提交', className: 'text-primary' };
      case 'reviewing': return { label: '审核中', className: 'text-accent' };
      case 'approved': return { label: '已通过', className: 'text-success' };
      case 'rejected': return { label: '已驳回', className: 'text-error' };
      default: return { label: status, className: 'text-on-surface-variant' };
    }
  };

  const counts = {
    total: translations.length,
    reviewing: translations.filter(t => t.status === 'reviewing' || t.status === 'submitted').length,
    approved: translations.filter(t => t.status === 'approved').length,
    rejected: translations.filter(t => t.status === 'rejected').length,
  };

  if (loading) return (
    <div className="max-w-[1400px] mx-auto min-h-[400px] flex items-center justify-center">
      <div className="text-primary text-lg font-serif">加载中...</div>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight flex items-center gap-3">
            <Globe className="w-10 h-10 text-accent" strokeWidth={1.5} />
            外文翻译管理
          </h1>
          <p className="text-on-surface-variant text-sm">管理学生外文资料翻译提交与审核工作</p>
        </div>
        {isStudent && (
          <button onClick={() => setShowSubmitForm(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            <FileText className="w-4 h-4" /> 提交翻译
          </button>
        )}
      </div>

      {/* 状态统计（内联列表形式） */}
      <div className="flex flex-wrap gap-8 py-3 border-b border-outline-variant/30">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-on-surface-variant" strokeWidth={1.5} />
          <span className="text-sm text-on-surface-variant">总提交</span>
          <span className="text-lg font-bold text-on-surface">{counts.total}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-accent" strokeWidth={1.5} />
          <span className="text-sm text-on-surface-variant">待审核</span>
          <span className="text-lg font-bold text-on-surface">{counts.reviewing}</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-success" strokeWidth={1.5} />
          <span className="text-sm text-on-surface-variant">已通过</span>
          <span className="text-lg font-bold text-on-surface">{counts.approved}</span>
        </div>
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-error" strokeWidth={1.5} />
          <span className="text-sm text-on-surface-variant">需修改</span>
          <span className="text-lg font-bold text-on-surface">{counts.rejected}</span>
        </div>
      </div>

      {/* 状态筛选 */}
      {(isTeacher || isAdmin) && (
        <div className="flex gap-2">
          {['all', 'draft', 'submitted', 'reviewing', 'approved', 'rejected'].map(status => (
            <button key={status} onClick={() => setFilterStatus(status)}
              className={cn('px-4 py-1.5 text-sm border transition-colors',
                filterStatus === status
                  ? 'bg-primary text-white border-primary'
                  : 'border-outline-variant text-on-surface-variant hover:bg-surface-container')}>
              {status === 'all' ? '全部' : getStatusConfig(status).label}
            </button>
          ))}
        </div>
      )}

      {/* 翻译列表（可折叠） */}
      <div className="border border-outline-variant">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-16 h-16 text-on-surface-variant/30 mx-auto mb-4" />
            <p className="text-on-surface-variant text-sm">暂无翻译记录</p>
          </div>
        ) : (
          filtered.map(translation => {
            const statusConfig = getStatusConfig(translation.status);
            const isExpanded = expandedId === translation.id;

            return (
              <div key={translation.id} className="border-b border-outline-variant last:border-b-0">
                {/* 折叠标题行 */}
                <div
                  className="px-5 py-4 cursor-pointer hover:bg-surface-container-low transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : translation.id)}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-on-surface">
                          {translation.student_name || `学生#${translation.student_id}`}
                        </span>
                        <span className="text-xs text-on-surface-variant">
                          {translation.original_title || '未填写标题'}
                        </span>
                      </div>
                      {translation.title && (
                        <p className="text-xs text-on-surface-variant mt-1">{translation.title}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      {translation.word_count > 0 && (
                        <span className="text-xs text-on-surface-variant hidden md:inline">
                          {translation.word_count.toLocaleString()} 词
                        </span>
                      )}
                      <span className={cn('text-xs font-medium', statusConfig.className)}>
                        {statusConfig.label}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-on-surface-variant" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-on-surface-variant" />
                      )}
                    </div>
                  </div>
                </div>

                {/* 展开详情 */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-outline-variant pt-5">
                    {/* 描述列表 */}
                    <div className="grid md:grid-cols-2 gap-x-8 gap-y-3 mb-6">
                      <div className="flex flex-col">
                        <span className="text-xs text-on-surface-variant">原文标题</span>
                        <span className="text-sm text-on-surface font-medium">{translation.original_title || '-'}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-on-surface-variant">源语言</span>
                        <span className="text-sm text-on-surface">{translation.source_language || '-'}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs text-on-surface-variant">提交时间</span>
                        <span className="text-sm text-on-surface">{translation.submitted_at?.slice(0, 16) || translation.created_at?.slice(0, 16) || '未提交'}</span>
                      </div>
                      {translation.reviewed_at && (
                        <div className="flex flex-col">
                          <span className="text-xs text-on-surface-variant">审核时间</span>
                          <span className="text-sm text-on-surface">{translation.reviewed_at.slice(0, 16)}</span>
                        </div>
                      )}
                      {translation.word_count > 0 && (
                        <div className="flex flex-col">
                          <span className="text-xs text-on-surface-variant">字数</span>
                          <span className="text-sm text-on-surface">{translation.word_count.toLocaleString()} 词</span>
                        </div>
                      )}
                      {translation.source_language && (
                        <div className="flex flex-col">
                          <span className="text-xs text-on-surface-variant">指导教师</span>
                          <span className="text-sm text-on-surface">{translation.teacher_name || '-'}</span>
                        </div>
                      )}
                    </div>

                    {/* 翻译内容 */}
                    {translation.translated_content && (
                      <div className="mb-6">
                        <span className="text-xs text-on-surface-variant block mb-2">翻译内容</span>
                        <div className="p-4 bg-surface-container text-sm text-on-surface max-h-48 overflow-y-auto border border-outline-variant/30">
                          {translation.translated_content}
                        </div>
                      </div>
                    )}

                    {/* 附件 */}
                    {(translation.original_file_url || translation.translated_file_url) && (
                      <div className="mb-6">
                        <span className="text-xs text-on-surface-variant block mb-2">附件</span>
                        <div className="flex flex-wrap gap-2">
                          {translation.original_file_url && (
                            <a href={translation.original_file_url} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-2 px-3 py-1.5 border border-outline-variant text-sm hover:bg-surface-container transition-colors">
                              <FileText className="w-4 h-4" /> 原文附件
                            </a>
                          )}
                          {translation.translated_file_url && (
                            <a href={translation.translated_file_url} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-2 px-3 py-1.5 border border-outline-variant text-sm hover:bg-surface-container transition-colors">
                              <FileText className="w-4 h-4" /> 译文附件
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 审核意见 */}
                    {translation.teacher_feedback && (
                      <div className="p-4 bg-surface-container border-l-2 border-primary mb-6">
                        <span className="text-xs text-on-surface-variant block mb-1">审核意见</span>
                        <p className="text-sm text-on-surface">{translation.teacher_feedback}</p>
                      </div>
                    )}

                    {/* 审核操作（教师/管理员） */}
                    {(isTeacher || isAdmin) && (translation.status === 'submitted' || translation.status === 'reviewing') && (
                      <div className="border-t border-outline-variant pt-4">
                        <span className="text-xs text-on-surface-variant block mb-2">审核操作</span>
                        <textarea
                          className="w-full p-3 bg-surface border border-outline-variant text-sm resize-none mb-3 focus:outline-none focus:border-primary"
                          rows={3}
                          placeholder="请输入审核意见..."
                          value={reviewForm.id === translation.id ? reviewForm.feedback : ''}
                          onChange={(e) => setReviewForm({ ...reviewForm, id: translation.id, feedback: e.target.value })}
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleReview(translation.id, 'approved', reviewForm.id === translation.id ? reviewForm.feedback : '')}
                            className="flex-1 px-4 py-2 bg-success text-white text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                            <CheckCircle className="w-4 h-4" /> 审核通过
                          </button>
                          <button
                            onClick={() => handleReview(translation.id, 'rejected', reviewForm.id === translation.id ? reviewForm.feedback : '')}
                            className="flex-1 px-4 py-2 bg-error text-white text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                            <AlertCircle className="w-4 h-4" /> 驳回修改
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 学生草稿状态可重新编辑 */}
                    {isStudent && (translation.status === 'draft' || translation.status === 'rejected') && (
                      <div className="border-t border-outline-variant pt-4">
                        <button onClick={() => {
                          setSubmitForm({
                            topic_id: String(translation.topic_id || ''),
                            original_title: translation.original_title || '',
                            source_language: translation.source_language || 'English',
                            translated_content: translation.translated_content || '',
                            translated_file_url: translation.translated_file_url || '',
                          });
                          setShowSubmitForm(true);
                        }}
                          className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm hover:bg-primary-container transition-colors">
                          <Edit2 className="w-4 h-4" /> 编辑重新提交
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 提交翻译表单模态框 */}
      {showSubmitForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] p-4">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-outline-variant">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant">
              <h3 className="text-lg font-serif font-bold text-on-surface">提交外文翻译</h3>
              <button onClick={() => setShowSubmitForm(false)} className="text-outline hover:text-on-surface text-2xl leading-none">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">课题ID *</label>
                <input type="number" value={submitForm.topic_id}
                  onChange={e => setSubmitForm({ ...submitForm, topic_id: e.target.value })}
                  placeholder="请输入关联的课题ID"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">翻译原文标题 *</label>
                <input type="text" value={submitForm.original_title}
                  onChange={e => setSubmitForm({ ...submitForm, original_title: e.target.value })}
                  placeholder="请输入原文标题"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">源语言</label>
                <select value={submitForm.source_language}
                  onChange={e => setSubmitForm({ ...submitForm, source_language: e.target.value })}
                  className="w-full bg-transparent border-0 border-b border-outline-variant pb-2 pt-1 text-sm focus:outline-none focus:border-primary">
                  <option value="English">English</option>
                  <option value="Japanese">Japanese</option>
                  <option value="German">German</option>
                  <option value="French">French</option>
                  <option value="Other">其他</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">翻译内容 *</label>
                <textarea value={submitForm.translated_content}
                  onChange={e => setSubmitForm({ ...submitForm, translated_content: e.target.value })}
                  rows={8}
                  placeholder="请粘贴翻译内容（建议不少于10000字符）"
                  className="w-full bg-transparent border border-outline-variant p-3 text-sm resize-none focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">译文附件链接</label>
                <input type="text" value={submitForm.translated_file_url}
                  onChange={e => setSubmitForm({ ...submitForm, translated_file_url: e.target.value })}
                  placeholder="可选的译文文件URL"
                  className="w-full bg-transparent border-0 border-b border-outline-variant pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowSubmitForm(false)}
                  className="flex-1 px-4 py-2 border border-outline-variant text-sm text-on-surface-variant hover:bg-surface-container transition-colors">
                  取消
                </button>
                <button onClick={handleSubmitTranslation}
                  className="flex-1 px-4 py-2 bg-primary text-white text-sm flex items-center justify-center gap-2 hover:bg-primary-container transition-colors">
                  <Send className="w-4 h-4" /> 提交翻译
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
