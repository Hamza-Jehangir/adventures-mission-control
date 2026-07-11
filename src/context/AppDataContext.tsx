import {
  createContext, useContext, useState, useCallback, useRef, useMemo, useEffect, type ReactNode,
} from 'react'
import {
  meetings as seedMeetings,
  type InboxMessage,
  type AppNotification,
  type AdminMeeting,
} from '../data/mockData'
import { HAMZA_INTERN_ID, type InternRecord } from '../data/interns'
import { isTaskUnread, type TaskItem, type TaskSubmission } from '../data/projects'
import { toDateKey } from '../utils/dates'
import { useAuth } from './AuthContext'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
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
  updatePersonRole, updatePersonDepartment,
} from '../utils/peopleRegistry'
import {
  countPresentToday,
} from '../utils/internStorage'
import type { PersonEntry } from '../data/roles'
import type { AppRole, InternDepartment } from '../data/roles'
import { createLedgerEntry, type LedgerEntry } from '../utils/ledger'
import { useDebouncedSave } from '../utils/useDebouncedSave'
import {
  addBackendKnowledgeLink,
  appendBackendLedger,
  createBackendMeeting,
  createBackendProject,
  deleteBackendKnowledgeLink,
  deleteBackendProject,
  issueBackendCertificate,
  loadBackendCertificates,
  loadBackendInternRoster,
  loadBackendKnowledge,
  loadBackendLedger,
  loadBackendMeetings,
  loadBackendNotifications,
  loadBackendPeopleRegistry,
  loadBackendProjects,
  loadBackendTasks,
  loadBackendTrainingNotes,
  markAllBackendNotificationsRead,
  markBackendTaskRead,
  markBackendNotificationRead,
  publishBackendTrainingNote,
  reviewBackendTask,
  submitBackendTask,
  toggleBackendAttendance,
  updateBackendPersonRole,
} from '../services/backendData'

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
  deleteKnowledgeLink: (categoryId: string, linkId: string) => void
  peopleRegistry: PersonEntry[]
  setPersonRole: (personId: string, role: AppRole) => void
  setPersonDepartment: (personId: string, department: InternDepartment | null) => void
  setOwnAdminRole: (email: string, role: AppRole) => void
  activityLedger: LedgerEntry[]
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

const CELEBRATION_MS = 2800
const CONFETTI_MS = 4500

function omitRecordKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next = { ...record }
  delete next[key]
  return next
}

function isHamzaIntern(intern: InternRecord): boolean {
  return intern.id === HAMZA_INTERN_ID || intern.name === 'Hamza Faheem'
}

