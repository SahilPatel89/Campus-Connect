import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Compass,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  UserCircle,
  X,
  ArrowLeftRight,
} from 'lucide-react'
import { ROUTE_BREADCRUMBS } from '../../data/navigationConfig'
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_COMMUNITIES,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RESOURCES,
} from '../../data/workspaceData'
import { Badge } from '../common/Badge'
import { useAuth } from '../../context/useAuth'

/**
 * Shared persistent workspace layout used by both StudentLayout and AdminLayout.
 */
export function DashboardShell({
  role = 'student',
  workspaceLabel,
  workspaceTag,
  navSections,
  mobileBarItems,
  user,
  switchTarget,
  notificationsPath,
  profilePath,
  settingsPath,
  navBadges = {},
  resolveBreadcrumb,
  extraSearchItems = [],
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpenPath, setDrawerOpenPath] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpenPath, setSearchOpenPath] = useState(null)
  const [notifOpenPath, setNotifOpenPath] = useState(null)
  const [profileOpenPath, setProfileOpenPath] = useState(null)
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [signingOut, setSigningOut] = useState(false)

  const { signOut } = useAuth()

  const location = useLocation()
  const navigate = useNavigate()
  const searchRef = useRef(null)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const mobileDrawerOpen = drawerOpenPath === location.pathname
  const searchFocused = searchOpenPath === location.pathname
  const notifOpen = notifOpenPath === location.pathname
  const profileOpen = profileOpenPath === location.pathname

  const unreadCount = notifications.filter((n) => n.unread).length

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleOutsideClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpenPath(null)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpenPath(null)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpenPath(null)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const breadcrumbs = useMemo(() => {
    if (resolveBreadcrumb) {
      const custom = resolveBreadcrumb(location.pathname)
      if (custom) return custom
    }
    return (
      ROUTE_BREADCRUMBS[location.pathname] ?? [
        { label: workspaceLabel, to: switchTarget.currentRoot },
        { label: 'Page' },
      ]
    )
  }, [location.pathname, workspaceLabel, switchTarget.currentRoot, resolveBreadcrumb])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []

    const routeItems = navSections.flatMap((section) =>
      section.items.map((item) => ({
        id: `route-${item.to}`,
        title: item.label,
        subtitle: `${workspaceLabel} · ${section.title}`,
        to: item.to,
        type: 'Page',
      })),
    )

    const contentItems =
      role === 'student'
        ? [
            ...INITIAL_EVENTS.map((ev) => ({
              id: ev.id,
              title: ev.title,
              subtitle: `Event · ${ev.displayDate}`,
              to: '/dashboard/events',
              type: 'Event',
            })),
            ...INITIAL_ANNOUNCEMENTS.map((ann) => ({
              id: ann.id,
              title: ann.title,
              subtitle: `Announcement · ${ann.department}`,
              to: '/dashboard/announcements',
              type: 'Notice',
            })),
            ...INITIAL_COMMUNITIES.map((com) => ({
              id: com.id,
              title: com.name,
              subtitle: `Community · ${com.category}`,
              to: '/dashboard/communities',
              type: 'Club',
            })),
            ...INITIAL_RESOURCES.map((res) => ({
              id: res.id,
              title: res.title,
              subtitle: `Resource · ${res.department}`,
              to: '/dashboard/resources',
              type: 'Resource',
            })),
          ]
        : []

    return [...routeItems, ...contentItems, ...extraSearchItems]
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q),
      )
      .slice(0, 6)
  }, [searchQuery, navSections, workspaceLabel, role, extraSearchItems])

  function handleSearchSubmit(e) {
    e.preventDefault()
    if (searchResults.length > 0) {
      navigate(searchResults[0].to)
      setSearchQuery('')
      setSearchOpenPath(null)
    }
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })))
  }

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
      setProfileOpenPath(null)
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  function renderNavItems(isCompact) {
    return navSections.map((section) => (
      <div key={section.title} className="space-y-1">
        {!isCompact && (
          <div className="px-3 pt-3 pb-1 font-mono text-[10px] font-medium tracking-wider text-[#76839B] uppercase">
            {section.title}
          </div>
        )}
        {section.items.map((item) => {
          const Icon = item.icon
          const badgeCount = navBadges[item.to] ?? 0
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={isCompact ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl border px-3 py-2.5 text-[13px] font-medium transition-all duration-150 ${
                  isCompact ? 'justify-center px-2' : ''
                } ${
                  isActive
                    ? 'border-[#8B7CF6]/30 bg-[#8B7CF6]/16 text-[#F1F3F8] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]'
                    : 'border-transparent text-[#A3AEC2] hover:bg-white/[0.04] hover:text-[#F1F3F8]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#8B7CF6]'
                        : 'text-[#76839B] group-hover:text-[#55B8C9]'
                    }`}
                  />
                  {!isCompact && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {badgeCount > 0 && !isCompact && (
                    <span className="rounded-full bg-[#8B7CF6] px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-[#101522]">
                      {badgeCount}
                    </span>
                  )}
                  {badgeCount > 0 && isCompact && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#8B7CF6]" />
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    ))
  }

  return (
    <div className="flex min-h-screen bg-[#101522] text-[#F1F3F8]">
      {/* Desktop collapsible / Tablet compact persistent sidebar */}
      <aside
        className={`hidden shrink-0 flex-col justify-between border-r border-slate-400/12 bg-[#141C2B] transition-all duration-200 md:flex ${
          collapsed ? 'w-20' : 'md:w-20 lg:w-68'
        }`}
      >
        <div className="flex flex-col overflow-y-auto p-3.5">
          {/* Brand + Collapse Toggle */}
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center' : 'md:justify-center lg:justify-between'
            } px-1 py-1`}
          >
            <Link
              to="/"
              className="flex items-center gap-2.5 text-[#F1F3F8] focus:outline-none"
              title="Campus Connect Home"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#8B7CF6]/35 bg-[#1B2433] text-[#8B7CF6]">
                <Compass className="h-4.5 w-4.5" />
              </span>
              {!collapsed && (
                <div className="hidden flex-col lg:flex">
                  <span className="font-display text-sm font-bold tracking-tight text-[#F1F3F8]">
                    Campus Connect
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-[#55B8C9] uppercase">
                    {workspaceTag}
                  </span>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden cursor-pointer rounded-lg p-1.5 text-[#76839B] transition-colors hover:bg-white/[0.05] hover:text-[#F1F3F8] lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Nav Sections (Tablet uses compact rail, Desktop respects collapsed state) */}
          <nav className="mt-5 space-y-2" aria-label={`${workspaceLabel} navigation`}>
            <div className="md:block lg:hidden">{renderNavItems(true)}</div>
            <div className="hidden lg:block">{renderNavItems(collapsed)}</div>
          </nav>
        </div>

        {/* Bottom Workspace Switcher Card */}
        {switchTarget?.to && (
          <div className="border-t border-slate-400/12 p-3.5">
            <Link
              to={switchTarget.to}
              title={switchTarget.label}
              className={`flex items-center gap-2.5 rounded-xl border border-slate-400/15 bg-[#1B2433] px-3 py-2.5 text-xs font-medium text-[#A3AEC2] transition-colors hover:border-[#8B7CF6]/35 hover:text-[#F1F3F8] ${
                collapsed ? 'justify-center' : 'md:justify-center lg:justify-start'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4 shrink-0 text-[#55B8C9]" />
              {!collapsed && (
                <span className="hidden truncate lg:inline">{switchTarget.label}</span>
              )}
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#070B14]/75 backdrop-blur-sm"
            onClick={() => setDrawerOpenPath(null)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-slate-400/15 bg-[#141C2B] p-4">
            <div className="overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-400/12 pb-3">
                <Link to="/" className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#8B7CF6]/35 bg-[#1B2433] text-[#8B7CF6]">
                    <Compass className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-display text-sm font-bold text-[#F1F3F8]">
                      Campus Connect
                    </div>
                    <div className="font-mono text-[10px] text-[#55B8C9] uppercase">
                      {workspaceTag}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpenPath(null)}
                  className="rounded-lg p-1.5 text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8]"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-4 space-y-2">{renderNavItems(false)}</nav>
            </div>

            {switchTarget?.to && (
              <div className="mt-4 border-t border-slate-400/12 pt-3">
                <Link
                  to={switchTarget.to}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-400/15 bg-[#1B2433] px-3 py-2.5 text-xs font-medium text-[#A3AEC2] hover:text-[#F1F3F8]"
                >
                  <ArrowLeftRight className="h-4 w-4 text-[#55B8C9]" />
                  <span>{switchTarget.label}</span>
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Persistent Top Navigation Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-400/12 bg-[#101522]/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Left: Mobile Trigger + Breadcrumbs */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpenPath(location.pathname)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-400/15 bg-[#1B2433] text-[#A3AEC2] hover:text-[#F1F3F8] md:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>

              <nav
                aria-label="Breadcrumb"
                className="flex min-w-0 items-center gap-1.5 text-xs sm:text-sm"
              >
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1
                  const prevIsLast = idx - 1 === breadcrumbs.length - 1
                  const showOnSm = idx === 0 || isLast
                  const visibilityClass = isLast
                    ? 'font-medium text-[#F1F3F8]'
                    : showOnSm
                      ? 'hidden text-[#A3AEC2] transition-colors hover:text-[#F1F3F8] sm:inline'
                      : 'hidden text-[#76839B] lg:inline'
                  const chevronVisibility =
                    idx === 1 && breadcrumbs.length > 2
                      ? 'hidden lg:inline'
                      : 'hidden sm:inline'

                  return (
                    <span key={`${crumb.label}-${idx}`} className="flex min-w-0 items-center gap-1.5">
                      {idx > 0 && !prevIsLast && (
                        <ChevronRight
                          className={`h-3.5 w-3.5 shrink-0 text-[#76839B] ${chevronVisibility}`}
                        />
                      )}
                      {crumb.to && !isLast ? (
                        <Link to={crumb.to} className={`truncate ${visibilityClass}`}>
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className={`truncate ${visibilityClass}`}>
                          {crumb.label}
                        </span>
                      )}
                    </span>
                  )
                })}
              </nav>
            </div>

            {/* Right: Global Search, Notifications, Profile Dropdown */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Global Search */}
              <div ref={searchRef} className="relative hidden sm:block">
                <form onSubmit={handleSearchSubmit}>
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#76839B]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setSearchOpenPath(location.pathname)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setSearchOpenPath(location.pathname)
                    }}
                    placeholder="Search pages, events, notices..."
                    aria-label="Global workspace search"
                    className="w-48 rounded-xl border border-slate-400/18 bg-[#141C2B] py-1.5 pr-3 pl-8.5 text-xs text-[#F1F3F8] placeholder-[#76839B] transition-all focus:w-64 focus:border-[#8B7CF6]/55 focus:outline-none lg:w-64 lg:focus:w-76"
                  />
                </form>

                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-400/20 bg-[#141C2B]/95 p-2 shadow-2xl backdrop-blur-xl">
                    {searchResults.length > 0 ? (
                      <div className="space-y-1">
                        {searchResults.map((res) => (
                          <button
                            key={res.id}
                            type="button"
                            onClick={() => {
                              navigate(res.to)
                              setSearchQuery('')
                              setSearchOpenPath(null)
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/[0.05]"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-[#F1F3F8]">
                                {res.title}
                              </div>
                              <div className="truncate text-[11px] text-[#A3AEC2]">
                                {res.subtitle}
                              </div>
                            </div>
                            <Badge tone="neutral">{res.type}</Badge>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3 py-4 text-center text-xs text-[#A3AEC2]">
                        No matches for &ldquo;{searchQuery}&rdquo;
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Notifications Popover */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpenPath((prev) =>
                      prev === location.pathname ? null : location.pathname,
                    )
                    setProfileOpenPath(null)
                  }}
                  className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-400/18 bg-[#1B2433] text-[#A3AEC2] transition-colors hover:border-[#8B7CF6]/35 hover:text-[#F1F3F8]"
                  aria-label="Open notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#8B7CF6] px-1 font-mono text-[10px] font-bold text-[#101522]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-400/20 bg-[#141C2B]/95 p-3 shadow-2xl backdrop-blur-xl">
                    <div className="flex items-center justify-between border-b border-slate-400/12 pb-2.5">
                      <span className="text-xs font-semibold text-[#F1F3F8]">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="cursor-pointer text-[11px] text-[#55B8C9] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="my-2 max-h-64 space-y-1 overflow-y-auto">
                      {notifications.map((item) => (
                        <Link
                          key={item.id}
                          to={role === 'admin' ? '/admin/notifications' : item.target}
                          onClick={() => setNotifOpenPath(null)}
                          className="flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-white/[0.04]"
                        >
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                              item.unread ? 'bg-[#8B7CF6]' : 'bg-slate-600'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs leading-snug text-[#F1F3F8]">
                              {item.title}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] text-[#76839B]">
                              {item.category} · {item.time}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <Link
                      to={notificationsPath}
                      onClick={() => setNotifOpenPath(null)}
                      className="block rounded-xl border border-slate-400/15 bg-[#1B2433] py-2 text-center text-xs font-medium text-[#F1F3F8] transition-colors hover:border-[#8B7CF6]/35"
                    >
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>

              {/* Profile Avatar Dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpenPath((prev) =>
                      prev === location.pathname ? null : location.pathname,
                    )
                    setNotifOpenPath(null)
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-400/18 bg-[#1B2433] py-1 pr-2.5 pl-1.5 transition-colors hover:border-[#8B7CF6]/35"
                  aria-label="Open profile menu"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#8B7CF6]/20 font-mono text-xs font-semibold text-[#BEB5FA]">
                    {user.initials}
                  </span>
                  <div className="hidden text-left lg:block">
                    <div className="text-xs font-medium leading-none text-[#F1F3F8]">
                      {user.name}
                    </div>
                    <div className="mt-0.5 text-[10px] leading-none text-[#A3AEC2]">
                      {user.roleLabel}
                    </div>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#76839B]" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-400/20 bg-[#141C2B]/95 p-2 shadow-2xl backdrop-blur-xl">
                    <div className="border-b border-slate-400/12 px-3 py-2">
                      <div className="text-xs font-semibold text-[#F1F3F8]">
                        {user.name}
                      </div>
                      <div className="truncate font-mono text-[11px] text-[#A3AEC2]">
                        {user.email}
                      </div>
                    </div>

                    <div className="py-1.5 space-y-0.5">
                      {profilePath && (
                        <Link
                          to={profilePath}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8]"
                        >
                          <UserCircle className="h-3.5 w-3.5 text-[#8B7CF6]" />
                          My Profile
                        </Link>
                      )}
                      <Link
                        to={settingsPath}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8]"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#55B8C9]" />
                        Settings
                      </Link>
                      {switchTarget?.to && (
                        <Link
                          to={switchTarget.to}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8]"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-[#D28BB9]" />
                          {switchTarget.label}
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-400/12 pt-1.5">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8] disabled:opacity-60"
                      >
                        <LogOut className="h-3.5 w-3.5 text-[#76839B]" />
                        {signingOut ? 'Signing out...' : 'Sign out'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-10 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className={`fixed inset-x-0 bottom-0 z-30 grid ${
          mobileBarItems.length >= 5 ? 'grid-cols-6' : 'grid-cols-5'
        } border-t border-slate-400/15 bg-[#141C2B]/95 backdrop-blur-xl md:hidden`}
      >
        {mobileBarItems.map((item) => {
          const Icon = item.icon
          const badgeCount = navBadges[item.to] ?? 0
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                  isActive ? 'text-[#8B7CF6]' : 'text-[#A3AEC2]'
                }`
              }
            >
              <div className="relative">
                <Icon className="h-4.5 w-4.5" />
                {badgeCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 h-2 w-2 rounded-full bg-[#8B7CF6]" />
                )}
              </div>
              <span>{item.label}</span>
            </NavLink>
          )
        })}
        <button
          type="button"
          onClick={() => setDrawerOpenPath(location.pathname)}
          className="flex cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium text-[#A3AEC2] hover:text-[#F1F3F8]"
        >
          <Menu className="h-4.5 w-4.5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  )
}
