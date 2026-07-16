import type { AttendanceState } from './storage'
import { toDateKey } from './dates'

/** Admin self check-in only — intentionally local (not synced to Supabase). */

const ADMIN_ATTENDANCE_KEY = 'av-admin-attendance-v1'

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

export function loadAllAdminAttendance(): Record<string, AttendanceState> {
  try {
    const raw = localStorage.getItem(ADMIN_ATTENDANCE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, AttendanceState>
    const normalized: Record<string, AttendanceState> = {}
    for (const [email, state] of Object.entries(parsed)) {
      if (email === 'kashif@adventures.studio') continue
      normalized[email] = normalizeForToday(state)
    }
    localStorage.setItem(ADMIN_ATTENDANCE_KEY, JSON.stringify(normalized))
    return normalized
  } catch {
    return {}
  }
}

export function saveAllAdminAttendance(map: Record<string, AttendanceState>) {
  localStorage.setItem(ADMIN_ATTENDANCE_KEY, JSON.stringify(map))
}

export function getAdminAttendance(map: Record<string, AttendanceState>, email: string): AttendanceState {
  const normalized = email.trim().toLowerCase()
  return normalizeForToday(map[normalized] ?? emptyAttendance())
}

export function adminCheckInRecord(_email: string, prev: AttendanceState): AttendanceState {
  const now = new Date()
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const dateKey = toDateKey(now)
  return {
    checkedIn: true,
    checkInTime: time,
    history: { ...prev.history, [dateKey]: time },
    firstCheckInDate: prev.firstCheckInDate ?? dateKey,
  }
}
