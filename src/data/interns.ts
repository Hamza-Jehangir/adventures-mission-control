export interface InternRecord {
  id: string
  name: string
  initials: string
  email?: string
  userId?: string
  history: Record<string, string>
}

const INTERN_NAMES = Array.from({ length: 24 }, (_, index) =>
  `Trainee ${String(index + 1).padStart(2, '0')}`,
)

function toInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

export function createDefaultInternRoster(): InternRecord[] {
  return INTERN_NAMES.map((name, i) => ({
    id: `trainee-${i + 1}`,
    name,
    initials: toInitials(name),
    history: {},
  }))
}

export function getInternById(roster: InternRecord[], id: string): InternRecord | undefined {
  return roster.find((i) => i.id === id)
}
