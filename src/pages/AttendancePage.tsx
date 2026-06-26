import { CheckCircle2, Clock } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { getAttendanceDateRange, formatTodayShort } from '../utils/dates'
import { DashboardCard } from '../components/ui/DashboardCard'
import { attendanceRate, attendanceDaysLoggedLabel } from '../utils/metrics'
import { ProgressRing } from '../components/ui/ProgressRing'

export function AttendancePage() {
  const { attendance, checkIn } = useAppData()
  const dateRange = getAttendanceDateRange(30)
  const rate = attendanceRate(attendance)

  return (
    <div className="space-y-5">
      <PageHeader title="Attendance" subtitle="Daily check-in, heatmap, lead overrides." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DashboardCard accent="teal" padding="lg" className="lg:col-span-2 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-slate-400 mb-1">Today · {formatTodayShort()}</p>
            <p className="font-display text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white">
              {attendance.checkedIn && attendance.checkInTime
                ? `Checked in ${attendance.checkInTime}`
                : 'Not checked in yet'}
            </p>
            {attendance.firstCheckInDate && (
              <p className="text-xs text-slate-500 mt-2">{attendanceDaysLoggedLabel(attendance)}</p>
            )}
          </div>
          {!attendance.checkedIn ? (
            <button
              type="button"
              onClick={checkIn}
              className="flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-slate-900 rounded-xl gradient-btn"
            >
              <CheckCircle2 className="w-4 h-4" />
              Check in
            </button>
          ) : (
            <div className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-teal-700 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400 rounded-xl border border-teal-200/50 dark:border-teal-800/50">
              <CheckCircle2 className="w-4 h-4" />
              Checked in {attendance.checkInTime}
            </div>
          )}
        </DashboardCard>

        <DashboardCard accent="orange" padding="lg" className="flex flex-col items-center justify-center">
          <ProgressRing
            value={rate}
            label="Attendance"
            sublabel={attendanceDaysLoggedLabel(attendance)}
          />
        </DashboardCard>
      </div>

      <DashboardCard accent="violet" padding="lg">
        <div className="flex items-center gap-2 mb-5">
          <Clock className="w-4 h-4 text-orange-400" />
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">My recent attendance</h3>
          <span className="ml-auto text-xs text-slate-400">Rolling 30 days · updates daily</span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2">
          {dateRange.map(({ label, fullLabel, dateKey, isToday, isFuture }) => {
            const beforeStart = attendance.firstCheckInDate && dateKey < attendance.firstCheckInDate
            const recorded = attendance.history[dateKey]
            const isChecked = !!recorded || (isToday && attendance.checkedIn)
            const display = isFuture || beforeStart ? '—' : isChecked ? (recorded ?? attendance.checkInTime ?? '✓') : '—'

            return (
              <div
                key={dateKey}
                title={`${fullLabel}: ${display}`}
                className={`heatmap-cell py-2 px-1 ${
                  isFuture || beforeStart
                    ? 'heatmap-future'
                    : isChecked
                      ? 'heatmap-checked'
                      : 'heatmap-empty'
                } ${isToday ? 'ring-2 ring-teal-400 ring-offset-2 dark:ring-offset-slate-900' : ''}`}
              >
                <span className="font-semibold opacity-70">{label.split(' ')[0]}</span>
                <span className="font-bold">{label.split(' ')[1]}</span>
                <span className="text-[9px] opacity-80 truncate max-w-full">{display}</span>
              </div>
            )
          })}
        </div>
      </DashboardCard>
    </div>
  )
}
