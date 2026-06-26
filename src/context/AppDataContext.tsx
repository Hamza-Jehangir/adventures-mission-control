import {
  createContext, useContext, useState, useCallback, useRef, useEffect, useMemo, type ReactNode,
} from 'react'
import {
  inboxMessages as initialInbox,
  initialNotifications,
  meetings as seedMeetings,
  type InboxMessage,
  type AppNotification,
  type AdminMeeting,
} from '../data/mockData'
import { adminAllTasks as seedAdminTasks } from '../data/adminTasks'
import { HAMZA_INTERN_ID, type InternRecord } from '../data/interns'
import { TOTAL_INTERNS } from '../data/adminConfig'
import { initialTasks, isTaskUnread, type TaskItem, type TaskSubmission } from '../data/projects'
import { toDateKey } from '../utils/dates'
import {
  loadAttendance, saveAttendance, loadDailyProgress, saveDailyProgress,
  type AttendanceState, type DailyProgress,
} from '../utils/storage'
import {
  loadAllAdminAttendance, saveAllAdminAttendance, getAdminAttendance, adminCheckInRecord,
} from '../utils/adminStorage'
import type {
  AdminProject, AdminTrainingNote, AdminCertificate, KnowledgeCategory, ProjectDepartment,
} from '../data/adminContent'
import {
  DEFAULT_KNOWLEDGE_CATEGORIES, type KnowledgeLink, type KnowledgeLinkType,
} from '../data/adminContent'
import {
  loadPeopleRegistry, savePeopleRegistry, updatePersonRole, updatePersonDepartment,
} from '../utils/peopleRegistry'
import {
  loadInternRoster, saveInternRoster, countPresentToday,
} from '../utils/internStorage'
import type { PersonEntry } from '../data/roles'
import type { AppRole, InternDepartment } from '../data/roles'
import { createLedgerEntry, loadLedger, saveLedger, type LedgerEntry } from '../utils/ledger'

interface MetricsState {
  performanceScore: number
  openTasks: number
  unreadTasks: number
  trainingCompleted: number
  trainingTotal: number
  tasksCompleted: number
}

export interface CreateMeetingInput {
  title: string
  description: string
  date: string
  time: string
  recipientIds: string[] | 'all'
  recipientLabel: string
}

