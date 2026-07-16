import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import { AppDataProvider } from './context/AppDataContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminProtectedRoute } from './components/AdminProtectedRoute'
import { DashboardLayout } from './components/DashboardLayout'
import { AdminDashboardLayout } from './components/AdminDashboardLayout'
import { LandingPage } from './pages/LandingPage'
import { SignInPage } from './pages/SignInPage'
import { ApprovalPage } from './pages/ApprovalPage'
import { VerifyCertificatePage } from './pages/VerifyCertificatePage'

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })))
const InboxPage = lazy(() => import('./pages/InboxPage').then((m) => ({ default: m.InboxPage })))
const TasksPage = lazy(() => import('./pages/TasksPage').then((m) => ({ default: m.TasksPage })))
const VenturesPage = lazy(() => import('./pages/VenturesPage').then((m) => ({ default: m.VenturesPage })))
const MeetingsPage = lazy(() => import('./pages/MeetingsPage').then((m) => ({ default: m.MeetingsPage })))
const AttendancePage = lazy(() => import('./pages/AttendancePage').then((m) => ({ default: m.AttendancePage })))
const TrainingPage = lazy(() => import('./pages/TrainingPage').then((m) => ({ default: m.TrainingPage })))
const KnowledgePage = lazy(() => import('./pages/KnowledgePage').then((m) => ({ default: m.KnowledgePage })))
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const AdminHomePage = lazy(() => import('./pages/AdminHomePage').then((m) => ({ default: m.AdminHomePage })))
const AdminTasksPage = lazy(() => import('./pages/AdminTasksPage').then((m) => ({ default: m.AdminTasksPage })))
const AdminAttendancePage = lazy(() => import('./pages/AdminAttendancePage').then((m) => ({ default: m.AdminAttendancePage })))
const AdminMeetingsPage = lazy(() => import('./pages/AdminMeetingsPage').then((m) => ({ default: m.AdminMeetingsPage })))
const AdminProjectsPage = lazy(() => import('./pages/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })))
const AdminTrainingPage = lazy(() => import('./pages/AdminTrainingPage').then((m) => ({ default: m.AdminTrainingPage })))
const AdminKnowledgePage = lazy(() => import('./pages/AdminKnowledgePage').then((m) => ({ default: m.AdminKnowledgePage })))
const AdminSettingsPage = lazy(() => import('./pages/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })))
const AdminInternsPage = lazy(() => import('./pages/AdminInternsPage').then((m) => ({ default: m.AdminInternsPage })))
const AdminApplicantsPage = lazy(() => import('./pages/AdminApplicantsPage').then((m) => ({ default: m.AdminApplicantsPage })))
const AdminTaskStatusPage = lazy(() => import('./pages/AdminTaskStatusPage').then((m) => ({ default: m.AdminTaskStatusPage })))
const AdminRiskEnginePage = lazy(() => import('./pages/AdminRiskEnginePage').then((m) => ({ default: m.AdminRiskEnginePage })))
const AdminLedgerPage = lazy(() => import('./pages/AdminLedgerPage').then((m) => ({ default: m.AdminLedgerPage })))
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })))

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="w-8 h-8 border-2 border-teal-400/30 border-t-teal-500 rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <AppDataProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/approval" element={<ApprovalPage />} />
          <Route path="/verify" element={<VerifyCertificatePage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Suspense fallback={<PageLoader />}><HomePage /></Suspense>} />
            <Route path="inbox" element={<Suspense fallback={<PageLoader />}><InboxPage /></Suspense>} />
            <Route path="tasks" element={<Suspense fallback={<PageLoader />}><TasksPage /></Suspense>} />
            <Route path="ventures" element={<Suspense fallback={<PageLoader />}><VenturesPage /></Suspense>} />
            <Route path="meetings" element={<Suspense fallback={<PageLoader />}><MeetingsPage /></Suspense>} />
            <Route path="attendance" element={<Suspense fallback={<PageLoader />}><AttendancePage /></Suspense>} />
            <Route path="training" element={<Suspense fallback={<PageLoader />}><TrainingPage /></Suspense>} />
            <Route path="knowledge" element={<Suspense fallback={<PageLoader />}><KnowledgePage /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>} />
          </Route>
          <Route
            path="/admin"
            element={
              <AdminProtectedRoute>
                <AdminDashboardLayout />
              </AdminProtectedRoute>
            }
          >
            <Route index element={<Suspense fallback={<PageLoader />}><AdminHomePage /></Suspense>} />
            <Route path="inbox" element={<Suspense fallback={<PageLoader />}><InboxPage /></Suspense>} />
            <Route path="tasks" element={<Suspense fallback={<PageLoader />}><AdminTasksPage /></Suspense>} />
            <Route path="ventures" element={<Suspense fallback={<PageLoader />}><VenturesPage /></Suspense>} />
            <Route path="meetings" element={<Suspense fallback={<PageLoader />}><AdminMeetingsPage /></Suspense>} />
            <Route path="projects" element={<Suspense fallback={<PageLoader />}><AdminProjectsPage /></Suspense>} />
            <Route path="training" element={<Suspense fallback={<PageLoader />}><AdminTrainingPage /></Suspense>} />
            <Route path="knowledge" element={<Suspense fallback={<PageLoader />}><AdminKnowledgePage /></Suspense>} />
            <Route path="interns" element={<Suspense fallback={<PageLoader />}><AdminInternsPage /></Suspense>} />
            <Route path="applicants" element={<Suspense fallback={<PageLoader />}><AdminApplicantsPage /></Suspense>} />
            <Route path="users" element={<Suspense fallback={<PageLoader />}><AdminUsersPage /></Suspense>} />
            <Route path="insights/tasks" element={<Suspense fallback={<PageLoader />}><AdminTaskStatusPage /></Suspense>} />
            <Route path="insights/risk" element={<Suspense fallback={<PageLoader />}><AdminRiskEnginePage /></Suspense>} />
            <Route path="insights/ledger" element={<Suspense fallback={<PageLoader />}><AdminLedgerPage /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<PageLoader />}><AdminSettingsPage /></Suspense>} />
            <Route path="attendance" element={<Suspense fallback={<PageLoader />}><AdminAttendancePage /></Suspense>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </BrowserRouter>
      </AppDataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
