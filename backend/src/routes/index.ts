import { Router } from 'express';
import { authRoutes } from '../modules/auth/routes/auth.routes';
import { profileRoutes } from '../modules/profile/routes/profile.routes';
import { attendanceRoutes } from '../modules/attendance/routes/attendance.routes';
import { subjectsRoutes } from '../modules/subjects/routes/subjects.routes';
import { timetableRoutes } from '../modules/timetable/routes/timetable.routes';
import { todoRoutes } from '../modules/todo/routes/todo.routes';
import { studyPlannerRoutes } from '../modules/study-planner/routes/study-planner.routes';
import { habitsRoutes } from '../modules/habits/routes/habits.routes';
import { financeRoutes } from '../modules/finance/routes/finance.routes';
import { financeAccountRoutes } from '../modules/finance-accounts/routes/finance-accounts.routes';
import { friendBalanceRoutes } from '../modules/friend-balance/routes/friend-balance.routes';
import { notesRoutes } from '../modules/notes/routes/notes.routes';
import { assignmentsRoutes } from '../modules/assignments/routes/assignments.routes';
import { examsRoutes } from '../modules/exams/routes/exams.routes';
import { calendarRoutes } from '../modules/calendar/routes/calendar.routes';
import { notificationsRoutes } from '../modules/notifications/routes/notifications.routes';
import { settingsRoutes } from '../modules/settings/routes/settings.routes';
import { reportsRoutes } from '../modules/reports/routes/reports.routes';

export const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'studentos-backend' });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/subjects', subjectsRoutes);
router.use('/timetable', timetableRoutes);
router.use('/todo', todoRoutes);
router.use('/study-planner', studyPlannerRoutes);
router.use('/habits', habitsRoutes);
router.use('/finance', financeRoutes);
router.use('/finance-accounts', financeAccountRoutes);
router.use('/friend-balance', friendBalanceRoutes);
router.use('/notes', notesRoutes);
router.use('/assignments', assignmentsRoutes);
router.use('/exams', examsRoutes);
router.use('/calendar', calendarRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/settings', settingsRoutes);
router.use('/reports', reportsRoutes);