interface AppDataContextValue {
  attendance: AttendanceState
  checkIn: () => void
  inbox: InboxMessage[]
  setInbox: React.Dispatch<React.SetStateAction<InboxMessage[]>>
  notifications: AppNotification[]
  unreadNotificationCount: number
  unreadInboxCount: number
  metrics: MetricsState
  tasks: TaskItem[]
  submitTask: (id: string, submission: Omit<TaskSubmission, 'submittedAt'>) => void
  reviewTaskStatus: (id: string, status: 'needs_revision' | 'approved') => void
  markTaskRead: (id: string) => void
  celebrating: boolean
  confettiActive: boolean
  dailyGoalComplete: boolean
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  internRoster: InternRecord[]
  toggleInternAttendance: (internId: string) => void
  setInternAttendanceForDate: (internId: string, dateKey: string) => void
  noCheckInsCount: number
  checkedInInternCount: number
  adminAllTasks: TaskItem[]
  adminMeetings: AdminMeeting[]
  createAdminMeeting: (input: CreateMeetingInput) => void
  adminAttendanceByEmail: Record<string, AttendanceState>
  adminCheckIn: (email: string) => void
  adminProjects: AdminProject[]
  createAdminProject: (title: string, description: string, departments: ProjectDepartment[]) => void
  deleteAdminProject: (id: string) => void
  adminTrainingNotes: AdminTrainingNote[]
  publishTrainingNote: (field: string, content: string) => void
  adminCertificates: AdminCertificate[]
  issueCertificate: (internId: string, internName: string, description: string) => AdminCertificate
  knowledgeCategories: KnowledgeCategory[]
  addKnowledgeLink: (categoryId: string, type: KnowledgeLinkType, title: string, url: string) => void
  peopleRegistry: PersonEntry[]
  setPersonRole: (personId: string, role: AppRole) => void
  setPersonDepartment: (personId: string, department: InternDepartment | null) => void
  setOwnAdminRole: (email: string, role: AppRole) => void
  activityLedger: LedgerEntry[]
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

const CELEBRATION_MS = 2800
const CONFETTI_MS = 4500
const ADMIN_MEETINGS_KEY = 'av-admin-meetings-v1'
const ADMIN_PROJECTS_KEY = 'av-admin-projects-v1'
const ADMIN_TRAINING_KEY = 'av-admin-training-v1'
const ADMIN_CERTS_KEY = 'av-admin-certificates-v1'
const ADMIN_KNOWLEDGE_KEY = 'av-admin-knowledge-v1'

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function loadAdminMeetings(): AdminMeeting[] {
  try {
    const raw = localStorage.getItem(ADMIN_MEETINGS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as AdminMeeting[]
  } catch {
    return []
  }
}

function syncHamzaToRoster(roster: InternRecord[], attendance: AttendanceState): InternRecord[] {
  const todayKey = toDateKey(new Date())
  const time = attendance.history[todayKey]
  return roster.map((intern) => {
    if (intern.id !== HAMZA_INTERN_ID) return intern
    if (time) {
      return { ...intern, history: { ...intern.history, [todayKey]: time } }
    }
    const { [todayKey]: _, ...rest } = intern.history
    return { ...intern, history: rest }
  })
}

function syncHamzaToAttendance(attendance: AttendanceState, intern: InternRecord): AttendanceState {
  const todayKey = toDateKey(new Date())
  const time = intern.history[todayKey]
  if (time) {
    return {
      checkedIn: true,
      checkInTime: time,
      history: { ...attendance.history, [todayKey]: time },
      firstCheckInDate: attendance.firstCheckInDate ?? todayKey,
    }
  }
  const { [todayKey]: _, ...restHistory } = attendance.history
  return { ...attendance, checkedIn: false, checkInTime: null, history: restHistory }
}

function generateMeetLink(): string {
  const code = Math.random().toString(36).slice(2, 5) + '-' + Math.random().toString(36).slice(2, 6)
  return `https://meet.google.com/${code}`
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [attendance, setAttendance] = useState<AttendanceState>(loadAttendance)
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>(() => {
    const d = loadDailyProgress()
    const att = loadAttendance()
    const todayKey = toDateKey(new Date())
    if (d.dateKey === todayKey && att.history[todayKey] && !d.checkedIn) {
      return { ...d, checkedIn: true }
    }
    return d
  })
  const [inbox, setInbox] = useState<InboxMessage[]>(initialInbox)
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications)
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks)
  const [adminAllTasks, setAdminAllTasks] = useState<TaskItem[]>(seedAdminTasks)
  const [internRoster, setInternRoster] = useState<InternRecord[]>(() =>
    syncHamzaToRoster(loadInternRoster(), loadAttendance()),
  )
  const [adminMeetings, setAdminMeetings] = useState<AdminMeeting[]>(loadAdminMeetings)
  const [adminAttendanceByEmail, setAdminAttendanceByEmail] = useState<Record<string, AttendanceState>>(loadAllAdminAttendance)
  const [adminProjects, setAdminProjects] = useState<AdminProject[]>(() => loadJson(ADMIN_PROJECTS_KEY, []))
  const [adminTrainingNotes, setAdminTrainingNotes] = useState<AdminTrainingNote[]>(() => loadJson(ADMIN_TRAINING_KEY, []))
  const [adminCertificates, setAdminCertificates] = useState<AdminCertificate[]>(() => loadJson(ADMIN_CERTS_KEY, []))
  const [knowledgeCategories, setKnowledgeCategories] = useState<KnowledgeCategory[]>(() =>
    loadJson(ADMIN_KNOWLEDGE_KEY, DEFAULT_KNOWLEDGE_CATEGORIES),
  )
  const [peopleRegistry, setPeopleRegistry] = useState<PersonEntry[]>(loadPeopleRegistry)
  const [activityLedger, setActivityLedger] = useState<LedgerEntry[]>(loadLedger)
  const projectIdRef = useRef(1)
  const certIdRef = useRef(1)
  const [celebrating, setCelebrating] = useState(false)
  const [confettiActive, setConfettiActive] = useState(false)
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const confettiTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const meetingIdRef = useRef(Math.max(0, ...seedMeetings.map((m) => m.id), ...loadAdminMeetings().map((m) => m.id)) + 1)

