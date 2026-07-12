import { useState } from 'react'
import { ClipboardList } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { TASK_STATUS_GROUPS, taskStatusLabel, getOrgByName, type TaskItem } from '../data/projects'
import { AdminTaskReviewPanel } from '../components/tasks/AdminTaskReviewPanel'

const statusStyles: Record<string, string> = {
  not_started: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  in_progress: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  submitted: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  needs_revision: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  approved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
}

export function AdminTaskStatusPage() {
  const { adminAllTasks, reviewTaskStatus } = useAppData()
  const [reviewTask, setReviewTask] = useState<TaskItem | null>(null)

  const byStatus = TASK_STATUS_GROUPS.map((g) => ({
    ...g,
    tasks: adminAllTasks.filter((t) => t.status === g.key),
  }))

  return (
    <div className="space-y-5">
      <PageHeader title="Task Status" subtitle="Overview of all tasks across trainees and team members." />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {byStatus.map(({ key, label, color, tasks }) => (
          <div key={key} className="dashboard-card p-4 text-center">
            <div className="w-2 h-2 rounded-full mx-auto mb-2" style={{ backgroundColor: color }} />
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</div>
            <div className="font-display text-2xl font-bold mt-1" style={{ color }}>{tasks.length}</div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {byStatus.map(({ key, label, color, tasks }) => (
          <div key={key} className="dashboard-card overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100 dark:border-slate-800" style={{ borderLeftWidth: 4, borderLeftColor: color }}>
              <ClipboardList className="w-4 h-4" style={{ color }} />
              <h3 className="font-display font-semibold text-slate-900 dark:text-white">{label}</h3>
              <span className="text-xs text-slate-400">({tasks.length})</span>
            </div>
            {tasks.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-400 italic">No tasks in this status</p>
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {tasks.map((task) => {
                  const org = getOrgByName(task.project)
                  const isReviewable = task.status === 'submitted'
                  const Wrapper = isReviewable ? 'button' : 'div'
                  return (
                    <Wrapper
                      key={task.id}
                      type={isReviewable ? 'button' : undefined}
                      onClick={isReviewable ? () => setReviewTask(task) : undefined}
                      className={`w-full flex items-center gap-4 px-5 py-3.5 text-left ${
                        isReviewable
                          ? 'hover:bg-violet-50/60 dark:hover:bg-violet-900/10 cursor-pointer transition-colors'
                          : 'hover:bg-slate-50/50 dark:hover:bg-slate-900/20'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{task.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {task.assignee} · <span style={{ color: org?.color }}>{task.project}</span>
                          {isReviewable && <span className="text-violet-500 ml-2">· Click to review</span>}
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusStyles[task.status]}`}>
                        {taskStatusLabel(task.status)}
                      </span>
                    </Wrapper>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <AdminTaskReviewPanel
        task={reviewTask}
        onClose={() => setReviewTask(null)}
        onReview={reviewTaskStatus}
      />
    </div>
  )
}
