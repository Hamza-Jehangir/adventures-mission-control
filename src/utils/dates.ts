export function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function getToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export interface AttendanceDateEntry {
  label: string
  fullLabel: string
  dateKey: string
  isToday: boolean
  isFuture: boolean
}

/** Rolling 30-day window ending today — updates automatically each day. */
export function getAttendanceDateRange(days = 30): AttendanceDateEntry[] {
  const today = getToday()
  const todayKey = toDateKey(today)

  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (days - 1 - i))
    const dateKey = toDateKey(d)
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullLabel: d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      dateKey,
      isToday: dateKey === todayKey,
      isFuture: d > today,
    }
  })
}

export function formatTodayLong(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function formatTodayShort(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}

/** The 7 calendar days immediately before today (excludes today). */
export function getPastSevenDays(): AttendanceDateEntry[] {
  const today = getToday()
  const todayKey = toDateKey(today)

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (7 - i))
    const dateKey = toDateKey(d)
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullLabel: d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      dateKey,
      isToday: dateKey === todayKey,
      isFuture: false,
    }
  })
}

/** Last 7 calendar days including today (7 columns). */
export function getLastSevenDaysIncludingToday(): AttendanceDateEntry[] {
  const today = getToday()
  const todayKey = toDateKey(today)

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (6 - i))
    const dateKey = toDateKey(d)
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullLabel: d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      dateKey,
      isToday: dateKey === todayKey,
      isFuture: false,
    }
  })
}

/** Last N calendar days including today. */
export function getLastNDaysIncludingToday(days: number): AttendanceDateEntry[] {
  const today = getToday()
  const todayKey = toDateKey(today)

  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (days - 1 - i))
    const dateKey = toDateKey(d)
    return {
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullLabel: d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      dateKey,
      isToday: dateKey === todayKey,
      isFuture: false,
    }
  })
}

/** Seven days before today plus today — for intern attendance grid. */
export function getInternAttendanceColumns(): AttendanceDateEntry[] {
  const past = getPastSevenDays()
  const today = getToday()
  const todayKey = toDateKey(today)
  return [
    ...past,
    {
      label: today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullLabel: `Today · ${today.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`,
      dateKey: todayKey,
      isToday: true,
      isFuture: false,
    },
  ]
}