  useEffect(() => { saveAttendance(attendance) }, [attendance])
  useEffect(() => { saveDailyProgress(dailyProgress) }, [dailyProgress])
  useEffect(() => { saveInternRoster(internRoster) }, [internRoster])
  useEffect(() => { localStorage.setItem(ADMIN_MEETINGS_KEY, JSON.stringify(adminMeetings)) }, [adminMeetings])
  useEffect(() => { saveAllAdminAttendance(adminAttendanceByEmail) }, [adminAttendanceByEmail])
  useEffect(() => { localStorage.setItem(ADMIN_PROJECTS_KEY, JSON.stringify(adminProjects)) }, [adminProjects])
  useEffect(() => { localStorage.setItem(ADMIN_TRAINING_KEY, JSON.stringify(adminTrainingNotes)) }, [adminTrainingNotes])
  useEffect(() => { localStorage.setItem(ADMIN_CERTS_KEY, JSON.stringify(adminCertificates)) }, [adminCertificates])
  useEffect(() => { localStorage.setItem(ADMIN_KNOWLEDGE_KEY, JSON.stringify(knowledgeCategories)) }, [knowledgeCategories])

  useEffect(() => { savePeopleRegistry(peopleRegistry) }, [peopleRegistry])
  useEffect(() => { saveLedger(activityLedger) }, [activityLedger])

  const appendLedger = useCallback((entry: Omit<LedgerEntry, 'id' | 'timestamp'>) => {
    setActivityLedger((prev) => [createLedgerEntry(entry), ...prev])
  }, [])

  // Intern-only counts — never includes admin check-ins
  const checkedInInternCount = countPresentToday(internRoster)
  const noCheckInsCount = TOTAL_INTERNS - checkedInInternCount

  const unreadTasks = tasks.filter(isTaskUnread).length
  const tasksCompleted = tasks.filter((t) => t.status === 'approved').length
  const dailyGoalComplete = dailyProgress.checkedIn && dailyProgress.taskSubmitted

  const metrics: MetricsState = {
    performanceScore: 0,
    openTasks: unreadTasks,
    unreadTasks,
    trainingCompleted: 0,
    trainingTotal: 0,
    tasksCompleted,
  }

  const triggerCelebration = useCallback(() => {
    if (celebrationTimer.current) clearTimeout(celebrationTimer.current)
    setCelebrating(true)
    celebrationTimer.current = setTimeout(() => setCelebrating(false), CELEBRATION_MS)
  }, [])

  const triggerConfetti = useCallback(() => {
    if (confettiTimer.current) clearTimeout(confettiTimer.current)
    setConfettiActive(true)
    confettiTimer.current = setTimeout(() => setConfettiActive(false), CONFETTI_MS)
  }, [])

  const evaluateDailyGoal = useCallback(
    (progress: DailyProgress) => {
      if (progress.checkedIn && progress.taskSubmitted && !progress.confettiShown) {
        triggerConfetti()
        triggerCelebration()
        return { ...progress, confettiShown: true }
      }
      return progress
    },
    [triggerConfetti, triggerCelebration],
  )

