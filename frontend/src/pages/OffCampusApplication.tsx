import React, { useState, useEffect } from 'react';
import { Building2, Plus, Send, CheckCircle, XCircle, Clock, FileText, MapPin, Phone, User, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { offCampusApi } from '../services/api';
import type { OffCampusApplication as OC } from '../types';

export function OffCampusApplication() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<OC[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [reviewForm, setReviewForm] = useState<{ id: number; status: string; review_comment: string }>({ id: 0, status: 'approved', review_comment: '' });
  const [form, setForm] = useState({
    company_name: '', company_address: '', supervisor_name: '', supervisor_phone: '',
    topic_title: '', reason: '',
  });

  const isStudent = user?.role === 'student';
  const canReview = ['admin', 'teacher', 'dept_head'].includes(user?.role || '');

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await offCampusApi.list();
      setApplications(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company_name || !form.topic_title || !form.reason) {
      setMessage('请填写必填字段：企业名称、课题名称、申请理由');
      return;
    }
    try {
      await offCampusApi.create(form);
      setMessage('校外毕设申请已提交，等待审核');
      setShowForm(false);
      setForm({ company_name: '', company_address: '', supervisor_name: '', supervisor_phone: '', topic_title: '', reason: '' });
      fetchApplications();
    } catch (err: any) { setMessage(err.message); }
  };

  const handleReview = async (id: number, status: string) => {
    try {
      await offCampusApi.review(id, { status, review_comment: reviewForm.review_comment || (status === 'approved' ? '审核通过' : '审核未通过') });
      setMessage(status === 'approved' ? '已批准校外毕设申请' : '已拒绝校外毕设申请');
      setReviewForm({ id: 0, status: 'approved', review_comment: '' });
      fetchApplications();
    } catch (err: any) { setMessage(err.message); }
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case 'pending': return '待审核';
      case 'approved': return '已批准';
      case 'rejected': return '已拒绝';
      default: return s;
    }
  };

  const getStatusClass = (s: string) => {
    switch (s) {
      case 'pending': return 'text-accent';
      case 'approved': return 'text-success';
      case 'rejected': return 'text-error';
      default: return 'text-on-surface-variant';
    }
  };

  if (loading) return (
    <div className="max-w-[1280px] mx-auto min-h-[400px] flex items-center justify-center">
      <div className="text-primary text-lg font-serif">加载中...</div>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto animate-in fade-in duration-500 pb-20 space-y-8">
      {message && (
        <div className="p-3 bg-surface-container text-sm text-on-surface-variant border border-outline-variant">
          {message}
          <button onClick={() => setMessage('')} className="float-right text-outline hover:text-on-surface">&times;</button>
        </div>
      )}

      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <h1 className="text-4xl font-serif text-on-surface mb-2 tracking-tight flex items-center gap-3">
            <Building2 className="w-10 h-10 text-primary" strokeWidth={1.5} />
            校外毕业设计申请
          </h1>
          <p className="text-on-surface-variant text-sm">
            {isStudent ? '提交校外毕业设计申请，经审核通过后可赴企业完成毕业设计' : '审核学生的校外毕业设计申请'}
          </p>
        </div>
        {isStudent && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-medium hover:bg-primary-container transition-colors">
            <Plus className="w-4 h-4" /> 提交申请
          </button>
        )}
      </div>

      {/* 申请表单模态框 */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[100] p-4">
          <div className="bg-white max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-outline-variant">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant">
              <h3 className="text-lg font-serif font-bold text-on-surface">校外毕业设计申请</h3>
              <button onClick={() => setShowForm(false)} className="text-outline hover:text-on-surface text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">企业名称 *</label>
                <div className="relative">
                  <Building2 className="absolute left-0 bottom-2 w-5 h-5 text-outline" strokeWidth={1.5} />
                  <input value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })}
                    className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">企业地址</label>
                <div className="relative">
                  <MapPin className="absolute left-0 bottom-2 w-5 h-5 text-outline" strokeWidth={1.5} />
                  <input value={form.company_address} onChange={e => setForm({ ...form, company_address: e.target.value })}
                    className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">企业导师姓名</label>
                  <div className="relative">
                    <User className="absolute left-0 bottom-2 w-5 h-5 text-outline" strokeWidth={1.5} />
                    <input value={form.supervisor_name} onChange={e => setForm({ ...form, supervisor_name: e.target.value })}
                      className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-variant mb-1">企业导师电话</label>
                  <div className="relative">
                    <Phone className="absolute left-0 bottom-2 w-5 h-5 text-outline" strokeWidth={1.5} />
                    <input value={form.supervisor_phone} onChange={e => setForm({ ...form, supervisor_phone: e.target.value })}
                      className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">毕设课题名称 *</label>
                <div className="relative">
                  <FileText className="absolute left-0 bottom-2 w-5 h-5 text-outline" strokeWidth={1.5} />
                  <input value={form.topic_title} onChange={e => setForm({ ...form, topic_title: e.target.value })}
                    className="w-full bg-transparent border-0 border-b border-outline-variant pl-8 pb-2 pt-1 text-sm focus:outline-none focus:border-primary" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-on-surface-variant mb-1">申请理由 *</label>
                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}
                  rows={4} placeholder="请详细说明申请校外毕业设计的理由..."
                  className="w-full bg-transparent border border-outline-variant p-3 text-sm resize-none focus:outline-none focus:border-primary" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-outline-variant text-sm text-on-surface-variant hover:bg-surface-container transition-colors">取消</button>
                <button type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-white text-sm flex items-center justify-center gap-2 hover:bg-primary-container transition-colors">
                  <Send className="w-4 h-4" /> 提交申请
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 申请列表 */}
      <div className="border border-outline-variant overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">申请人</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">企业名称</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">课题名称</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">状态</th>
              <th className="text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">提交时间</th>
              {(canReview || isStudent) && (
                <th className="text-right px-4 py-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">操作</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30">
            {applications.length === 0 ? (
              <tr><td colSpan={canReview || isStudent ? 6 : 5} className="p-12 text-center text-on-surface-variant">
                <FileText className="w-12 h-12 mx-auto mb-3 text-on-surface-variant/30" />
                暂无校外毕设申请记录
              </td></tr>
            ) : (
              applications.map(app => (
                <tr key={app.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="px-4 py-3 font-medium text-on-surface">{app.student_name || `学生#${app.student_id}`}</td>
                  <td className="px-4 py-3 text-on-surface-variant">{app.company_name}</td>
                  <td className="px-4 py-3 text-on-surface max-w-xs truncate">{app.topic_title || '-'}</td>
                  <td className="px-4 py-3">
                    <span className={cn("text-xs font-medium", getStatusClass(app.status))}>
                      {getStatusLabel(app.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-on-surface-variant">{app.created_at?.slice(0, 10)}</td>
                  {(canReview || isStudent) && (
                    <td className="px-4 py-3 text-right">
                      {canReview && app.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleReview(app.id, 'approved')}
                            className="text-xs px-2 py-1 bg-success text-white hover:opacity-90">
                            <CheckCircle className="w-3.5 h-3.5 inline mr-1" />通过
                          </button>
                          <button onClick={() => handleReview(app.id, 'rejected')}
                            className="text-xs px-2 py-1 bg-error text-white hover:opacity-90">
                            <XCircle className="w-3.5 h-3.5 inline mr-1" />拒绝
                          </button>
                        </div>
                      )}
                      {app.status === 'approved' && app.review_comment && (
                        <span className="text-xs text-success">{app.review_comment}</span>
                      )}
                      {app.status === 'rejected' && app.review_comment && (
                        <span className="text-xs text-error">{app.review_comment}</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
