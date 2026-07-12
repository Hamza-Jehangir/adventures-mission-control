import { useMemo, useState } from 'react'
import { Users, X, Flag, ClipboardList, CalendarCheck } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { internAttendanceRate, internTaskStats, internHasRedFlag } from '../utils/internStats'

export function AdminInternsPage() {
  const { internRoster, peopleRegistry, adminAllTasks } = useAppData()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedIntern = internRoster.find((i) => i.id === selectedId)
  const selectedPerson = peopleRegistry.find((p) => p.id === selectedId)

  const panelStats = useMemo(() => {
    if (!selectedIntern) return null
    const rate = internAttendanceRate(selectedIntern)
    const tasks = internTaskStats(selectedIntern.name, adminAllTasks)
    const redFlag = internHasRedFlag(selectedIntern, adminAllTasks)
    return { rate, tasks, redFlag }
  }, [selectedIntern, adminAllTasks])

  return (
    <div className="relative">
      <PageHeader title="Interns" subtitle="Browse the cohort and inspect individual profiles." />

      {internRoster.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No interns found</h3>
          <p className="text-sm text-slate-500 max-w-sm">When users sign up and are approved as interns, they will appear here in the cohort roster.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {internRoster.map((intern) => {
          const person = peopleRegistry.find((p) => p.id === intern.id)
          const redFlag = internHasRedFlag(intern, adminAllTasks)
          return (
            <button
              key={intern.id}
              type="button"
              onClick={() => setSelectedId(intern.id)}
              className={`dashboard-card p-4 text-left hover:shadow-lg transition-all hover:border-teal-300 ${
                selectedId === intern.id ? 'ring-2 ring-teal-400 border-teal-300' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-xs font-bold text-white">
                  {intern.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{intern.name}</p>
                  <p className="text-xs text-slate-400">{person?.department ?? 'Unassigned'} · {person?.role ?? 'Management Trainee'}</p>
                </div>
                {redFlag && <Flag className="w-4 h-4 text-red-500 shrink-0" />}
              </div>
            </button>
          )
        })}
        </div>
      )}

      {selectedIntern && panelStats && (
        <>
          <div className="fixed inset-0 bg-black/30 dark:bg-black/50 z-40" onClick={() => setSelectedId(null)} aria-hidden="true" />
          <aside className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-[#111820] border-l border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-sm font-bold text-white">
                  {selectedIntern.initials}
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">{selectedIntern.name}</h2>
                  <p className="text-xs text-slate-400">{selectedPerson?.role ?? 'Management Trainee'}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {[
                { label: 'Department', value: selectedPerson?.department ?? 'Not assigned', icon: Users },
                { label: 'Attendance', value: `${panelStats.rate}%`, icon: CalendarCheck },
                { label: 'Tasks', value: `${panelStats.tasks.done} done · ${panelStats.tasks.assigned} assigned`, icon: ClipboardList },
                { label: 'Red flag', value: panelStats.redFlag ? 'Yes' : 'No', icon: Flag, alert: panelStats.redFlag },
              ].map(({ label, value, icon: Icon, alert }) => (
                <div key={label} className={`p-4 rounded-xl border ${alert ? 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-900/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className={`w-4 h-4 ${alert ? 'text-red-500' : 'text-teal-500'}`} />
                    <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</span>
                  </div>
                  <p className={`text-sm font-semibold ${alert ? 'text-red-700 dark:text-red-400' : 'text-slate-800 dark:text-slate-200'}`}>{value}</p>
                </div>
              ))}
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
