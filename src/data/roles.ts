export const APP_ROLES = [
  'Super Admin',
  'Admin',
  'Team Member',
  'Management Trainee',
] as const

export type AppRole = (typeof APP_ROLES)[number]

export const INTERN_DEPARTMENTS = [
  'BD',
  'Ops',
  'Web Dev',
  'Automations',
  'Finance',
  'Social Media',
] as const

export type InternDepartment = (typeof INTERN_DEPARTMENTS)[number]

export interface PersonEntry {
  id: string
  name: string
  kind: 'admin' | 'intern'
  email?: string
  role: AppRole
  department: InternDepartment | null
}

export function defaultRoleForKind(kind: PersonEntry['kind']): AppRole {
  return kind === 'admin' ? 'Super Admin' : 'Management Trainee'
}

export function roleLabelShort(role: AppRole): string {
  return role
}
