import { useEffect, useRef, useState, useCallback } from 'react'
import {
  X, Calendar, Flag, Send, User, Paperclip, FileText, MessageSquare,
  Upload, Trash2, File,
} from 'lucide-react'
import type { TaskItem } from '../../data/projects'
import { canSubmitTask, taskStatusLabel, getOrgByName } from '../../data/projects'
import { useAuth } from '../../context/AuthContext'

interface AttachedFile {
  id: string
  name: string
  size: number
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

export function TaskDetailPanel({ task, onClose, onSubmit, onMarkRead }: TaskDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submissionText, setSubmissionText] = useState('')
  const [comment, setComment] = useState('')
  const [files, setFiles] = useState<AttachedFile[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const { roles } = useAuth()
  const isViewer = roles.includes('viewer')

  const editable = task ? canSubmitTask(task.status) : false

  useEffect(() => {
    if (!task) return
    onMarkRead(task.id)
    setSubmissionText(task.submission?.text ?? '')
    setComment(task.submission?.comment ?? '')
    setFiles(task.submission?.files.map((f, i) => ({ id: `saved-${i}`, ...f })) ?? [])
    setSubmitError('')
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [task?.id, onMarkRead, task])

  useEffect(() => {
    if (!task) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [task, onClose])

  const addFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return
    const next: AttachedFile[] = []
    Array.from(fileList).forEach((file) => {
      next.push({ id: `${file.name}-${file.size}-${Date.now()}`, name: file.name, size: file.size })
    })
    setFiles((prev) => [...prev, ...next])
    setSubmitError('')
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }, [])

  const canSubmit = editable && (submissionText.trim().length > 0 || files.length > 0)

  function handleSubmit() {
    if (!task || !editable) return
    if (!submissionText.trim() && files.length === 0) {
      setSubmitError('Add written work or attach at least one file before submitting.')
      return
    }
    onSubmit(task.id, {
      text: submissionText.trim(),
      comment: comment.trim() || undefined,
      files: files.map(({ name, size }) => ({ name, size })),
    })
    onClose()
  }

  if (!task) return null

  const org = getOrgByName(task.project)
  const priorityStyle = PRIORITY_STYLE[task.priority]
  const initials = (task.assignee ?? 'HF')
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="task-detail-title">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/30 dark:bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close task details"
      />
      <div
        ref={panelRef}
        className="relative w-full max-w-xl h-full bg-white dark:bg-[#0f1419] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-slide-in-right"
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-1">{task.project}</p>
            <h2 id="task-detail-title" className="font-display text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {task.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Assignee</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{task.assignee ?? 'Hamza Faheem'}</span>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Due</p>
              <div className="flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300">
                <Calendar className="w-4 h-4 text-slate-400" />
                {task.due ?? '—'}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Priority</p>
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${priorityStyle.bg} ${priorityStyle.text}`}>
                <Flag className="w-3 h-3" />
                {task.priority}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Status</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: org?.color ?? '#94a3b8' }} />
                {taskStatusLabel(task.status)}
              </span>
            </div>
          </div>

          {task.description && (
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-2">Description</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{task.description}</p>
            </div>
          )}

          {/* Submission workspace */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Your work</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Type your submission, attach files, or both — then submit when ready.
              </p>
            </div>

            <div className="p-4 space-y-5">
              {/* Type submission */}
              <div>
                <label htmlFor="submission-text" className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
                  <FileText className="w-3.5 h-3.5" />
                  Type submission
                </label>
                <textarea
                  id="submission-text"
                  readOnly={!editable}
                  value={submissionText}
                  onChange={(e) => {
                    setSubmissionText(e.target.value)
                    setSubmitError('')
                  }}
                  placeholder="Write your response, paste a link, or explain your work here…"
                  className="w-full min-h-[140px] px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 resize-y disabled:opacity-70"
                />
              </div>

              {/* Attach files */}
              <div>
                <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
                  <Paperclip className="w-3.5 h-3.5" />
                  Attach files
                </p>
                {editable && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        addFiles(e.target.files)
                        e.target.value = ''
                      }}
                    />
                    <div
                      role="button"
                      tabIndex={0}
                      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault()
                        setDragOver(false)
                        addFiles(e.dataTransfer.files)
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                      className={`flex flex-col items-center justify-center gap-2 py-8 px-4 rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
                        dragOver
                          ? 'border-teal-400 bg-teal-50/50 dark:bg-teal-900/10'
                          : 'border-slate-200 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-700 bg-slate-50/50 dark:bg-slate-900/20'
                      }`}
                    >
                      <Upload className="w-8 h-8 text-slate-400" />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Drop files here or click to browse</p>
                      <p className="text-xs text-slate-400">PDF, DOC, images, slides, or any project files</p>
                    </div>
                  </>
                )}
                {files.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {files.map((file) => (
                      <li
                        key={file.id}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800"
                      >
                        <File className="w-4 h-4 text-teal-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                          <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
                        </div>
                        {editable && (
                          <button
                            type="button"
                            onClick={() => removeFile(file.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                            aria-label={`Remove ${file.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Optional comment */}
              <div>
                <label htmlFor="submission-comment" className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Add a comment
                  <span className="font-normal normal-case text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="submission-comment"
                  readOnly={!editable}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Optional note for your lead — context, blockers, or how to review your work…"
                  className="w-full min-h-[80px] px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400/40 resize-y disabled:opacity-70"
                />
              </div>
            </div>
          </div>

          {submitError && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">{submitError}</p>
          )}

          {!editable && task.submission && (
            <p className="text-xs text-slate-400">
              Submitted {new Date(task.submission.submittedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-900/30">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <User className="w-3.5 h-3.5" />
            Intern view
          </div>
          {editable ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit || isViewer}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed ${isViewer ? 'bg-slate-200 text-slate-500' : 'text-slate-900 gradient-btn'}`}
            >
              <Send className="w-4 h-4" />
              {isViewer ? 'Read-Only Access' : 'Turn in'}
            </button>
          ) : (
            <span className="text-sm font-medium text-slate-500">
              {task.status === 'submitted' ? 'Awaiting review' : 'Task complete'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
