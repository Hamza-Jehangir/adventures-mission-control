import type { LucideIcon } from 'lucide-react'
import {
  LayoutGrid, Inbox, ClipboardList, Rocket, Calendar,
  CalendarCheck, GraduationCap, BookOpen, Settings,
  FolderKanban, Users, FileText, BarChart3, AlertTriangle, ScrollText,
} from 'lucide-react'

export interface NavSearchItem {
  label: string
  path: string
  section: string
  icon: LucideIcon
  keywords: string[]
}

export const navSearchItems: NavSearchItem[] = [
  { label: 'Home', path: '/dashboard', section: 'Main', icon: LayoutGrid, keywords: ['home', 'dashboard', 'overview'] },
  { label: 'Inbox', path: '/dashboard/inbox', section: 'Main', icon: Inbox, keywords: ['inbox', 'messages', 'mail', 'notifications'] },
  { label: 'Tasks', path: '/dashboard/tasks', section: 'Work', icon: ClipboardList, keywords: ['tasks', 'kanban', 'board', 'projects'] },
  { label: 'Ventures', path: '/dashboard/ventures', section: 'Work', icon: Rocket, keywords: ['ventures', 'initiatives', 'kpi'] },
  { label: 'Meetings', path: '/dashboard/meetings', section: 'Work', icon: Calendar, keywords: ['meetings', 'calendar', 'schedule', 'catch-up'] },
  { label: 'Attendance', path: '/dashboard/attendance', section: 'Program', icon: CalendarCheck, keywords: ['attendance', 'check-in', 'checkin', 'heatmap'] },
  { label: 'Training', path: '/dashboard/training', section: 'Program', icon: GraduationCap, keywords: ['training', 'modules', 'certificates', 'learning'] },
  { label: 'Knowledge', path: '/dashboard/knowledge', section: 'Program', icon: BookOpen, keywords: ['knowledge', 'articles', 'sop', 'guides'] },
  { label: 'Settings', path: '/dashboard/settings', section: 'Account', icon: Settings, keywords: ['settings', 'profile', 'integrations', 'roles'] },
]

export const adminNavSearchItems: NavSearchItem[] = [
  { label: 'Home', path: '/admin', section: 'Main', icon: LayoutGrid, keywords: ['home', 'dashboard', 'overview', 'admin'] },
  { label: 'Inbox', path: '/admin/inbox', section: 'Main', icon: Inbox, keywords: ['inbox', 'messages', 'mail', 'notifications'] },
  { label: 'Tasks', path: '/admin/tasks', section: 'Work', icon: ClipboardList, keywords: ['tasks', 'kanban', 'board', 'review', 'submitted'] },
  { label: 'Projects', path: '/admin/projects', section: 'Work', icon: FolderKanban, keywords: ['projects', 'pods', 'templates'] },
  { label: 'Ventures', path: '/admin/ventures', section: 'Work', icon: Rocket, keywords: ['ventures', 'initiatives', 'kpi'] },
  { label: 'Meetings', path: '/admin/meetings', section: 'Work', icon: Calendar, keywords: ['meetings', 'calendar', 'google meet', 'schedule'] },
  { label: 'Attendance', path: '/admin/attendance', section: 'Program', icon: CalendarCheck, keywords: ['attendance', 'check-in', 'checkin', 'present', 'absent'] },
  { label: 'Training', path: '/admin/training', section: 'Program', icon: GraduationCap, keywords: ['training', 'notes', 'certificates', 'progress'] },
  { label: 'Knowledge', path: '/admin/knowledge', section: 'Program', icon: BookOpen, keywords: ['knowledge', 'links', 'resources', 'sop'] },
  { label: 'Interns', path: '/admin/interns', section: 'People', icon: Users, keywords: ['interns', 'people', 'cohort', 'profiles'] },
  { label: 'Applicants', path: '/admin/applicants', section: 'People', icon: FileText, keywords: ['applicants', 'applications', 'google form', 'hiring'] },
  { label: 'Task Status', path: '/admin/insights/tasks', section: 'Insights', icon: BarChart3, keywords: ['task status', 'insights', 'submitted', 'approved', 'revision'] },
  { label: 'Risk Engine', path: '/admin/insights/risk', section: 'Insights', icon: AlertTriangle, keywords: ['risk', 'at risk', 'performance', 'attendance'] },
  { label: 'Ledger', path: '/admin/insights/ledger', section: 'Insights', icon: ScrollText, keywords: ['ledger', 'activity', 'log', 'audit', 'history'] },
  { label: 'Settings', path: '/admin/settings', section: 'Account', icon: Settings, keywords: ['settings', 'profile', 'roles', 'role management'] },
]

export function getNavSearchItems(pathname: string): NavSearchItem[] {
  return pathname.startsWith('/admin') ? adminNavSearchItems : navSearchItems
}

export function filterNavItems(query: string, items?: NavSearchItem[]): NavSearchItem[] {
  const source = items ?? navSearchItems
  const q = query.trim().toLowerCase()
  if (!q) return source
  return source.filter(
    (item) =>
      item.label.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.includes(q)),
  )
}
