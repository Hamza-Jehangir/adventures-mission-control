import type { InternRecord } from '../data/interns'
import type { TaskItem } from '../data/projects'
import { getLastNDaysIncludingToday, getLastSevenDaysIncludingToday } from './dates'

const RED_FLAG_WINDOW_DAYS = 10

export function internAttendanceRate(intern: InternRecord): number {
  const columns = getLastSevenDaysIncludingToday()
  const present = columns.filter(({ dateKey }) => !!intern.history[dateKey]).length
  return Math.round((present / columns.length) * 100)
}

export function internPresentDays(intern: InternRecord, days = RED_FLAG_WINDOW_DAYS): number {
  const columns = getLastNDaysIncludingToday(days)
  return columns.filter(({ dateKey }) => !!intern.history[dateKey]).length
}

export function internTaskStats(name: string, tasks: TaskItem[]) {
  const mine = tasks.filter((t) => t.assignee === name)
  const done = mine.filter((t) => t.status === 'approved' || t.status === 'submitted').length
  return { assigned: mine.length, done }
}

/** Red flag: ≤1 day present in last 10 days AND zero task progress — only when attendance is tracked. */
export function internHasRedFlag(intern: InternRecord, tasks: TaskItem[]): boolean {
  const hasTrackedAttendance = Object.keys(intern.history).length > 0
  if (!hasTrackedAttendance) return false

  const presentDays = internPresentDays(intern, RED_FLAG_WINDOW_DAYS)
  const stats = internTaskStats(intern.name, tasks)
  const lowAttendance = presentDays <= 1
  const noPerformance = stats.assigned > 0 && stats.done === 0

  return lowAttendance && noPerformance
}

export function countRedFlags(interns: InternRecord[], tasks: TaskItem[]): number {
  return interns.filter((intern) => internHasRedFlag(intern, tasks)).length
}

export function isAtRisk(intern: InternRecord, tasks: TaskItem[]): boolean {
  const hasTrackedAttendance = Object.keys(intern.history).length > 0
  if (!hasTrackedAttendance) return false

  const trackedDays = Object.keys(intern.history).length
  if (trackedDays < 3) return false

  const presentDays = internPresentDays(intern, RED_FLAG_WINDOW_DAYS)
  const mine = tasks.filter((t) => t.assignee === intern.name)
  const revisions = mine.filter((t) => t.status === 'needs_revision').length
  const notStarted = mine.filter((t) => t.status === 'not_started').length
  const stats = internTaskStats(intern.name, tasks)

  return (
    presentDays <= 1 ||
    revisions >= 2 ||
    (notStarted >= 2 && stats.assigned >= 3) ||
    (stats.assigned > 0 && stats.done / stats.assigned < 0.2)
  )
}
