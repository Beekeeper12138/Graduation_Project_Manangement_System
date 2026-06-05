import { useState } from 'react';
import { FileText, Send, CheckCircle, Clock, User, Globe, Edit2, Eye, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

interface TranslationRecord {
  id: number;
  student_name: string;
  student_id: string;
  topic_title: string;
  original_title: string;
  source_language: string;
  word_count: number;
  status: 'draft' | 'submitted' | 'reviewing' | 'approved' | 'rejected';
  teacher_name?: string;
  submit_time?: string;
  review_time?: string;
  reviewer?: string;
  feedback?: string;
  attachments: string[];
}

const mockTranslations: TranslationRecord[] = [
  {
    id: 1,
    student_name: '张明远',
    student_id: '2020001',
    topic_title: '基于深度学习的图像识别系统',
    original_title: 'Deep Learning-based Image Recognition System',
    source_language: 'English',
    word_count: 12500,
    status: 'approved',
    teacher_name: '王教授',
    submit_time: '2024-03-15 14:30',
    review_time: '2024-03-18 09:20',
    reviewer: '李教授',
    feedback: '翻译准确，专业术语使用恰当，符合要求。',
    attachments: ['translation_1.pdf', 'original_1.pdf']
  },
  {
    id: 2,
    student_name: '李思涵',
    student_id: '2020002',
    topic_title: '区块链技术在供应链管理中的应用',
    original_title: 'Blockchain Technology in Supply Chain Management',
    source_language: 'English',
    word_count: 8500,
    status: 'reviewing',
    teacher_name: '王教授',
    submit_time: '2024-03-20 16:45',
    attachments: ['translation_2.pdf']
  },
  {
    id: 3,
    student_name: '王梦琪',
    student_id: '2020003',
    topic_title: '人工智能在医疗诊断中的应用研究',
    original_title: 'Artificial Intelligence in Medical Diagnosis',
    source_language: 'English',
    word_count: 15000,
    status: 'rejected',
    teacher_name: '王教授',
    submit_time: '2024-03-10 11:20',
    review_time: '2024-03-12 14:00',
    reviewer: '张副教授',
    feedback: '部分专业术语翻译不准确，请参考相关文献进行修正。建议增加翻译字数至10000词以上。',
    attachments: ['translation_3.pdf', 'original_3.pdf']
  },
  {
    id: 4,
    student_name: '赵宇轩',
    student_id: '2020004',
    topic_title: '大数据分析与预测模型研究',
    original_title: 'Big Data Analysis and Predictive Modeling',
    source_language: 'English',
    word_count: 11000,
    status: 'submitted',
    teacher_name: '王教授',
    submit_time: '2024-03-22 09:15',
    attachments: ['translation_4.pdf', 'original_4.pdf']
  },
  {
    id: 5,
    student_name: '刘星宇',
    student_id: '2020005',
    topic_title: '物联网安全协议设计',
    original_title: 'IoT Security Protocol Design',
    source_language: 'English',
    teacher_name: '王教授',
    word_count: 0,
    status: 'draft',
    attachments: []
  }
];

export function ForeignTranslation() {
  const { user } = useAuth();
  const [translations, setTranslations] = useState<TranslationRecord[]>(mockTranslations);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [message, setMessage] = useState('');
  const [reviewForm, setReviewForm] = useState({ id: 0, feedback: '', status: 'approved' as 'approved' | 'rejected' });
  const [submitForm, setSubmitForm] = useState({
    original_title: '',
    source_language: 'English',
    content: '',
  });

  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin = ['admin', 'dept_head', 'teaching_secretary', 'teaching_dean', 'major_leader'].includes(user?.role || '');

  const filteredTranslations = translations.filter(t => {
    // 学生只能看到自己的翻译记录
    if (isStudent) {
      return t.student_id === user?.student_id || t.student_name === user?.real_name;
    }
    // 教师只能看到自己指导的学生
    if (isTeacher) {
      return (t.teacher_name === user?.real_name) && (filterStatus === 'all' || t.status === filterStatus);
    }
    // 管理员/专业负责人可以看到所有学生，按状态过滤
    return filterStatus === 'all' || t.status === filterStatus;
  });

  const handleSubmitTranslation = () => {
    const newTranslation: TranslationRecord = {
      id: translations.length + 1,
      student_name: user?.real_name || '学生',
      student_id: user?.student_id || '',
      topic_title: '毕业设计课题',
      original_title: submitForm.original_title || '未填写',
      source_language: submitForm.source_language,
      word_count: submitForm.content.length,
      status: 'submitted',
      teacher_name: '王教授',
      submit_time: new Date().toLocaleString(),
      attachments: [],
    };
    setTranslations([newTranslation, ...translations]);
    setMessage('外文翻译提交成功，等待导师审核');
    setShowSubmitForm(false);
    setSubmitForm({ original_title: '', source_language: 'English', content: '' });
  };

  const handleReview = async (id: number) => {
    setTranslations(translations.map(t => 
      t.id === id 
        ? { ...t, status: reviewForm.status, reviewer: user?.real_name || '审核人', review_time: new Date().toLocaleString(), feedback: reviewForm.feedback }
        : t
    ));
    setMessage(`翻译${reviewForm.status === 'approved' ? '审核通过' : '审核未通过'}`);
    setReviewForm({ id: 0, feedback: '', status: 'approved' });
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'draft': return { label: '草稿', color: 'bg-surface-container-high text-on-surface-variant' };
      case 'submitted': return { label: '已提交', color: 'bg-primary/10 text-primary' };
      case 'reviewing': return { label: '审核中', color: 'bg-accent/10 text-accent' };
      case 'approved': return { label: '已通过', color: 'bg-success/10 text-success' };
      case 'rejected': return { label: '已驳回', color: 'bg-error/10 text-error' };
      default: return { label: status, color: 'bg-surface-container-high text-on-surface-variant' };
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      {message && (
        <div className="bg-primary/10 text-primary px-4 py-3 rounded-lg">{message}</div>
      )}

      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif font-bold text-on-surface mb-2 flex items-center gap-3">
            <Globe className="w-10 h-10 text-accent" />
            外文翻译管理
          </h1>
          <p className="text-on-surface-variant">管理学生外文资料翻译提交与审核工作</p>
        </div>
        {isStudent && (
          <button
            onClick={() => setShowSubmitForm(true)}
            className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-container flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            提交翻译
          </button>
        )}
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">总提交数</p>
              <p className="text-xl font-bold text-on-surface">{translations.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">审核中</p>
              <p className="text-xl font-bold text-on-surface">{translations.filter(t => t.status === 'reviewing').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">已通过</p>
              <p className="text-xl font-bold text-on-surface">{translations.filter(t => t.status === 'approved').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-error/10 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-error" />
            </div>
            <div>
              <p className="text-xs text-on-surface-variant">需修改</p>
              <p className="text-xl font-bold text-on-surface">{translations.filter(t => t.status === 'rejected').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 状态筛选 */}
      {(isTeacher || isAdmin) && (
        <div className="flex gap-2">
          {['all', 'draft', 'submitted', 'reviewing', 'approved', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={cn(
                'px-4 py-2 text-sm rounded-lg transition-colors',
                filterStatus === status
                  ? 'bg-primary text-white'
                  : 'bg-surface-container-low hover:bg-surface-container'
              )}
            >
              {status === 'all' ? '全部' : getStatusConfig(status).label}
            </button>
          ))}
        </div>
      )}

      {/* 翻译列表 */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden">
        {filteredTranslations.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-16 h-16 text-on-surface-variant/30 mx-auto mb-4" />
            <p className="text-on-surface-variant">暂无翻译记录</p>
          </div>
        ) : (
          filteredTranslations.map(translation => {
            const statusConfig = getStatusConfig(translation.status);
            const isExpanded = expandedId === translation.id;
            
            return (
              <div key={translation.id} className="border-b border-outline-variant last:border-b-0">
                <div 
                  className="p-5 cursor-pointer hover:bg-surface-container-low transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : translation.id)}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium text-on-surface">{translation.student_name}</h3>
                        <p className="text-sm text-on-surface-variant">{translation.student_id} · {translation.topic_title}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right hidden md:block">
                        <p className="text-sm text-on-surface-variant">翻译字数</p>
                        <p className="font-bold text-on-surface">{translation.word_count.toLocaleString()} 词</p>
                      </div>
                      <span className={cn('px-3 py-1 text-xs rounded-full', statusConfig.color)}>
                        {statusConfig.label}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-on-surface-variant" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-on-surface-variant" />
                      )}
                    </div>
                  </div>
                </div>

                {/* 展开详情 */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-outline-variant pt-5">
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <label className="block text-xs text-on-surface-variant mb-1">原文标题</label>
                        <p className="text-on-surface font-medium italic">{translation.original_title}</p>
                      </div>
                      <div>
                        <label className="block text-xs text-on-surface-variant mb-1">源语言</label>
                        <p className="text-on-surface">{translation.source_language}</p>
                      </div>
                      <div>
                        <label className="block text-xs text-on-surface-variant mb-1">提交时间</label>
                        <p className="text-on-surface">{translation.submit_time || '未提交'}</p>
                      </div>
                      {translation.review_time && (
                        <div>
                          <label className="block text-xs text-on-surface-variant mb-1">审核时间</label>
                          <p className="text-on-surface">{translation.review_time}</p>
                        </div>
                      )}
                    </div>

                    {/* 附件列表 */}
                    {translation.attachments.length > 0 && (
                      <div className="mb-6">
                        <label className="block text-xs text-on-surface-variant mb-2">附件</label>
                        <div className="flex flex-wrap gap-2">
                          {translation.attachments.map((file, idx) => (
                            <button 
                              key={idx}
                              className="flex items-center gap-2 px-3 py-2 bg-surface-container text-sm hover:bg-surface-container-high rounded-lg"
                            >
                              <Eye className="w-4 h-4" />
                              {file}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 审核意见 */}
                    {translation.feedback && (
                      <div className="bg-surface-container p-4 rounded-lg mb-6">
                        <label className="block text-xs text-on-surface-variant mb-2">审核意见</label>
                        <p className="text-on-surface">{translation.feedback}</p>
                        {translation.reviewer && (
                          <p className="text-sm text-on-surface-variant mt-2">审核人：{translation.reviewer}</p>
                        )}
                      </div>
                    )}

                    {/* 操作按钮 */}
                    {(isTeacher || isAdmin) && translation.status === 'reviewing' && (
                      <div className="border-t border-outline-variant pt-4">
                        <label className="block text-xs text-on-surface-variant mb-2">审核意见</label>
                        <textarea
                          className="w-full p-3 bg-surface-container border border-outline-variant rounded-lg text-sm resize-none mb-4"
                          rows={3}
                          placeholder="请输入审核意见..."
                          value={reviewForm.id === translation.id ? reviewForm.feedback : ''}
                          onChange={(e) => setReviewForm({ ...reviewForm, id: translation.id, feedback: e.target.value })}
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={() => {
                              setReviewForm({ ...reviewForm, id: translation.id, status: 'approved' });
                              handleReview(translation.id);
                            }}
                            className="flex-1 px-4 py-2 bg-success text-white text-sm rounded-lg hover:bg-success-container flex items-center justify-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            审核通过
                          </button>
                          <button
                            onClick={() => {
                              setReviewForm({ ...reviewForm, id: translation.id, status: 'rejected' });
                              handleReview(translation.id);
                            }}
                            className="flex-1 px-4 py-2 bg-error text-white text-sm rounded-lg hover:bg-error-container flex items-center justify-center gap-2"
                          >
                            <AlertCircle className="w-4 h-4" />
                            驳回修改
                          </button>
                        </div>
                      </div>
                    )}

                    {isStudent && translation.status === 'draft' && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => setShowSubmitForm(true)}
                          className="flex-1 px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-container flex items-center justify-center gap-2"
                        >
                          <Edit2 className="w-4 h-4" />
                          编辑提交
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

      {/* 提交翻译表单 */}
      {showSubmitForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant">
              <h3 className="text-lg font-serif font-bold text-on-surface">提交外文翻译</h3>
              <button onClick={() => setShowSubmitForm(false)} className="text-outline hover:text-on-surface text-2xl">×</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs text-on-surface-variant mb-1">翻译原文标题</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-sm"
                  placeholder="请输入原文标题"
                  value={submitForm.original_title}
                  onChange={(e) => setSubmitForm({ ...submitForm, original_title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-1">源语言</label>
                <select 
                  className="w-full px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-sm"
                  value={submitForm.source_language}
                  onChange={(e) => setSubmitForm({ ...submitForm, source_language: e.target.value })}
                >
                  <option value="English">English</option>
                  <option value="Japanese">Japanese</option>
                  <option value="German">German</option>
                  <option value="French">French</option>
                  <option value="Other">其他</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-1">翻译内容</label>
                <textarea
                  className="w-full px-4 py-2 bg-surface-container border border-outline-variant rounded-lg text-sm resize-none"
                  rows={8}
                  placeholder="请粘贴翻译内容（不少于10000字符）"
                  value={submitForm.content}
                  onChange={(e) => setSubmitForm({ ...submitForm, content: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-on-surface-variant mb-2">上传附件</label>
                <div className="border-2 border-dashed border-outline-variant rounded-lg p-8 text-center">
                  <FileText className="w-12 h-12 text-on-surface-variant/50 mx-auto mb-2" />
                  <p className="text-sm text-on-surface-variant mb-2">点击或拖拽上传翻译文件</p>
                  <p className="text-xs text-on-surface-variant">支持 PDF、Word 格式，可上传原文和译文</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSubmitForm(false)}
                  className="flex-1 px-4 py-2 border border-outline-variant text-sm rounded-lg hover:bg-surface-container"
                >
                  取消
                </button>
                <button
                  onClick={handleSubmitTranslation}
                  className="flex-1 px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-container flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  提交翻译
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
