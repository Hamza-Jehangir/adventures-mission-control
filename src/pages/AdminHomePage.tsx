import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import {
  Shield, UserX, Flag, UserPlus, FileText,
  Crown, Users, Briefcase,
  CheckCircle2, ClipboardList, ArrowRight, Sparkles,
} from 'lucide-react'
import { useAppData, getAdminAttendance } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { formatTodayLong } from '../utils/dates'
import { MetricTile } from '../components/ui/MetricTile'
import { DashboardCard, CardHeader } from '../components/ui/DashboardCard'
import { ProgressRing } from '../components/ui/ProgressRing'
import { getAttendanceDateRange } from '../utils/dates'
import { DEFAULT_ADMIN_METRICS } from '../data/adminConfig'
import { getOrgByName, taskStatusLabel, isTaskUnread } from '../data/projects'
import { countRedFlags } from '../utils/internStats'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function AdminHomePage() {
  const {
    adminAttendanceByEmail, adminCheckIn,
    noCheckInsCount, checkedInInternCount,
    adminAllTasks, internRoster, peopleRegistry,
  } = useAppData()
  const { adminProfile, user } = useAuth()
  const email = user?.email ?? ''
  const attendance = useMemo(
    () => getAdminAttendance(adminAttendanceByEmail, email),
    [adminAttendanceByEmail, email],
  )
  const dateRange = getAttendanceDateRange(30)

  const firstName = adminProfile?.name.split(' ')[0] ?? 'Admin'
  const redFlagsCount = countRedFlags(internRoster, adminAllTasks)
  const pendingTasks = adminAllTasks.filter((t) => t.status !== 'approved').length
  const unreadAdminTasks = adminAllTasks.filter(isTaskUnread).length

  // Derive live role counts from Supabase-backed peopleRegistry
  const totalInterns = internRoster.length
  const superAdminsCount = peopleRegistry.filter((p) => p.role === 'Super Admin').length
  const adminsCount = peopleRegistry.filter((p) => p.role === 'Admin').length
  const teamMembersCount = peopleRegistry.filter((p) => p.role === 'Team Member').length
  const managementTraineesCount = peopleRegistry.filter((p) => p.role === 'Management Trainee').length

  const peopleRoles = [
    { key: 'superAdmins', label: 'Super Admins', icon: Crown, color: 'from-violet-500 to-purple-600', count: superAdminsCount },
    { key: 'admins', label: 'Admins', icon: Shield, color: 'from-blue-500 to-indigo-600', count: adminsCount },
    { key: 'teamMembers', label: 'Team Members', icon: Users, color: 'from-teal-500 to-emerald-600', count: teamMembersCount },
    { key: 'managementTrainees', label: 'Management Trainees', icon: Briefcase, color: 'from-orange-400 to-amber-500', count: managementTraineesCount },
  ] as const

  return (
    <div className="space-y-6">
      <DashboardCard accent="violet" padding="lg" className="overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-violet-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 text-[10px] font-bold tracking-widest text-violet-700 dark:text-violet-400 bg-violet-50 dark:bg-violet-900/30 rounded-full uppercase">
              <Shield className="w-3 h-3" />
              Admin
            </span>
            <h1 className="font-display text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {getGreeting()},{' '}
              <span className="gradient-text">{firstName}.</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              {formatTodayLong()} · Program overview &amp; oversight.
            </p>
          </div>
          <div className="flex gap-3">
            {attendance.checkedIn ? (
              <div className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200/60 dark:border-teal-800/50">
                <CheckCircle2 className="w-4 h-4" />
                Checked in {attendance.checkInTime}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => adminCheckIn(email)}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-900 rounded-xl gradient-btn"
              >
                <CheckCircle2 className="w-4 h-4" />
                Check in
              </button>
            )}
          </div>
        </div>
      </DashboardCard>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricTile
          label="No Check-ins"
          value={noCheckInsCount}
          icon={UserX}
          trend={`${checkedInInternCount} checked in today`}
          trendUp={checkedInInternCount > 0}
          accent="from-orange-400 to-amber-500"
        />
        <MetricTile
          label="Red Flags"
          value={redFlagsCount}
          icon={Flag}
          trend={redFlagsCount === 0 ? 'All clear' : `${redFlagsCount} intern${redFlagsCount === 1 ? '' : 's'} flagged`}
          trendUp={redFlagsCount === 0}
          accent="from-rose-500 to-red-600"
          sparkColor="#ef4444"
        />
        <MetricTile
          label="Pending Sign-ups"
          value={DEFAULT_ADMIN_METRICS.pendingSignUps}
          icon={UserPlus}
          trend="Awaiting approval"
          accent="from-violet-500 to-purple-600"
          sparkColor="#8b5cf6"
        />
        <MetricTile
          label="Applications"
          value={DEFAULT_ADMIN_METRICS.applicationsToday}
          icon={FileText}
          trend="Shared today"
          accent="from-teal-500 to-emerald-600"
          sparkColor="#14b8a6"
        />
      </div>

      <DashboardCard accent="teal" padding="lg">
        <CardHeader title="People" subtitle="Role distribution across the program" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {peopleRoles.map(({ key, label, icon: Icon, color, count }) => (
            <div
              key={key}
              title={`${label}: ${count}`}
              className="heatmap-cell flex flex-col items-center justify-center gap-2 py-5 px-3 min-h-[120px] bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 transition-colors cursor-default"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-sm`}>
                <Icon className="w-5 h-5 text-white" strokeWidth={1.75} />
              </div>
              <div className="text-center">
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {count}
                </div>
                <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mt-0.5 leading-tight">
                  {label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DashboardCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <DashboardCard accent="teal" padding="lg" className="lg:col-span-9">
          <CardHeader title="Today at a glance" subtitle={formatTodayLong()} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/admin/attendance"
              className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-teal-300 transition-colors group"
            >
              <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Attendance</div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {attendance.checkedIn ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-teal-500" />
                    {attendance.checkInTime}
                  </>
                ) : (
                  <>Not checked in yet</>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {checkedInInternCount} of {totalInterns > 0 ? totalInterns : '—'} trainees checked in
              </p>
            </Link>
            <Link
              to="/admin/tasks"
              className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-teal-300 transition-colors group"
            >
              <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Tasks</div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                <ClipboardList className="w-4 h-4 text-amber-500" />
                {pendingTasks} active · {unreadAdminTasks} unread
              </div>
            </Link>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500">30-day attendance heatmap</span>
              <Link to="/admin/attendance" className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
                Details <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' }}>
              {dateRange.slice(-20).map(({ label, dateKey, isToday, isFuture }) => {
                const recorded = attendance.history[dateKey]
                const isChecked = !!recorded || (isToday && attendance.checkedIn)
                return (
                  <div
                    key={dateKey}
                    title={`${label}${isChecked ? ` · ${recorded ?? attendance.checkInTime}` : ''}`}
                    className={`heatmap-cell text-[9px] font-medium ${
                      isFuture ? 'heatmap-future' : isChecked ? 'heatmap-checked' : 'heatmap-empty'
                    } ${isToday ? 'ring-2 ring-teal-400 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
                  >
                    <span>{label.split(' ')[1]}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </DashboardCard>

        <DashboardCard accent="orange" padding="sm" className="lg:col-span-3 flex flex-col items-center justify-center text-center">
          <ProgressRing
            size={96}
            value={totalInterns > 0 ? Math.round((checkedInInternCount / totalInterns) * 100) : 0}
          />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-300">Workforce active</p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">{noCheckInsCount}/{totalInterns} absent</p>
        </DashboardCard>
      </div>

      <DashboardCard accent="violet">
        <CardHeader
          title="All intern tasks"
          subtitle={`${adminAllTasks.length} total · ${pendingTasks} active`}
          action={
            <Link to="/admin/tasks" className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
              All tasks <ArrowRight className="w-3 h-3" />
            </Link>
          }
        />
        <div className="space-y-2">
          {adminAllTasks.slice(0, 5).map((task) => {
            const org = getOrgByName(task.project)
            return (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30"
                style={{ borderLeftWidth: 3, borderLeftColor: org?.color ?? '#48c9b0' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {isTaskUnread(task) && <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />}
                    <p className="text-sm font-semibold truncate text-slate-800 dark:text-slate-200">{task.title}</p>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      {taskStatusLabel(task.status)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                    <span style={{ color: org?.color }}>{task.project}</span>
                    <span>· {task.assignee}</span>
                  </div>
                </div>
              </div>
            )
          })}
          {adminAllTasks.length === 0 && (
            <div className="flex flex-col items-center py-10 text-center">
              <Sparkles className="w-7 h-7 text-teal-500 mb-3" />
              <p className="font-display font-semibold text-slate-700 dark:text-slate-300">No tasks yet</p>
            </div>
          )}
        </div>
      </DashboardCard>
    </div>
  )
}
