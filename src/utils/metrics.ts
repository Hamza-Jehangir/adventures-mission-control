import { getAttendanceDateRange, getToday, toDateKey } from './dates'
import type { AttendanceState } from './storage'
import { parseDateKey } from './storage'

interface AppMetrics {
  performanceScore: number
  openTasks: number
  trainingCompleted: number
  trainingTotal: number
}

/** Last N days as 0/1 — 1 = checked in that day (from first check-in onward) */
export function buildAttendanceSparkline(
  attendance: AttendanceState,
  days = 7,
): number[] {
  const range = getAttendanceDateRange(days)
  return range.map(({ dateKey, isToday, isFuture }) => {
    if (isFuture) return 0
    if (!attendance.firstCheckInDate || dateKey < attendance.firstCheckInDate) return 0
    if (attendance.history[dateKey]) return 1
    if (isToday && attendance.checkedIn) return 1
    return 0
  })
}

export function buildPerformanceSparkline(score: number, days = 7): number[] {
  return Array(days).fill(score)
}

export function buildTasksSparkline(openTasks: number, days = 7): number[] {
  return Array(days).fill(openTasks)
}

export function buildTrainingSparkline(
  completed: number,
  total: number,
  days = 7,
): number[] {
  const ratio = total > 0 ? completed / total : 0
  return Array(days).fill(ratio)
}

/** Days checked in since first check-in (inclusive window) */
export function countCheckedDays(attendance: AttendanceState): number {
  if (!attendance.firstCheckInDate) {
    return attendance.checkedIn ? 1 : 0
  }

  const start = parseDateKey(attendance.firstCheckInDate)
  const today = getToday()
  let count = 0
  const cursor = new Date(start)

  while (cursor <= today) {
    const key = toDateKey(cursor)
    if (attendance.history[key]) count++
    else if (key === toDateKey(today) && attendance.checkedIn) count++
    cursor.setDate(cursor.getDate() + 1)
  }

  return count
}

/**
 * Attendance % from first check-in day:
 * - Never checked in → 0%
 * - First check-in → 100% (1 of 1 days)
 * - Miss a day after → decreases proportionally
 */
export function attendanceRate(attendance: AttendanceState): number {
  if (!attendance.firstCheckInDate) {
    return 0
  }

  const start = parseDateKey(attendance.firstCheckInDate)
  const today = getToday()
  if (today < start) return 0

  let totalDays = 0
  let checkedDays = 0
  const cursor = new Date(start)

  while (cursor <= today) {
    totalDays++
    const key = toDateKey(cursor)
    if (attendance.history[key]) checkedDays++
    else if (key === toDateKey(today) && attendance.checkedIn) checkedDays++
    cursor.setDate(cursor.getDate() + 1)
  }

  if (totalDays === 0) return 0
  return Math.round((checkedDays / totalDays) * 100)
}

export function attendanceDaysLoggedLabel(attendance: AttendanceState): string {
  if (!attendance.firstCheckInDate) return 'Check in to begin'
  const checked = countCheckedDays(attendance)
  const total = daysBetweenInclusive(attendance.firstCheckInDate, toDateKey(getToday()))
  return `${checked} of ${total} days logged`
}

export function attendanceRateLabel(attendance: AttendanceState): string {
  if (!attendance.firstCheckInDate) return 'Check in to start your streak'
  const rate = attendanceRate(attendance)
  const checked = countCheckedDays(attendance)
  const total = daysBetweenInclusive(attendance.firstCheckInDate, toDateKey(getToday()))
  return `${checked} of ${total} days · ${rate}%`
}

function daysBetweenInclusive(fromKey: string, toKey: string): number {
  const start = parseDateKey(fromKey)
  const end = parseDateKey(toKey)
  return Math.floor((end.getTime() - start.getTime()) / 86400000) + 1
}

export const defaultMetrics: AppMetrics = {
  performanceScore: 0,
  openTasks: 0,
  trainingCompleted: 0,
  trainingTotal: 0,
}
