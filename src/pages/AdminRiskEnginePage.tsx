import { AlertTriangle, Flag, TrendingDown } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { isAtRisk, internPresentDays, internTaskStats } from '../utils/internStats'

export function AdminRiskEnginePage() {
  const { internRoster, adminAllTasks, peopleRegistry } = useAppData()

  const atRisk = internRoster.filter((intern) => isAtRisk(intern, adminAllTasks))

  return (
    <div className="space-y-5">
      <PageHeader title="Risk Engine" subtitle="Trainees flagged for low attendance, performance, or late submissions." />

      {atRisk.length === 0 ? (
        <div className="dashboard-card p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-4">
            <TrendingDown className="w-7 h-7 text-emerald-500" />
          </div>
          <h3 className="font-display font-semibold text-slate-800 dark:text-slate-200">All clear</h3>
          <p className="text-sm text-slate-500 mt-2">No trainees currently flagged at risk.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {atRisk.map((intern) => {
            const person = peopleRegistry.find((p) => p.id === intern.id)
            const presentDays = internPresentDays(intern, 10)
            const tasks = internTaskStats(intern.name, adminAllTasks)
            const revisions = adminAllTasks.filter((t) => t.assignee === intern.name && t.status === 'needs_revision').length
            const late = adminAllTasks.filter((t) => t.assignee === intern.name && t.priority === 'high' && t.status === 'not_started').length

            return (
              <div key={intern.id} className="dashboard-card p-5 border-l-4 border-l-red-500">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display font-semibold text-slate-900 dark:text-white">{intern.name}</h3>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full">At risk</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{person?.department ?? 'Unassigned'} · {person?.role ?? 'Management Trainee'}</p>
                    <div className="flex flex-wrap gap-3 mt-3">
                      {presentDays <= 1 && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
                          <Flag className="w-3 h-3" /> Low attendance ({presentDays}/10 days)
                        </span>
                      )}
                      {revisions >= 1 && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                          <Flag className="w-3 h-3" /> {revisions} needs revision
                        </span>
                      )}
                      {late >= 2 && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 dark:text-orange-400">
                          <Flag className="w-3 h-3" /> {late} high-priority overdue
                        </span>
                      )}
                      {tasks.assigned > 0 && tasks.done / tasks.assigned < 0.3 && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          Low completion ({tasks.done}/{tasks.assigned})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
