import React, { useEffect, useState } from 'react';
import { Treemap, ResponsiveContainer, Tooltip } from 'recharts';
import { FolderArchive, Search } from 'lucide-react';
import { archivesApi } from '../services/api';

const COLORS = ['#005217', '#6c5c3c', '#920009', '#3f493d'];

const CustomizedContent = (props: any) => {
  const { root, depth, x, y, width, height, index, name } = props;
  const siblingCount = root?.children?.length || 1;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height}
        style={{ fill: depth < 2 ? COLORS[Math.floor((index / siblingCount) * COLORS.length) % COLORS.length] : '#ffffff', stroke: '#fff', strokeWidth: 2 / (depth + 1e-10), strokeOpacity: 1 / (depth + 1e-10), opacity: 0.8 }}
      />
      {depth === 2 && width > 50 && height > 30 ? (
        <text x={x + width / 2} y={y + height / 2} textAnchor="middle" fill="#fff" fontSize={14} fontWeight="bold" className="font-serif">{name}</text>
      ) : null}
    </g>
  );
};

export function ArchiveRecord() {
  const [archiveData, setArchiveData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    archivesApi.list().then(res => {
      // Build treemap data from fields
      const children = (res.fields || []).map((f: any) => ({ name: f.field, size: f.count * 100 }));
      if (children.length === 0) {
        children.push({ name: '暂无数据', size: 100 });
      }
      setArchiveData([{ name: '毕业设计归档', children }]);
      setTotal(res.archives?.length || 0);
    }).catch(() => {
      // Fallback data
      setArchiveData([
        { name: '计算机科学系', children: [{ name: '人工智能', size: 400 }, { name: '软件工程', size: 300 }, { name: '数据科学', size: 200 }] },
        { name: '电子工程系', children: [{ name: '嵌入式系统', size: 250 }, { name: '射频通信', size: 150 }] },
        { name: '信息安全系', children: [{ name: '密码学', size: 100 }, { name: '网络防御', size: 180 }] },
      ]);
    });
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">

      <div className="mb-16 flex flex-wrap justify-between items-end gap-8">
        <div>
          <div className="w-12 h-12 bg-secondary/10 flex items-center justify-center rounded-full mb-6">
            <FolderArchive className="w-6 h-6 text-secondary" />
          </div>
          <h1 className="text-5xl font-serif text-secondary mb-4 font-bold tracking-tight">归档记录与知识库</h1>
          <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
            历届优秀毕业设计成果的数字孪生图谱。可视化检索院系知识结晶。
          </p>
        </div>

        <div className="relative w-full max-w-md">
          <Search className="w-5 h-5 text-outline absolute left-0 bottom-3" />
          <input
            type="text"
            placeholder="按关键字、学号或导师姓名检索史料..."
            className="w-full bg-transparent border-b-2 border-outline-variant pl-8 pb-2 focus:border-secondary focus:outline-none placeholder:text-outline/70 transition-colors font-medium text-on-surface"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-16 h-[600px]">
        <div className="lg:col-span-3 bg-surface-container-lowest p-4">
          <ResponsiveContainer width="100%" height="100%">
            <Treemap data={archiveData} dataKey="size" aspectRatio={4 / 3} stroke="#fff" content={<CustomizedContent colors={COLORS} />}>
              <Tooltip formatter={(value) => [`${value} 份归档文献`, '数量']}
                contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '4px', padding: '12px' }}
                itemStyle={{ color: '#005217', fontWeight: 'bold' }} />
            </Treemap>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-col justify-between py-8 border-l border-secondary/20 pl-8 relative">
          <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[120px] font-serif font-bold text-secondary/5 pointer-events-none select-none">HIST</div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-secondary">资源库容量</h3>
            <p className="text-5xl font-serif font-bold text-on-surface">{total || '1,450'}</p>
            <p className="text-xs text-on-surface-variant">包含文献摘要、完整论文及演示材料</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-secondary">最早收录</h3>
            <p className="text-5xl font-serif font-bold text-on-surface">2010</p>
            <p className="text-xs text-on-surface-variant">系统数字化归档起始年份</p>
          </div>

          <button className="text-left group flex items-end gap-2 text-sm font-bold text-secondary uppercase tracking-widest hover:text-secondary-container-on transition-colors">
            浏览全景目录
            <span className="w-8 h-px bg-secondary group-hover:w-16 transition-all duration-300 mb-1"></span>
          </button>
        </div>
      </div>

    </div>
  );
}
