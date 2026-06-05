const API_BASE = '/api';

let authToken: string | null = localStorage.getItem('token');

export function setToken(token: string | null) {
  authToken = token;
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
}

export function getToken() {
  return authToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers});

  if (res.status === 401) {
    setToken(null);
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    throw new Error('未登录');
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || '请求失败');
  }
  return data;
}

function get<T>(path: string): Promise<T> {
  return request<T>(path);
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(body) });
}

function put<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'PUT', body: JSON.stringify(body) });
}

function del<T>(path: string): Promise<T> {
  return request<T>(path, { method: 'DELETE' });
}

// Auth
export const authApi = {
  login: (username: string, password: string) =>
    post<{ token: string; user: import('../types').User }>('/auth/login', { username, password }),
  me: () => get<import('../types').User>('/auth/me'),
  register: (data: { username: string; password: string; real_name: string; role: string; department?: string }) =>
    post<{ id: number; message: string }>('/auth/register', data),
  changePassword: (old_password: string, new_password: string) =>
    put<{ message: string }>('/auth/change-password', { old_password, new_password }),
};

// Topics
export const topicsApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return get<{ topics: import('../types').Topic[]; total: number; page: number; totalPages: number }>(`/topics${qs}`);
  },
  create: (data: Partial<import('../types').Topic>) => post<import('../types').Topic>('/topics', data),
  update: (id: number, data: Partial<import('../types').Topic>) => put<import('../types').Topic>(`/topics/${id}`, data),
  remove: (id: number) => del(`/topics/${id}`),
  review: (id: number, data: { status: string; reject_reason?: string }) => put<import('../types').Topic>(`/topics/${id}/review`, data),
  select: (id: number) => post(`/topics/${id}/select`),
};

// Selections
export const selectionsApi = {
  list: () => get<import('../types').TopicSelection[]>('/selections'),
  confirm: (id: number) => put(`/selections/${id}/confirm`),
  reject: (id: number) => put(`/selections/${id}/reject`),
  cancel: (id: number) => del(`/selections/${id}`),
};

// Task Books
export const taskBooksApi = {
  get: (topicId: number) => get<import('../types').TaskBook[]>(`/task-books/${topicId}`),
  create: (data: { topic_id: number; content?: string; file_url?: string }) => post<import('../types').TaskBook>('/task-books', data),
  review: (id: number, data: { status: string; review_comment?: string }) => put(`/task-books/${id}/review`, data),
};

// Opening Reports
export const openingReportsApi = {
  get: (topicId: number) => get<import('../types').OpeningReport[]>(`/opening-reports/${topicId}`),
  create: (data: { topic_id: number; content?: string; file_url?: string }) => post<import('../types').OpeningReport>('/opening-reports', data),
  feedback: (id: number, data: { teacher_feedback?: string; defense_score?: number; status?: string }) => put(`/opening-reports/${id}/feedback`, data),
};

// Progress Reports
export const progressApi = {
  list: (topicId?: number) => {
    const qs = topicId ? `?topic_id=${topicId}` : '';
    return get<import('../types').ProgressReport[]>(`/progress-reports${qs}`);
  },
  create: (data: { topic_id: number; week_number: number; type: string; content: string }) => post<import('../types').ProgressReport>('/progress-reports', data),
  check: (id: number, data: { teacher_check: string; score: number }) => put(`/progress-reports/${id}/check`, data),
};

// Theses
export const thesesApi = {
  list: () => get<import('../types').Thesis[]>('/theses'),
  create: (data: { topic_id: number; version: string; content?: string; file_url?: string }) => post<import('../types').Thesis>('/theses', data),
  score: (id: number, data: { teacher_score: number; teacher_comment: string; plagiarism_rate?: number; status?: string }) => put(`/theses/${id}/score`, data),
  review: (id: number, data: { dimension_scores: Record<string, number>; comment: string }) => post(`/theses/${id}/review`, data),
};

