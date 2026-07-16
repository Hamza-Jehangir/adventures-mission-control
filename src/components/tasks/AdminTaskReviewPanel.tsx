import { useEffect, useState, useRef } from 'react'
import {
  X, Calendar, Flag, FileText, MessageSquare, File, ChevronDown, CheckCircle2, RotateCcw, Download, Send,
} from 'lucide-react'
import type { TaskItem } from '../../data/projects'
import { taskStatusLabel, getOrgByName } from '../../data/projects'
import { fetchTaskAttachments, fetchTaskComments, postTaskComment } from '../../services/backendData'
import { useAuth } from '../../context/AuthContext'
import { useAppData } from '../../context/AppDataContext'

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

async function triggerDownload(url: string, filename: string) {
  try {
    const response = await fetch(url)
    const blob = await response.blob()
    const blobUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(blobUrl)
  } catch {
    // Fallback: open in new tab if fetch fails
    window.open(url, '_blank')
  }
}

export function AdminTaskReviewPanel({ task, onClose, onReview }: AdminTaskReviewPanelProps) {
  const { profile, roles } = useAuth()
  const { updateTaskPriority } = useAppData()
  const canEditPriority = roles.includes('super_admin') || roles.includes('admin')
  const [decision, setDecision] = useState<'needs_revision' | 'approved'>('approved')
  const [attachments, setAttachments] = useState<any[]>([])
  const [comments, setComments] = useState<any[]>([])
  const [commentInput, setCommentInput] = useState('')
  const [postingComment, setPostingComment] = useState(false)
  const commentEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!task) return
    setDecision('approved')
    setCommentInput('')
    document.body.style.overflow = 'hidden'

    if (!task.id.startsWith('temp-')) {
      fetchTaskAttachments(task.id).then(data => setAttachments(data as any[]))
      fetchTaskComments(task.id).then(data => setComments(data as any[]))
    } else {
      setAttachments([])
      setComments([])
    }

    return () => { document.body.style.overflow = '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id])

  useEffect(() => {
    if (!task) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [task, onClose])

  const handlePostComment = async () => {
    if (!task || !commentInput.trim() || postingComment) return
    setPostingComment(true)
    try {
      const newComment = await postTaskComment(task.id, commentInput.trim())
      if (newComment) {
        setComments(prev => [...prev, newComment as any])
        setCommentInput('')
        setTimeout(() => commentEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setPostingComment(false)
    }
  }

  const handleKeyDownComment = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handlePostComment()
    }
  }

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
        {/* Header */}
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
                <Flag className="w-3.5 h-3.5" />
                {canEditPriority ? (
                  <select
                    value={task.priority}
                    onChange={(e) => updateTaskPriority(task.id, e.target.value as TaskItem['priority'])}
                    className="bg-transparent border-0 p-0 text-xs capitalize cursor-pointer focus:outline-none focus:ring-0"
                  >
                    <option value="low">low</option>
                    <option value="medium">medium</option>
                    <option value="high">high</option>
                  </select>
                ) : (
                  task.priority
                )}
              </span>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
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

          {/* Submission */}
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

              {attachments.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <File className="w-4 h-4 text-teal-500" />
                    <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Attached files</p>
                  </div>
                  <div className="space-y-2">
                    {attachments.map((file, i) => (
                      <div
                        key={`${file.id || file.file_name}-${i}`}
                        className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/30"
                      >
                        <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center">
                          <File className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{file.file_name}</p>
                          <p className="text-xs text-slate-400">{formatFileSize(file.file_size)}</p>
                        </div>
                        {file.file_url && (
                          <button
                            type="button"
                            onClick={() => triggerDownload(file.file_url, file.file_name)}
                            className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-lg transition-colors"
                            title="Download file"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {submission.comment && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                    <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Trainee note</p>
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

          {/* Comments Section — accessible to all reviewer roles */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              <h3 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                Comments ({comments.length})
              </h3>
            </div>

            <div className="space-y-3">
              {comments.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No comments yet. Leave feedback for the trainee...</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-700 shrink-0 text-xs font-bold">
                      {c.profiles?.full_name?.[0] || 'U'}
                    </div>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-800">
                      <div className="flex items-baseline justify-between mb-1">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{c.profiles?.full_name || 'User'}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(c.created_at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{c.body}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={commentEndRef} />
            </div>

            {/* Comment input — shown to all roles viewing the panel */}
            <div className="flex gap-2 items-end">
              <div className="flex-1 min-w-0">
                <textarea
                  value={commentInput}
                  onChange={e => setCommentInput(e.target.value)}
                  onKeyDown={handleKeyDownComment}
                  rows={2}
                  placeholder={`Reply as ${profile?.full_name ?? 'you'}… (Ctrl+Enter to send)`}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 resize-none"
                />
              </div>
              <button
                type="button"
                disabled={!commentInput.trim() || postingComment}
                onClick={handlePostComment}
                className="p-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer: Review Decision */}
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
