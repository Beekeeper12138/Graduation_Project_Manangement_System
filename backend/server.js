import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB, seedData } from './db.js';
import authRoutes from './routes/auth.js';
import topicRoutes from './routes/topics.js';
import selectionRoutes from './routes/selections.js';
import taskBookRoutes from './routes/taskBooks.js';
import openingReportRoutes from './routes/openingReports.js';
import progressRoutes from './routes/progress.js';
import thesisRoutes from './routes/theses.js';
import defenseRoutes from './routes/defense.js';
import gradeRoutes from './routes/grades.js';
import notificationRoutes from './routes/notifications.js';
import archiveRoutes from './routes/archives.js';
import statisticsRoutes from './routes/statistics.js';
import uploadRoutes from './routes/upload.js';
import adminRoutes from './routes/admin.js';
import teachingSecretaryRoutes from './routes/teachingSecretary.js';
import teachingDeanRoutes from './routes/teachingDean.js';
import collegeRoutes from './routes/colleges.js';
import translationRoutes from './routes/translations.js';
import scoringRoutes from './routes/scoring.js';
import homepageRoutes from './routes/homepage.js';
import excellentRoutes from './routes/excellent.js';
import samplingRoutes from './routes/sampling.js';
import offCampusRoutes from './routes/offcampus.js';
import exportRoutes from './routes/exports.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Initialize database
initDB();
seedData();

// Middleware
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/selections', selectionRoutes);
app.use('/api/task-books', taskBookRoutes);
app.use('/api/opening-reports', openingReportRoutes);
app.use('/api/progress-reports', progressRoutes);
app.use('/api/theses', thesisRoutes);
app.use('/api/defense', defenseRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/archives', archiveRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/teaching-secretary', teachingSecretaryRoutes);
app.use('/api/teaching-dean', teachingDeanRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/foreign-translations', translationRoutes);
app.use('/api/scoring', scoringRoutes);
app.use('/api/homepage', homepageRoutes);
app.use('/api/excellent', excellentRoutes);
app.use('/api/sampling', samplingRoutes);
app.use('/api/off-campus', offCampusRoutes);
app.use('/api/exports', exportRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
