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
  selfProposed: (data: { title: string; description?: string; field?: string; teacher_id?: number }) =>
    post<import('../types').Topic>('/topics/self-proposed', data),
  setMode: (id: number, assignment_mode: string) =>
    put<{ message: string; assignment_mode: string }>(`/topics/${id}/mode`, { assignment_mode }),
  assign: (id: number, student_id: number) =>
    put<{ message: string }>(`/topics/${id}/assign`, { student_id }),
  modifyRequest: (id: number, reason: string) =>
    put<{ message: string }>(`/topics/${id}/modify-request`, { reason }),
};

// Selections
export const selectionsApi = {
  list: () => get<import('../types').TopicSelection[]>('/selections'),
  confirm: (id: number) => put(`/selections/${id}/confirm`),
  reject: (id: number) => put(`/selections/${id}/reject`),
  cancel: (id: number) => del(`/selections/${id}`),
  assign: (data: { topic_id: number; student_id: number }) => post<{ message: string }>('/selections/assign', data),
};

// Task Books
export const taskBooksApi = {
  get: (topicId: number) => get<import('../types').TaskBook[]>(`/task-books/${topicId}`),
  create: (data: { topic_id: number; content?: string; file_url?: string }) => post<import('../types').TaskBook>('/task-books', data),
  review: (id: number, data: { status: string; review_comment?: string }) => put(`/task-books/${id}/review`, data),
  modify: (id: number, data: { content?: string; file_url?: string; reason: string }) => put<{ message: string }>(`/task-books/${id}/modify`, data),
  markRead: (id: number) => put<{ message: string }>(`/task-books/${id}/read`),
};

// Opening Reports
export const openingReportsApi = {
  get: (topicId: number) => get<import('../types').OpeningReport[]>(`/opening-reports/${topicId}`),
  create: (data: { topic_id: number; content?: string; file_url?: string }) => post<import('../types').OpeningReport>('/opening-reports', data),
  feedback: (id: number, data: { teacher_feedback?: string; defense_score?: number; status?: string }) => put(`/opening-reports/${id}/feedback`, data),
  resubmit: (id: number, data: { content?: string; file_url?: string }) => put<{ message: string }>(`/opening-reports/${id}/resubmit`, data),
  modifyRequest: (id: number, reason: string) => post<{ message: string }>(`/opening-reports/${id}/modify-request`, { reason }),
};

// Progress Reports
export const progressApi = {
  list: (topicId?: number) => {
    const qs = topicId ? `?topic_id=${topicId}` : '';
    return get<import('../types').ProgressReport[]>(`/progress-reports${qs}`);
  },
  create: (data: { topic_id: number; week_number: number; type: string; content: string }) => post<import('../types').ProgressReport>('/progress-reports', data),
  check: (id: number, data: { teacher_check: string; score: number }) => put(`/progress-reports/${id}/check`, data),
  modify: (id: number, data: { teacher_check?: string; score?: number; reason: string }) => put<{ message: string }>(`/progress-reports/${id}/modify`, data),
  summary: (studentId?: number) => {
    const qs = studentId ? `?student_id=${studentId}` : '';
    return get<{ student_id: number; reports: import('../types').ProgressReport[]; total: number }>(`/progress-reports/summary${qs}`);
  },
};

// Theses
export const thesesApi = {
  list: () => get<import('../types').Thesis[]>('/theses'),
  create: (data: { topic_id: number; version: string; content?: string; file_url?: string }) => post<import('../types').Thesis>('/theses', data),
  score: (id: number, data: { teacher_score: number; teacher_comment: string; plagiarism_rate?: number; status?: string }) => put(`/theses/${id}/score`, data),
  review: (id: number, data: { dimension_scores: Record<string, number>; comment: string }) => post(`/theses/${id}/review`, data),
  resubmit: (id: number, data: { content?: string; file_url?: string; version?: string }) => put<{ message: string }>(`/theses/${id}/resubmit`, data),
  modifyRequest: (id: number, reason: string) => post<{ message: string }>(`/theses/${id}/modify-request`, { reason }),
  selfCheck: (id: number) => post<{ plagiarism_rate: number; message: string }>(`/theses/${id}/self-check`),
  printMaterials: (studentId: number) => get<any>(`/theses/print/${studentId}`),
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
  send: (data: { user_id: number; title: string; content: string; type?: string; related_id?: number }) =>
    post<import('../types').Notification>('/notifications', data),
  broadcast: (data: { title: string; content: string; type?: string; roles?: string[] }) =>
    post<{ sent: number; message: string }>('/notifications/broadcast', data),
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

// Colleges
export const collegesApi = {
  list: () => get<import('../types').College[]>('/colleges'),
  create: (data: { name: string; code?: string }) => post<import('../types').College>('/colleges', data),
  update: (id: number, data: { name?: string; code?: string }) => put<import('../types').College>(`/colleges/${id}`, data),
  remove: (id: number) => del(`/colleges/${id}`),
  createMajor: (collegeId: number, data: { name: string; code?: string }) => post<import('../types').Major>(`/colleges/${collegeId}/majors`, data),
  updateMajor: (id: number, data: { name?: string; code?: string }) => put<import('../types').Major>(`/colleges/majors/${id}`, data),
  deleteMajor: (id: number) => del(`/colleges/majors/${id}`),
  createClass: (majorId: number, data: { name: string; grade?: string }) => post<import('../types').Class>(`/colleges/majors/${majorId}/classes`, data),
  updateClass: (id: number, data: { name?: string; grade?: string }) => put<import('../types').Class>(`/colleges/classes/${id}`, data),
  deleteClass: (id: number) => del(`/colleges/classes/${id}`),
  importColleges: (data: Array<Record<string, string>>) => post<{ imported: number; message: string }>('/colleges/import', { colleges: data }),
};

// Foreign Translations
export const translationsApi = {
  list: () => get<import('../types').ForeignTranslation[]>('/foreign-translations'),
  create: (data: { topic_id: number; original_title: string; translated_content: string; source_language?: string; translated_file_url?: string }) =>
    post<import('../types').ForeignTranslation>('/foreign-translations', data),
  update: (id: number, data: { original_title?: string; translated_content?: string; translated_file_url?: string }) =>
    put<import('../types').ForeignTranslation>(`/foreign-translations/${id}`, data),
  review: (id: number, data: { status: string; teacher_feedback: string }) =>
    put(`/foreign-translations/${id}/review`, data),
  uploadOriginal: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    return fetch(`${API_BASE}/foreign-translations/${id}/upload-original`, { method: 'POST', body: formData, headers })
      .then(res => res.json());
  },
};

