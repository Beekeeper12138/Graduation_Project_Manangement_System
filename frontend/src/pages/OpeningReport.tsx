import React, { useState, useEffect } from 'react';
import { FileText, Send, Clock, UserCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { openingReportsApi, statisticsApi } from '../services/api';
import type { OpeningReport as OpeningReportType, DashboardData } from '../types';

export function OpeningReport() {
  const { user } = useAuth();
  const [activeComment, setActiveComment] = useState<number | null>(null);
  const [reports, setReports] = useState<OpeningReportType[]>([]);
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const [content, setContent] = useState('');
  const [feedback, setFeedback] = useState('');
  const [score, setScore] = useState(0);

  useEffect(() => {
    statisticsApi.dashboard().then(setDashData).catch(console.error);
  }, []);

  const currentReport = reports[0];
  const studentName = dashData?.selection?.student_name || '张明远';
  const dept = user?.department || '计算机科学系';

  const comments = currentReport?.teacher_feedback
    ? [{ id: 1, author: '导师', text: currentReport.teacher_feedback }]
    : [
      { id: 1, author: '导师', text: '研究背景部分引用需要更新到近三年的文献。' },
      { id: 2, author: '评阅人', text: '技术路线图非常清晰，建议保留此处的模块划分。' },
      { id: 3, author: '导师', text: '进度安排建议将系统测试时间延长两周。' }
    ];

  const handleSubmit = async () => {
    if (!dashData?.selection?.topic_id) return;
    try {
      await openingReportsApi.create({ topic_id: dashData.selection.topic_id, content: content || '开题报告内容...' });
      setContent('');
    } catch (err) { console.error(err); }
  };

  const handleFeedback = async () => {
    if (!currentReport) return;
    try {
      await openingReportsApi.feedback(currentReport.id, { teacher_feedback: feedback, defense_score: score, status: score >= 60 ? 'approved' : 'reviewing' });
      setFeedback('');
    } catch (err) { console.error(err); }
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-10">

      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight">开题报告协作区</h1>
          <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
            在线批阅与实时反馈，打破传统文档审阅的壁垒。
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm font-bold text-on-surface-variant uppercase tracking-widest">
          <UserCheck className="w-5 h-5 text-primary" />
          {studentName} · {dept}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row min-h-[700px] border-t border-outline-variant pt-8">

        <div className="lg:w-[70%] relative pr-12">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,82,23,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,82,23,0.03)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none -z-10"></div>

          <div className="pl-8 py-8">
            <h2 className="text-3xl font-serif font-bold mb-8">
              {dashData?.selection?.title || '开题报告'}
            </h2>
            <div className="space-y-6 text-on-surface-variant leading-loose font-serif relative">
              <p>
                随着深度学习技术的演进，计算机视觉在农业领域的应用展现出巨大潜力。
                <span className="bg-academic-gold/30 cursor-pointer hover:bg-academic-gold/50 transition-colors"
                  onMouseEnter={() => setActiveComment(1)} onMouseLeave={() => setActiveComment(null)}>
                  本研究探讨了基于YOLOv8模型的动态特征提取机制在病虫害识别中的作用节点与优化策略。
                </span>
              </p>
              <p>
                传统农作物病虫害识别主要依赖人工排查，存在效率低下、误判率高的问题。近年来，
                <span className="bg-primary/20 cursor-pointer hover:bg-primary/30 transition-colors"
                  onMouseEnter={() => setActiveComment(2)} onMouseLeave={() => setActiveComment(null)}>
                  卷积神经网络(CNN)的普及为图像高维特征提取提供了全新范式。
                </span>
              </p>
              <h3 className="text-xl font-bold text-on-surface mt-10 mb-4">研究方案与技术路线</h3>
              <p>
                本项目的技术路线从数据采集预处理起步，经过数据增强与标注，送入定制化改进的深度神经网络框架。
                <span className="bg-secondary/20 cursor-pointer hover:bg-secondary/30 transition-colors"
                  onMouseEnter={() => setActiveComment(3)} onMouseLeave={() => setActiveComment(null)}>
                  模型将部署于边缘计算设备前端，配合监控管网实现实时预警与响应。
                </span>
              </p>
            </div>

            {user?.role === 'student' && dashData?.selection && !currentReport && (
              <div className="mt-12 pt-8 border-t border-outline-variant">
                <textarea className="w-full bg-transparent border-b border-outline-variant focus:border-primary focus:outline-none resize-none pb-2 text-sm min-h-[100px]"
                  placeholder="撰写开题报告内容..." value={content} onChange={e => setContent(e.target.value)}
                />
                <button onClick={handleSubmit} className="mt-4 px-6 py-2 bg-primary text-white text-sm font-bold hover:bg-primary-container transition-colors">
                  提交开题报告
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:w-[30%] bg-surface-container-lowest p-8 border-l border-outline-variant relative">
          <h3 className="text-sm font-bold text-on-surface uppercase tracking-widest mb-8 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> 实时批注与建议
          </h3>

          <div className="space-y-8 relative">
            <div className="absolute left-[15px] top-0 bottom-0 w-px bg-outline-variant/50 z-0"></div>

            {comments.map(comment => (
              <div key={comment.id}
                className={cn("relative z-10 pl-10 pr-4 transition-all duration-300",
                  activeComment === comment.id ? "scale-105 origin-left" : "opacity-70 hover:opacity-100")}
                onMouseEnter={() => setActiveComment(comment.id)}
                onMouseLeave={() => setActiveComment(null)}
              >
                <div className={cn("absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ring-4 ring-surface-container-lowest transition-colors",
                  activeComment === comment.id ? "bg-primary text-white" : "bg-surface-container text-on-surface")}>
                  {comment.author[0]}
                </div>
                <div className="mb-1 text-xs font-bold text-on-surface-variant">{comment.author}</div>
                <p className="text-sm leading-relaxed text-on-surface">{comment.text}</p>
                <button className="text-[10px] uppercase font-bold text-primary mt-2 flex items-center gap-1 hover:underline">
                  回复批注 <Send className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {user?.role === 'teacher' && currentReport && (
            <div className="mt-16 pt-8 border-t border-outline-variant">
              <textarea className="w-full bg-transparent border-b border-outline-variant focus:border-primary focus:outline-none resize-none pb-2 text-sm"
                placeholder="新增批注..." value={feedback} onChange={e => setFeedback(e.target.value)} rows={3}
              />
              <input type="number" min="0" max="100" value={score} onChange={e => setScore(Number(e.target.value))}
                placeholder="评分 (0-100)" className="w-full bg-transparent border-b border-outline-variant focus:border-primary focus:outline-none pb-2 text-sm mt-2"
              />
              <button onClick={handleFeedback} className="mt-3 px-4 py-1.5 bg-primary text-white text-xs font-bold hover:bg-primary-container transition-colors">
                提交审核意见
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
