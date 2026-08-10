import { createBrowserRouter } from 'react-router-dom'
import { MainLayout, AuthLayout, LandingLayout } from '@/layouts'
import { LoginPage } from '@/auth/LoginPage'
import { RegisterPage } from '@/auth/RegisterPage'
import { ForgotPasswordPage } from '@/auth/ForgotPasswordPage'
import { LandingPage } from '@/routes/LandingPage'
import { DashboardPage } from '@/dashboard/DashboardPage'
import { AttendancePage } from '@/attendance/AttendancePage'
import { StudyPage } from '@/study/StudyPage'
import { TodoPage } from '@/todo/TodoPage'
import { FinancePage } from '@/expense/FinancePage'
import { CalendarPage } from '@/calendar/CalendarPage'
import { NotesPage } from '@/notes/NotesPage'
import { AssignmentsPage } from '@/assignments/AssignmentsPage'
import { ReportsPage } from '@/dashboard/ReportsPage'
import { HabitsPage } from '@/habits/HabitsPage'
import { NotificationsPage } from '@/notifications/NotificationsPage'
import { SubjectsPage } from '@/subjects/SubjectsPage'
import { ErrorBoundaryPage } from '@/routes/ErrorBoundaryPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { PublicRoute } from '@/routes/PublicRoute'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingLayout />,
    errorElement: <ErrorBoundaryPage />,
    children: [
      { index: true, element: <LandingPage /> },
      {
        element: <PublicRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
              { path: 'forgot-password', element: <ForgotPasswordPage /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    errorElement: <ErrorBoundaryPage />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'attendance', element: <AttendancePage /> },
          { path: 'study', element: <StudyPage /> },
          { path: 'todo', element: <TodoPage /> },
          { path: 'finance', element: <FinancePage /> },
          { path: 'calendar', element: <CalendarPage /> },
          { path: 'notes', element: <NotesPage /> },
          { path: 'assignments', element: <AssignmentsPage /> },
          { path: 'habits', element: <HabitsPage /> },
          { path: 'reports', element: <ReportsPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'subjects', element: <SubjectsPage /> },
          { path: '*', element: <ErrorBoundaryPage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <ErrorBoundaryPage />,
  },
])