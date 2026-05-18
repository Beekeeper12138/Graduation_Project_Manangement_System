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

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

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
