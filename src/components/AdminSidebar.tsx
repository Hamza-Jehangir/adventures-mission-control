import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, Inbox, ClipboardList, Rocket, Calendar,
  CalendarCheck, LogOut, FolderKanban, GraduationCap, BookOpen,
  Users, FileText, BarChart3, AlertTriangle, ScrollText, UserCheck,
} from 'lucide-react'
import { Logo } from './Logo'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { getPersonByEmail } from '../utils/peopleRegistry'

const navItems = [
  { to: '/admin', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/admin/inbox', label: 'Inbox', icon: Inbox },
]

const workItems = [
  { to: '/admin/tasks', label: 'Tasks', icon: ClipboardList },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/ventures', label: 'Ventures', icon: Rocket },
  { to: '/admin/meetings', label: 'Meetings', icon: Calendar },
]

const programItems = [
  { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/admin/training', label: 'Training', icon: GraduationCap },
  { to: '/admin/knowledge', label: 'Knowledge', icon: BookOpen },
]

const peopleItems = [
  { to: '/admin/interns', label: 'Interns', icon: Users },
  { to: '/admin/applicants', label: 'Applicants', icon: FileText },
]

const adminOnlyItems = [
  { to: '/admin/users', label: 'User Access', icon: UserCheck },
]

const insightItems = [
  { to: '/admin/insights/tasks', label: 'Task Status', icon: BarChart3 },
  { to: '/admin/insights/risk', label: 'Risk Engine', icon: AlertTriangle },
  { to: '/admin/insights/ledger', label: 'Ledger', icon: ScrollText },
]

function NavItem({
  to, label, icon: Icon, end,
}: {
  to: string; label: string; icon: typeof LayoutGrid; end?: boolean
}) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `sidebar-nav-item flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-r-xl min-w-0 ${
          isActive
            ? 'nav-active'
            : 'text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-slate-200 border-l-[3px] border-transparent'
        }`
      }
    >
      <Icon className="w-4 h-4 shrink-0 opacity-80" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

function NavSection({ title, items }: { title: string; items: typeof navItems }) {
  return (
    <>
      <div className="px-5 pt-5 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">{title}</div>
      {items.map((item) => <NavItem key={item.to} {...item} />)}
    </>
  )
}

export function AdminSidebar() {
  const navigate = useNavigate()
  const { signOut, adminProfile, user, roles } = useAuth()
  const isCoordinator = roles.includes('super_admin') || roles.includes('coordinator')
  const { peopleRegistry } = useAppData()

  const displayName = adminProfile?.name ?? 'Admin'
  const initials = adminProfile?.initials ?? 'AD'
  const email = user?.email ?? ''
  const person = getPersonByEmail(peopleRegistry, email)
  const roleLabel = person?.role ?? 'Super Admin'

  return (
    <aside className="dashboard-sidebar w-[240px] shrink-0 flex flex-col h-screen sticky top-0 overflow-hidden overflow-x-hidden">
      <div className="shrink-0 px-5 py-5 border-b border-slate-200/50 dark:border-slate-800/50">
        <Logo />
      </div>

      <nav className="flex-1 min-h-0 py-3 space-y-0.5 overflow-y-auto sidebar-scroll">
        {navItems.map((item) => <NavItem key={item.to} {...item} />)}
        <NavSection title="Work" items={workItems} />
        <NavSection title="Program" items={programItems} />
        <NavSection title="People" items={peopleItems} />
        {isCoordinator && <NavSection title="Access" items={adminOnlyItems} />}
        <NavSection title="Insights" items={insightItems} />
      </nav>

      <div className="shrink-0 mx-3 mb-4 p-4 rounded-2xl bg-white/90 dark:bg-[#111820]/95 border border-slate-200/70 dark:border-slate-800/70 shadow-xl shadow-slate-900/10 dark:shadow-black/30 group">
        <NavLink
          to="/admin/settings"
          className="flex items-center gap-3 mb-3 rounded-xl -mx-1 px-1 py-0.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          title={displayName}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow-sm">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
              {displayName}
            </div>
            <div className="text-xs text-slate-500 truncate">{roleLabel}</div>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => { signOut(); navigate('/sign-in', { replace: true, state: null }) }}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors w-full px-1"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
