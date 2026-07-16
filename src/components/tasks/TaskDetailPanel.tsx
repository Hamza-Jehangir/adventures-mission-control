import { useEffect, useRef, useState, useCallback } from 'react'
import {
  X, Calendar, Flag, Send, User, Paperclip, MessageSquare,
  Upload, Trash2, File, CheckCircle2, Clock, PlayCircle, AlertCircle, Download
} from 'lucide-react'
import type { TaskItem, TaskStatus } from '../../data/projects'
import { useAuth } from '../../context/AuthContext'
import { useAppData } from '../../context/AppDataContext'
import { fetchTaskComments, postTaskComment, fetchTaskAttachments, uploadTaskAttachment, deleteTaskAttachment } from '../../services/backendData'

interface AttachedFile {
  id: string
  file_name: string
  file_size: number
  file_url: string
  uploaded_at: string
  profiles?: { full_name: string } | null
}

interface CommentRecord {
  id: string
  body: string
  created_at: string
  profiles?: { full_name: string } | null
}

interface TaskDetailPanelProps {
  task: TaskItem | null
  onClose: () => void
  onSubmit: (id: string, submission: { text: string; comment?: string; files: { name: string; size: number }[] }) => void
  onMarkRead: (id: string) => void
}

const PRIORITY_STYLE = {
  low: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-400' },
  medium: { bg: 'bg-sky-50 dark:bg-sky-900/20', text: 'text-sky-600 dark:text-sky-400' },
  high: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400' },
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

async function triggerDownload(url: string, filename: string) {
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Download failed: ${response.status}`)
    const blob = await response.blob()
    const blobUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(blobUrl)
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}

export function TaskDetailPanel({ task, onClose, onSubmit, onMarkRead }: TaskDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submissionText, setSubmissionText] = useState('')
  const [commentInput, setCommentInput] = useState('')
  const [comments, setComments] = useState<CommentRecord[]>([])
  const [attachments, setAttachments] = useState<AttachedFile[]>([])
  const [submitError, setSubmitError] = useState('')
  
  const { roles } = useAuth()
  const { updateTaskStatus, updateTaskPriority } = useAppData()
  
  const isManagementTrainee = roles.includes('management_trainee')
  const isReviewer = roles.includes('super_admin') || roles.includes('admin') || roles.includes('team_member')
  const canEditPriority = roles.includes('super_admin') || roles.includes('admin')

  useEffect(() => {
    if (!task) return
    onMarkRead(task.id)
    setSubmissionText('')
    setSubmitError('')
    document.body.style.overflow = 'hidden'

    // Don't fire Supabase queries against optimistic temp IDs — the DB row doesn't exist yet
    if (task.id.startsWith('temp-')) {
      setComments([])
      setAttachments([])
      return () => { document.body.style.overflow = '' }
    }

    // Fetch comments and attachments for real DB-persisted tasks
    fetchTaskComments(task.id).then(data => setComments(data as any[]))
    fetchTaskAttachments(task.id).then(data => setAttachments(data as any[]))

    return () => { document.body.style.overflow = '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id])

  useEffect(() => {
    if (!task) return
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [task, onClose])

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose()
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!task || !e.target.files?.length) return
    try {
      const file = e.target.files[0]
      const newAtt = await uploadTaskAttachment(task.id, file)
      if (newAtt) {
        setAttachments(prev => [newAtt as any, ...prev])
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handlePostComment = async () => {
    if (!task || !commentInput.trim()) return
    try {
      const newComment = await postTaskComment(task.id, commentInput.trim())
      if (newComment) {
        setComments(prev => [...prev, newComment as any])
        setCommentInput('')
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleKeyDownComment = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handlePostComment()
    }
  }

  const handleDeleteAttachment = useCallback(async (attachmentId: string) => {
    const previousAttachments = attachments
    setAttachments((prev) => prev.filter((attachment) => attachment.id !== attachmentId))
    try {
      await deleteTaskAttachment(attachmentId)
    } catch (err) {
      setAttachments(previousAttachments)
      const msg = err instanceof Error ? err.message : 'Unknown error'
      window.alert(`Delete failed — attachment restored. Error: ${msg}`)
    }
  }, [attachments])

  const handleSubmit = () => {
    if (!task) return
    if (!submissionText.trim()) {
      setSubmitError('Please provide a link or summary before submitting.')
      return
    }
    setSubmitError('')
    onSubmit(task.id, { text: submissionText, files: [] })
    setSubmissionText('')
  }

  if (!task) return null

  const pStyle = PRIORITY_STYLE[task.priority]

  const statusOptions: { value: TaskStatus; label: string; icon: any; color: string; disabled: boolean }[] = [
    { value: 'not_started',    label: 'Not Started',    icon: Clock,        color: 'text-slate-500',  disabled: !isManagementTrainee && !isReviewer },
    { value: 'in_progress',    label: 'In Progress',    icon: PlayCircle,   color: 'text-blue-500',   disabled: !isManagementTrainee && !isReviewer },
    { value: 'submitted',      label: 'Submitted',      icon: Send,         color: 'text-purple-500', disabled: !isManagementTrainee && !isReviewer },
    { value: 'needs_revision', label: 'Needs Revision', icon: AlertCircle,  color: 'text-orange-500', disabled: !isReviewer },
    { value: 'approved',       label: 'Approved',       icon: CheckCircle2, color: 'text-green-500',  disabled: !isReviewer },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 dark:bg-slate-900/60 backdrop-blur-sm transition-opacity"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={panelRef}
        className="w-full max-w-2xl h-full bg-white dark:bg-[#0B1120] shadow-2xl flex flex-col animate-slide-in-right overflow-hidden border-l border-slate-200 dark:border-slate-800"
      >
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">
              {task.project}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest text-slate-500 bg-slate-100 dark:bg-slate-800">
              Task #{task.id.slice(0, 5)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar pb-12">
          <div className="px-6 py-6 space-y-8">
            
            {/* Top Metadata Panel */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                {task.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                {canEditPriority ? (
                  <select
                    value={task.priority}
                    onChange={(e) => updateTaskPriority(task.id, e.target.value as TaskItem['priority'])}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize border-0 cursor-pointer ${pStyle.bg} ${pStyle.text}`}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                ) : (
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${pStyle.bg} ${pStyle.text}`}>
                    <Flag className="w-3.5 h-3.5" />
                    {task.priority} Priority
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                  <User className="w-3.5 h-3.5" />
                  @ {task.assignee}
                </span>
                {task.due && (
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Calendar className="w-4 h-4" />
                    Due {task.due}
                  </span>
                )}
              </div>
              {task.description && (
                <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed mt-4">
                  {task.description}
                </p>
              )}
            </div>

            {/* "MOVE TO" Status Board Controls */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase">Move To Status</h3>
              <div className="flex flex-wrap gap-2">
                {statusOptions.map((opt) => {
                  const Icon = opt.icon
                  const isActive = task.status === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => updateTaskStatus(task.id, opt.value)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-all ${
                        isActive 
                          ? `bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 ${opt.color}` 
                          : `border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* "SUBMIT WORK" Workflow */}
            {(isManagementTrainee || task.status === 'in_progress') && (
              <div className="space-y-3 bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Submit Work
                </h3>
                <textarea
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  placeholder="Link, notes or summary..."
                  className="w-full min-h-[100px] px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 resize-y"
                />
                {submitError && <p className="text-xs text-red-500">{submitError}</p>}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    Submit
                  </button>
                </div>
              </div>
            )}

            {/* SUBMISSIONS HISTORY LIST */}
            {task.submission && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase">Latest Submission</h3>
                <div className="p-4 rounded-xl border border-teal-100 dark:border-teal-900/30 bg-teal-50/50 dark:bg-teal-900/10 text-sm">
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{task.submission.text}</p>
                  <p className="text-xs text-slate-400 mt-3">
                    Submitted {new Date(task.submission.submittedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>
              </div>
            )}

            {/* ATTACHMENTS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase flex items-center gap-2">
                  <Paperclip className="w-4 h-4" />
                  Attachments ({attachments.length})
                </h3>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700"
                >
                  + Upload
                </button>
              </div>
              {attachments.length > 0 ? (
                <ul className="space-y-2">
                  {attachments.map((att) => (
                    <li key={att.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-3 min-w-0">
                        <File className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{att.file_name}</p>
                          <p className="text-xs text-slate-400">{formatFileSize(att.file_size)} • {att.profiles?.full_name || 'Unknown'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {att.file_url && (
                          <button
                            type="button"
                            onClick={() => triggerDownload(att.file_url, att.file_name)}
                            className="p-1.5 text-slate-400 hover:text-teal-600 rounded-lg transition-colors"
                            title="Download file"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAttachment(att.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                          aria-label="Delete attachment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center">
                  <p className="text-xs text-slate-500">No attachments yet. Click upload to add files.</p>
                </div>
              )}
            </div>

            {/* COMMENTS FEED */}
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Comments Feed
              </h3>
              
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">No comments yet. Be the first to add context...</p>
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
              </div>

              {/* Comment Input */}
              <div className="relative mt-4">
                <textarea
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={handleKeyDownComment}
                  placeholder="Write a comment... use @ to mention (Ctrl+Enter to post)"
                  className="w-full min-h-[80px] px-4 py-3 pr-24 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 resize-y"
                />
                <div className="absolute right-3 bottom-3">
                  <button
                    type="button"
                    onClick={handlePostComment}
                    disabled={!commentInput.trim()}
                    className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 dark:bg-white dark:text-slate-900 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
                  >
                    Post
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
