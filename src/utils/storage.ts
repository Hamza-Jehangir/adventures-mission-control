import { toDateKey, getToday } from './dates'

/**
 * Trainee-side local persistence.
 * - `av-attendance-v2`: offline cache for check-in UI (also synced to Supabase `attendance`).
 * - `av-daily-progress`: offline cache for daily goal state (also synced to Supabase `daily_progress` when configured).
 */

export interface AttendanceState {
  checkedIn: boolean
  checkInTime: string | null
  history: Record<string, string>
  firstCheckInDate: string | null
}

export interface DailyProgress {
  dateKey: string
  checkedIn: boolean
  taskSubmitted: boolean
  confettiShown: boolean
}

const ATTENDANCE_KEY = 'av-attendance-v2'
const DAILY_KEY = 'av-daily-progress'

export function loadAttendance(): AttendanceState {
  try {
    const raw = localStorage.getItem(ATTENDANCE_KEY)
    if (!raw) return emptyAttendance()
    const parsed = JSON.parse(raw) as AttendanceState
    return normalizeForToday(parsed)
  } catch {
    return emptyAttendance()
  }
}

export function saveAttendance(state: AttendanceState) {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(state))
}

export function loadDailyProgress(): DailyProgress {
  try {
    const raw = localStorage.getItem(DAILY_KEY)
    const todayKey = toDateKey(new Date())
    if (!raw) return freshDaily(todayKey)
    const parsed = JSON.parse(raw) as DailyProgress
    if (parsed.dateKey !== todayKey) return freshDaily(todayKey)
    return parsed
  } catch {
    return freshDaily(toDateKey(new Date()))
  }
}

export function saveDailyProgress(progress: DailyProgress) {
  localStorage.setItem(DAILY_KEY, JSON.stringify(progress))
}

function emptyAttendance(): AttendanceState {
  return { checkedIn: false, checkInTime: null, history: {}, firstCheckInDate: null }
}

function normalizeForToday(stored: AttendanceState): AttendanceState {
  const todayKey = toDateKey(new Date())
  const timeToday = stored.history[todayKey] ?? null
  return {
    ...stored,
    checkedIn: !!timeToday,
    checkInTime: timeToday,
  }
}

function freshDaily(dateKey: string): DailyProgress {
  return { dateKey, checkedIn: false, taskSubmitted: false, confettiShown: false }
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setHours(0, 0, 0, 0)
  return date
}

export function daysSinceFirstCheckIn(firstKey: string): number {
  const start = parseDateKey(firstKey)
  const today = getToday()
  const diff = today.getTime() - start.getTime()
  return Math.floor(diff / 86400000) + 1
}