function syncHamzaToRoster(roster: InternRecord[], attendance: AttendanceState): InternRecord[] {
  const todayKey = toDateKey(new Date())
  const time = attendance.history[todayKey]
  return roster.map((intern) => {
    if (!isHamzaIntern(intern)) return intern
    if (time) {
      return { ...intern, history: { ...intern.history, [todayKey]: time } }
    }
    return { ...intern, history: omitRecordKey(intern.history, todayKey) }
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
  return { ...attendance, checkedIn: false, checkInTime: null, history: omitRecordKey(attendance.history, todayKey) }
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
  const [inbox, setInbox] = useState<InboxMessage[]>([])
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [adminAllTasks, setAdminAllTasks] = useState<TaskItem[]>([])
  const [internRoster, setInternRoster] = useState<InternRecord[]>([])
  const [adminMeetings, setAdminMeetings] = useState<AdminMeeting[]>([])
  const [adminAttendanceByEmail, setAdminAttendanceByEmail] = useState<Record<string, AttendanceState>>(loadAllAdminAttendance)
  // Supabase-owned state — start empty, hydrated from backend (not from localStorage)
  const [adminProjects, setAdminProjects] = useState<AdminProject[]>([])
  const [adminTrainingNotes, setAdminTrainingNotes] = useState<AdminTrainingNote[]>([])
  const [adminCertificates, setAdminCertificates] = useState<AdminCertificate[]>([])
  const [knowledgeCategories, setKnowledgeCategories] = useState<KnowledgeCategory[]>([])
  const [peopleRegistry, setPeopleRegistry] = useState<PersonEntry[]>([])
  const [activityLedger, setActivityLedger] = useState<LedgerEntry[]>([])
  const projectIdRef = useRef(1)
  const certIdRef = useRef(1)
  const initialAttendanceRef = useRef(attendance)
  const [celebrating, setCelebrating] = useState(false)
  const [confettiActive, setConfettiActive] = useState(false)
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const confettiTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const meetingIdRef = useRef(Math.max(0, ...seedMeetings.map((m) => m.id)) + 1)

  // Derive actor identity from authenticated user for ledger entries
  const { adminProfile, roles } = useAuth()
  const currentActorName = adminProfile?.name ?? 'Admin'
  const currentActorRole: string = roles.includes('super_admin') ? 'Super Admin'
    : roles.includes('coordinator') ? 'Coordinator'
    : roles.includes('track_lead') ? 'Track Lead'
    : roles.includes('trainer') ? 'Trainer'
    : roles.includes('intern') ? 'Intern'
    : 'Admin'

  useEffect(() => {
    let cancelled = false

    async function hydrateFromSupabase() {
      try {
        const [
          remoteAdminProjects,
          remoteAdminTrainingNotes,
          remoteAdminCertificates,
          remoteKnowledgeCategories,
          remoteActivityLedger,
          remoteInternRoster,
          remoteAdminMeetings,
          remoteTasks,
          remotePeopleRegistry,
          remoteNotifications,
        ] = await Promise.all([
          loadBackendProjects(),
          loadBackendTrainingNotes(),
          loadBackendCertificates(),
          loadBackendKnowledge(),
          loadBackendLedger(),
          loadBackendInternRoster(),
          loadBackendMeetings(),
          loadBackendTasks(),
          loadBackendPeopleRegistry(),
          loadBackendNotifications(),
        ])

        if (cancelled) return

      if (remoteInternRoster) setInternRoster(syncHamzaToRoster(remoteInternRoster, initialAttendanceRef.current))
      if (remoteAdminMeetings) {
        setAdminMeetings(remoteAdminMeetings)
        meetingIdRef.current = Math.max(meetingIdRef.current, ...remoteAdminMeetings.map((m) => m.id)) + 1
      }
      if (remoteAdminProjects) setAdminProjects(remoteAdminProjects)
      if (remoteTasks) {
        setTasks(remoteTasks)
        setAdminAllTasks(remoteTasks)
      }
      if (remotePeopleRegistry) setPeopleRegistry(remotePeopleRegistry)
      if (remoteNotifications) {
        setNotifications(remoteNotifications.notifications)
        if (remoteNotifications.inbox.length > 0) setInbox(remoteNotifications.inbox)
      }
      if (remoteAdminTrainingNotes) setAdminTrainingNotes(remoteAdminTrainingNotes)
      if (remoteAdminCertificates) setAdminCertificates(remoteAdminCertificates)
      // Fall back to hardcoded defaults if Supabase has no kb_articles rows yet
      setKnowledgeCategories(
        remoteKnowledgeCategories && remoteKnowledgeCategories.length > 0
          ? remoteKnowledgeCategories
          : DEFAULT_KNOWLEDGE_CATEGORIES,
      )
      if (remoteActivityLedger) setActivityLedger(remoteActivityLedger)
      } catch (err) {
        console.error('Failed to hydrate AppDataContext from Supabase:', err)
      }
    }

    void hydrateFromSupabase()

    return () => {
      cancelled = true
    }
  }, [])

  // Supabase Realtime Listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    const channel = supabase
      .channel('public-schema-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        (payload) => {
          const table = payload.table
          if (table === 'kb_articles') {
            void loadBackendKnowledge().then((data) => {
              if (data) setKnowledgeCategories(data.length > 0 ? data : DEFAULT_KNOWLEDGE_CATEGORIES)
            })
          } else if (table === 'training_modules') {
            void loadBackendTrainingNotes().then((data) => {
              if (data) setAdminTrainingNotes(data)
            })
          } else if (table === 'certificates') {
            void loadBackendCertificates().then((data) => {
              if (data) setAdminCertificates(data)
            })
          } else if (table === 'projects') {
            void loadBackendProjects().then((data) => {
              if (data) setAdminProjects(data)
            })
          } else if (table === 'tasks' || table === 'task_submissions') {
            void loadBackendTasks().then((data) => {
              if (data) {
                setTasks(data)
                setAdminAllTasks(data)
              }
            })
          } else if (table === 'activity_ledger') {
            void loadBackendLedger().then((data) => {
              if (data) setActivityLedger(data)
            })
          } else if (table === 'profiles' || table === 'user_roles') {
            void loadBackendInternRoster().then((data) => {
              if (data) setInternRoster(syncHamzaToRoster(data, initialAttendanceRef.current))
            })
            void loadBackendPeopleRegistry().then((data) => {
              if (data) setPeopleRegistry(data)
            })
          } else if (table === 'notifications') {
            void loadBackendNotifications().then((data) => {
              if (data) {
                setNotifications(data.notifications)
                if (data.inbox.length > 0) setInbox(data.inbox)
              }
            })
          } else if (table === 'meetings') {
            void loadBackendMeetings().then((data) => {
              if (data) {
                setAdminMeetings(data)
                meetingIdRef.current = Math.max(meetingIdRef.current, ...data.map((m) => m.id)) + 1
              }
            })
          }
        }
      )
      .subscribe()

    return () => {
      if (supabase) {
        void supabase.removeChannel(channel)
      }
    }
  }, [initialAttendanceRef])

  // Only persist intern-side state locally (offline resilience).
  // All admin data (meetings, projects, training, certs, knowledge, ledger)
  // is now owned by Supabase — do NOT write it back to localStorage.
  useDebouncedSave(attendance, (v) => {
    saveAttendance(v)
  })
  useDebouncedSave(dailyProgress, (v) => {
    saveDailyProgress(v)
  })
  useDebouncedSave(adminAttendanceByEmail, (v) => {
    saveAllAdminAttendance(v)
  })

  const appendLedger = useCallback((entry: Omit<LedgerEntry, 'id' | 'timestamp'>) => {
    const ledgerEntry = createLedgerEntry(entry)
    setActivityLedger((prev) => [ledgerEntry, ...prev])
    void appendBackendLedger(entry)
  }, [])

  // Intern-only counts — never includes admin check-ins
  const checkedInInternCount = countPresentToday(internRoster)
  const noCheckInsCount = Math.max(0, internRoster.length - checkedInInternCount)

  const unreadTasks = useMemo(() => tasks.filter(isTaskUnread).length, [tasks])
  const tasksCompleted = useMemo(() => tasks.filter((t) => t.status === 'approved').length, [tasks])
  const dailyGoalComplete = dailyProgress.checkedIn && dailyProgress.taskSubmitted

  const metrics: MetricsState = useMemo(() => ({
    performanceScore: 0,
    openTasks: unreadTasks,
    unreadTasks,
    trainingCompleted: 0,
    trainingTotal: 0,
    tasksCompleted,
  }), [unreadTasks, tasksCompleted])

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
      prev.map((intern) => {
        if (!isHamzaIntern(intern)) return intern
        void toggleBackendAttendance(intern.id, dateKey, time, true)
        return { ...intern, history: { ...intern.history, [dateKey]: time } }
      }),
    )

    setDailyProgress((prev) => {
      const todayKey = toDateKey(new Date())
      const base = prev.dateKey === todayKey ? prev : { dateKey: todayKey, checkedIn: false, taskSubmitted: false, confettiShown: false }
      return evaluateDailyGoal({ ...base, checkedIn: true })
    })

    appendLedger({
      actor: currentActorName,
      actorRole: 'Intern',
      action: 'Checked in',
      category: 'check-in',
      detail: `Intern check-in at ${time}`,
    })
    triggerCelebration()
  }, [evaluateDailyGoal, triggerCelebration, appendLedger, currentActorName])

  const setInternAttendanceForDate = useCallback((internId: string, dateKey: string) => {
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    setInternRoster((prev) => {
      const intern = prev.find((i) => i.id === internId)
      if (intern) {
        const marking = !intern.history[dateKey]
        appendLedger({
          actor: currentActorName,
          actorRole: currentActorRole,
          action: marking ? 'Marked present' : 'Marked absent',
          category: 'attendance',
          detail: `${intern.name} · ${dateKey}`,
        })
      }
      const updated = prev.map((i) => {
        if (i.id !== internId) return i
        if (i.history[dateKey]) {
          void toggleBackendAttendance(internId, dateKey, time, false)
          return { ...i, history: omitRecordKey(i.history, dateKey) }
        }
        void toggleBackendAttendance(internId, dateKey, time, true)
        return { ...i, history: { ...i.history, [dateKey]: time } }
      })
      const hamza = updated.find(isHamzaIntern)
      if (hamza && internId === hamza.id && dateKey === toDateKey(new Date())) {
        setAttendance((att) => syncHamzaToAttendance(att, hamza))
      }
      return updated
    })
  }, [appendLedger, currentActorName, currentActorRole])

  const toggleInternAttendance = useCallback((internId: string) => {
    setInternAttendanceForDate(internId, toDateKey(new Date()))
  }, [setInternAttendanceForDate])

  const submitTask = useCallback(
    async (id: string, submission: Omit<TaskSubmission, 'submittedAt'>) => {
      let taskTitle = ''
      const previousTasks = [...tasks]
      const previousAdminTasks = [...adminAllTasks]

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
      
      try {
        const targetTask = tasks.find((task) => task.id === id) ?? adminAllTasks.find((task) => task.id === id)
        await submitBackendTask(id, submission, targetTask?.assignee)

        setDailyProgress((prev) => {
          const todayKey = toDateKey(new Date())
          const base = prev.dateKey === todayKey ? prev : { dateKey: todayKey, checkedIn: false, taskSubmitted: false, confettiShown: false }
          return evaluateDailyGoal({ ...base, taskSubmitted: true })
        })

        appendLedger({
          actor: currentActorName,
          actorRole: 'Intern',
          action: 'Submitted task',
          category: 'task',
          detail: taskTitle || id,
        })
        triggerCelebration()
      } catch (err) {
        setTasks(previousTasks)
        setAdminAllTasks(previousAdminTasks)
        const msg = err instanceof Error ? err.message : 'Unknown error'
        window.alert(`Submission failed: ${msg}`)
      }
    },
    [evaluateDailyGoal, triggerCelebration, appendLedger, tasks, adminAllTasks, currentActorName],
  )

  const markTaskRead = useCallback((id: string) => {
    const updater = (t: TaskItem) => (t.id === id && !t.read ? { ...t, read: true } : t)
    setTasks((prev) => prev.map(updater))
    setAdminAllTasks((prev) => prev.map(updater))
    const targetTask = tasks.find((task) => task.id === id) ?? adminAllTasks.find((task) => task.id === id)
    void markBackendTaskRead(id, targetTask?.assignee)
  }, [adminAllTasks, tasks])

  const reviewTaskStatus = useCallback((id: string, status: 'needs_revision' | 'approved') => {
    let taskTitle = ''
    const updater = (t: TaskItem) => {
      if (t.id !== id) return t
      taskTitle = t.title
      return { ...t, status, read: true }
    }
    setTasks((prev) => prev.map(updater))
    setAdminAllTasks((prev) => prev.map(updater))
    void reviewBackendTask(id, status)
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: status === 'approved' ? 'Approved task' : 'Requested revision',
      category: 'task',
      detail: taskTitle || id,
    })
  }, [appendLedger, currentActorName, currentActorRole])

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
    void createBackendMeeting({
      title: input.title,
      description: input.description,
      date: input.date,
      time: input.time,
      meetLink,
      recipientLabel: input.recipientLabel,
      recipientIds: input.recipientIds,
    })
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Scheduled meeting',
      category: 'meeting',
      detail: `${input.title} · ${input.recipientLabel}`,
    })
  }, [appendLedger, currentActorName, currentActorRole])

  const adminCheckIn = useCallback((email: string) => {
    const key = email.trim().toLowerCase()
    setAdminAttendanceByEmail((prev) => {
      const current = getAdminAttendance(prev, key)
      return { ...prev, [key]: adminCheckInRecord(key, current) }
    })
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Admin check-in',
      category: 'check-in',
      detail: 'Admin checked in (not counted in intern metrics)',
    })
    triggerCelebration()
  }, [triggerCelebration, appendLedger, currentActorName, currentActorRole])

  const setPersonRole = useCallback((personId: string, role: AppRole) => {
    setPeopleRegistry((prev) => {
      const person = prev.find((p) => p.id === personId)
      if (person && person.role !== role) {
        appendLedger({
          actor: currentActorName,
          actorRole: currentActorRole,
          action: 'Updated role',
          category: 'role',
          detail: `${person.name} → ${role}`,
        })
      }
      return updatePersonRole(prev, personId, role)
    })
    void updateBackendPersonRole(personId, role)
  }, [appendLedger, currentActorName, currentActorRole])

  const setPersonDepartment = useCallback((personId: string, department: InternDepartment | null) => {
    setPeopleRegistry((prev) => {
      const person = prev.find((p) => p.id === personId)
      if (person && person.department !== department) {
        appendLedger({
          actor: currentActorName,
          actorRole: currentActorRole,
          action: 'Updated department',
          category: 'role',
          detail: `${person.name} → ${department ?? 'Unassigned'}`,
        })
      }
      return updatePersonDepartment(prev, personId, department)
    })
  }, [appendLedger, currentActorName, currentActorRole])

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
    void createBackendProject(title, description, departments).then((saved) => {
      if (!saved) return
      setAdminProjects((prev) => prev.map((item) => (item.id === project.id ? saved : item)))
    })
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Created project',
      category: 'project',
      detail: title,
    })
  }, [appendLedger, currentActorName, currentActorRole])

  const deleteAdminProject = useCallback((id: string) => {
    setAdminProjects((prev) => prev.filter((p) => p.id !== id))
    void deleteBackendProject(id)
  }, [])

  const publishTrainingNote = useCallback((field: string, content: string) => {
    const note: AdminTrainingNote = {
      id: `note-${Date.now()}`,
      field,
      content,
      publishedAt: new Date().toISOString(),
    }
    setAdminTrainingNotes((prev) => [note, ...prev])
    void publishBackendTrainingNote(field, content).then((saved) => {
      if (!saved) return
      setAdminTrainingNotes((prev) => prev.map((item) => (item.id === note.id ? saved : item)))
    })
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Published training note',
      category: 'training',
      detail: `${field}: ${content.slice(0, 80)}${content.length > 80 ? '…' : ''}`,
    })
  }, [appendLedger, currentActorName, currentActorRole])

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
    void issueBackendCertificate(internId, description, cert.certificateCode)
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Issued certificate',
      category: 'certificate',
      detail: `${internName} · ${description.slice(0, 60)}`,
    })
    return cert
  }, [appendLedger, currentActorName, currentActorRole])

  const addKnowledgeLink = useCallback((categoryId: string, type: KnowledgeLinkType, title: string, url: string) => {
    const link: KnowledgeLink = { id: `link-${Date.now()}`, type, title, url }
    const categoryName = knowledgeCategories.find((cat) => cat.id === categoryId)?.name ?? categoryId
    setKnowledgeCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, links: [...cat.links, link] } : cat,
      ),
    )
    void addBackendKnowledgeLink(categoryName, type, title, url).then((savedId) => {
      if (!savedId) return
      setKnowledgeCategories((prev) =>
        prev.map((cat) =>
          cat.id === categoryId
            ? { ...cat, links: cat.links.map((item) => (item.id === link.id ? { ...item, id: savedId } : item)) }
            : cat,
        ),
      )
    })
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Added knowledge link',
      category: 'knowledge',
      detail: title,
    })
  }, [appendLedger, currentActorName, currentActorRole, knowledgeCategories])

  const deleteKnowledgeLink = useCallback((categoryId: string, linkId: string) => {
    const category = knowledgeCategories.find((cat) => cat.id === categoryId)
    const link = category?.links.find((item) => item.id === linkId)
    setKnowledgeCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, links: cat.links.filter((item) => item.id !== linkId) } : cat,
      ),
    )
    void deleteBackendKnowledgeLink(linkId)
    appendLedger({
      actor: currentActorName,
      actorRole: currentActorRole,
      action: 'Deleted knowledge link',
      category: 'knowledge',
      detail: link?.title ?? linkId,
    })
  }, [appendLedger, currentActorName, currentActorRole, knowledgeCategories])

  const markInboxRead = useCallback(() => {
    setInbox((prev) => prev.map((m) => ({ ...m, unread: false })))
  }, [])

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((prev) => {
      const target = prev.find((n) => n.id === id)
      if (target?.type === 'inbox') markInboxRead()
      void markBackendNotificationRead(id)
      return prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    })
    },
    [markInboxRead],
  )

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    markInboxRead()
    void markAllBackendNotificationsRead()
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
      deleteKnowledgeLink,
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
      knowledgeCategories, addKnowledgeLink, deleteKnowledgeLink, peopleRegistry, setPersonRole, setPersonDepartment,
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
