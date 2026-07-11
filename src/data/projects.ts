export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'needs_revision'
  | 'approved'

export interface ProjectOrg {
  id: string
  name: string
  color: string
  textOnColor?: string
}

export const organizations: ProjectOrg[] = [
  { id: 'abbasi', name: 'Abbasi.im', color: '#F97316', textOnColor: '#fff' },
  { id: 'ameen', name: 'Ameen', color: '#9333EA', textOnColor: '#fff' },
  { id: 'ava', name: 'AVA', color: '#6366F1', textOnColor: '#fff' },
  { id: 'bic', name: 'BIC', color: '#22C55E', textOnColor: '#fff' },
  { id: 'clp', name: 'CLP', color: '#C084FC', textOnColor: '#1e293b' },
  { id: 'consulting', name: 'Consulting on Procurement', color: '#DDD6FE', textOnColor: '#1e293b' },
  { id: 'mad', name: 'MAd', color: '#EF4444', textOnColor: '#fff' },
  { id: 'madhouse', name: 'Mad House', color: '#FF1493', textOnColor: '#fff' },
  { id: 'mvno', name: 'MVNO', color: '#06B6D4', textOnColor: '#fff' },
  { id: 'pakdesi', name: 'pakdesi', color: '#115740', textOnColor: '#fff' },
  { id: 'rawat', name: 'Rawat Technology Park', color: '#92400E', textOnColor: '#fff' },
  { id: 'recruitify', name: 'Recruitify', color: '#7C3AED', textOnColor: '#fff' },
]

export const projects = organizations.map((o) => o.name)

export function getOrgByName(name: string): ProjectOrg | undefined {
  return organizations.find((o) => o.name === name)
}

export interface TaskSubmission {
  text: string
  comment?: string
  files: { name: string; size: number }[]
  submittedAt: string
}

export interface TaskItem {
  id: string
  projectId?: string
  project: string
  title: string
  status: TaskStatus
  priority: 'low' | 'medium' | 'high'
  due?: string
  read?: boolean
  assignee?: string
  description?: string
  submission?: TaskSubmission
}

export const TASK_STATUS_GROUPS: {
  key: TaskStatus
  label: string
  color: string
  defaultOpen: boolean
}[] = [
  { key: 'not_started', label: 'Not started', color: '#94a3b8', defaultOpen: true },
  { key: 'in_progress', label: 'In progress', color: '#3b82f6', defaultOpen: true },
  { key: 'submitted', label: 'Submitted', color: '#8b5cf6', defaultOpen: true },
  { key: 'needs_revision', label: 'Needs revision', color: '#f59e0b', defaultOpen: true },
  { key: 'approved', label: 'Approved', color: '#22c55e', defaultOpen: false },
]

export function canSubmitTask(status: TaskStatus): boolean {
  return status === 'not_started' || status === 'in_progress' || status === 'needs_revision'
}

export function isTaskUnread(task: TaskItem): boolean {
  return !task.read && task.status !== 'submitted' && task.status !== 'approved'
}

export function taskStatusLabel(status: TaskStatus): string {
  return TASK_STATUS_GROUPS.find((g) => g.key === status)?.label ?? status
}

export const initialTasks: TaskItem[] = [
  {
    id: 'task-1',
    project: 'Abbasi.im',
    title: 'AV mission control website improvement',
    status: 'not_started',
    priority: 'medium',
    due: 'Jun 26',
    read: false,
    assignee: 'Hamza Faheem',
    description:
      'Revamp the Mission Control frontend to match the original AdVentures intern dashboard — tasks layout, branding, sign-in flow, and responsive polish across all pages.',
  },
]
