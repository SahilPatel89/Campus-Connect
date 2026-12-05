import { useCallback, useMemo } from 'react'
import {
  STUDENT_MOBILE_BAR,
  STUDENT_NAV_SECTIONS,
} from '../../data/navigationConfig'
import { useAuth } from '../../context/useAuth'
import { useGroups } from '../../context/useGroups'
import { getUserDisplayInfo } from '../../lib/userDisplay'
import { DashboardShell } from './DashboardShell'

export function StudentLayout() {
  const { groups, totalUnreadMessages } = useGroups()
  const { user: authUser, profile, isAdmin } = useAuth()

  const { fullName, email, initials, department, academicYear } =
    getUserDisplayInfo({
      user: authUser,
      profile,
      fallbackName: 'Campus Student',
    })

  const displayRoleLabel = profile
    ? `${department} · ${academicYear}`
    : 'Student Account'

  const resolveBreadcrumb = useCallback(
    (pathname) => {
      if (!pathname.startsWith('/dashboard/groups/')) return null
      const groupId = pathname.replace('/dashboard/groups/', '')
      const matched = groups.find((g) => g.id === groupId)
      return [
        { label: 'Student Workspace', to: '/dashboard' },
        { label: 'Campus Groups', to: '/dashboard/groups' },
        { label: matched ? matched.name : 'Group Details' },
      ]
    },
    [groups],
  )

  const extraSearchItems = useMemo(
    () =>
      groups.map((g) => ({
        id: `search-${g.id}`,
        title: g.name,
        subtitle: `Group · ${g.category} (${g.visibility})`,
        to: `/dashboard/groups/${g.id}`,
        type: 'Group',
      })),
    [groups],
  )

  return (
    <DashboardShell
      role="student"
      workspaceLabel="Student Workspace"
      workspaceTag="Student Portal"
      navSections={STUDENT_NAV_SECTIONS}
      mobileBarItems={STUDENT_MOBILE_BAR}
      user={{
        name: fullName,
        initials,
        roleLabel: displayRoleLabel,
        email,
      }}
      switchTarget={{
        currentRoot: '/dashboard',
        to: isAdmin ? '/admin' : null,
        label: isAdmin ? 'Switch to Admin Console' : null,
      }}
      notificationsPath="/dashboard/notifications"
      profilePath="/dashboard/profile"
      settingsPath="/dashboard/settings"
      navBadges={{ '/dashboard/groups': totalUnreadMessages }}
      resolveBreadcrumb={resolveBreadcrumb}
      extraSearchItems={extraSearchItems}
    />
  )
}
