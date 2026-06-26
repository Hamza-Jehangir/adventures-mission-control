import {
  Activity, CheckCircle2, ClipboardList, GraduationCap, Video, FolderKanban, Shield, Award, BookOpen,
} from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import type { LedgerEntry } from '../utils/ledger'

const categoryConfig: Record<LedgerEntry['category'], { icon: typeof Activity; color: string }> = {
  'check-in': { icon: CheckCircle2, color: '#14b8a6' },
  task: { icon: ClipboardList, color: '#8b5cf6' },
  training: { icon: GraduationCap, color: '#f59e0b' },
  meeting: { icon: Video, color: '#3b82f6' },
  project: { icon: FolderKanban, color: '#f97316' },
  role: { icon: Shield, color: '#6366f1' },
  attendance: { icon: CheckCircle2, color: '#10b981' },
  certificate: { icon: Award, color: '#eab308' },
  knowledge: { icon: BookOpen, color: '#06b6d4' },
  other: { icon: Activity, color: '#64748b' },
}

export function AdminLedgerPage() {
  const { activityLedger } = useAppData()

  return (
    <div className="space-y-5">
      <PageHeader title="Ledger" subtitle="Activity log across the entire platform." />

      {activityLedger.length === 0 ? (
        <div className="dashboard-card p-12 text-center">
          <Activity className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No activity recorded yet. Actions will appear here as they happen.</p>
        </div>
      ) : (
        <div className="dashboard-card divide-y divide-slate-100 dark:divide-slate-800/60">
          {activityLedger.map((entry) => {
            const cfg = categoryConfig[entry.category]
            const Icon = cfg.icon
            return (
              <div key={entry.id} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${cfg.color}18` }}>
                  <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{entry.action}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {entry.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5 truncate">{entry.detail}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {entry.actor} · {entry.actorRole} · {new Date(entry.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