  const checkIn = useCallback(() => {
    const now = new Date()
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    const dateKey = toDateKey(now)

    setAttendance((prev) => ({
      checkedIn: true,
      checkInTime: time,
      history: { ...prev.history, [dateKey]: time },
      firstCheckInDate: prev.firstCheckInDate ?? dateKey,
    }))

    setInternRoster((prev) =>
      prev.map((intern) =>
        intern.id === HAMZA_INTERN_ID
          ? { ...intern, history: { ...intern.history, [dateKey]: time } }
          : intern,
      ),
    )

    setDailyProgress((prev) => {
      const todayKey = toDateKey(new Date())
      const base = prev.dateKey === todayKey ? prev : { dateKey: todayKey, checkedIn: false, taskSubmitted: false, confettiShown: false }
      return evaluateDailyGoal({ ...base, checkedIn: true })
    })

    appendLedger({
      actor: 'Hamza',
      actorRole: 'Intern',
      action: 'Checked in',
      category: 'check-in',
      detail: `Intern check-in at ${time}`,
    })
    triggerCelebration()
  }, [evaluateDailyGoal, triggerCelebration, appendLedger])

  const setInternAttendanceForDate = useCallback((internId: string, dateKey: string) => {
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    setInternRoster((prev) => {
      const intern = prev.find((i) => i.id === internId)
      if (intern) {
        const marking = !intern.history[dateKey]
        appendLedger({
          actor: 'Admin',
          actorRole: 'Super Admin',
          action: marking ? 'Marked present' : 'Marked absent',
          category: 'attendance',
          detail: `${intern.name} · ${dateKey}`,
        })
      }
      const updated = prev.map((i) => {
        if (i.id !== internId) return i
        if (i.history[dateKey]) {
          const { [dateKey]: _, ...rest } = i.history
          return { ...i, history: rest }
        }
        return { ...i, history: { ...i.history, [dateKey]: time } }
      })
      if (internId === HAMZA_INTERN_ID && dateKey === toDateKey(new Date())) {
        const hamza = updated.find((i) => i.id === HAMZA_INTERN_ID)!
        setAttendance((att) => syncHamzaToAttendance(att, hamza))
      }
      return updated
    })
  }, [appendLedger])

  const toggleInternAttendance = useCallback((internId: string) => {
    setInternAttendanceForDate(internId, toDateKey(new Date()))
  }, [setInternAttendanceForDate])

  const submitTask = useCallback(
    (id: string, submission: Omit<TaskSubmission, 'submittedAt'>) => {
      let taskTitle = ''
      const updater = (t: TaskItem) => {
        if (t.id === id) {
          taskTitle = t.title
          return {
            ...t,
            status: 'submitted' as const,
            read: true,
            submission: { ...submission, submittedAt: new Date().toISOString() },
          }
        }
        return t
      }

      setTasks((prev) => prev.map(updater))
      setAdminAllTasks((prev) => prev.map(updater))

      setDailyProgress((prev) => {
        const todayKey = toDateKey(new Date())
        const base = prev.dateKey === todayKey ? prev : { dateKey: todayKey, checkedIn: false, taskSubmitted: false, confettiShown: false }
        return evaluateDailyGoal({ ...base, taskSubmitted: true })
      })

      appendLedger({
        actor: 'Hamza',
        actorRole: 'Intern',
        action: 'Submitted task',
        category: 'task',
        detail: taskTitle || id,
      })
      triggerCelebration()
    },
    [evaluateDailyGoal, triggerCelebration, appendLedger],
  )

  const markTaskRead = useCallback((id: string) => {
    const updater = (t: TaskItem) => (t.id === id && !t.read ? { ...t, read: true } : t)
    setTasks((prev) => prev.map(updater))
    setAdminAllTasks((prev) => prev.map(updater))
  }, [])