// Defense
export const defenseApi = {
  schedules: () => get<import('../types').DefenseSchedule[]>('/defense/schedules'),
  createSchedule: (data: Partial<import('../types').DefenseSchedule>) => post<import('../types').DefenseSchedule>('/defense/schedules', data),
  updateSchedule: (id: number, data: Partial<import('../types').DefenseSchedule>) => put(`/defense/schedules/${id}`, data),
  createRecord: (data: { schedule_id: number; scores: Record<string, number>; comments: string; transcript?: string }) => post('/defense/records', data),
};

// Grades
export const gradesApi = {
  list: () => get<import('../types').Grade[]>('/grades'),
  create: (data: { topic_id: number; student_id: number; guide_score: number; review_score: number; defense_score: number }) => post<import('../types').Grade>('/grades', data),
  publish: (id: number) => put(`/grades/${id}/publish`),
};

// Notifications
export const notificationsApi = {
  list: () => get<import('../types').Notification[]>('/notifications'),
  markRead: (id: number) => put(`/notifications/${id}/read`),
};

// Archives
export const archivesApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return get<{ archives: import('../types').Topic[]; fields: Array<{ field: string; count: number }> }>(`/archives${qs}`);
  },
  submit: (data: { topic_id: number; student_id: number }) => post('/archives', data),
};

// Statistics
export const statisticsApi = {
  dashboard: () => get<import('../types').DashboardData>('/statistics/dashboard'),
  grades: () => get<{ distribution: Record<string, number>; grades: import('../types').Grade[] }>('/statistics/grades'),
};

// Teaching Secretary
export const teachingSecretaryApi = {
  overview: () => get<import('../types').SecretaryOverview>('/teaching-secretary/overview'),
  accounts: () => get<import('../types').User[]>('/teaching-secretary/accounts'),
  createAccount: (data: Partial<import('../types').User> & { password: string }) => post<import('../types').User>('/teaching-secretary/accounts', data),
  updateAccount: (id: number, data: Partial<import('../types').User> & { password?: string }) => put<import('../types').User>(`/teaching-secretary/accounts/${id}`, data),
  importAccounts: (accounts: Array<Record<string, string>>) => post<{ imported: number; message: string }>('/teaching-secretary/accounts/import', { accounts }),
  timeline: () => get<import('../types').TimelineNode[]>('/teaching-secretary/timeline'),
  updateTimeline: (id: number, data: Partial<import('../types').TimelineNode>) => put<import('../types').TimelineNode>(`/teaching-secretary/timeline/${id}`, data),
  warnings: () => get<Array<import('../types').TimelineNode & { daysLeft: number; level: string }>>('/teaching-secretary/warnings'),
  remind: (data: { node_name?: string; user_ids?: number[] }) => post<{ reminded: number }>('/teaching-secretary/warnings/remind', data),
  grades: () => get<Array<import('../types').Grade & { weighted_score: number; weighted_grade: string; department: string }>>('/teaching-secretary/grades'),
  publishAllGrades: () => post<{ published: number }>('/teaching-secretary/grades/publish-all'),
  createGradeAdjustment: (data: { grade_id: number; requested_score: number; reason: string }) => post('/teaching-secretary/grade-adjustments', data),
  requests: () => get<{ gradeAdjustments: any[]; materialChanges: any[]; exceptions: any[] }>('/teaching-secretary/requests'),
  createMaterialRequest: (data: { student_id: number; material_type: string; reason: string }) => post('/teaching-secretary/material-requests', data),
  createException: (data: { case_type: string; title: string; description?: string; related_student_id?: number }) => post('/teaching-secretary/exceptions', data),
  exportRows: (type: string) => get<{ type: string; generated_at: string; rows: any[] }>(`/teaching-secretary/exports/${type}`),
  exportXlsx: async (type: string) => {
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/teaching-secretary/exports/${type}?format=xlsx`, { headers });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || '导出失败');
    }
    const blob = await res.blob();
    return blob;
  },
  logs: () => get<any[]>('/teaching-secretary/logs'),
};

// Admin
export const adminApi = {
  importUsers: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/admin/users/import`, { method: 'POST', body: formData, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '导入失败');
    return data as { imported: number; skipped: number; errors?: string[] };
  },
  exportUsers: async () => {
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/admin/users/export`, { headers });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || '导出失败');
    }
    const blob = await res.blob();
    return blob;
  },
  getImportJobs: () => get<any[]>('/admin/import-jobs'),
};

// Teaching Dean
export const teachingDeanApi = {
  overview: () => get<any>('/teaching-dean/overview'),
  topics: () => get<any[]>('/teaching-dean/topics'),
  approveTopic: (id: number, data: { approved: boolean }) => post(`/teaching-dean/topics/${id}/approve`, data),
  progress: () => get<any[]>('/teaching-dean/progress'),
  defense: () => get<any>('/teaching-dean/defense'),
  excellent: () => get<any[]>('/teaching-dean/excellent'),
  approveExcellent: (id: number, data: { type: 'thesis' | 'teacher'; approved: boolean }) => post(`/teaching-dean/excellent/${id}/approve`, data),
  statistics: () => get<any>('/teaching-dean/statistics'),
  archives: () => get<any[]>('/teaching-dean/archives'),
  exceptions: () => get<any[]>('/teaching-dean/exceptions'),
  handleException: (id: number, data: { action: 'approve' | 'reject' }) => post(`/teaching-dean/exceptions/${id}/handle`, data),
  exportRows: (type: string) => get<{ type: string; generated_at: string; rows: any[] }>(`/teaching-dean/exports/${type}`),
  exportXlsx: async (type: string) => {
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/teaching-dean/exports/${type}?format=xlsx`, { headers });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || '导出失败');
    }
    const blob = await res.blob();
    return blob;
  },
};

