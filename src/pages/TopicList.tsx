import React, { useState } from 'react';
import { Search, Filter, Plus, FileText, BarChart3, Database } from 'lucide-react';
import { cn } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const mockTopics = [
  { id: 1, title: '基于深度学习的医学图像分割系统设计与实现', field: '人工智能', type: '工程实践', students: 1, maxStudents: 3 },
  { id: 2, title: '微服务架构下的高可用电商后台系统研发', field: '软件工程', type: '系统开发', students: 2, maxStudents: 2 },
  { id: 3, title: '一种面向物联网的时间序列数据压缩算法研究', field: '大数据', type: '理论研究', students: 0, maxStudents: 1 },
  { id: 4, title: '基于区块链的学籍信息防伪管理溯源系统', field: '信息安全', type: '系统开发', students: 3, maxStudents: 3 },
  { id: 5, title: '融合多模态特征的情感分析模型及其应用', field: '人工智能', type: '理论研究', students: 1, maxStudents: 2 },
];

const chartData = [
  { name: '人工智能', v: 45 },
  { name: '软件开发', v: 30 },
  { name: '数据科学', v: 20 },
  { name: '网络安全', v: 10 },
  { name: '物联网', v: 15 },
];

export function TopicList() {
  const [activeTab, setActiveTab] = useState('all');

  return (
    <div className="max-w-[1280px] mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight">选题大厅</h1>
          <p className="text-on-surface-variant mt-2 max-w-xl text-sm leading-relaxed">
            浏览全院发布的毕业设计课题。您可以在此处申报新课题或管理已发布的内容。
          </p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input 
              type="text" 
              placeholder="搜索课题名称或方向..." 
              className="w-full pl-9 pr-4 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-full focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-2 bg-primary text-white text-sm font-medium rounded-full hover:bg-primary-container transition-all shadow-sm">
            <Plus className="w-4 h-4" />申报新题
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Main List */}
        <section className="lg:col-span-3">
          {/* Tabs */}
          <div className="flex gap-6 mb-6">
            {['all', 'my_publish', 'reviewed', 'archived'].map((tab, idx) => {
              const labels = ['全部课题', '我发布的', '待审核', '已归档'];
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-2 text-sm font-medium transition-colors border-b-2 relative",
                    activeTab === tab 
                      ? "text-primary border-primary" 
                      : "text-on-surface-variant border-transparent hover:text-on-surface"
                  )}
                >
                  {labels[idx]}
                </button>
              );
            })}
            <div className="ml-auto">
              <button className="flex items-center gap-2 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest bg-surface-container-low px-3 py-1.5 rounded border border-outline-variant">
                <Filter className="w-3 h-3" /> 高级筛选
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-outline-variant shadow-sm card-shadow overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant flex w-full">
                  <th className="p-4 text-xs font-bold text-on-surface-variant uppercase w-12 text-center">ID</th>
                  <th className="p-4 text-xs font-bold text-on-surface-variant uppercase flex-1">课题名称</th>
                  <th className="p-4 text-xs font-bold text-on-surface-variant uppercase w-32 hidden md:table-cell">研究方向</th>
                  <th className="p-4 text-xs font-bold text-on-surface-variant uppercase w-24 hidden lg:table-cell">课题类型</th>
                  <th className="p-4 text-xs font-bold text-on-surface-variant uppercase w-32 text-center">选题情况</th>
                  <th className="p-4 text-xs font-bold text-on-surface-variant uppercase w-24 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="flex flex-col items-center justify-between w-full">
                {mockTopics.map((topic, idx) => (
                  <tr key={topic.id} className="flex w-full border-b border-outline-variant last:border-b-0 hover:bg-surface-container-lowest transition-colors group">
                    <td className="p-4 text-sm text-on-surface-variant w-12 text-center font-mono">{String(topic.id).padStart(3, '0')}</td>
                    <td className="p-4 text-sm font-medium text-on-surface flex-1">
                      <div className="flex items-center gap-2">
                         <span className="truncate">{topic.title}</span>
                         {idx === 0 && <span className="bg-tertiary-container text-tertiary-container-on text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">热门</span>}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-on-surface-variant w-32 hidden md:table-cell">
                      <span className="bg-surface-container px-2 py-1 rounded text-xs">{topic.field}</span>
                    </td>
                    <td className="p-4 text-sm text-on-surface-variant w-24 hidden lg:table-cell">{topic.type}</td>
                    <td className="p-4 w-32">
                      <div className="flex flex-col gap-1 items-center justify-center h-full">
                        <div className="flex justify-between w-full text-[10px] font-medium text-on-surface-variant">
                          <span>{topic.students}/{topic.maxStudents} 人</span>
                          <span className={cn(topic.students === topic.maxStudents ? "text-error" : "text-primary")}>
                            {topic.students === topic.maxStudents ? '已满' : '可选'}
                          </span>
                        </div>
                        <div className="h-1 w-full bg-surface-container rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full transition-all duration-500", topic.students === topic.maxStudents ? "bg-error" : "bg-primary")} 
                            style={{ width: `${(topic.students / topic.maxStudents) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right w-24">
                      <button className="text-primary text-xs font-bold hover:underline">详情</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="p-4 border-t border-outline-variant flex justify-between items-center text-xs text-on-surface-variant bg-surface-container-lowest">
              <span>共 45 条记录</span>
              <div className="flex gap-1">
                 <button className="px-2 py-1 border border-outline-variant rounded hover:bg-surface-container">上一页</button>
                 <button className="px-2 py-1 bg-primary text-white rounded">1</button>
                 <button className="px-2 py-1 border border-outline-variant rounded hover:bg-surface-container">2</button>
                 <button className="px-2 py-1 border border-outline-variant rounded hover:bg-surface-container">3</button>
                 <button className="px-2 py-1 border border-outline-variant rounded hover:bg-surface-container">下一页</button>
              </div>
            </div>
          </div>
        </section>

        {/* Sidebar Charts */}
        <aside className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-outline-variant shadow-sm card-shadow">
            <h3 className="text-sm font-bold text-on-surface mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> 热门方向分布
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#555' }} />
                  <Tooltip wrapperClassName="text-xs" cursor={{fill: '#f0f0f0'}} />
                  <Bar dataKey="v" radius={[0, 4, 4, 0]} barSize={12}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#005217' : index === 1 ? '#006C22' : '#7D957C'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-on-surface-variant text-center mt-2 italic">基于历年双选数据预测</p>
          </div>

          <div className="bg-primary text-white p-6 rounded-lg shadow-md relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10">
              <Database className="w-6 h-6 mb-3 opacity-90" />
              <h3 className="text-lg font-serif font-bold mb-2">题库智能审查</h3>
               <p className="text-xs text-white/80 leading-relaxed mb-4">
                系统检测到 2 个重复率超过 40% 的老旧课题，建议在发布前进行复核。
              </p>
              <button className="text-xs font-bold bg-white text-primary px-4 py-2 rounded shadow hover:bg-neutral-100 transition-colors">
                执行查重检查
              </button>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
}