  const reviewTaskStatus = useCallback((id: string, status: 'needs_revision' | 'approved') => {
    let taskTitle = ''
    const updater = (t: TaskItem) => {
      if (t.id !== id) return t
      taskTitle = t.title
      return { ...t, status, read: true }
    }
    setTasks((prev) => prev.map(updater))
    setAdminAllTasks((prev) => prev.map(updater))
    appendLedger({
      actor: 'Admin',
      actorRole: 'Super Admin',
      action: status === 'approved' ? 'Approved task' : 'Requested revision',
      category: 'task',
      detail: taskTitle || id,
    })
  }, [appendLedger])

  const createAdminMeeting = useCallback((input: CreateMeetingInput) => {
    const id = meetingIdRef.current++
    const meetLink = generateMeetLink()
    const meeting: AdminMeeting = {
      id,
      title: input.title,
      description: input.description,
      date: input.date,
      time: input.time,
      meetLink,
      recipientLabel: input.recipientLabel,
      recipientIds: input.recipientIds,
      when: 'upcoming',
      status: 'scheduled',
    }
    setAdminMeetings((prev) => [meeting, ...prev])
    appendLedger({
      actor: 'Admin',
      actorRole: 'Super Admin',
      action: 'Scheduled meeting',
      category: 'meeting',
      detail: `${input.title} · ${input.recipientLabel}`,
    })
  }, [appendLedger])

  const adminCheckIn = useCallback((email: string) => {
    const key = email.trim().toLowerCase()
    setAdminAttendanceByEmail((prev) => {
      const current = getAdminAttendance(prev, key)
      return { ...prev, [key]: adminCheckInRecord(key, current) }
    })
    appendLedger({
      actor: key.split('@')[0],
      actorRole: 'Admin',
      action: 'Admin check-in',
      category: 'check-in',
      detail: 'Admin checked in (not counted in intern metrics)',
    })
    triggerCelebration()
  }, [triggerCelebration, appendLedger])

  const setPersonRole = useCallback((personId: string, role: AppRole) => {
    setPeopleRegistry((prev) => {
      const person = prev.find((p) => p.id === personId)
      if (person && person.role !== role) {
        appendLedger({
          actor: 'Admin',
          actorRole: 'Super Admin',
          action: 'Updated role',
          category: 'role',
          detail: `${person.name} → ${role}`,
        })
      }
      return updatePersonRole(prev, personId, role)
    })
  }, [appendLedger])

  const setPersonDepartment = useCallback((personId: string, department: InternDepartment | null) => {
    setPeopleRegistry((prev) => {
      const person = prev.find((p) => p.id === personId)
      if (person && person.department !== department) {
        appendLedger({
          actor: 'Admin',
          actorRole: 'Super Admin',
          action: 'Updated department',
          category: 'role',
          detail: `${person.name} → ${department ?? 'Unassigned'}`,
        })
      }
      return updatePersonDepartment(prev, personId, department)
    })
  }, [appendLedger])

  const setOwnAdminRole = useCallback((email: string, role: AppRole) => {
    const key = email.trim().toLowerCase()
    setPeopleRegistry((prev) =>
      prev.map((p) => (p.email?.toLowerCase() === key ? { ...p, role } : p)),
    )
  }, [])

  const createAdminProject = useCallback((title: string, description: string, departments: ProjectDepartment[]) => {
    const project: AdminProject = {
      id: `proj-${projectIdRef.current++}`,
      title,
      description,
      departments,
      createdAt: new Date().toISOString(),
    }
    setAdminProjects((prev) => [project, ...prev])
    appendLedger({
      actor: 'Admin',
      actorRole: 'Super Admin',
      action: 'Created project',
      category: 'project',
      detail: title,
    })
  }, [appendLedger])

