/**
 * Activity ledger types + optimistic ID factory.
 * `loadLedger` / `saveLedger` are legacy localStorage helpers — AppDataContext uses Supabase `activity_ledger`.
 */
export interface LedgerEntry {
  id: string
  timestamp: string
  actor: string
  actorRole: string
  action: string
  category: 'check-in' | 'task' | 'training' | 'meeting' | 'project' | 'role' | 'attendance' | 'certificate' | 'knowledge' | 'other'
  detail: string
}

const LEDGER_KEY = 'av-activity-ledger-v1'

export function loadLedger(): LedgerEntry[] {
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    if (!raw) return []
    return JSON.parse(raw) as LedgerEntry[]
  } catch {
    return []
  }
}

export function saveLedger(entries: LedgerEntry[]) {
  localStorage.setItem(LEDGER_KEY, JSON.stringify(entries.slice(0, 200)))
}

export function createLedgerEntry(
  partial: Omit<LedgerEntry, 'id' | 'timestamp'>,
): LedgerEntry {
  return {
    ...partial,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  }
}
