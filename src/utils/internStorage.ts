import { createDefaultInternRoster, type InternRecord } from '../data/interns'
import { toDateKey } from './dates'

const ROSTER_KEY = 'av-intern-roster-v1'

export function loadInternRoster(): InternRecord[] {
  try {
    const raw = localStorage.getItem(ROSTER_KEY)
    if (!raw) return createDefaultInternRoster()
    return JSON.parse(raw) as InternRecord[]
  } catch {
    return createDefaultInternRoster()
  }
}

export function saveInternRoster(roster: InternRecord[]) {
  localStorage.setItem(ROSTER_KEY, JSON.stringify(roster))
}

export function isInternPresentToday(intern: InternRecord): boolean {
  const todayKey = toDateKey(new Date())
  return !!intern.history[todayKey]
}

export function countPresentToday(roster: InternRecord[]): number {
  return roster.filter(isInternPresentToday).length
}
