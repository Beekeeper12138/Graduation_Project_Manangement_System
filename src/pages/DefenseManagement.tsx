import React, { useState } from 'react';
import { Calendar, MapPin, Users, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

const schedule = [
  { time: '08:30 AM', student: '张明远', topic: '基于大模型的知识库构建', status: 'upcoming', room: '主楼A-301' },
  { time: '09:15 AM', student: '李思涵', topic: '分布式一致性协议研究', status: 'upcoming', room: '主楼A-301' },
  { time: '10:00 AM', student: '王梦琪', topic: '跨模态视频检索系统', status: 'upcoming', room: '主楼A-301' },
  { time: '10:45 AM', student: '赵宇轩', topic: '轻量化目标检测框架', status: 'upcoming', room: '主楼A-301' },
  { time: '14:00 PM', student: '刘星宇', topic: '无服务器架构的性能分析', status: 'upcoming', room: '主楼A-301' },
];

export function DefenseManagement() {
  const [expandedRow, setExpandedRow] = useState<number | null>(0);

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 pb-20">
      
      <div className="mb-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div>
          <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight">答辩日程调度</h1>
          <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
            2024届本科毕业生论文答辩委员会会议安排与流程控制。
          </p>
        </div>
        
        <div className="flex gap-8 text-right pr-4">
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">当前组别</p>
            <p className="text-xl font-serif text-primary">第一答辩组</p>
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">答辩秘书</p>
            <p className="text-xl font-serif text-primary">刘老师</p>
          </div>
        </div>
      </div>

      {/* Radical Typography & List Layout */}
      <div className="relative">
        <div className="absolute left-[160px] top-0 bottom-0 w-px bg-outline-variant/30 hidden md:block"></div>
        
        <div className="flex flex-col gap-0 border-t border-outline-variant pt-4">
          
          <div className="flex px-4 md:px-0 py-4 mb-4">
             <div className="w-10"></div>
             <div className="w-[120px] font-bold text-xs uppercase tracking-widest text-on-surface-variant hidden md:block">时间刻度</div>
             <div className="flex-1 font-bold text-xs uppercase tracking-widest text-on-surface-variant pl-8 md:pl-12">答辩详情</div>
          </div>

          {schedule.map((item, idx) => (
            <div 
              key={idx} 
              className="group relative flex flex-col md:flex-row border-b border-outline-variant hover:bg-surface-container-lowest transition-colors cursor-pointer"
              onClick={() => setExpandedRow(expandedRow === idx ? null : idx)}
            >
              {/* Dynamic Indicator */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-primary transition-colors"></div>
              
              <div className="w-full md:w-[160px] py-6 px-6 md:px-0 flex flex-row md:flex-col items-center md:items-start justify-between md:justify-start gap-4">
                <div className="text-3xl font-serif text-primary font-bold">{item.time.split(' ')[0]}</div>
                <div className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">{item.time.split(' ')[1]}</div>
              </div>

              <div className="flex-1 pl-6 md:pl-12 py-6 pr-6 bg-transparent transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-on-surface mb-2">{item.student}</h3>
                    <p className="text-lg font-serif text-on-surface-variant">{item.topic}</p>
                  </div>
                  <ChevronDown className={cn(
                    "w-6 h-6 text-outline transition-transform duration-300",
                    expandedRow === idx ? "rotate-180" : ""
                  )} />
                </div>
                
                {/* Expansive Data Area */}
                <div className={cn(
                  "overflow-hidden transition-all duration-500 ease-in-out",
                  expandedRow === idx ? "max-h-[300px] opacity-100 mt-8" : "max-h-0 opacity-0"
                )}>
                  <div className="flex flex-wrap gap-8 py-4 border-t border-outline-variant border-dashed">
                    <div className="flex items-center gap-2 text-sm text-on-surface">
                      <MapPin className="w-4 h-4 text-primary" /> {item.room}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-on-surface">
                      <Users className="w-4 h-4 text-primary" /> 评审专家: 王教授、陈教授、赵副教授
                    </div>
                  </div>
                  <div className="flex gap-4 mt-4">
                    <button className="px-6 py-2 bg-primary text-white font-bold text-sm uppercase tracking-widest hover:bg-primary/90 transition-colors">
                      进入答辩记录台
                    </button>
                    <button className="px-6 py-2 border border-outline-variant text-on-surface-variant font-bold text-sm uppercase tracking-widest hover:bg-surface-container transition-colors">
                      查看最终论文
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
