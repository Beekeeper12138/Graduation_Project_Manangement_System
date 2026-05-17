/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { AppLayout } from './components/layout/AppLayout';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { TopicList } from './pages/TopicList';
import { StudentDashboard } from './pages/StudentDashboard';
import { ThesisReview } from './pages/ThesisReview';
import { NotificationCenter } from './pages/NotificationCenter';
import { AcademicProfile } from './pages/AcademicProfile';
import { GradeStatistics } from './pages/GradeStatistics';
import { OpeningReport } from './pages/OpeningReport';
import { MidtermInspection } from './pages/MidtermInspection';
import { DefenseManagement } from './pages/DefenseManagement';
import { ArchiveRecord } from './pages/ArchiveRecord';
import { ProcessManagement } from './pages/ProcessManagement';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<TeacherDashboard />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/topics" element={<TopicList />} />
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
      </Route>
    </Routes>
  );
}
