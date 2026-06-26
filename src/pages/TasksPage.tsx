import { useMemo, useState, useCallback } from 'react'
import { ChevronDown, Calendar, Flag } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import {
  organizations,
  TASK_STATUS_GROUPS,
  isTaskUnread,
  type TaskItem,
  type TaskStatus,
} from '../data/projects'
import { useAppData } from '../context/AppDataContext'
import { TaskDetailPanel } from '../components/tasks/TaskDetailPanel'

function OrgTab({
  name,
  color,
  textOnColor = '#fff',
  count,
  active,
  onClick,
}: {
  name: string
  color: string
  textOnColor?: string
  count?: number
  active: boolean
  onClick: () => void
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
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: active ? textOnColor : color }}
      />
      {name}
      {count !== undefined && (
        <span
          className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
          style={{
            backgroundColor: active ? 'rgba(255,255,255,0.25)' : `${color}30`,
            color: active ? textOnColor : color,
          }}
        >
          {count}
        </span>
      )}
    </button>
  )
}

function AssigneeCell({ name }: { name?: string }) {
  const display = name ?? 'Hamza Faheem'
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

function TaskRow({ task, onOpen }: { task: TaskItem; onOpen: (task: TaskItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className={`w-full grid grid-cols-[1fr_180px_100px_110px] gap-4 items-center px-4 py-3.5 text-left border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/80 dark:hover:bg-slate-900/30 transition-colors ${
        isTaskUnread(task) ? 'bg-teal-50/20 dark:bg-teal-900/5' : ''
      }`}
    >
      <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
        {isTaskUnread(task) && <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />}
        <span className="truncate">{task.title}</span>
      </span>
      <AssigneeCell name={task.assignee} />
      <span className="flex items-center gap-1.5 text-sm text-slate-500">
        <Calendar className="w-3.5 h-3.5 shrink-0" />
        {task.due ?? '—'}
      </span>
      <PriorityBadge priority={task.priority} />
    </button>
  )
}

export function TasksPage() {
  const [activeProject, setActiveProject] = useState<string | null>(null)
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null)
  const [collapsed, setCollapsed] = useState<Record<TaskStatus, boolean>>(() =>
    Object.fromEntries(TASK_STATUS_GROUPS.map((g) => [g.key, !g.defaultOpen])) as Record<TaskStatus, boolean>,
  )
  const { tasks, submitTask, markTaskRead } = useAppData()

  const taskCountByOrg = useMemo(() => {
    const map: Record<string, number> = {}
    tasks.forEach((t) => {
      map[t.project] = (map[t.project] ?? 0) + 1
    })
    return map
  }, [tasks])

  const visibleTasks = useMemo(() => {
    if (!activeProject) return tasks
    return tasks.filter((t) => t.project === activeProject)
  }, [tasks, activeProject])

  const tasksByStatus = useMemo(() => {
    const map = Object.fromEntries(TASK_STATUS_GROUPS.map((g) => [g.key, [] as TaskItem[]])) as Record<TaskStatus, TaskItem[]>
    visibleTasks.forEach((t) => map[t.status]?.push(t))
    return map
  }, [visibleTasks])

  const toggleGroup = useCallback((key: TaskStatus) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const openTask = useCallback((task: TaskItem) => {
    setSelectedTask(task)
  }, [])

  const assignedTotal = tasks.length
  const completedTotal = tasks.filter((t) => t.status === 'approved' || t.status === 'submitted').length

  return (
    <div className="space-y-5">
      <PageHeader title="Tasks" subtitle="Your assigned tasks across all projects." />

      {/* Stats strip — restored assigned/completed cards */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Assigned', value: assignedTotal, color: '#F97316' },
          { label: 'Completed', value: completedTotal, color: '#22C55E' },
        ].map(({ label, value, color }) => (
          <div key={label} className="dashboard-card p-4 text-center">
            <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</div>
            <div className="font-display text-2xl font-bold mt-1" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Color-coded org tabs — restored unique colors */}
      <div className="dashboard-card p-4">
        <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">
          Organizations
        </p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <OrgTab
            name="ALL"
            color="#48C9B0"
            count={tasks.length}
            active={activeProject === null}
            onClick={() => setActiveProject(null)}
          />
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

      <div className="dashboard-card overflow-hidden">
        {/* Column headers */}
        <div className="grid grid-cols-[1fr_180px_100px_110px] gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
          {['Name', 'Assignee', 'Due', 'Priority'].map((h) => (
            <span key={h} className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              {h}
            </span>
          ))}
        </div>

        {/* Status groups */}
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
                    <TaskRow key={task.id} task={task} onOpen={openTask} />
                  ))
                )
              )}
            </div>
          )
        })}
      </div>

      <TaskDetailPanel
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onSubmit={submitTask}
        onMarkRead={markTaskRead}
      />
    </div>
  )
}
