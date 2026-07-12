import { useMemo } from 'react'
import { CheckCircle2, Clock, Users } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData, getAdminAttendance } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { getAttendanceDateRange, formatTodayShort, getInternAttendanceColumns } from '../utils/dates'
import { DashboardCard } from '../components/ui/DashboardCard'
import { attendanceDaysLoggedLabel } from '../utils/metrics'
import { ProgressRing } from '../components/ui/ProgressRing'
import type { InternRecord } from '../data/interns'

function AttendanceDot({
  present, title, onClick,
}: { present: boolean; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} title={title} className="p-0.5 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-400/50 hover:scale-110 transition-transform">
      <span className={`inline-block w-4 h-4 rounded-full border-2 ${present ? 'bg-teal-500 border-teal-500' : 'bg-transparent border-slate-300 dark:border-slate-600'}`} />
    </button>
  )
}

function InternAttendanceRow({
  intern, columns, onToggleDate,
}: {
  intern: InternRecord
  columns: ReturnType<typeof getInternAttendanceColumns>
  onToggleDate: (dateKey: string) => void
}) {
  return (
    <div className="flex items-center gap-4 py-2.5 px-3 rounded-xl hover:bg-slate-50/80 dark:hover:bg-slate-900/30 border-b border-slate-100/80 dark:border-slate-800/60 last:border-0">
      <div className="w-[160px] shrink-0 text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{intern.name}</div>
      <div className="flex items-center gap-3 flex-1">
        {columns.map(({ dateKey, fullLabel }) => {
          const present = !!intern.history[dateKey]
          return (
            <div key={dateKey} className="w-10 flex justify-center">
              <AttendanceDot
                present={present}
                title={`${fullLabel}: ${present ? 'Present — click to mark absent' : 'Absent — click to mark present'}`}
                onClick={() => onToggleDate(dateKey)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AdminAttendancePage() {
  const {
    adminAttendanceByEmail, adminCheckIn,
    internRoster, setInternAttendanceForDate,
    checkedInInternCount, noCheckInsCount,
  } = useAppData()
  const { user } = useAuth()
  const email = user?.email ?? ''
  const attendance = useMemo(() => getAdminAttendance(adminAttendanceByEmail, email), [adminAttendanceByEmail, email])
  const dateRange = getAttendanceDateRange(30)
  const weekColumns = getInternAttendanceColumns()
  const totalInterns = internRoster.length
  const activePercent = totalInterns > 0 ? Math.round((checkedInInternCount / totalInterns) * 100) : 0

  return (
    <div className="space-y-5">
      <PageHeader title="Attendance" subtitle="Your check-in, intern roster, and lead overrides." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DashboardCard accent="teal" padding="lg" className="lg:col-span-2 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-slate-400 mb-1">Today · {formatTodayShort()}</p>
            <p className="font-display text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white">
              {attendance.checkedIn && attendance.checkInTime ? `Checked in ${attendance.checkInTime}` : 'Not checked in yet'}
            </p>
            {attendance.firstCheckInDate && <p className="text-xs text-slate-500 mt-2">{attendanceDaysLoggedLabel(attendance)}</p>}
          </div>
          {!attendance.checkedIn ? (
            <button type="button" onClick={() => adminCheckIn(email)} className="flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-slate-900 rounded-xl gradient-btn">
              <CheckCircle2 className="w-4 h-4" /> Check in
            </button>
          ) : (
            <div className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-teal-700 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400 rounded-xl border border-teal-200/50">
              <CheckCircle2 className="w-4 h-4" /> Checked in {attendance.checkInTime}
            </div>
          )}
        </DashboardCard>

        <DashboardCard accent="orange" padding="lg" className="flex flex-col items-center justify-center text-center">
          <ProgressRing size={96} value={activePercent} />
          <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Workforce active</p>
          <p className="mt-1 text-xs font-medium text-slate-500">{noCheckInsCount}/{totalInterns} absent</p>
        </DashboardCard>
      </div>

      <DashboardCard accent="violet" padding="lg">
        <div className="flex items-center gap-2 mb-5">
          <Clock className="w-4 h-4 text-orange-400" />
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">My recent attendance</h3>
          <span className="ml-auto text-xs text-slate-400">Admin only · not counted in intern metrics</span>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2">
          {dateRange.map(({ label, fullLabel, dateKey, isToday, isFuture }) => {
            const beforeStart = attendance.firstCheckInDate && dateKey < attendance.firstCheckInDate
            const recorded = attendance.history[dateKey]
            const isChecked = !!recorded || (isToday && attendance.checkedIn)
            const display = isFuture || beforeStart ? '—' : isChecked ? (recorded ?? attendance.checkInTime ?? '✓') : '—'
            return (
              <div key={dateKey} title={`${fullLabel}: ${display}`} className={`heatmap-cell py-2 px-1 ${isFuture || beforeStart ? 'heatmap-future' : isChecked ? 'heatmap-checked' : 'heatmap-empty'} ${isToday ? 'ring-2 ring-violet-400 ring-offset-2 dark:ring-offset-slate-900' : ''}`}>
                <span className="font-semibold opacity-70">{label.split(' ')[0]}</span>
                <span className="font-bold">{label.split(' ')[1]}</span>
              </div>
            )
          })}
        </div>
      </DashboardCard>

      <DashboardCard accent="teal" padding="lg" className="overflow-x-auto">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-4 h-4 text-teal-500" />
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Trainee attendance</h3>
          <span className="ml-auto text-xs text-slate-400">Click any circle to toggle present / absent</span>
        </div>
        <div className="min-w-[560px]">
          <div className="flex items-end gap-4 pb-2 px-3 border-b border-slate-200 dark:border-slate-700 mb-1">
            <div className="w-[160px] shrink-0" />
            <div className="flex items-center gap-3 flex-1">
              {weekColumns.map(({ label, dateKey, isToday }) => (
                <div key={dateKey} className="w-10 shrink-0 text-center">
                  <span className={`text-[9px] font-bold block ${isToday ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`}>{isToday ? 'Today' : label.split(' ')[1]}</span>
                  <span className="text-[8px] text-slate-400 block">{label.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>
          {internRoster.map((intern) => (
            <InternAttendanceRow
              key={intern.id}
              intern={intern}
              columns={weekColumns}
              onToggleDate={(dateKey) => setInternAttendanceForDate(intern.id, dateKey)}
            />
          ))}
        </div>
      </DashboardCard>
    </div>
  )
}
