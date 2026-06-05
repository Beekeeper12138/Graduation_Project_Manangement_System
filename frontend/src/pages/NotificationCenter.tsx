import React, { useEffect, useState } from 'react';
import { MessageSquare, AlertTriangle, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';
import { notificationsApi } from '../services/api';
import type { Notification } from '../types';

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}天前`;
  return dateStr.slice(0, 10);
}

const iconMap: Record<string, React.ElementType> = {
  review: BookOpen, announcement: BookOpen, message: MessageSquare, success: BookOpen, warning: AlertTriangle, info: MessageSquare,
};

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  review: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-l-primary' },
  announcement: { bg: 'bg-secondary/10', text: 'text-secondary', border: 'border-l-secondary' },
  message: { bg: 'bg-secondary/10', text: 'text-secondary', border: 'border-l-secondary' },
  success: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-l-primary' },
  warning: { bg: 'bg-error/10', text: 'text-error', border: 'border-l-error' },
  info: { bg: 'bg-surface-container', text: 'text-on-surface', border: 'border-l-outline' },
};

export function NotificationCenter() {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsApi.list().then(setNotifs).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id: number) => {
    await notificationsApi.markRead(id);
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
  };

  if (loading) {
    return <div className="flex justify-center py-20 text-on-surface-variant text-lg font-serif">加载中...</div>;
  }

  const today = notifs.filter(n => new Date(n.created_at).getTime() > Date.now() - 86400000);
  const week = notifs.filter(n => new Date(n.created_at).getTime() > Date.now() - 604800000 && new Date(n.created_at).getTime() <= Date.now() - 86400000);

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20">
      <header className="mb-20">
        <div className="h-1 w-12 bg-secondary mb-6"></div>
        <h1 className="text-5xl font-serif text-primary mb-4 font-bold tracking-tight">消息通知中心</h1>
        <p className="text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          实时追踪您的学术进度。从开题审核到进度预警，每一条通知都是您迈向学术卓越的见证。
        </p>
      </header>

      <div className="relative">
        <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 h-full w-px bg-gradient-to-b from-primary via-academic-gold to-transparent opacity-30"></div>

        {notifs.length === 0 && (
          <div className="py-20 text-center">
            <MessageSquare className="w-16 h-16 text-outline-variant mx-auto mb-4" strokeWidth={1} />
            <p className="text-lg text-on-surface-variant font-serif">暂无通知</p>
            <p className="text-sm text-outline mt-2">当有新的系统消息时，会在这里显示</p>
          </div>
        )}

        {today.length > 0 && (
          <section className="mb-32 relative">
            <div className="flex justify-center mb-16 relative z-10">
              <span className="bg-secondary-container text-on-secondary-container px-6 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm">
                今天 / TODAY
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-12">
              {today.map((n, idx) => {
                const Icon = iconMap[n.type] || MessageSquare;
                const c = colorMap[n.type] || colorMap.info;
                const isRight = idx % 2 === 1;
                return (
                  <div key={n.id} className={cn(isRight ? 'lg:pl-8 lg:mt-16' : 'lg:pr-8 flex flex-col items-end')}>
                    <div className={cn("w-full max-w-lg border p-8 hover:-translate-y-1 transition-transform duration-300 cursor-pointer", c.border, "border-l-4 border-t-0 border-r border-b border-outline-variant", !n.is_read && "bg-white/80")}
                      onClick={() => handleMarkRead(n.id)}>
                      <div className="flex gap-5 items-start">
                        <div className={cn("p-3 rounded-full shrink-0", c.bg, c.text)}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={cn("text-xl font-serif font-bold", c.text)}>{n.title}</h3>
                            {!n.is_read && <span className="w-2 h-2 rounded-full bg-tertiary"></span>}
                          </div>
                          <p className="text-sm text-on-surface-variant leading-relaxed mb-4">{n.content}</p>
                          <span className="text-xs text-on-surface-variant font-mono">{timeAgo(n.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {week.length > 0 && (
          <section className="mb-20 relative">
            <div className="flex justify-center mb-16 relative z-10">
              <span className="bg-surface-container text-on-surface-variant px-6 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm">
                本周 / THIS WEEK
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-12">
              {week.map((n, idx) => {
                const Icon = iconMap[n.type] || MessageSquare;
                const c = colorMap[n.type] || colorMap.info;
                const isRight = idx % 2 === 1;
                return (
                  <div key={n.id} className={cn(isRight ? 'lg:col-start-2 lg:pl-8' : 'lg:col-start-1 lg:pr-8 flex flex-col items-end')}>
                    <div className={cn("w-full max-w-lg border p-8 hover:-translate-y-1 transition-transform duration-300 cursor-pointer", c.border, "border-l-4 border-t-0 border-r border-b border-outline-variant")}
                      onClick={() => handleMarkRead(n.id)}>
                      <div className="flex gap-5 items-start">
                        <div className={cn("p-3 rounded-full shrink-0", c.bg, c.text)}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className={cn("text-xl font-serif font-bold mb-2", c.text)}>{n.title}</h3>
                          <p className="text-sm text-on-surface-variant leading-relaxed mb-4">{n.content}</p>
                          <span className="text-xs text-on-surface-variant font-mono">{timeAgo(n.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
