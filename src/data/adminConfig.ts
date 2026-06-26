export interface AdminProfile {
  email: string
  name: string
  initials: string
}

export const ADMIN_USERS: AdminProfile[] = [
  { email: 'kashif@adventures.studio', name: 'Kashif Ahmad', initials: 'KA' },
  { email: 'samra@adventures.studio', name: 'Samra Qazi', initials: 'SQ' },
  { email: 'rafay@adventures.studio', name: 'Abdur Rafay', initials: 'AR' },
  { email: 'sania@adventures.studio', name: 'Sania', initials: 'SA' },
]

export const TOTAL_INTERNS = 24

export const DEFAULT_ADMIN_METRICS = {
  redFlags: 0,
  pendingSignUps: 0,
  applicationsToday: 0,
}

export const PEOPLE_COUNTS = {
  superAdmins: 4,
  coordinators: 2,
  trackLeads: 3,
  trainers: 5,
  interns: 24,
  viewers: 0,
}

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase()
  return ADMIN_USERS.some((a) => a.email === normalized)
}

export function getAdminProfile(email: string): AdminProfile | null {
  const normalized = email.trim().toLowerCase()
  return ADMIN_USERS.find((a) => a.email === normalized) ?? null
}
