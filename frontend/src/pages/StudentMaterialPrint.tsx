import React, { useState } from 'react';
import { FileText, Search, Download, Printer, BookOpen, ClipboardList, Globe, BarChart3, GraduationCap, User, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

const API_BASE = '/api';

interface MaterialData {
  student: { id: number; real_name: string; student_id: string; department: string };
  topic: { id: number; title: string; topic_id: number; student_id: number; status: string } | null;
  taskBook: any;
  openingReport: any;
  progressReports: any[];
  translation: any;
  thesis: any;
  grade: any;
}

export function StudentMaterialPrint() {
  const { user } = useAuth();
  const [studentId, setStudentId] = useState('');
  const [materials, setMaterials] = useState<MaterialData | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['topic', 'thesis']));

  const token = localStorage.getItem('token');
  const headers = () => ({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` });

  const isStudent = user?.role === 'student';

  const fetchMaterials = async () => {
    const targetId = isStudent ? String(user!.id) : studentId;
    if (!targetId.trim()) { setMessage('请输入学生ID'); return; }
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(`${API_BASE}/theses/print/${targetId}`, { headers: headers() });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error); setMaterials(null); return; }
      setMaterials(data);
    } catch (err: any) { setMessage(err.message); }
    finally { setLoading(false); }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      next.has(section) ? next.delete(section) : next.add(section);
      return next;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusInfo = (item: any) => {
    if (!item) return { label: '未提交', cls: 'text-on-surface-variant' };
    if (item.status === 'approved') return { label: '已通过', cls: 'text-success' };
    if (item.status === 'submitted') return { label: '已提交', cls: 'text-primary' };
    if (item.status === 'reviewing') return { label: '审核中', cls: 'text-accent' };
    if (item.status === 'rejected') return { label: '已驳回', cls: 'text-error' };
    return { label: item.status || '-', cls: 'text-on-surface-variant' };
  };

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight flex items-center gap-3">
            <Printer className="w-10 h-10 text-primary" strokeWidth={1.5} />
            学生材料汇总打印
          </h1>
          <p className="text-on-surface-variant text-sm">
            查看和打印学生的毕业设计全过程材料，包括任务书、开题报告、过程报告、外文翻译、论文和成绩
          </p>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* 查询栏 */}
      <div className="flex items-center gap-3 border-b border-outline-variant/30 pb-4">
        {!isStudent && (
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text" value={studentId}
              onChange={e => setStudentId(e.target.value)}
              placeholder="输入学生ID查询..."
              onKeyDown={e => { if (e.key === 'Enter') fetchMaterials(); }}
              className="pl-9 pr-3 py-1.5 bg-surface border-b border-outline-variant text-sm focus:outline-none focus:border-primary w-48"
            />
          </div>
        )}
        <button onClick={fetchMaterials}
          className="flex items-center gap-2 px-4 py-1.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
          <Search className="w-4 h-4" /> {isStudent ? '查看我的材料' : '查询材料'}
        </button>
        {materials && (
          <button onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-1.5 border border-outline-variant text-sm text-on-surface-variant hover:bg-surface-container transition-colors">
            <Download className="w-4 h-4" /> 打印
          </button>
        )}
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="py-20 text-center text-primary text-lg font-serif">加载中...</div>
      )}

      {/* 材料展示 */}
      {materials && !loading && (
        <div className="space-y-4 print:space-y-2">
          {/* 学生基本信息 */}
          <div className="border border-outline-variant">
            <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant">
              <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
                <User className="w-4 h-4 text-primary" strokeWidth={1.5} />
                学生基本信息
              </h3>
            </div>
            <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-xs text-on-surface-variant block">姓名</span>
                <span className="text-on-surface font-medium">{materials.student.real_name}</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant block">学号</span>
                <span className="text-on-surface">{materials.student.student_id || '-'}</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant block">院系</span>
                <span className="text-on-surface">{materials.student.department || '-'}</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant block">课题</span>
                <span className="text-on-surface font-medium">{materials.topic?.title || '未选题'}</span>
              </div>
            </div>
          </div>

          {/* 任务书 */}
          <CollapsibleSection
            title="任务书" icon={BookOpen}
            isExpanded={expandedSections.has('taskBook')}
            onToggle={() => toggleSection('taskBook')}
            status={getStatusInfo(materials.taskBook)}
          >
            {materials.taskBook ? (
              <div className="space-y-3">
                {materials.taskBook.content && (
                  <div>
                    <span className="text-xs text-on-surface-variant block mb-1">任务书内容</span>
                    <div className="p-3 bg-surface-container text-sm text-on-surface max-h-48 overflow-y-auto">
                      {materials.taskBook.content}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div><span className="text-on-surface-variant">版本：</span>{materials.taskBook.version || '-'}</div>
                  <div><span className="text-on-surface-variant">状态：</span>{materials.taskBook.status || '-'}</div>
                  {materials.taskBook.file_url && (
                    <div>
                      <a href={materials.taskBook.file_url} target="_blank" className="text-primary hover:underline">查看附件</a>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant py-3">暂无任务书</p>
            )}
          </CollapsibleSection>

          {/* 开题报告 */}
          <CollapsibleSection
            title="开题报告" icon={FileText}
            isExpanded={expandedSections.has('openingReport')}
            onToggle={() => toggleSection('openingReport')}
            status={getStatusInfo(materials.openingReport)}
          >
            {materials.openingReport ? (
              <div className="space-y-3">
                {materials.openingReport.content && (
                  <div>
                    <span className="text-xs text-on-surface-variant block mb-1">开题报告内容</span>
                    <div className="p-3 bg-surface-container text-sm text-on-surface max-h-48 overflow-y-auto">
                      {materials.openingReport.content}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div><span className="text-on-surface-variant">状态：</span>{materials.openingReport.status || '-'}</div>
                  {materials.openingReport.teacher_feedback && (
                    <div className="col-span-2"><span className="text-on-surface-variant">评语：</span>{materials.openingReport.teacher_feedback}</div>
                  )}
                  {materials.openingReport.defense_score && (
                    <div><span className="text-on-surface-variant">答辩评分：</span>{materials.openingReport.defense_score}</div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant py-3">暂无开题报告</p>
            )}
          </CollapsibleSection>

          {/* 过程报告 */}
          <CollapsibleSection
            title="过程报告" icon={ClipboardList}
            isExpanded={expandedSections.has('progress')}
            onToggle={() => toggleSection('progress')}
            count={materials.progressReports?.length || 0}
          >
            {materials.progressReports && materials.progressReports.length > 0 ? (
              <div className="space-y-3">
                {materials.progressReports.map((pr: any) => (
                  <div key={pr.id} className="border-b border-outline-variant/30 last:border-b-0 pb-3 last:pb-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-sm font-medium text-on-surface">
                        第{pr.week_number}周 · {pr.type === 'monthly' ? '月报' : '周报'}
                      </span>
                      <span className="text-xs text-on-surface-variant">{pr.created_at?.slice(0, 10)}</span>
                    </div>
                    {pr.content && (
                      <p className="text-sm text-on-surface-variant line-clamp-2">{pr.content}</p>
                    )}
                    <div className="flex gap-3 text-xs mt-1">
                      {pr.teacher_check && <span className="text-on-surface-variant">评语：{pr.teacher_check}</span>}
                      {pr.score > 0 && <span className="text-primary font-medium">评分：{pr.score}</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant py-3">暂无过程报告</p>
            )}
          </CollapsibleSection>

          {/* 外文翻译 */}
          <CollapsibleSection
            title="外文翻译" icon={Globe}
            isExpanded={expandedSections.has('translation')}
            onToggle={() => toggleSection('translation')}
            status={getStatusInfo(materials.translation)}
          >
            {materials.translation ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div><span className="text-on-surface-variant">原文标题：</span>{materials.translation.original_title || '-'}</div>
                  <div><span className="text-on-surface-variant">源语言：</span>{materials.translation.source_language || '-'}</div>
                  <div><span className="text-on-surface-variant">字数：</span>{materials.translation.word_count || '-'}</div>
                </div>
                {materials.translation.translated_content && (
                  <div>
                    <span className="text-xs text-on-surface-variant block mb-1">翻译内容</span>
                    <div className="p-3 bg-surface-container text-sm text-on-surface max-h-48 overflow-y-auto">
                      {materials.translation.translated_content}
                    </div>
                  </div>
                )}
                {materials.translation.teacher_feedback && (
                  <div className="p-3 bg-surface-container border-l-2 border-primary">
                    <span className="text-xs text-on-surface-variant block mb-1">审核意见</span>
                    <p className="text-sm">{materials.translation.teacher_feedback}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant py-3">暂无外文翻译</p>
            )}
          </CollapsibleSection>

          {/* 论文 */}
          <CollapsibleSection
            title="毕业论文" icon={GraduationCap}
            isExpanded={expandedSections.has('thesis')}
            onToggle={() => toggleSection('thesis')}
            status={getStatusInfo(materials.thesis)}
          >
            {materials.thesis ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  <div><span className="text-on-surface-variant">版本：</span>{materials.thesis.version || '-'}</div>
                  <div><span className="text-on-surface-variant">状态：</span>{materials.thesis.status || '-'}</div>
                  {materials.thesis.plagiarism_rate && (
                    <div><span className="text-on-surface-variant">查重率：</span>
                      <span className={cn(materials.thesis.plagiarism_rate < 20 ? 'text-success' : 'text-error')}>
                        {materials.thesis.plagiarism_rate}%
                      </span>
                    </div>
                  )}
                  {materials.thesis.teacher_score > 0 && (
                    <div><span className="text-on-surface-variant">导师评分：</span>
                      <span className="text-primary font-medium">{materials.thesis.teacher_score}</span>
                    </div>
                  )}
                </div>
                {materials.thesis.content && (
                  <div>
                    <span className="text-xs text-on-surface-variant block mb-1">论文摘要</span>
                    <div className="p-3 bg-surface-container text-sm text-on-surface max-h-48 overflow-y-auto">
                      {materials.thesis.content}
                    </div>
                  </div>
                )}
                {materials.thesis.teacher_comment && (
                  <div className="p-3 bg-surface-container border-l-2 border-primary">
                    <span className="text-xs text-on-surface-variant block mb-1">导师评语</span>
                    <p className="text-sm">{materials.thesis.teacher_comment}</p>
                  </div>
                )}
                {materials.thesis.file_url && (
                  <div>
                    <a href={materials.thesis.file_url} target="_blank" className="text-sm text-primary hover:underline">查看论文附件</a>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant py-3">暂无论文</p>
            )}
          </CollapsibleSection>

          {/* 成绩 */}
          <CollapsibleSection
            title="成绩信息" icon={BarChart3}
            isExpanded={expandedSections.has('grade')}
            onToggle={() => toggleSection('grade')}
          >
            {materials.grade ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                <div><span className="text-on-surface-variant block">导师评分</span><span className="text-on-surface font-medium">{materials.grade.guide_score || '-'}</span></div>
                <div><span className="text-on-surface-variant block">评阅评分</span><span className="text-on-surface font-medium">{materials.grade.review_score || '-'}</span></div>
                <div><span className="text-on-surface-variant block">答辩评分</span><span className="text-on-surface font-medium">{materials.grade.defense_score || '-'}</span></div>
                <div><span className="text-on-surface-variant block">总分</span><span className="text-on-surface font-bold">{materials.grade.total_score || '-'}</span></div>
                <div><span className="text-on-surface-variant block">等级</span><span className="text-primary font-bold">{materials.grade.letter_grade || '-'}</span></div>
              </div>
            ) : (
              <p className="text-sm text-on-surface-variant py-3">暂无成绩</p>
            )}
          </CollapsibleSection>
        </div>
      )}

      {/* 空状态 */}
      {!materials && !loading && (
        <div className="py-20 text-center">
          <Printer className="w-16 h-16 text-on-surface-variant/30 mx-auto mb-4" />
          <p className="text-on-surface-variant text-sm">
            {isStudent ? '点击"查看我的材料"获取完整毕设材料汇总' : '输入学生ID查询其毕设材料'}
          </p>
        </div>
      )}
    </div>
  );
}

// 可折叠区块组件
function CollapsibleSection({
  title, icon: Icon, isExpanded, onToggle, children, status, count
}: {
  title: string;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  status?: { label: string; cls: string };
  count?: number;
}) {
  return (
    <div className="border border-outline-variant">
      <div
        className="flex items-center justify-between px-4 py-3 bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          {isExpanded ? <ChevronDown className="w-4 h-4 text-on-surface-variant" /> : <ChevronUp className="w-4 h-4 text-on-surface-variant" />}
          <Icon className="w-4 h-4 text-primary" strokeWidth={1.5} />
          <h3 className="text-sm font-medium text-on-surface">{title}</h3>
          {count !== undefined && count > 0 && (
            <span className="text-xs text-on-surface-variant">({count}条)</span>
          )}
        </div>
        {status && (
          <span className={cn("text-xs", status.cls)}>{status.label}</span>
        )}
      </div>
      {isExpanded && (
        <div className="px-4 py-3 border-t border-outline-variant">
          {children}
        </div>
      )}
    </div>
  );
}
