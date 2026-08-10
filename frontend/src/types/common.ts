export type ModuleName =
  | 'dashboard'
  | 'attendance'
  | 'study'
  | 'todo'
  | 'finance'
  | 'calendar'
  | 'notes'
  | 'assignments'
  | 'reports'
  | 'habits'
  | 'notifications'

export interface NavItem {
  name: ModuleName
  label: string
  icon: string
  href: string
  badge?: number
}

export const NAV_ITEMS: NavItem[] = [
  { name: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', href: '/dashboard' },
  { name: 'attendance', label: 'Attendance', icon: 'CalendarCheck', href: '/attendance' },
  { name: 'study', label: 'Study Planner', icon: 'BookOpen', href: '/study' },
  { name: 'todo', label: 'Todo', icon: 'CheckSquare', href: '/todo' },
  { name: 'finance', label: 'Finance', icon: 'Wallet', href: '/finance' },
  { name: 'calendar', label: 'Calendar', icon: 'Calendar', href: '/calendar' },
  { name: 'notes', label: 'Notes', icon: 'FileText', href: '/notes' },
  { name: 'assignments', label: 'Assignments', icon: 'ClipboardList', href: '/assignments' },
  { name: 'habits', label: 'Habits', icon: 'Target', href: '/habits' },
  { name: 'reports', label: 'Reports', icon: 'BarChart3', href: '/reports' },
  { name: 'notifications', label: 'Notifications', icon: 'Bell', href: '/notifications' },
]

export interface EmptyStateConfig {
  icon: string
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
}