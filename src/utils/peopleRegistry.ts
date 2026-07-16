import { ADMIN_USERS } from '../data/adminConfig'
import { createDefaultInternRoster } from '../data/interns'
import type { PersonEntry, AppRole, InternDepartment } from '../data/roles'
import { defaultRoleForKind } from '../data/roles'

/**
 * In-memory people registry helpers used by AppDataContext.
 * `loadPeopleRegistry` / `savePeopleRegistry` are legacy localStorage fallbacks — hydration uses Supabase.
 */

const PEOPLE_KEY = 'av-people-registry-v1'

export function buildDefaultPeopleRegistry(): PersonEntry[] {
  const admins: PersonEntry[] = ADMIN_USERS.map((a) => ({
    id: `admin-${a.email}`,
    name: a.name,
    kind: 'admin',
    email: a.email,
    role: 'Super Admin',
    department: null,
  }))

  const interns: PersonEntry[] = createDefaultInternRoster().map((intern) => ({
    id: intern.id,
    name: intern.name,
    kind: 'intern',
    role: 'Management Trainee',
    department: null,
  }))

  return [...admins, ...interns]
}

export function loadPeopleRegistry(): PersonEntry[] {
  try {
    const raw = localStorage.getItem(PEOPLE_KEY)
    if (!raw) return buildDefaultPeopleRegistry()
    const stored = JSON.parse(raw) as PersonEntry[]
    const defaults = buildDefaultPeopleRegistry()
    return defaults.map((def) => {
      const saved = stored.find((p) => p.id === def.id)
      return saved ? { ...def, role: saved.role, department: saved.department } : def
    })
  } catch {
    return buildDefaultPeopleRegistry()
  }
}

export function savePeopleRegistry(people: PersonEntry[]) {
  localStorage.setItem(PEOPLE_KEY, JSON.stringify(people))
}

export function getPersonRole(people: PersonEntry[], id: string): AppRole | undefined {
  return people.find((p) => p.id === id)?.role
}

export function getPersonByEmail(people: PersonEntry[], email: string): PersonEntry | undefined {
  const key = email.trim().toLowerCase()
  return people.find((p) => p.email?.toLowerCase() === key)
}

export function updatePersonRole(people: PersonEntry[], id: string, role: AppRole): PersonEntry[] {
  return people.map((p) => (p.id === id ? { ...p, role } : p))
}

export function updatePersonDepartment(
  people: PersonEntry[],
  id: string,
  department: InternDepartment | null,
): PersonEntry[] {
  return people.map((p) => (p.id === id ? { ...p, department } : p))
}

export function mergePersonDefaults(existing: PersonEntry[]): PersonEntry[] {
  const defaults = buildDefaultPeopleRegistry()
  return defaults.map((def) => {
    const prev = existing.find((p) => p.id === def.id)
    if (!prev) return def
    return {
      ...def,
      role: prev.role ?? defaultRoleForKind(def.kind),
      department: prev.department ?? null,
    }
  })
}
