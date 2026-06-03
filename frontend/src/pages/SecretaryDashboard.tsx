import React, { useState, useEffect } from 'react';
import { secretaryApi } from '../services/api';

export function SecretaryDashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [alerts, setAlerts] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [o, a] = await Promise.all([secretaryApi.getCollegeOverview(), secretaryApi.getAlerts()]);
        setOverview(o);
        setAlerts(a);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold">教学秘书管理看板</h1>
      
      {overview && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-primary/10 rounded border border-primary/20">
            <div className="text-2xl font-bold text-primary">{overview.total_students}</div>
            <div className="text-sm text-on-surface-variant">总学生数</div>
          </div>
          <div className="p-4 bg-primary/10 rounded border border-primary/20">
            <div className="text-2xl font-bold text-primary">{overview.topic_selection_rate}%</div>
            <div className="text-sm text-on-surface-variant">选题率</div>
          </div>
          <div className="p-4 bg-primary/10 rounded border border-primary/20">
            <div className="text-2xl font-bold text-primary">{overview.opening_rate}%</div>
            <div className="text-sm text-on-surface-variant">开题率</div>
          </div>
          <div className="p-4 bg-primary/10 rounded border border-primary/20">
            <div className="text-2xl font-bold text-primary">{overview.defense_rate}%</div>
            <div className="text-sm text-on-surface-variant">答辩率</div>
          </div>
        </div>
      )}

      {alerts && (
        <div className="mt-6">
          <h2 className="text-lg font-medium">预警与催办</h2>
          {alerts.overdue && alerts.overdue.length > 0 && (
            <div className="mt-3 p-3 bg-error-container rounded">
              <strong>逾期催办：</strong>
              <ul className="mt-2 space-y-1 text-sm">
                {alerts.overdue.map((o: any, i: number) => (
                  <li key={i}>{o.node_name} (逾期 {o.overdue_count} 人)</li>
                ))}
              </ul>
            </div>
          )}
          {alerts.upcoming && alerts.upcoming.length > 0 && (
            <div className="mt-3 p-3 bg-primary/10 rounded">
              <strong>即将截止：</strong>
              <ul className="mt-2 space-y-1 text-sm">
                {alerts.upcoming.map((u: any, i: number) => (
                  <li key={i}>{u.node_name} (剩余 {u.days_left} 天)</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <a href="/secretary/time-nodes" className="px-4 py-2 bg-primary text-white rounded">时间节点管理</a>
        <a href="/secretary/accounts" className="px-4 py-2 bg-primary text-white rounded">账号管理</a>
        <a href="/secretary/reports" className="px-4 py-2 bg-primary text-white rounded">统计报表</a>
        <a href="/secretary/archive" className="px-4 py-2 bg-primary text-white rounded">归档管理</a>
      </div>
    </div>
  );
}
