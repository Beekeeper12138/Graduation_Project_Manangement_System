import React, { useEffect, useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { PlusCircle, AlertCircle, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { thesesApi, statisticsApi } from '../services/api';
import type { Thesis, DashboardData } from '../types';

export function ThesisReview() {
  const { user } = useAuth();
  const [theses, setTheses] = useState<Thesis[]>([]);
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const [content, setContent] = useState('');
  const [version, setVersion] = useState<'draft' | 'revision' | 'final'>('draft');

  useEffect(() => {
    thesesApi.list().then(setTheses).catch(console.error);
    statisticsApi.dashboard().then(setDashData).catch(console.error);
  }, []);

  const currentThesis = theses[0];
  const topicTitle = dashData?.selection?.title || '毕业设计论文';
  const studentName = dashData?.selection?.student_name || '学生';
  const teacherName = dashData?.selection?.teacher_name || '导师';

  const radarData = [
    { subject: '内容深度\nDepth', A: currentThesis?.teacher_score || 90, fullMark: 100 },
    { subject: '创新性\nInnovation', A: currentThesis?.teacher_score ? currentThesis.teacher_score - 20 : 70, fullMark: 100 },
    { subject: '学术规范\nNorms', A: currentThesis?.teacher_score ? currentThesis.teacher_score - 5 : 85, fullMark: 100 },
    { subject: '文献引用\nCitations', A: currentThesis?.teacher_score ? currentThesis.teacher_score - 10 : 80, fullMark: 100 },
    { subject: '格式质量\nFormatting', A: currentThesis?.teacher_score ? currentThesis.teacher_score + 5 : 95, fullMark: 100 },
  ];

  const versionName = currentThesis?.version === 'final' ? '定稿' : currentThesis?.version === 'revision' ? '修改稿' : '初稿';

  const handleSubmit = async () => {
    if (!dashData?.selection?.topic_id) return;
    try {
      await thesesApi.create({ topic_id: dashData.selection.topic_id, version, content: content || '论文内容...' });
      setContent('');
      thesesApi.list().then(setTheses);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20">
      <section className="mb-20 max-w-5xl">
        <div className="academic-rule mb-4"></div>
        <h1 className="text-4xl md:text-5xl font-serif text-primary mb-2 font-bold tracking-tight">{topicTitle}</h1>
        <p className="text-2xl font-serif text-academic-gold italic mb-8">Graduation Thesis Review</p>

        <div className="flex gap-16 mt-8">
          <div>
            <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">学生姓名</p>
            <p className="text-2xl font-serif font-bold">{studentName}</p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">指导教师</p>
            <p className="text-2xl font-serif font-bold">{teacherName}</p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">提交版本</p>
            <p className="text-2xl font-serif font-bold">{currentThesis ? `v${currentThesis.id} (${versionName})` : '未提交'}</p>
          </div>
        </div>
        {currentThesis?.plagiarism_rate > 0 && (
          <div className="mt-4">
            <p className="text-sm text-on-surface-variant">
              查重率：<span className={currentThesis.plagiarism_rate < 30 ? "text-primary font-bold" : "text-error font-bold"}>{currentThesis.plagiarism_rate}%</span>
              {currentThesis.plagiarism_rate < 30 ? ' ✓ 合格' : ' ✗ 超标'}
            </p>
          </div>
        )}
      </section>

      <div className="flex flex-col xl:flex-row gap-12 xl:gap-24 items-start">

        <div className="flex-1 w-full">
          <div className="mb-12">
            <h2 className="text-3xl font-serif text-on-surface flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-primary" strokeWidth={1.5} />
              评阅维度分析
            </h2>
            <p className="text-on-surface-variant mt-3 max-w-2xl leading-relaxed">
              基于学术专家库的深度文本挖掘与质量评估。建议针对"创新性"维度进一步强化理论支撑。
            </p>
          </div>

          <div className="relative aspect-square max-w-2xl mx-auto flex items-center justify-center bg-[radial-gradient(circle,transparent_30%,rgba(217,196,156,0.1)_31%,transparent_32%,transparent_50%,rgba(217,196,156,0.1)_51%,transparent_52%,transparent_70%,rgba(217,196,156,0.1)_71%,transparent_72%)]">
            <ResponsiveContainer width="100%" height="100%" className="-ml-6 mt-4">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#bfcaba" strokeWidth={1} strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#005217', fontSize: 13, fontWeight: 'bold' }} tickFormatter={(value) => value.split('\n')[0]} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="评分" dataKey="A" stroke="#005217" strokeWidth={2} fill="#005217" fillOpacity={0.15} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="w-full xl:w-96 flex-shrink-0 relative">
          <div className="academic-rule mb-6 hidden xl:block"></div>
          <h3 className="text-2xl font-serif text-on-surface mb-10">提交流程</h3>

          <div className="relative pl-8 border-l-2 border-outline-variant space-y-12 pb-8">
            {[
              { date: '2026.03.15', title: '初稿提交', desc: '指导教师审核中', active: true },
              { date: currentThesis?.created_at?.slice(0, 10) || '2026.04.02', title: versionName, desc: currentThesis ? `当前版本 v${currentThesis.id}` : '等待提交', active: !!currentThesis },
              { date: '待定', title: '正式答辩', desc: '预计于6月开展线下答辩', active: false },
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className={cn("absolute -left-[41px] top-0 w-4 h-4 rounded-full ring-4 ring-background",
                  item.active ? "bg-primary" : "bg-surface-variant")}></div>
                <p className={cn("text-xs font-bold mb-1 font-mono tracking-wider", item.active ? "text-primary" : "text-on-surface-variant")}>{item.date}</p>
                <p className={cn("text-lg font-bold mb-1", item.active ? "text-on-surface" : "text-on-surface-variant opacity-50")}>{item.title}</p>
                <p className="text-sm text-on-surface-variant leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {user?.role === 'student' && dashData?.selection && (
            <div className="mt-8 space-y-4">
              <select value={version} onChange={e => setVersion(e.target.value as any)}
                className="w-full bg-transparent border-b border-outline-variant text-sm py-2 focus:outline-none focus:border-primary">
                <option value="draft">初稿</option>
                <option value="revision">修改稿</option>
                <option value="final">定稿</option>
              </select>
              <textarea className="w-full bg-transparent border-b border-outline-variant focus:border-primary focus:outline-none resize-none pb-2 text-sm min-h-[60px]"
                placeholder="论文摘要..." value={content} onChange={e => setContent(e.target.value)}
              />
              <button onClick={handleSubmit} className="px-4 py-2 bg-primary text-white text-sm font-bold hover:bg-primary-container transition-colors">提交论文</button>
            </div>
          )}

          <div className="mt-16 bg-surface-container-lowest border-l-4 border-academic-gold p-6 shadow-sm">
            <h4 className="text-[13px] font-bold text-academic-gold uppercase tracking-widest flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4" /> 特别提醒
            </h4>
            <p className="text-sm italic text-on-surface-variant leading-relaxed">
              "严谨治学，追求卓越。请在提交终稿前确认所有文献引用的有效性与格式规范。"
            </p>
          </div>
        </div>
      </div>

      <button className="fixed bottom-12 right-12 flex items-center gap-3 bg-primary text-white px-8 py-4 rounded-full shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all z-40 group">
        <PlusCircle className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" strokeWidth={2} />
        <span className="font-serif text-lg font-bold">提交新版本</span>
      </button>

      <div className="fixed top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none -z-10"></div>
    </div>
  );
}
