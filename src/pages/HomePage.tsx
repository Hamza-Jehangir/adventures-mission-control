import { Link } from 'react-router-dom'
import {
  Sparkles, CheckCircle2, GraduationCap, ClipboardList,
  TrendingUp, Calendar, ArrowRight, Video, Inbox,
} from 'lucide-react'
import { getOrgByName, canSubmitTask, taskStatusLabel, isTaskUnread } from '../data/projects'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { formatTodayLong, getAttendanceDateRange } from '../utils/dates'
import { MetricTile } from '../components/ui/MetricTile'
import { DashboardCard, CardHeader } from '../components/ui/DashboardCard'
import { ProgressRing } from '../components/ui/ProgressRing'
import { MoodEmoji } from '../components/MoodEmoji'
import {
  buildAttendanceSparkline,
  buildPerformanceSparkline,
  buildTasksSparkline,
  buildTrainingSparkline,
  attendanceRate,
  attendanceRateLabel,
} from '../utils/metrics'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function HomePage() {
  const { attendance, checkIn, metrics, tasks, markTaskRead, adminMeetings } = useAppData()
  const { adminProfile, roles, profile } = useAuth()
  const dateRange = getAttendanceDateRange(30)
  const rate = attendanceRate(attendance)

  const firstName = adminProfile?.name.split(' ')[0]
    ?? profile?.full_name?.split(' ')[0]
    ?? 'Trainee'

  const roleLabel = roles.includes('super_admin') ? 'Super Admin'
    : roles.includes('admin') ? 'Admin'
    : roles.includes('team_member') ? 'Team Member'
    : 'Management Trainee'

  const attendanceSpark = buildAttendanceSparkline(attendance)
  const performanceSpark = buildPerformanceSparkline(metrics.performanceScore)
  const trainingSpark = buildTrainingSparkline(metrics.trainingCompleted, metrics.trainingTotal)
  const upcomingMeetings = adminMeetings
    .filter((meeting) => meeting.when === 'upcoming')
    .slice(0, 3)

  return (
    <div className="space-y-6">
      <DashboardCard accent="teal" padding="lg" className="overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-teal-400/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-3 text-[10px] font-bold tracking-widest text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 rounded-full uppercase">
              <Sparkles className="w-3 h-3" />
              {roleLabel}
            </span>
            <h1 className="font-display text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center flex-wrap gap-x-1">
              {getGreeting()},{' '}
              <span className="gradient-text">{firstName}.</span>
              <MoodEmoji />
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              {formatTodayLong()} - Here&apos;s your mission overview.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/dashboard/inbox"
              className="flex items-center gap-2 px-4 py-2.5 dashboard-card !p-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:border-teal-300 transition-colors"
            >
              <Inbox className="w-4 h-4 text-teal-500" />
              Inbox
            </Link>
            {attendance.checkedIn ? (
              <div className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200/60 dark:border-teal-800/50">
                <CheckCircle2 className="w-4 h-4" />
                Checked in {attendance.checkInTime}
              </div>
            ) : (
              <button
                type="button"
                onClick={checkIn}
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
          label="Performance"
          value={metrics.performanceScore.toFixed(1)}
          icon={TrendingUp}
          trend="No reviews yet"
          sparkData={performanceSpark}
          sparkColor="#8b5cf6"
          accent="from-violet-500 to-purple-600"
        />
        <MetricTile
          label="Attendance"
          value={`${rate}%`}
          icon={Calendar}
          trend={attendance.firstCheckInDate ? attendanceRateLabel(attendance) : 'Check in to start'}
          trendUp={attendance.checkedIn}
          sparkData={attendanceSpark}
          sparkColor="#14b8a6"
          accent="from-teal-500 to-emerald-600"
        />
        <MetricTile
          label="Open Tasks"
          value={metrics.unreadTasks}
          icon={ClipboardList}
          trend={metrics.unreadTasks === 0 ? 'All clear' : `${metrics.unreadTasks} unread`}
          trendUp={metrics.unreadTasks === 0}
          sparkData={buildTasksSparkline(metrics.unreadTasks)}
          sparkColor="#f59e0b"
          accent="from-orange-400 to-amber-500"
        />
        <MetricTile
          label="Training"
          value={`${metrics.trainingCompleted}/${metrics.trainingTotal}`}
          icon={GraduationCap}
          trend={metrics.trainingTotal === 0 ? 'No modules yet' : `${metrics.trainingCompleted} completed`}
          sparkData={trainingSpark}
          sparkColor="#06b6d4"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <DashboardCard accent="teal" padding="lg" className="lg:col-span-9">
          <CardHeader title="Today at a glance" subtitle={formatTodayLong()} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              to="/dashboard/attendance"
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
            </Link>
            <Link
              to="/dashboard/training"
              className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 hover:border-teal-200 dark:hover:border-teal-800 transition-colors"
            >
              <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Training</div>
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <GraduationCap className="w-4 h-4" />
                {metrics.trainingTotal === 0
                  ? 'No modules yet'
                  : `${metrics.trainingCompleted}/${metrics.trainingTotal} completed`}
              </div>
            </Link>
            <div className="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
              <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Tasks</div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                {metrics.unreadTasks === 0 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-teal-500" />
                    All caught up
                  </>
                ) : (
                  <>
                    <ClipboardList className="w-4 h-4 text-amber-500" />
                    {metrics.unreadTasks} unread
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-500">30-day attendance heatmap</span>
              <Link to="/dashboard/attendance" className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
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
                    title={`${label}${isChecked ? ` - ${recorded ?? attendance.checkInTime}` : ''}`}
                    className={`heatmap-cell text-[9px] font-medium ${
                      isFuture
                        ? 'heatmap-future'
                        : isChecked
                          ? 'heatmap-checked'
                          : 'heatmap-empty'
                    } ${isToday ? 'ring-2 ring-teal-400 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
                  >
                    <span>{label.split(' ')[1]}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </DashboardCard>

        <DashboardCard accent="orange" padding="sm" className="lg:col-span-3 flex flex-col items-center justify-center">
          <CardHeader title="Weekly completion" subtitle="Pod performance index" className="w-full !mb-2" />
          <ProgressRing
            size={96}
            value={rate}
            label="Attendance streak"
            sublabel={attendance.firstCheckInDate ? attendanceRateLabel(attendance) : 'Check in to begin'}
          />
        </DashboardCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DashboardCard accent="violet">
          <CardHeader
            title="Your tasks"
            subtitle={`${tasks.length} assigned - ${metrics.unreadTasks} unread`}
            action={(
              <Link to="/dashboard/tasks" className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
                All tasks <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          />
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400/20 to-emerald-400/10 flex items-center justify-center mb-3">
                <Sparkles className="w-7 h-7 text-teal-500" />
              </div>
              <p className="font-display font-semibold text-slate-700 dark:text-slate-300">You&apos;re all caught up</p>
              <p className="text-xs text-slate-400 mt-1">No pending assignments</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => {
                const org = getOrgByName(task.project)
                const isComplete = task.status === 'approved' || task.status === 'submitted'
                const canSubmit = canSubmitTask(task.status)
                return (
                  <div
                    key={task.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => !task.read && markTaskRead(task.id)}
                    onKeyDown={(e) => e.key === 'Enter' && !task.read && markTaskRead(task.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                      isComplete
                        ? 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 opacity-80'
                        : 'border-slate-100 dark:border-slate-800 hover:border-teal-200 dark:hover:border-teal-800 bg-white/50 dark:bg-slate-900/30'
                    } ${isTaskUnread(task) ? 'ring-1 ring-teal-200/60 dark:ring-teal-800/40' : ''}`}
                    style={{ borderLeftWidth: 3, borderLeftColor: org?.color ?? '#48c9b0' }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {isTaskUnread(task) && (
                          <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" title="Unread" />
                        )}
                        <p className={`text-sm font-semibold truncate ${task.status === 'approved' ? 'text-slate-500 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                          {task.title}
                        </p>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                          {taskStatusLabel(task.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs font-medium" style={{ color: org?.color ?? '#64748b' }}>
                          {task.project}
                        </span>
                        {task.due && <span className="text-xs text-slate-400">- Due {task.due}</span>}
                        <span className="text-xs text-slate-400 capitalize">- {task.priority}</span>
                      </div>
                    </div>
                    {canSubmit && (
                      <Link
                        to="/dashboard/tasks"
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0 flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg gradient-btn"
                      >
                        Turn in
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </DashboardCard>

        <DashboardCard accent="teal">
          <CardHeader
            title="Up next - Meetings"
            action={(
              <Link to="/dashboard/meetings" className="text-xs font-medium text-teal-600 hover:text-teal-700 flex items-center gap-0.5">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          />
          {upcomingMeetings.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center mb-3">
                <Calendar className="w-7 h-7 text-teal-500" />
              </div>
              <p className="font-display font-semibold text-slate-700 dark:text-slate-300">No upcoming meetings</p>
              <p className="text-xs text-slate-400 mt-1">New meetings will appear here once scheduled.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {upcomingMeetings.map((meeting, index) => (
                <div
                  key={meeting.id}
                  className="flex items-center gap-3 py-3 px-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-xs font-bold text-teal-700 dark:text-teal-400 shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{meeting.title}</div>
                    <div className="text-xs text-slate-400">{meeting.date} - {meeting.time}</div>
                  </div>
                  {meeting.meetLink ? (
                    <a
                      href={meeting.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700 shrink-0 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-900/20"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </DashboardCard>
      </div>
    </div>
  )
}
