import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Login } from './pages/Login';
import { AppLayout } from './components/layout/AppLayout';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { TopicList } from './pages/TopicList';
import { ThesisReview } from './pages/ThesisReview';
import { NotificationCenter } from './pages/NotificationCenter';
import { AcademicProfile } from './pages/AcademicProfile';
import { GradeStatistics } from './pages/GradeStatistics';
import { OpeningReport } from './pages/OpeningReport';
import { MidtermInspection } from './pages/MidtermInspection';
import { DefenseManagement } from './pages/DefenseManagement';
import { ArchiveRecord } from './pages/ArchiveRecord';
import { ProcessManagement } from './pages/ProcessManagement';
import { TaskBook } from './pages/TaskBook';
import { AdminPanel } from './pages/AdminPanel';
import { TeachingSecretaryPanel } from './pages/TeachingSecretaryPanel';
import { TeachingDeanPanel } from './pages/TeachingDeanPanel';
import { MajorLeaderPanel } from './pages/MajorLeaderPanel';
import { ForeignTranslation } from './pages/ForeignTranslation';
import { OffCampusApplication } from './pages/OffCampusApplication';
import { StudentMaterialPrint } from './pages/StudentMaterialPrint';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-primary text-lg font-serif">加载中...</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-surface"><div className="text-primary text-lg font-serif">加载中...</div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin' && user.role !== 'dept_head' && user.role !== 'teaching_secretary' && user.role !== 'teaching_dean' && user.role !== 'major_leader') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<TeacherDashboard />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/topics" element={<TopicList />} />
        <Route path="/task-book" element={<TaskBook />} />
        <Route path="/process" element={<ProcessManagement />} />
        <Route path="/opening-report" element={<OpeningReport />} />
        <Route path="/midterm" element={<MidtermInspection />} />
        <Route path="/thesis" element={<ThesisReview />} />
        <Route path="/thesis-review" element={<ThesisReview />} />
        <Route path="/defense" element={<DefenseManagement />} />
        <Route path="/grades" element={<GradeStatistics />} />
        <Route path="/archive" element={<ArchiveRecord />} />
        <Route path="/notifications" element={<NotificationCenter />} />
        <Route path="/profile" element={<AcademicProfile />} />
        <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route path="/teaching-secretary" element={<AdminRoute><TeachingSecretaryPanel /></AdminRoute>} />
        <Route path="/teaching-dean" element={<AdminRoute><TeachingDeanPanel /></AdminRoute>} />
        <Route path="/major-leader" element={<AdminRoute><MajorLeaderPanel /></AdminRoute>} />
        <Route path="/foreign-translation" element={<ForeignTranslation />} />
        <Route path="/off-campus" element={<OffCampusApplication />} />
        <Route path="/material-print" element={<StudentMaterialPrint />} />
      </Route>
    </Routes>
  );
}
