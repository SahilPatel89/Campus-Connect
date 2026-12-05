import {
  ADMIN_MOBILE_BAR,
  ADMIN_NAV_SECTIONS,
} from '../../data/navigationConfig'
import { useAuth } from '../../context/useAuth'
import { getUserDisplayInfo } from '../../lib/userDisplay'
import { DashboardShell } from './DashboardShell'

export function AdminLayout() {
  const { user: authUser, profile } = useAuth()
  const { fullName, email, initials, department } = getUserDisplayInfo({
    user: authUser,
    profile,
    fallbackName: 'Campus Admin',
  })

  return (
    <DashboardShell
      role="admin"
      workspaceLabel="Admin Console"
      workspaceTag="Admin Console"
      navSections={ADMIN_NAV_SECTIONS}
      mobileBarItems={ADMIN_MOBILE_BAR}
      user={{
        name: fullName,
        initials,
        roleLabel: profile?.department ? `${department} · Admin` : 'Campus Admin',
        email,
      }}
      switchTarget={{
        currentRoot: '/admin',
        to: '/dashboard',
        label: 'Switch to Student View',
      }}
      notificationsPath="/admin/notifications"
      profilePath={null}
      settingsPath="/admin/settings"
    />
  )
}
