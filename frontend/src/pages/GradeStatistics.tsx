import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell } from 'recharts';
import { TrendingUp, Award, Users, Send, Eye, Edit3 } from 'lucide-react';
import { statisticsApi, gradesApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Grade } from '../types';

export function GradeStatistics() {
  const { user } = useAuth();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [distribution, setDistribution] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [scoreForm, setScoreForm] = useState({ student_name: '', guide_score: 0, review_score: 0, defense_score: 0, topic_id: 0, student_id: 0 });

  const isStudent = user?.role === 'student';
  const isTeacher = user?.role === 'teacher';
  const isAdmin = user?.role === 'admin' || user?.role === 'dept_head';
  const isSecretary = user?.role === 'teaching_secretary';

  useEffect(() => {
    statisticsApi.grades().then(res => {
      setGrades(res.grades || []);
      setDistribution(res.distribution || {});
    }).catch(console.error);
  }, []);

  const dist = distribution || {};
  const gradeData = [
    { group: '60以下', value: dist.below60 || 0 },
    { group: '60-69', value: dist.s60_69 || 0 },
    { group: '70-79', value: dist.s70_79 || 0 },
    { group: '80-89', value: dist.s80_89 || 0 },
    { group: '90-100', value: dist.s90_100 || 0 },
  ];

  const total = grades.length;
  const above90 = grades.filter(g => g.total_score >= 90).length;
  const avgScore = total > 0 ? grades.reduce((s, g) => s + (g.total_score || 0), 0) / total : 0;

  const myGrades = isStudent ? grades.filter(g => g.student_id === user?.id) : [];

  const handleInputScore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await gradesApi.create({
        topic_id: scoreForm.topic_id || 1,
        student_id: scoreForm.student_id || 1,
        guide_score: scoreForm.guide_score,
        review_score: scoreForm.review_score,
        defense_score: scoreForm.defense_score,
      });
      setMessage('成绩录入成功');
      setShowInput(false);
      statisticsApi.grades().then(res => { setGrades(res.grades || []); setDistribution(res.distribution || {}); });
    } catch (err: any) { setMessage(err.message); }
  };

  const handlePublish = async (id: number) => {
    try {
      await gradesApi.publish(id);
      setMessage('成绩已发布');
      // 立即更新本地状态
      setGrades(grades.map(g => g.id === id ? { ...g, published: 1 } : g));
      statisticsApi.grades().then(res => { setGrades(res.grades || []); setDistribution(res.distribution || {}); });
    } catch (err: any) { setMessage(err.message); }
  };

  const handleBatchPublish = async () => {
    const unpublishedIds = grades.filter(g => g.published !== 1).map(g => g.id!);
    if (unpublishedIds.length === 0) {
      setMessage('没有需要发布的成绩');
      return;
    }
    try {
      // 批量发布所有未发布的成绩
      await Promise.all(unpublishedIds.map(id => gradesApi.publish(id)));
      setMessage(`已成功发布 ${unpublishedIds.length} 条成绩`);
      // 立即更新本地状态
      setGrades(grades.map(g => ({ ...g, published: 1 })));
      statisticsApi.grades().then(res => { setGrades(res.grades || []); setDistribution(res.distribution || {}); });
    } catch (err: any) {
      setMessage('批量发布失败: ' + err.message);
    }
  };

  // Student's personal grade display
  const myGrade = myGrades[0];

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20 space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start gap-8 border-b border-outline-variant pb-8">
        <div className="lg:w-2/3">
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">
            {isStudent ? '我的成绩' : isTeacher ? '成绩录入' : '成绩管理'}
          </h1>
          <p className="text-on-surface-variant max-w-xl text-sm leading-relaxed">
            {isStudent ? '查看您的毕业设计各环节成绩与最终总评。' :
             isTeacher ? '录入学生的指导分、评阅分和答辩成绩。' :
             '管理成绩发布流程，查看全院成绩分布与统计数据。'}
          </p>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-surface-container border border-outline-variant text-sm text-on-surface-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* STUDENT VIEW: Personal grade */}
      {isStudent && myGrade && (
        <div className="flex flex-col lg:flex-row gap-16 items-start">
          {/* Personal score breakdown */}
          <div className="flex-[3]">
            <h2 className="text-2xl font-serif text-on-surface mb-8">成绩明细</h2>

            <div className="relative pl-8 border-l-2 border-outline-variant space-y-12">
              {[
                { label: '指导老师评分', score: myGrade.guide_score, weight: '40%', desc: '由指导教师根据论文质量与过程表现评定' },
                { label: '评阅人评分', score: myGrade.review_score, weight: '30%', desc: '由指定评阅人对论文进行独立评阅打分' },
                { label: '答辩评分', score: myGrade.defense_score, weight: '30%', desc: '由答辩委员会根据答辩表现打分' },
              ].map((item, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[45px] top-1 w-4 h-4 rounded-full bg-primary ring-4 ring-surface"></div>
                  <div className="flex justify-between items-baseline">
                    <div>
                      <p className="text-lg font-bold text-on-surface">{item.label}</p>
                      <p className="text-xs text-on-surface-variant mt-0.5">{item.desc}</p>
                      <p className="text-[10px] text-outline mt-1">权重: {item.weight}</p>
                    </div>
                    <p className="text-3xl font-serif font-bold text-primary">{item.score ?? '-'}</p>
                  </div>
                  <div className="mt-2 h-1 w-full bg-surface-container overflow-hidden">
                    <div className="h-full bg-primary transition-all" style={{ width: `${Math.min(((item.score || 0) / 100) * 100, 100)}%` }}></div>
                  </div>
                </div>
              ))}

              <div className="pt-4 border-t-2 border-outline-variant">
                <div className="flex justify-between items-baseline">
                  <p className="text-xl font-serif font-bold text-on-surface">总评成绩</p>
                  <div className="text-right">
                    <p className="text-5xl font-serif font-bold text-primary">{myGrade.total_score?.toFixed(1) || '-'}</p>
                    <p className="text-sm font-bold text-on-surface-variant mt-1">{myGrade.letter_grade || ''}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex-[2] space-y-8">
            <div>
              <Award className="w-8 h-8 text-academic-gold mb-3" strokeWidth={1.5} />
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">成绩状态</p>
              <p className="text-2xl font-serif font-bold text-on-surface mt-2">
                {myGrade.published === 1 ? '已发布' : myGrade.published === 0 ? '草稿' : '待发布'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Student: No grade yet */}
      {isStudent && !myGrade && (
        <div className="py-20 text-center">
          <Award className="w-16 h-16 text-outline-variant mx-auto mb-4" strokeWidth={1} />
          <p className="text-lg text-on-surface-variant font-serif">成绩尚未发布</p>
          <p className="text-sm text-outline mt-2">请等待各环节评分完成后查看最终成绩</p>
        </div>
      )}

      {/* TEACHER / ADMIN / SECRETARY VIEW */}
      {(isTeacher || isAdmin || isSecretary) && (
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Grade distribution chart */}
          <div className="flex-[3]">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-r from-surface-container-low to-transparent -z-10 opacity-50"></div>
              <h2 className="text-2xl font-serif text-on-surface mb-6 flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-primary" strokeWidth={1.5} />
                成绩分布
              </h2>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={gradeData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#005217" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#005217" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#bfcaba" opacity={0.4} />
                    <XAxis dataKey="group" axisLine={false} tickLine={false} tick={{ fill: '#3f493d', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#3f493d', fontSize: 12 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }} itemStyle={{ color: '#005217', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="value" stroke="#005217" strokeWidth={3} fillOpacity={1} fill="url(#gradeGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Stats sidebar */}
          <div className="flex-[2] space-y-12 pl-8 border-l border-outline-variant">
            <div>
              <div className="flex items-center gap-2 mb-2 text-secondary">
                <Award className="w-5 h-5" />
                <h3 className="text-xs font-bold uppercase tracking-widest">优秀率 (90+)</h3>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-serif font-bold text-on-surface">{total > 0 ? Math.round((above90 / total) * 100) : 0}</span>
                <span className="text-xl text-on-surface-variant">%</span>
              </div>
              <div className="mt-3 h-1.5 w-full bg-surface-container overflow-hidden">
                <div className="h-full bg-secondary transition-all duration-700" style={{ width: `${total > 0 ? Math.round((above90 / total) * 100) : 0}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2 text-primary">
                <Users className="w-5 h-5" />
                <h3 className="text-xs font-bold uppercase tracking-widest">参评人数</h3>
              </div>
              <span className="text-5xl font-serif font-bold text-on-surface">{total}</span>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2 text-on-surface-variant">
                <TrendingUp className="w-5 h-5" />
                <h3 className="text-xs font-bold uppercase tracking-widest">平均分</h3>
              </div>
              <span className="text-5xl font-serif font-bold text-on-surface">{avgScore.toFixed(1)}</span>
            </div>

            {/* Action buttons */}
            <div className="pt-6 space-y-3">
              {isTeacher && (
                <button onClick={() => setShowInput(!showInput)}
                  className="flex items-center gap-2 w-full px-4 py-2.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
                  <Edit3 className="w-4 h-4" /> 录入成绩
                </button>
              )}
              {(isAdmin || isSecretary) && grades.filter(g => g.published !== 1).length > 0 && (
                <button onClick={handleBatchPublish}
                  className="flex items-center gap-2 w-full px-4 py-2.5 border border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-colors">
                  <Send className="w-4 h-4" /> 批量发布成绩
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Score input form */}
      {showInput && isTeacher && (
        <form onSubmit={handleInputScore} className="p-6 border border-outline-variant bg-surface-container-lowest space-y-4">
          <h3 className="text-lg font-serif font-bold text-on-surface">录入成绩</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-on-surface-variant">课题ID</label>
              <input type="number" value={scoreForm.topic_id} onChange={e => setScoreForm({...scoreForm, topic_id: Number(e.target.value)})}
                className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">学生ID</label>
              <input type="number" value={scoreForm.student_id} onChange={e => setScoreForm({...scoreForm, student_id: Number(e.target.value)})}
                className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">指导分 (40%)</label>
              <input type="number" min="0" max="100" value={scoreForm.guide_score} onChange={e => setScoreForm({...scoreForm, guide_score: Number(e.target.value)})}
                className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">评阅分 (30%)</label>
              <input type="number" min="0" max="100" value={scoreForm.review_score} onChange={e => setScoreForm({...scoreForm, review_score: Number(e.target.value)})}
                className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-on-surface-variant">答辩分 (30%)</label>
              <input type="number" min="0" max="100" value={scoreForm.defense_score} onChange={e => setScoreForm({...scoreForm, defense_score: Number(e.target.value)})}
                className="w-full bg-surface border-b border-outline-variant px-2 py-2 text-sm focus:outline-none focus:border-primary" />
            </div>
          </div>
          <button type="submit" className="px-6 py-2 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">提交成绩</button>
        </form>
      )}

      {/* Grade list table */}
      {(isTeacher || isAdmin || isSecretary) && grades.length > 0 && (
        <div className="border-t border-outline-variant pt-8">
          <h3 className="text-lg font-serif font-bold text-on-surface mb-4">成绩明细</h3>
          <div className="border border-outline-variant overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low">
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">学生</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">指导分</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">评阅分</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">答辩分</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">总分</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">等级</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
                  {isAdmin && (
                    <th className="text-right px-4 py-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {grades.map(g => (
                  <tr key={g.id} className="hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3 font-medium text-on-surface">{g.student_name || `学生#${g.student_id}`}</td>
                    <td className="px-4 py-3 font-mono text-on-surface">{g.guide_score ?? '-'}</td>
                    <td className="px-4 py-3 font-mono text-on-surface">{g.review_score ?? '-'}</td>
                    <td className="px-4 py-3 font-mono text-on-surface">{g.defense_score ?? '-'}</td>
                    <td className="px-4 py-3 font-bold text-primary">{g.total_score?.toFixed(1) || '-'}</td>
                    <td className="px-4 py-3">{g.letter_grade || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${g.published === 1 ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'}`}>
                        {g.published === 1 ? '已发布' : '草稿'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        {g.published !== 1 && (
                          <button onClick={() => handlePublish(g.id!)} className="text-xs text-primary font-bold hover:underline">发布</button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
