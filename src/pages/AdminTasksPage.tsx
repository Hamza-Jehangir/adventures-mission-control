import { useMemo, useState, useCallback, type ReactNode } from 'react'
import { ChevronDown, Calendar, Flag, LayoutGrid, Table2, ExternalLink, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/TopBar'
import {
  organizations,
  TASK_STATUS_GROUPS,
  isTaskUnread,
  taskStatusLabel,
  type TaskItem,
  type TaskStatus,
} from '../data/projects'
import { useAppData } from '../context/AppDataContext'
import { AdminTaskReviewPanel } from '../components/tasks/AdminTaskReviewPanel'

type ViewMode = 'table' | 'board'

function OrgTab({
  name, color, textOnColor = '#fff', count, active, onClick,
}: {
  name: string; color: string; textOnColor?: string; count?: number; active: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 border-2 whitespace-nowrap ${
        active ? 'shadow-md scale-[1.02]' : 'opacity-90 hover:opacity-100 hover:scale-[1.01]'
      }`}
      style={
        active
          ? { backgroundColor: color, borderColor: color, color: textOnColor }
          : { borderColor: color, color, backgroundColor: `${color}18` }
      }
    >
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: active ? textOnColor : color }} />
      {name}
      {count !== undefined && (
        <span
          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
          style={{ backgroundColor: active ? 'rgba(255,255,255,0.25)' : `${color}30`, color: active ? textOnColor : color }}
        >
          {count}
        </span>
      )}
    </button>
  )
}

function AssigneeCell({ name }: { name?: string }) {
  const display = name ?? 'Unassigned'
  const initials = display.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="w-7 h-7 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-[10px] font-bold flex items-center justify-center shrink-0">
        {initials}
      </div>
      <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{display}</span>
    </div>
  )
}

function PriorityBadge({ priority }: { priority: TaskItem['priority'] }) {
  const styles = {
    low: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
    medium: 'bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-400',
    high: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
  }
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${styles[priority]}`}>
      <Flag className="w-3 h-3" />
      {priority}
    </span>
  )
}

function TaskRow({ task, onSelect }: { task: TaskItem; onSelect?: (task: TaskItem) => void }) {
  const isReviewable = task.status === 'submitted'
  const Wrapper = isReviewable ? 'button' : 'div'
  return (
    <Wrapper
      type={isReviewable ? 'button' : undefined}
      onClick={isReviewable ? () => onSelect?.(task) : undefined}
      className={`w-full grid grid-cols-[1fr_180px_100px_110px_120px] gap-4 items-center px-4 py-3.5 border-b border-slate-100 dark:border-slate-800/60 text-left ${
        isTaskUnread(task) ? 'bg-teal-50/20 dark:bg-teal-900/5' : ''
      } ${isReviewable ? 'hover:bg-violet-50/50 dark:hover:bg-violet-900/10 cursor-pointer transition-colors group' : ''}`}
    >
      <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
        {isTaskUnread(task) && <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />}
        <span className="truncate">{task.title}</span>
        {isReviewable && (
          <ExternalLink className="w-3.5 h-3.5 text-violet-400 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
        )}
      </span>
      <AssigneeCell name={task.assignee} />
      <span className="flex items-center gap-1.5 text-sm text-slate-500">
        <Calendar className="w-3.5 h-3.5 shrink-0" />
        {task.due ?? '—'}
      </span>
      <PriorityBadge priority={task.priority} />
      <span className={`text-xs font-medium ${isReviewable ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500'}`}>
        {taskStatusLabel(task.status)}
        {isReviewable && <span className="block text-[10px] text-violet-400 mt-0.5">Click to review</span>}
      </span>
    </Wrapper>
  )
}