// Secretary API alias for backward compatibility
export const secretaryApi = {
  getArchives: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return get<any[]>(`/archives${qs}`);
  },
  getCollegeOverview: () => get<any>('/teaching-secretary/overview'),
  getAlerts: () => get<any>('/teaching-secretary/warnings'),
  getGradesSummary: () => get<any>('/teaching-secretary/grades'),
  publishGrades: (ids: number[]) => post('/teaching-secretary/grades/publish', { ids }),
  getQualityReport: () => get<any>('/statistics/grades'),
  getTeacherWorkload: () => get<any[]>('/teaching-secretary/workload'),
  listSpecialCases: () => get<any[]>('/teaching-secretary/exceptions'),
  createSpecialCase: (data: { type: string; description: string; topic_id?: number; student_id?: number }) => 
    post('/teaching-secretary/exceptions', { case_type: data.type, title: data.type, description: data.description, related_student_id: data.student_id }),
  updateSpecialCase: (id: number, data: { status: string }) => 
    put(`/teaching-secretary/exceptions/${id}`, { status: data.status }),
  listTimeNodes: () => get<any[]>('/teaching-secretary/timeline'),
  createTimeNode: (data: { node_name: string; node_key: string; start_date: string; end_date: string; is_college_wide: boolean }) =>
    post('/teaching-secretary/timeline', { node_key: data.node_key, node_name: data.node_name, start_date: data.start_date, end_date: data.end_date, scope_type: data.is_college_wide ? 'college' : 'major' }),
  updateTimeNode: (id: number, data: { start_date: string; end_date: string }) =>
    put(`/teaching-secretary/timeline/${id}`, data),
};

// Upload
export function uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  const headers: Record<string, string> = {};
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  return fetch(`${API_BASE}/upload`, { method: 'POST', body: formData, headers })
    .then(res => res.json())
    .then(data => {
      if (!data.url) throw new Error('上传失败');
      return data as { url: string; filename: string; size: number };
    });
}
