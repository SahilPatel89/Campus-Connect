import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { GroupsProvider } from './context/GroupsContext'
import { AdminRoute, ProtectedRoute } from './components/auth/ProtectedRoute'
import { PublicLayout } from './components/layout/PublicLayout'
import { StudentLayout } from './components/layout/StudentLayout'
import { AdminLayout } from './components/layout/AdminLayout'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'

// Student workspace pages
import { StudentDashboardPage } from './pages/student/StudentDashboardPage'
import { CampusFeedPage } from './pages/student/CampusFeedPage'
import { CampusGroupsPage } from './pages/student/CampusGroupsPage'
import { GroupDetailPage } from './pages/student/GroupDetailPage'
import { AnnouncementsPage } from './pages/student/AnnouncementsPage'
import { EventsPage } from './pages/student/EventsPage'
import { CommunitiesPage } from './pages/student/CommunitiesPage'
import { StudyResourcesPage } from './pages/student/StudyResourcesPage'
import { CalendarPage } from './pages/student/CalendarPage'
import { NotificationsPage } from './pages/student/NotificationsPage'
import { ProfilePage } from './pages/student/ProfilePage'
import { SettingsPage } from './pages/student/SettingsPage'

// Admin console pages
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage'
import { StudentManagementPage } from './pages/admin/StudentManagementPage'
import { FeedModerationPage } from './pages/admin/FeedModerationPage'
import { AnnouncementsManagementPage } from './pages/admin/AnnouncementsManagementPage'
import { EventManagementPage } from './pages/admin/EventManagementPage'
import { ResourceManagementPage } from './pages/admin/ResourceManagementPage'
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage'
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage'
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage'

export function App() {
  return (
    <AuthProvider>
      <Routes>
      {/* Public marketing & landing routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
      </Route>

      {/* Authentication shells */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Student Dashboard routes (preserves /dashboard) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <GroupsProvider>
              <StudentLayout />
            </GroupsProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboardPage />} />
        <Route path="feed" element={<CampusFeedPage />} />
        <Route path="groups" element={<CampusGroupsPage />} />
        <Route path="groups/:groupId" element={<GroupDetailPage />} />
        <Route path="announcements" element={<AnnouncementsPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="communities" element={<CommunitiesPage />} />
        <Route path="resources" element={<StudyResourcesPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Convenience alias */}
      <Route path="/student" element={<Navigate to="/dashboard" replace />} />

      {/* Admin Console routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="students" element={<StudentManagementPage />} />
        <Route path="moderation" element={<FeedModerationPage />} />
        <Route path="announcements" element={<AnnouncementsManagementPage />} />
        <Route path="events" element={<EventManagementPage />} />
        <Route path="resources" element={<ResourceManagementPage />} />
        <Route path="analytics" element={<AdminAnalyticsPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export default App
