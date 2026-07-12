import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutGrid, Inbox, ClipboardList, Rocket, Calendar,
  CalendarCheck, GraduationCap, BookOpen, LogOut,
} from 'lucide-react'
import { Logo } from './Logo'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { getPersonByEmail } from '../utils/peopleRegistry'

const navItems = [
  { to: '/dashboard', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/dashboard/inbox', label: 'Inbox', icon: Inbox },
]

const workItems = [
  { to: '/dashboard/tasks', label: 'Tasks', icon: ClipboardList },
  { to: '/dashboard/ventures', label: 'Ventures', icon: Rocket },
  { to: '/dashboard/meetings', label: 'Meetings', icon: Calendar },
]

const programItems = [
  { to: '/dashboard/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/dashboard/training', label: 'Training', icon: GraduationCap },
  { to: '/dashboard/knowledge', label: 'Knowledge', icon: BookOpen },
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

export function Sidebar() {
  const navigate = useNavigate()
  const { signOut, adminProfile, user } = useAuth()
  const { peopleRegistry } = useAppData()

  // Derive display values from the live auth profile + people registry.
  // Falls back gracefully if registry hasn't loaded yet.
  const email = user?.email ?? ''
  const person = getPersonByEmail(peopleRegistry, email)

  const displayName = adminProfile?.name ?? person?.name ?? 'Management Trainee'
  const initials = adminProfile?.initials
    ?? (displayName !== 'Management Trainee'
      ? displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
      : 'MT')

  // Use the role stored in the DB. If not yet loaded, default to the correct
  // canonical label (never 'Intern').
  const roleLabel = person?.role ?? 'Management Trainee'

  return (
    <aside className="dashboard-sidebar w-[240px] shrink-0 flex flex-col h-screen sticky top-0 overflow-hidden overflow-x-hidden">
      <div className="shrink-0 px-5 py-5 border-b border-slate-200/50 dark:border-slate-800/50">
        <Logo />
      </div>

      <nav className="flex-1 min-h-0 py-3 space-y-0.5 overflow-y-auto sidebar-scroll">
        {navItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}

        <div className="px-5 pt-5 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
          Work
        </div>
        {workItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}

        <div className="px-5 pt-5 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
          Program
        </div>
        {programItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </nav>

      <div className="shrink-0 mx-3 mb-4 p-4 rounded-2xl bg-white/90 dark:bg-[#111820]/95 border border-slate-200/70 dark:border-slate-800/70 shadow-xl shadow-slate-900/10 dark:shadow-black/30">
        <NavLink to="/dashboard/settings" className="flex items-center gap-3 mb-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-sm font-bold text-white shadow-sm">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {displayName}
            </div>
            <div className="text-xs text-slate-500">{roleLabel}</div>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => {
            signOut()
            navigate('/sign-in', { replace: true, state: null })
          }}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors w-full px-1"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