// Scoring
export const scoringApi = {
  list: () => get<import('../types').ScoringCriteria[]>('/scoring'),
  create: (data: { name: string; criteria_json: string }) => post<import('../types').ScoringCriteria>('/scoring', data),
  update: (id: number, data: { name?: string; criteria_json?: string }) => put<import('../types').ScoringCriteria>(`/scoring/${id}`, data),
  activate: (id: number) => put(`/scoring/${id}/activate`),
  remove: (id: number) => del(`/scoring/${id}`),
};

// Homepage
export const homepageApi = {
  list: (category?: string) => {
    const qs = category ? `?category=${category}` : '';
    return get<import('../types').HomepageArticle[]>(`/homepage/articles${qs}`);
  },
  create: (data: { title: string; content?: string; category: string; file_url?: string }) =>
    post<import('../types').HomepageArticle>('/homepage/articles', data),
  update: (id: number, data: { title?: string; content?: string; category?: string; file_url?: string }) =>
    put<import('../types').HomepageArticle>(`/homepage/articles/${id}`, data),
  remove: (id: number) => del(`/homepage/articles/${id}`),
  publish: (id: number) => put(`/homepage/articles/${id}/publish`),
};

// Excellent Recommendations
export const excellentApi = {
  list: () => get<import('../types').ExcellentRecommendation[]>('/excellent/applications'),
  create: (data: { type: string; topic_id?: number; student_id?: number; teacher_id?: number; reason?: string }) =>
    post<import('../types').ExcellentRecommendation>('/excellent/applications', data),
  review: (id: number, data: { status: string; review_comment?: string }) =>
    put(`/excellent/applications/${id}/review`, data),
  quotas: () => get<Array<{ college_id: number; college_name: string; quota: number }>>('/excellent/quotas'),
  setQuotas: (data: Array<{ college_id: number; quota: number }>) => put('/excellent/quotas', { quotas: data }),
};

// Sampling
export const samplingApi = {
  list: () => get<import('../types').SamplingAssignment[]>('/sampling'),
  assign: (data: { thesis_id: number; reviewer_id: number; college_id?: number }) =>
    post<import('../types').SamplingAssignment>('/sampling', data),
  update: (id: number, data: { status?: string; review_result?: string }) =>
    put<import('../types').SamplingAssignment>(`/sampling/${id}`, data),
  remove: (id: number) => del(`/sampling/${id}`),
};

// Off-Campus Applications
export const offCampusApi = {
  list: () => get<import('../types').OffCampusApplication[]>('/off-campus'),
  create: (data: { company_name: string; company_address?: string; supervisor_name?: string; supervisor_phone?: string; topic_title?: string; reason?: string }) =>
    post<import('../types').OffCampusApplication>('/off-campus', data),
  review: (id: number, data: { status: string; review_comment?: string }) =>
    put(`/off-campus/${id}/review`, data),
};

// Exports
export const exportsApi = {
  topicSummary: () => get<Blob>('/exports/topic-summary'),
  comprehensive: () => get<Blob>('/exports/comprehensive'),
  studentMaterials: (studentId: number) => get<Blob>(`/exports/student-materials/${studentId}`),
  gradeSummary: () => get<Blob>('/exports/grade-summary'),
  excellentSummary: () => get<Blob>('/exports/excellent-summary'),
  downloadXlsx: async (type: string) => {
    const headers: Record<string, string> = {};
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/exports/${type}?format=xlsx`, { headers });
    if (!res.ok) throw new Error('导出失败');
    return res.blob();
  },
};
