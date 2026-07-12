import { useEffect, useState } from 'react'
import {
  X, Calendar, Flag, FileText, MessageSquare, File, ChevronDown, CheckCircle2, RotateCcw,
} from 'lucide-react'
import type { TaskItem } from '../../data/projects'
import { taskStatusLabel, getOrgByName } from '../../data/projects'

interface AdminTaskReviewPanelProps {
  task: TaskItem | null
  onClose: () => void
  onReview: (id: string, status: 'needs_revision' | 'approved') => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function AdminTaskReviewPanel({ task, onClose, onReview }: AdminTaskReviewPanelProps) {
  const [decision, setDecision] = useState<'needs_revision' | 'approved'>('approved')

  useEffect(() => {
    if (!task) return
    setDecision('approved')
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [task?.id, task])

  useEffect(() => {
    if (!task) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [task, onClose])

  if (!task) return null

  const org = getOrgByName(task.project)
  const submission = task.submission
  const canReview = task.status === 'submitted'

  function handleApply() {
    onReview(task!.id, decision)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/30 dark:bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close review panel"
      />
      <aside className="relative w-full max-w-xl h-full bg-white dark:bg-[#0f1419] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">{task.project}</p>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white leading-snug">{task.title}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: `${org?.color ?? '#8b5cf6'}20`, color: org?.color ?? '#8b5cf6' }}
              >
                {taskStatusLabel(task.status)}
              </span>
              {task.due && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" /> Due {task.due}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 capitalize">
                <Flag className="w-3.5 h-3.5" /> {task.priority}
              </span>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {task.assignee && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
              <div className="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 text-xs font-bold flex items-center justify-center">
                {task.assignee.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Assignee</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{task.assignee}</p>
              </div>
            </div>
          )}

          {task.description && (
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Brief</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{task.description}</p>
            </div>
          )}

          {!submission ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No submission attached yet.</p>
            </div>
          ) : (
            <>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-violet-500" />
                  <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Typed submission</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {submission.text || <span className="text-slate-400 italic">No written content</span>}
                </div>
              </div>

              {submission.files.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <File className="w-4 h-4 text-teal-500" />
                    <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Attached files</p>
                  </div>
                  <div className="space-y-2">
                    {submission.files.map((file, i) => (
                      <div
                        key={`${file.name}-${i}`}
                        className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/30"
                      >
                        <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center">
                          <File className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                          <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {submission.comment && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                    <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Trainee comment</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {submission.comment}
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-400">
                Submitted {new Date(submission.submittedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
              </p>
            </>
          )}
        </div>

        {canReview && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/40 space-y-3">
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Review decision</p>
            <div className="relative">
              <select
                value={decision}
                onChange={(e) => setDecision(e.target.value as 'needs_revision' | 'approved')}
                className="appearance-none w-full pl-4 pr-10 py-3 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50 cursor-pointer"
              >
                <option value="approved">Approved</option>
                <option value="needs_revision">Needs revision</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <button
              type="button"
              onClick={handleApply}
              className={`w-full flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl transition-colors ${
                decision === 'approved'
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 text-white'
              }`}
            >
              {decision === 'approved' ? (
                <><CheckCircle2 className="w-4 h-4" /> Mark approved</>
              ) : (
                <><RotateCcw className="w-4 h-4" /> Send back for revision</>
              )}
            </button>
          </div>
        )}

        {!canReview && task.status !== 'submitted' && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-500 text-center">
            This task is already {taskStatusLabel(task.status).toLowerCase()}.
          </div>
        )}
      </aside>
    </div>
  )
}
