export interface InternRecord {
  id: string
  name: string
  initials: string
  email?: string
  userId?: string
  history: Record<string, string>
}

const INTERN_NAMES = [
  'Hamza Faheem',
  'Ali Hassan',
  'Sara Khan',
  'Ahmed Raza',
  'Fatima Noor',
  'Usman Malik',
  'Ayesha Siddiqui',
  'Bilal Ahmed',
  'Zainab Shah',
  'Hassan Ali',
  'Maryam Qureshi',
  'Omar Farooq',
  'Hira Abbas',
  'Danish Iqbal',
  'Sana Tariq',
  'Fahad Sheikh',
  'Nida Rahman',
  'Imran Butt',
  'Rabia Akhtar',
  'Saad Mahmood',
  'Amna Javed',
  'Tariq Hussain',
  'Laiba Mirza',
  'Waleed Chaudhry',
]

function toInitials(name: string): string {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
}

export function createDefaultInternRoster(): InternRecord[] {
  return INTERN_NAMES.map((name, i) => ({
    id: i === 0 ? 'hamza' : `intern-${i + 1}`,
    name,
    initials: toInitials(name),
    history: {},
  }))
}

export const HAMZA_INTERN_ID = 'hamza'

export function getInternById(roster: InternRecord[], id: string): InternRecord | undefined {
  return roster.find((i) => i.id === id)
}
