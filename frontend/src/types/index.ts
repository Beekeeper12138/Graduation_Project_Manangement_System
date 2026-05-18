export interface User {
  id: number;
  username: string;
  real_name: string;
  role: 'student' | 'teacher' | 'admin' | 'dept_head' | 'reviewer';
  department: string;
  student_id: string;
  phone: string;
  avatar: string;
  created_at: string;
}

export interface Topic {
  id: number;
  title: string;
  description: string;
  field: string;
  type: string;
  max_students: number;
  teacher_id: number;
  teacher_name?: string;
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  reject_reason: string;
  year: string;
  selected_count?: number;
  created_at: string;
}

export interface TopicSelection {
  id: number;
  topic_id: number;
  student_id: number;
  rank: number;
  status: 'pending' | 'confirmed' | 'rejected' | 'pending_confirm';
  title?: string;
  topic_title?: string;
  teacher_name?: string;
  student_name?: string;
  created_at: string;
}

export interface TaskBook {
  id: number;
  topic_id: number;
  teacher_id: number;
  content: string;
  file_url: string;
  status: string;
  version: number;
  reviewer_id: number;
  review_comment: string;
  teacher_name?: string;
  title?: string;
  created_at: string;
}

export interface OpeningReport {
  id: number;
  topic_id: number;
  student_id: number;
  content: string;
  file_url: string;
  teacher_feedback: string;
  defense_score: number;
  status: string;
  student_name?: string;
  title?: string;
  created_at: string;
}

export interface ProgressReport {
  id: number;
  topic_id: number;
  student_id: number;
  week_number: number;
  type: 'weekly' | 'monthly';
  content: string;
  teacher_check: string;
  score: number;
  student_name?: string;
  title?: string;
  created_at: string;
}

export interface Thesis {
  id: number;
  topic_id: number;
  student_id: number;
  version: 'draft' | 'revision' | 'final';
  file_url: string;
  content: string;
  plagiarism_rate: number;
  teacher_score: number;
  teacher_comment: string;
  status: string;
  student_name?: string;
  title?: string;
  created_at: string;
}

export interface DefenseSchedule {
  id: number;
  topic_id: number;
  student_id: number;
  time: string;
  room: string;
  panel_members: string;
  secretary: string;
  status: string;
  student_name?: string;
  title?: string;
  created_at: string;
}

export interface Grade {
  id: number;
  topic_id: number;
  student_id: number;
  guide_score: number;
  review_score: number;
  defense_score: number;
  total_score: number;
  letter_grade: string;
  published: number;
  status?: string;
  student_name?: string;
  title?: string;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  content: string;
  type: string;
  related_id: number;
  is_read: number;
  created_at: string;
}

export interface DashboardData {
  studentCount?: number;
  pendingCount?: number;
  midtermCount?: number;
  completionRate?: number;
  selection?: TopicSelection & { title: string; field: string; teacher_name: string };
  opening?: OpeningReport;
  thesis?: Thesis;
  defense?: DefenseSchedule;
  notifications: Notification[];
  progressSteps?: Array<{ title: string; status: string; date: string }>;
  totalStudents?: number;
  totalTeachers?: number;
  totalTopics?: number;
  pendingTopics?: number;
  gradeDist?: Record<string, number>;
  processData?: Array<{ step: string; completed: number; remaining: number }>;
}
