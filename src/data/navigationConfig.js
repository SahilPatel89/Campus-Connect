import {
  LayoutDashboard,
  MessageSquareText,
  MessagesSquare,
  Megaphone,
  CalendarDays,
  Users,
  BookOpen,
  Calendar,
  Bell,
  UserCircle,
  Settings,
  ShieldAlert,
  CalendarCog,
  FolderKanban,
  BarChart3,
} from 'lucide-react'

export const STUDENT_NAV_SECTIONS = [
  {
    title: 'MAIN MENU',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
      { label: 'Campus Feed', to: '/dashboard/feed', icon: MessageSquareText },
      { label: 'Campus Groups', to: '/dashboard/groups', icon: MessagesSquare },
      { label: 'Announcements', to: '/dashboard/announcements', icon: Megaphone },
      { label: 'Events', to: '/dashboard/events', icon: CalendarDays },
      { label: 'Communities', to: '/dashboard/communities', icon: Users },
    ],
  },
  {
    title: 'ACADEMIC',
    items: [
      { label: 'Study Resources', to: '/dashboard/resources', icon: BookOpen },
      { label: 'My Calendar', to: '/dashboard/calendar', icon: Calendar },
    ],
  },
  {
    title: 'PERSONAL',
    items: [
      { label: 'Notifications', to: '/dashboard/notifications', icon: Bell },
      { label: 'My Profile', to: '/dashboard/profile', icon: UserCircle },
      { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    ],
  },
]

export const STUDENT_MOBILE_BAR = [
  { label: 'Home', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Feed', to: '/dashboard/feed', icon: MessageSquareText },
  { label: 'Groups', to: '/dashboard/groups', icon: MessagesSquare },
  { label: 'Notices', to: '/dashboard/announcements', icon: Megaphone },
  { label: 'Events', to: '/dashboard/events', icon: CalendarDays },
]

export const ADMIN_NAV_SECTIONS = [
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Student Management', to: '/admin/students', icon: Users },
      { label: 'Feed Moderation', to: '/admin/moderation', icon: ShieldAlert },
      {
        label: 'Announcements Management',
        to: '/admin/announcements',
        icon: Megaphone,
      },
      { label: 'Event Management', to: '/admin/events', icon: CalendarCog },
      { label: 'Resource Management', to: '/admin/resources', icon: FolderKanban },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
      { label: 'Notifications', to: '/admin/notifications', icon: Bell },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
]

export const ADMIN_MOBILE_BAR = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Moderation', to: '/admin/moderation', icon: ShieldAlert },
  { label: 'Events', to: '/admin/events', icon: CalendarCog },
]

export const ROUTE_BREADCRUMBS = {
  '/dashboard': [{ label: 'Student Workspace', to: '/dashboard' }, { label: 'Dashboard' }],
  '/dashboard/feed': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Main Menu' },
    { label: 'Campus Feed' },
  ],
  '/dashboard/groups': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Main Menu' },
    { label: 'Campus Groups' },
  ],
  '/dashboard/announcements': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Main Menu' },
    { label: 'Announcements' },
  ],
  '/dashboard/events': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Main Menu' },
    { label: 'Events' },
  ],
  '/dashboard/communities': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Main Menu' },
    { label: 'Communities' },
  ],
  '/dashboard/resources': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Academic' },
    { label: 'Study Resources' },
  ],
  '/dashboard/calendar': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Academic' },
    { label: 'My Calendar' },
  ],
  '/dashboard/notifications': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Personal' },
    { label: 'Notifications' },
  ],
  '/dashboard/profile': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Personal' },
    { label: 'My Profile' },
  ],
  '/dashboard/settings': [
    { label: 'Student Workspace', to: '/dashboard' },
    { label: 'Personal' },
    { label: 'Settings' },
  ],
  '/admin': [{ label: 'Admin Console', to: '/admin' }, { label: 'Overview' }],
  '/admin/students': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Student Management' },
  ],
  '/admin/moderation': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Feed Moderation' },
  ],
  '/admin/announcements': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Announcements Management' },
  ],
  '/admin/events': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Event Management' },
  ],
  '/admin/resources': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Resource Management' },
  ],
  '/admin/analytics': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Analytics' },
  ],
  '/admin/notifications': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Notifications' },
  ],
  '/admin/settings': [
    { label: 'Admin Console', to: '/admin' },
    { label: 'Settings' },
  ],
}