  const deleteAdminProject = useCallback((id: string) => {
    setAdminProjects((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const publishTrainingNote = useCallback((field: string, content: string) => {
    const note: AdminTrainingNote = {
      id: `note-${Date.now()}`,
      field,
      content,
      publishedAt: new Date().toISOString(),
    }
    setAdminTrainingNotes((prev) => [note, ...prev])
    appendLedger({
      actor: 'Admin',
      actorRole: 'Super Admin',
      action: 'Published training note',
      category: 'training',
      detail: `${field}: ${content.slice(0, 80)}${content.length > 80 ? '…' : ''}`,
    })
  }, [appendLedger])

  const issueCertificate = useCallback((internId: string, internName: string, description: string) => {
    const cert: AdminCertificate = {
      id: `cert-${certIdRef.current++}`,
      internName,
      internId,
      description,
      issuedAt: new Date().toISOString(),
      certificateCode: `AV-${Date.now().toString(36).toUpperCase()}`,
    }
    setAdminCertificates((prev) => [cert, ...prev])
    appendLedger({
      actor: 'Admin',
      actorRole: 'Super Admin',
      action: 'Issued certificate',
      category: 'certificate',
      detail: `${internName} · ${description.slice(0, 60)}`,
    })
    return cert
  }, [appendLedger])

  const addKnowledgeLink = useCallback((categoryId: string, type: KnowledgeLinkType, title: string, url: string) => {
    const link: KnowledgeLink = { id: `link-${Date.now()}`, type, title, url }
    setKnowledgeCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, links: [...cat.links, link] } : cat,
      ),
    )
    appendLedger({
      actor: 'Admin',
      actorRole: 'Super Admin',
      action: 'Added knowledge link',
      category: 'knowledge',
      detail: title,
    })
  }, [appendLedger])

  const markInboxRead = useCallback(() => {
    setInbox((prev) => prev.map((m) => ({ ...m, unread: false })))
  }, [])

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((prev) => {
        const target = prev.find((n) => n.id === id)
        if (target?.type === 'inbox') markInboxRead()
        return prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      })
    },
    [markInboxRead],
  )

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    markInboxRead()
  }, [markInboxRead])

  const unreadNotificationCount = notifications.filter((n) => !n.read).length
  const unreadInboxCount = inbox.filter((m) => m.unread).length

  const value = useMemo(
    () => ({
      attendance,
      checkIn,
      inbox,
      setInbox,
      notifications,
      unreadNotificationCount,
      unreadInboxCount,
      metrics,
      tasks,
      submitTask,
      reviewTaskStatus,
      markTaskRead,
      celebrating,
      confettiActive,
      dailyGoalComplete,
      markNotificationRead,
      markAllNotificationsRead,
      internRoster,
      toggleInternAttendance,
      setInternAttendanceForDate,
      noCheckInsCount,
      checkedInInternCount,
      adminAllTasks,
      adminMeetings,
      createAdminMeeting,
      adminAttendanceByEmail,
      adminCheckIn,
      adminProjects,
      createAdminProject,
      deleteAdminProject,
      adminTrainingNotes,
      publishTrainingNote,
      adminCertificates,
      issueCertificate,
      knowledgeCategories,
      addKnowledgeLink,
      peopleRegistry,
      setPersonRole,
      setPersonDepartment,
      setOwnAdminRole,
      activityLedger,
    }),
    [
      attendance, checkIn, inbox, notifications, unreadNotificationCount, unreadInboxCount,
      metrics, tasks, submitTask, reviewTaskStatus, markTaskRead, celebrating, confettiActive, dailyGoalComplete,
      markNotificationRead, markAllNotificationsRead, internRoster, toggleInternAttendance,
      setInternAttendanceForDate, noCheckInsCount, checkedInInternCount, adminAllTasks, adminMeetings,
      createAdminMeeting, adminAttendanceByEmail, adminCheckIn, adminProjects, createAdminProject,
      deleteAdminProject, adminTrainingNotes, publishTrainingNote, adminCertificates, issueCertificate,
      knowledgeCategories, addKnowledgeLink, peopleRegistry, setPersonRole, setPersonDepartment,
      setOwnAdminRole, activityLedger,
    ],
  )

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}

export { getAdminAttendance }
export type { AttendanceState }