function BoardView({ tasks, onSelect }: { tasks: TaskItem[]; onSelect?: (task: TaskItem) => void }) {
  const interns = useMemo(() => {
    const names = [...new Set(tasks.map((t) => t.assignee).filter(Boolean))] as string[]
    return names.sort()
  }, [tasks])

  const tasksByIntern = useMemo(() => {
    const map: Record<string, TaskItem[]> = {}
    interns.forEach((name) => { map[name] = tasks.filter((t) => t.assignee === name) })
    return map
  }, [tasks, interns])

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex gap-0 min-w-full">
        {/* Status labels column (vertical axis) */}
        <div className="shrink-0 w-32 pt-14 border-r border-slate-200 dark:border-slate-700">
          {TASK_STATUS_GROUPS.map(({ key, label, color }) => (
            <div
              key={key}
              className="h-28 flex items-center justify-end pr-3 border-b border-slate-100 dark:border-slate-800/60"
            >
              <div className="text-right">
                <span className="w-2 h-2 rounded-full inline-block mr-1.5" style={{ backgroundColor: color }} />
                <span className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">{label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Trainee columns — sequence diagram lifelines */}
        {interns.map((intern) => (
          <div key={intern} className="shrink-0 w-44 border-r border-slate-200 dark:border-slate-700 last:border-r-0">
            <div className="h-14 flex flex-col items-center justify-center px-2 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30">
              <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 text-[10px] font-bold flex items-center justify-center mb-1">
                {intern.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-full text-center">
                {intern.split(' ')[0]}
              </span>
            </div>

            {/* Vertical lifeline */}
            <div className="relative">
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-200 dark:bg-slate-700 -translate-x-1/2" />
              {TASK_STATUS_GROUPS.map(({ key, color }) => {
                const internTasks = (tasksByIntern[intern] ?? []).filter((t) => t.status === key)
                return (
                  <div
                    key={key}
                    className="h-28 flex flex-col items-center justify-center gap-1.5 px-2 border-b border-slate-100 dark:border-slate-800/60 relative"
                  >
                    {internTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        title={`${task.title} · ${task.project}`}
                        onClick={task.status === 'submitted' ? () => onSelect?.(task) : undefined}
                        className={`relative z-10 w-full px-2 py-1.5 rounded-lg text-[10px] font-medium text-white truncate shadow-sm ${
                          task.status === 'submitted' ? 'hover:ring-2 hover:ring-white/50 cursor-pointer' : 'cursor-default'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {task.title}
                      </button>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdminTasksPage() {
  const [activeProject, setActiveProject] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [reviewTask, setReviewTask] = useState<TaskItem | null>(null)
  const [collapsed, setCollapsed] = useState<Record<TaskStatus, boolean>>(() =>
    Object.fromEntries(TASK_STATUS_GROUPS.map((g) => [g.key, !g.defaultOpen])) as Record<TaskStatus, boolean>,
  )
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createTitle, setCreateTitle] = useState('')
  const [createDesc, setCreateDesc] = useState('')
  const [createAssignee, setCreateAssignee] = useState('')
  const [createProject, setCreateProject] = useState('')
  const [createPriority, setCreatePriority] = useState<'low' | 'medium' | 'high'>('medium')

  const { adminAllTasks, updateTaskStatus, createAdminTask, internRoster, adminProjects } = useAppData()

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!createTitle || !createAssignee) return
    await createAdminTask(createTitle, createDesc, createAssignee, createProject || undefined, createPriority)
    setCreateTitle('')
    setCreateDesc('')
    setCreateAssignee('')
    setCreateProject('')
    setCreatePriority('medium')
    setShowCreateForm(false)
  }

  const taskCountByOrg = useMemo(() => {
    const map: Record<string, number> = {}
    adminAllTasks.forEach((t) => { map[t.project] = (map[t.project] ?? 0) + 1 })
    return map
  }, [adminAllTasks])

  const visibleTasks = useMemo(() => {
    if (!activeProject) return adminAllTasks
    return adminAllTasks.filter((t) => t.project === activeProject)
  }, [adminAllTasks, activeProject])

  const tasksByStatus = useMemo(() => {
    const map = Object.fromEntries(TASK_STATUS_GROUPS.map((g) => [g.key, [] as TaskItem[]])) as Record<TaskStatus, TaskItem[]>
    visibleTasks.forEach((t) => map[t.status]?.push(t))
    return map
  }, [visibleTasks])

  const toggleGroup = useCallback((key: TaskStatus) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const assignedTotal = adminAllTasks.length
  const completedTotal = adminAllTasks.filter((t) => t.status === 'approved' || t.status === 'submitted').length
  const internCount = new Set(adminAllTasks.map((t) => t.assignee)).size

  return (
    <div className="space-y-5">
      <PageHeader title="Tasks" subtitle={`All intern tasks across ${internCount} interns and all projects.`} />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Total', value: assignedTotal, color: '#F97316' },
          { label: 'Completed', value: completedTotal, color: '#22C55E' },
          { label: 'Interns', value: internCount, color: '#8B5CF6' },
        ].map(({ label, value, color }) => (
          <div key={label} className="dashboard-card p-4 text-center">
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</div>
            <div className="font-display text-2xl font-bold mt-1" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCreateForm(v => !v)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Task
          </button>
          <Link
            to="/admin/projects"
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </Link>
        </div>
        <div className="dashboard-card p-1 flex gap-1">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              viewMode === 'table' ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900/30'
            }`}
          >
            <Table2 className="w-4 h-4" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              viewMode === 'board' ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900/30'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Board
          </button>
        </div>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateSubmit} className="dashboard-card p-5 space-y-4">
          <h3 className="font-semibold text-slate-900 dark:text-white">New Task</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Title</label>
              <input
                type="text"
                value={createTitle}
                onChange={e => setCreateTitle(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                placeholder="Task title..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Project (Optional)</label>
              <select
                value={createProject}
                onChange={e => setCreateProject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
              >
                <option value="">None (Standalone)</option>
                {adminProjects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Assignee</label>
              <select
                value={createAssignee}
                onChange={e => setCreateAssignee(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
              >
                <option value="">Select Assignee...</option>
                {internRoster.map(intern => <option key={intern.id} value={intern.name}>{intern.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Priority</label>
              <select
                value={createPriority}
                onChange={e => setCreatePriority(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🔵 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Description (Optional)</label>
              <textarea
                value={createDesc}
                onChange={e => setCreateDesc(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowCreateForm(false)} className="px-4 py-2 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors">Create</button>
          </div>
        </form>
      )}

      <div className="dashboard-card p-4">
        <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">Organizations</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <OrgTab name="ALL" color="#48C9B0" count={adminAllTasks.length} active={activeProject === null} onClick={() => setActiveProject(null)} />
          {organizations.map((org) => (
            <OrgTab
              key={org.id}
              name={org.name}
              color={org.color}
              textOnColor={org.textOnColor}
              count={taskCountByOrg[org.name] || undefined}
              active={activeProject === org.name}
              onClick={() => setActiveProject(org.name)}
            />
          ))}
        </div>
      </div>

      {viewMode === 'board' ? (
        <DashboardCardWrapper>
          <BoardView tasks={visibleTasks} onSelect={setReviewTask} />
        </DashboardCardWrapper>
      ) : (
        <div className="dashboard-card overflow-hidden">
          <div className="grid grid-cols-[1fr_180px_100px_110px_120px] gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            {['Name', 'Assignee', 'Due', 'Priority', 'Status'].map((h) => (
              <span key={h} className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{h}</span>
            ))}
          </div>
          {TASK_STATUS_GROUPS.map(({ key, label, color }) => {
            const groupTasks = tasksByStatus[key] ?? []
            const isCollapsed = collapsed[key]
            return (
              <div key={key} className="border-b border-slate-100 dark:border-slate-800/60 last:border-b-0">
                <button
                  type="button"
                  onClick={() => toggleGroup(key)}
                  className="w-full flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50/60 dark:hover:bg-slate-900/20 transition-colors"
                >
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  {label}
                  <span className="text-slate-400 font-normal">({groupTasks.length})</span>
                </button>
                {!isCollapsed && (
                  groupTasks.length === 0 ? (
                    <p className="px-4 pb-4 pl-11 text-sm text-slate-400 italic">No tasks</p>
                  ) : (
                    groupTasks.map((task) => (
                      <TaskRow key={task.id} task={task} onSelect={setReviewTask} />
                    ))
                  )
                )}
              </div>
            )
          })}
        </div>
      )}

      <AdminTaskReviewPanel
        task={reviewTask}
        onClose={() => setReviewTask(null)}
        onReview={updateTaskStatus}
      />
    </div>
  )
}

function DashboardCardWrapper({ children }: { children: ReactNode }) {
  return <div className="dashboard-card overflow-hidden p-4">{children}</div>
}
