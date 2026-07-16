import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { InternRecord } from '../data/interns'
import type { AdminMeeting } from '../data/mockData'
import type {
  AdminCertificate, AdminProject, AdminTrainingNote, KnowledgeCategory, KnowledgeLinkType, ProjectDepartment,
} from '../data/adminContent'
import { DEFAULT_KNOWLEDGE_CATEGORIES } from '../data/adminContent'
import type { LedgerEntry } from '../utils/ledger'
import type { TaskItem, TaskStatus, TaskSubmission } from '../data/projects'
import type { AppNotification, InboxMessage } from '../data/mockData'
import type { AppRole, InternDepartment, PersonEntry } from '../data/roles'
import type { DailyProgress } from '../utils/storage'

const ROLE_LABELS: Record<string, AppRole> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  team_member: 'Team Member',
  management_trainee: 'Management Trainee',
}

const ROLE_VALUES: Record<AppRole, string> = {
  'Super Admin': 'super_admin',
  'Admin': 'admin',
  'Team Member': 'team_member',
  'Management Trainee': 'management_trainee',
}

function initials(name: string): string {
  return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
}

export async function loadBackendInternRoster(): Promise<InternRecord[] | null> {
  if (!isSupabaseConfigured || !supabase) return null

  const { data: interns, error: internsError } = await supabase
    .from('interns')
    .select('id, full_name, initials, email, user_id')
    .order('full_name')

  if (internsError) {
    console.warn('Supabase interns load failed:', internsError.message)
    return null
  }

  const { data: attendance, error: attendanceError } = await supabase
    .from('attendance')
    .select('intern_id, date_key, check_in_time')

  if (attendanceError) {
    console.warn('Supabase attendance load failed:', attendanceError.message)
  }

  const attendanceMap = new Map<string, Record<string, string>>()
  
  // Single pass to build the hash map
  for (const row of attendance ?? []) {
    if (row.intern_id && row.date_key && row.check_in_time) {
      if (!attendanceMap.has(row.intern_id)) {
        attendanceMap.set(row.intern_id, {})
      }
      attendanceMap.get(row.intern_id)![row.date_key] = row.check_in_time
    }
  }

  // Single pass to construct the final array
  return (interns ?? []).map((intern) => {
    return {
      id: intern.id,
      name: intern.full_name,
      initials: intern.initials ?? initials(intern.full_name),
      email: intern.email ?? undefined,
      userId: intern.user_id ?? undefined,
      history: attendanceMap.get(intern.id) ?? {},
    }
  })
}

export async function toggleBackendAttendance(internId: string, dateKey: string, time: string, present: boolean) {
  if (!isSupabaseConfigured || !supabase) return

  if (!present) {
    const { error } = await supabase
      .from('attendance')
      .delete()
      .eq('intern_id', internId)
      .eq('date_key', dateKey)
    if (error) console.warn('Supabase attendance delete failed:', error.message)
    return
  }

  const { error } = await supabase
    .from('attendance')
    .upsert({
      intern_id: internId,
      date_key: dateKey,
      check_in_time: time,
    }, { onConflict: 'intern_id,date_key' })

  if (error) console.warn('Supabase attendance save failed:', error.message)
}

export async function loadBackendDailyProgress(dateKey: string): Promise<DailyProgress | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('daily_progress')
    .select('date_key, checked_in, task_submitted, confetti_shown')
    .eq('user_id', user.id)
    .eq('date_key', dateKey)
    .maybeSingle()

  if (error) {
    console.warn('Supabase daily progress load failed:', error.message)
    return null
  }

  if (!data) return null

  return {
    dateKey: data.date_key,
    checkedIn: data.checked_in,
    taskSubmitted: data.task_submitted,
    confettiShown: data.confetti_shown,
  }
}

export async function upsertBackendDailyProgress(progress: DailyProgress): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const { error } = await supabase
    .from('daily_progress')
    .upsert({
      user_id: user.id,
      date_key: progress.dateKey,
      checked_in: progress.checkedIn,
      task_submitted: progress.taskSubmitted,
      confetti_shown: progress.confettiShown,
    }, { onConflict: 'user_id,date_key' })

  if (error) {
    console.warn('Supabase daily progress save failed:', error.message)
    return false
  }

  return true
}

export async function loadBackendProjects(): Promise<AdminProject[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('projects')
    .select('id, name, description, departments, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Supabase projects load failed:', error.message)
    return null
  }

  return (data ?? []).map((project) => ({
    id: project.id,
    title: project.name,
    description: project.description ?? '',
    departments: (project.departments ?? []) as ProjectDepartment[],
    createdAt: project.created_at,
  }))
}

export async function createBackendProject(title: string, description: string, departments: ProjectDepartment[]) {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('projects')
    .insert({ name: title, description, departments })
    .select('id, name, description, departments, created_at')
    .single()

  if (error) {
    console.warn('Supabase project create failed:', error.message)
    return null
  }

  return {
    id: data.id,
    title: data.name,
    description: data.description ?? '',
    departments: (data.departments ?? []) as ProjectDepartment[],
    createdAt: data.created_at,
  } satisfies AdminProject
}

export async function deleteBackendProject(id: string) {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) console.warn('Supabase project delete failed:', error.message)
}

export async function loadBackendMeetings(): Promise<AdminMeeting[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('meetings')
    .select('id, title, description, starts_at, meet_link, recipient_label, status, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Supabase meetings load failed:', error.message)
    return null
  }

  return (data ?? []).map((meeting, index) => {
    const startsAt = meeting.starts_at ? new Date(meeting.starts_at) : null
    return {
      id: index + 1,
      title: meeting.title,
      description: meeting.description ?? '',
      date: startsAt?.toISOString().slice(0, 10) ?? '',
      time: startsAt?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) ?? '',
      meetLink: meeting.meet_link ?? '',
      recipientLabel: meeting.recipient_label ?? 'All interns',
      recipientIds: 'all',
      when: startsAt && startsAt.getTime() < Date.now() ? 'past' : 'upcoming',
      status: meeting.status === 'completed' ? 'completed' : 'scheduled',
    }
  })
}

export async function createBackendMeeting(input: {
  title: string
  description: string
  date: string
  time: string
  meetLink: string
  recipientLabel: string
  recipientIds: string[] | 'all'
}) {
  if (!isSupabaseConfigured || !supabase) return
  const startsAt = input.date ? new Date(`${input.date}T${input.time || '00:00'}`).toISOString() : null
  const { data: meeting, error } = await supabase.from('meetings').insert({
    title: input.title,
    description: input.description,
    starts_at: startsAt,
    meet_link: input.meetLink,
    recipient_label: input.recipientLabel,
  }).select('id').single()
  if (error) console.warn('Supabase meeting create failed:', error.message)

  if (meeting?.id) {
    const internIds = input.recipientIds === 'all'
      ? await loadAllInternIds()
      : input.recipientIds

    if (internIds.length > 0) {
      const { error: attendeeError } = await supabase.from('meeting_attendees').insert(
        internIds.map((internId) => ({ meeting_id: meeting.id, intern_id: internId })),
      )
      if (attendeeError) console.warn('Supabase meeting attendees failed:', attendeeError.message)
    }

    const { error: emailError } = await supabase.functions.invoke('send-meeting-email', {
      body: { meetingId: meeting.id },
    })
    if (emailError) console.warn('Supabase meeting email function failed:', emailError.message)
  }

  const { error: notificationError } = await supabase.from('notifications').insert({
    title: 'Meeting scheduled',
    body: `${input.title} - ${input.recipientLabel}`,
    link: '/dashboard/meetings',
  })
  if (notificationError) console.warn('Supabase meeting notification failed:', notificationError.message)
}

async function loadAllInternIds(): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('interns')
    .select('id, email, user_id')
    .or('email.not.is.null,user_id.not.is.null')
  if (error) {
    console.warn('Supabase intern id load failed:', error.message)
    return []
  }
  return (data ?? []).map((row) => row.id)
}

export async function loadBackendKnowledge(): Promise<KnowledgeCategory[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('kb_articles')
    .select('id, category, link_type, title, url')
    .order('category')

  if (error) {
    console.warn('Supabase knowledge load failed:', error.message)
    return null
  }

  const categories = new Map<string, KnowledgeCategory>()
  for (const row of data ?? []) {
    if (!categories.has(row.category)) {
      const defaultCat = DEFAULT_KNOWLEDGE_CATEGORIES.find((c) => c.name.toLowerCase() === row.category.toLowerCase())
      categories.set(row.category, {
        id: defaultCat?.id ?? row.category.toLowerCase().replace(/\s+/g, '-'),
        name: row.category,
        description: defaultCat?.description ?? '',
        accent: defaultCat?.accent ?? 'from-teal-500 to-cyan-600',
        links: [],
      })
    }
    categories.get(row.category)!.links.push({
      id: row.id,
      type: (row.link_type ?? 'article') as KnowledgeLinkType,
      title: row.title,
      url: row.url ?? '',
    })
  }

  return [...categories.values()]
}

export async function addBackendKnowledgeLink(category: string, type: KnowledgeLinkType, title: string, url: string) {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('kb_articles')
    .insert({ category, link_type: type, title, url })
    .select('id')
    .single()

  if (error) {
    console.warn('Supabase knowledge create failed:', error.message)
    return null
  }

  return data.id as string
}

export async function deleteBackendKnowledgeLink(id: string) {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('kb_articles').delete().eq('id', id)
  if (error) console.warn('Supabase knowledge delete failed:', error.message)
}

export async function loadBackendTrainingNotes(): Promise<AdminTrainingNote[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('training_modules')
    .select('id, field, content, published_at')
    .order('published_at', { ascending: false })

  if (error) {
    console.warn('Supabase training load failed:', error.message)
    return null
  }

  return (data ?? []).map((note) => ({
    id: note.id,
    field: note.field ?? 'General',
    content: note.content ?? '',
    publishedAt: note.published_at,
  }))
}

export async function publishBackendTrainingNote(field: string, content: string) {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('training_modules')
    .insert({ title: field, field, content })
    .select('id, field, content, published_at')
    .single()

  if (error) {
    console.warn('Supabase training create failed:', error.message)
    return null
  }

  return {
    id: data.id,
    field: data.field ?? field,
    content: data.content ?? content,
    publishedAt: data.published_at,
  } satisfies AdminTrainingNote
}

export async function loadBackendCertificates(): Promise<AdminCertificate[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('certificates')
    .select('id, intern_id, description, certificate_code, issued_at, interns(full_name)')
    .order('issued_at', { ascending: false })

  if (error) {
    console.warn('Supabase certificates load failed:', error.message)
    return null
  }

  return (data ?? []).map((cert) => ({
    id: cert.id,
    internId: cert.intern_id,
    internName: (cert.interns as { full_name?: string } | null)?.full_name ?? 'Participant',
    description: cert.description,
    issuedAt: cert.issued_at,
    certificateCode: cert.certificate_code,
  }))
}

export async function issueBackendCertificate(internId: string, description: string, certificateCode: string) {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase
    .from('certificates')
    .insert({ intern_id: internId, description, certificate_code: certificateCode })
  if (error) console.warn('Supabase certificate issue failed:', error.message)
}

export async function loadBackendTrainingCompletion(): Promise<string[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('training_attendance')
    .select('module_id')
    .not('completed_at', 'is', null)

  if (error) {
    console.warn('Supabase training completion load failed:', error.message)
    return null
  }

  return (data ?? []).map((row) => row.module_id as string)
}

export async function toggleBackendTrainingModuleComplete(moduleId: string, completed: boolean): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const { data: internRow } = await supabase
    .from('interns')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!internRow?.id) {
    console.warn('No intern record linked to current user for training completion')
    return false
  }

  if (!completed) {
    const { error } = await supabase
      .from('training_attendance')
      .delete()
      .eq('module_id', moduleId)
      .eq('intern_id', internRow.id)

    if (error) {
      console.warn('Supabase training completion delete failed:', error.message)
      return false
    }
    return true
  }

  const { error } = await supabase
    .from('training_attendance')
    .upsert({
      module_id: moduleId,
      intern_id: internRow.id,
      completed_at: new Date().toISOString(),
    }, { onConflict: 'module_id,intern_id' })

  if (error) {
    console.warn('Supabase training completion save failed:', error.message)
    return false
  }

  return true
}

export interface VerifiedCertificate {
  certificateCode: string
  description: string
  internName: string
  issuedAt: string
}

export async function verifyBackendCertificate(code: string): Promise<VerifiedCertificate | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const trimmed = code.trim()
  if (!trimmed) return null

  const { data, error } = await supabase.rpc('verify_certificate', { p_code: trimmed })

  if (error) {
    console.warn('Supabase certificate verification failed:', error.message)
    return null
  }

  const row = Array.isArray(data) ? data[0] : data
  if (!row) return null

  return {
    certificateCode: row.certificate_code,
    description: row.description,
    internName: row.intern_name,
    issuedAt: row.issued_at,
  }
}

export async function loadBackendLedger(): Promise<LedgerEntry[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('activity_ledger')
    .select('id, actor_label, action, category, detail, created_at')
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    console.warn('Supabase ledger load failed:', error.message)
    return null
  }

  return (data ?? []).map((entry) => ({
    id: entry.id,
    timestamp: entry.created_at,
    actor: entry.actor_label ?? 'System',
    actorRole: '',
    action: entry.action,
    category: entry.category as LedgerEntry['category'],
    detail: entry.detail ?? '',
  }))
}

export async function appendBackendLedger(entry: Omit<LedgerEntry, 'id' | 'timestamp'>) {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('activity_ledger').insert({
    actor_label: entry.actor,
    action: entry.action,
    category: entry.category,
    detail: entry.detail,
  })
  if (error) console.warn('Supabase ledger insert failed:', error.message)
}

export async function loadBackendPeopleRegistry(): Promise<PersonEntry[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select('id, email, full_name, user_roles(role)')
    .order('full_name')

  if (profilesError) {
    console.warn('Supabase people profiles load failed:', profilesError.message)
    return null
  }

  const { data: interns, error: internsError } = await supabase
    .from('interns')
    .select('id, user_id, full_name, email, tracks(name)')
    .order('full_name')

  if (internsError) console.warn('Supabase people interns load failed:', internsError.message)

  const people = new Map<string, PersonEntry>()

  for (const profile of (profiles ?? []) as unknown as {
    id: string
    email: string
    full_name: string | null
    user_roles: { role: string }[]
  }[]) {
    const roles = profile.user_roles?.map((row) => row.role).filter((role) => role in ROLE_LABELS) ?? []
    const primaryRole = roles[0] ?? 'management_trainee'
    const kind = primaryRole === 'management_trainee' ? 'intern' : 'admin'
    people.set(profile.id, {
      id: profile.id,
      name: profile.full_name ?? profile.email.split('@')[0],
      email: profile.email,
      kind,
      role: ROLE_LABELS[primaryRole] ?? 'Management Trainee',
      department: null,
    })
  }

  for (const intern of (interns ?? []) as unknown as {
    id: string
    user_id: string | null
    full_name: string
    email: string | null
    tracks: { name: string } | null
  }[]) {
    const key = intern.user_id ?? intern.id
    const existing = people.get(key)
    people.set(key, {
      id: existing?.id ?? intern.id,
      name: intern.full_name,
      email: existing?.email ?? intern.email ?? undefined,
      kind: 'intern',
      role: existing?.role ?? 'Management Trainee',
      department: (intern.tracks?.name as InternDepartment | null) ?? existing?.department ?? null,
    })
  }

  return [...people.values()]
}

export async function updateBackendPersonRole(personId: string, role: AppRole) {
  if (!isSupabaseConfigured || !supabase) return
  const roleValue = ROLE_VALUES[role]
  const { error: deleteError } = await supabase.from('user_roles').delete().eq('user_id', personId)
  if (deleteError) {
    console.warn('Supabase role delete failed:', deleteError.message)
    return
  }

  const { error } = await supabase.from('user_roles').insert({ user_id: personId, role: roleValue })
  if (error) console.warn('Supabase role update failed:', error.message)
}

export async function updateBackendPersonDepartment(
  personId: string,
  department: InternDepartment | null,
): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false

  let trackId: string | null = null
  if (department) {
    const { data: track, error: trackError } = await supabase
      .from('tracks')
      .select('id')
      .eq('name', department)
      .maybeSingle()

    if (trackError) {
      console.warn('Supabase track lookup failed:', trackError.message)
      return false
    }

    if (!track?.id) {
      console.warn(`No track found for department "${department}"`)
      return false
    }

    trackId = track.id
  }

  const { data: byUser, error: userError } = await supabase
    .from('interns')
    .update({ track_id: trackId })
    .eq('user_id', personId)
    .select('id')

  if (userError) {
    console.warn('Supabase department update (by user) failed:', userError.message)
    return false
  }

  if ((byUser ?? []).length > 0) return true

  const { data: byId, error: idError } = await supabase
    .from('interns')
    .update({ track_id: trackId })
    .eq('id', personId)
    .select('id')

  if (idError) {
    console.warn('Supabase department update (by intern id) failed:', idError.message)
    return false
  }

  return (byId ?? []).length > 0
}

export async function loadBackendNotifications(): Promise<{ notifications: AppNotification[]; inbox: InboxMessage[] } | null> {
  if (!isSupabaseConfigured || !supabase) return null

  // Get current user id so we only fetch our own notifications + system-wide ones
  const { data: { user } } = await supabase.auth.getUser()
  const uid = user?.id

  let query = supabase
    .from('notifications')
    .select('id, title, body, link, read, created_at, user_id')
    .order('created_at', { ascending: false })
    .limit(100)

  if (uid) {
    query = query.or(`user_id.eq.${uid},user_id.is.null`)
  } else {
    query = query.is('user_id', null)
  }

  const { data, error } = await query

  if (error) {
    console.warn('Supabase notifications load failed:', error.message)
    return null
  }

  const notifications: AppNotification[] = (data ?? []).map((row) => ({
    id: row.id,
    type: row.link?.includes('meeting') ? 'meeting' : row.link?.includes('task') ? 'task' : 'inbox',
    title: row.title,
    body: row.body ?? '',
    time: new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    read: row.read,
    link: row.link ?? '/dashboard/inbox',
  }))

  const inbox: InboxMessage[] = notifications
    .filter((item) => item.type === 'inbox')
    .map((item) => ({
      id: item.id,
      subject: item.title,
      body: item.body,
      time: item.time,
      unread: !item.read,
      link: item.link,
    }))

  return { notifications, inbox }
}

export async function markBackendNotificationRead(id: string) {
  if (!isSupabaseConfigured || !supabase || id.startsWith('inbox-') || id.startsWith('task-') || id.startsWith('meeting-')) return
  const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id)
  if (error) console.warn('Supabase notification read failed:', error.message)
}

export async function markAllBackendNotificationsRead() {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('notifications').update({ read: true }).eq('read', false)
  if (error) console.warn('Supabase notifications read-all failed:', error.message)
}

export interface ApplicantRecord {
  id: string
  fullName: string
  email: string
  phone?: string
  track?: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  payload: Record<string, unknown>
}

export async function loadBackendApplications(): Promise<ApplicantRecord[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('applications')
    .select('id, full_name, email, phone, track, status, payload, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Supabase applications load failed:', error.message)
    return null
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone ?? undefined,
    track: row.track ?? undefined,
    status: row.status as ApplicantRecord['status'],
    createdAt: row.created_at,
    payload: (row.payload ?? {}) as Record<string, unknown>,
  }))
}

export async function updateBackendApplicationStatus(id: string, status: ApplicantRecord['status']) {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase
    .from('applications')
    .update({ status })
    .eq('id', id)

  if (error) {
    console.warn('Supabase application status update failed:', error.message)
    return false
  }

  return true
}

export async function createBackendTask(
  title: string,
  description: string,
  assigneeName: string,
  projectId?: string,
  priority: 'low' | 'medium' | 'high' = 'medium',
) {
  if (!isSupabaseConfigured || !supabase) return null

  // Look up intern row by full_name (case-insensitive)
  let internId: string | null = null
  const { data: internByName, error: internError } = await supabase
    .from('interns')
    .select('id')
    .ilike('full_name', assigneeName.trim())
    .limit(1)
    .maybeSingle()

  if (internError) console.warn('Intern name lookup failed:', internError.message)

  if (internByName?.id) {
    internId = internByName.id
  } else {
    // Fallback: look up by profile full_name → then find the linked intern
    const { data: profileByName } = await supabase
      .from('profiles')
      .select('id')
      .ilike('full_name', assigneeName.trim())
      .limit(1)
      .maybeSingle()

    if (profileByName?.id) {
      const { data: internByProfile } = await supabase
        .from('interns')
        .select('id')
        .eq('user_id', profileByName.id)
        .maybeSingle()
      internId = internByProfile?.id ?? null
    }
  }

  if (!internId) {
    console.warn(`No intern/MT record found with name "${assigneeName}" — task will be created unassigned.`)
  }

  const { data: task, error: taskError } = await supabase
    .from('tasks')
    .insert({ title, description: description || null, project_id: projectId || null, priority })
    .select('id, title, description, status, priority, due_at, project_id, created_at')
    .single()

  if (taskError || !task) {
    throw new Error(`Task creation failed: ${taskError?.message}`)
  }

  if (internId) {
    const { error: assignError } = await supabase
      .from('task_assignments')
      .insert({ task_id: task.id, intern_id: internId })

    if (assignError) {
      console.warn('Task assignment failed:', assignError.message)
    }
  }

  return task
}


export async function fetchTaskComments(taskId: string) {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('task_comments')
    .select(`
      id, body, created_at,
      profiles:author_id(full_name)
    `)
    .eq('task_id', taskId)
    .order('created_at', { ascending: true })

  if (error) {
    console.warn('Task comments load failed:', error.message)
    return []
  }
  return data
}

export async function postTaskComment(taskId: string, body: string) {
  if (!isSupabaseConfigured || !supabase) return null
  const { data: user } = await supabase.auth.getUser()
  if (!user.user) return null

  const { data, error } = await supabase
    .from('task_comments')
    .insert({ task_id: taskId, author_id: user.user.id, body })
    .select(`
      id, body, created_at,
      profiles:author_id(full_name)
    `)
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function fetchTaskAttachments(taskId: string) {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('task_attachments')
    .select(`
      id, file_name, file_size, file_url, uploaded_at,
      profiles:uploader_id(full_name)
    `)
    .eq('task_id', taskId)
    .order('uploaded_at', { ascending: false })

  if (error) {
    console.warn('Task attachments load failed:', error.message)
    return []
  }
  return (data ?? []).map((attachment) => ({
    ...attachment,
    file_url: resolveTaskAttachmentUrl(attachment.file_url),
  }))
}

export async function uploadTaskAttachment(taskId: string, file: File) {
  if (!isSupabaseConfigured || !supabase) return null
  const { data: user } = await supabase.auth.getUser()
  if (!user.user) return null

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const storagePath = `${taskId}/${Date.now()}-${safeName}`
  let fileUrl = ''

  try {
    const { error: uploadError } = await supabase.storage
      .from('task-attachments')
      .upload(storagePath, file, { upsert: false })

    if (uploadError) throw new Error(uploadError.message)

    const { data: publicUrl } = supabase.storage
      .from('task-attachments')
      .getPublicUrl(storagePath)
    fileUrl = publicUrl.publicUrl
  } catch (error) {
    console.warn('Task attachment storage upload failed:', error)
    throw error
  }

  const { data, error } = await supabase
    .from('task_attachments')
    .insert({
      task_id: taskId,
      uploader_id: user.user.id,
      file_name: file.name,
      file_size: file.size,
      file_url: fileUrl,
    })
    .select(`
      id, file_name, file_size, file_url, uploaded_at,
      profiles:uploader_id(full_name)
    `)
    .single()

  if (error) throw new Error(error.message)
  return data
}

function resolveTaskAttachmentUrl(fileUrl: string | null) {
  if (!fileUrl) return ''
  const storagePrefix = 'storage://task-attachments/'
  if (!fileUrl.startsWith(storagePrefix) || !supabase) return fileUrl

  const storagePath = fileUrl.slice(storagePrefix.length)
  const { data } = supabase.storage
    .from('task-attachments')
    .getPublicUrl(storagePath)

  return data.publicUrl
}

export async function deleteTaskAttachment(attachmentId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return
  try {
    const { error } = await supabase
      .from('task_attachments')
      .delete()
      .eq('id', attachmentId)

    if (error) throw new Error(error.message)
  } catch (error) {
    console.warn('Task attachment delete failed:', error)
    throw error
  }
}

type BackendTaskRow = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskItem['priority']
  due_at: string | null
  project_id: string | null
  projects: { name: string } | null
  task_assignments: {
    intern_id: string
    read_at: string | null
    interns: { full_name: string } | null
  }[]
  task_submissions: {
    body: string | null
    comment: string | null
    files: { name: string; size: number }[]
    submitted_at: string
  }[]
}

function formatDueDate(value: string | null): string | undefined {
  if (!value) return undefined
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function mapBackendTask(row: BackendTaskRow): TaskItem {
  const assignment = row.task_assignments?.[0]
  const latestSubmission = [...(row.task_submissions ?? [])]
    .sort((a, b) => new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime())[0]

  return {
    id: row.id,
    projectId: row.project_id ?? undefined,
    project: row.projects?.name ?? 'General',
    title: row.title,
    status: row.status,
    priority: row.priority,
    due: formatDueDate(row.due_at),
    read: Boolean(assignment?.read_at) || row.status === 'submitted' || row.status === 'approved',
    assignee: assignment?.interns?.full_name ?? 'Unassigned',
    description: row.description ?? undefined,
    submission: latestSubmission
      ? {
          text: latestSubmission.body ?? '',
          comment: latestSubmission.comment ?? undefined,
          files: latestSubmission.files ?? [],
          submittedAt: latestSubmission.submitted_at,
        }
      : undefined,
  }
}

export async function loadBackendTasks(): Promise<TaskItem[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      id,
      title,
      description,
      status,
      priority,
      due_at,
      project_id,
      projects(name),
      task_assignments(
        intern_id,
        read_at,
        interns(full_name)
      ),
      task_submissions(
        body,
        comment,
        files,
        submitted_at
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Supabase tasks load failed:', error.message)
    return null
  }

  return ((data ?? []) as unknown as BackendTaskRow[]).map(mapBackendTask)
}

/**
 * Get the intern_id for the currently authenticated user.
 * This is the primary lookup for MT task actions (submit, mark read).
 * Falls back to name-based lookup for backwards compat.
 */
async function getCurrentUserInternId(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return null

  const { data, error } = await supabase
    .from('interns')
    .select('id')
    .eq('user_id', authData.user.id)
    .maybeSingle()

  if (error) console.warn('Intern lookup by user_id failed:', error.message)
  return data?.id ?? null
}

/**
 * Find an intern_id assigned to a given task.
 * First checks if the current user is assigned (most reliable).
 * Falls back to name-matching for tasks assigned before user linking.
 */
async function findTaskInternId(taskId: string, assigneeName?: string): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null

  // Primary: check if the current authenticated user has an assignment on this task
  const currentInternId = await getCurrentUserInternId()
  if (currentInternId) {
    const { data: myAssignment } = await supabase
      .from('task_assignments')
      .select('intern_id')
      .eq('task_id', taskId)
      .eq('intern_id', currentInternId)
      .maybeSingle()
    if (myAssignment) return myAssignment.intern_id
  }

  // Fallback: name-based lookup (for tasks assigned before user_id was linked)
  const { data, error } = await supabase
    .from('task_assignments')
    .select('intern_id, interns(full_name)')
    .eq('task_id', taskId)

  if (error) {
    console.warn('Supabase task assignment lookup failed:', error.message)
    return null
  }

  const rows = (data ?? []) as unknown as { intern_id: string; interns: { full_name: string } | null }[]
  return rows.find((row) => row.interns?.full_name === assigneeName)?.intern_id ?? rows[0]?.intern_id ?? null
}

export async function submitBackendTask(
  taskId: string,
  submission: Omit<TaskSubmission, 'submittedAt'>,
  assigneeName?: string,
) {
  if (!isSupabaseConfigured || !supabase) return
  const internId = await findTaskInternId(taskId, assigneeName)
  if (!internId) {
    throw new Error('Task submit failed: Your account is not linked to a participant record. Please contact your admin.')
  }

  const { error: submissionError } = await supabase.from('task_submissions').insert({
    task_id: taskId,
    intern_id: internId,
    body: submission.text,
    comment: submission.comment ?? null,
    files: submission.files,
  })

  if (submissionError) {
    throw new Error(`Submission rejected: ${submissionError.message}`)
  }

  const { error: taskError } = await supabase
    .from('tasks')
    .update({ status: 'submitted' })
    .eq('id', taskId)

  if (taskError) console.warn('Supabase task status update failed:', taskError.message)
}

export async function markBackendTaskRead(taskId: string, assigneeName?: string) {
  if (!isSupabaseConfigured || !supabase) return
  const internId = await findTaskInternId(taskId, assigneeName)
  if (!internId) return

  const { error } = await supabase
    .from('task_assignments')
    .update({ read_at: new Date().toISOString() })
    .eq('task_id', taskId)
    .eq('intern_id', internId)

  if (error) console.warn('Supabase task read update failed:', error.message)
}

export async function reviewBackendTask(taskId: string, status: TaskStatus) {
  if (!isSupabaseConfigured || !supabase) return
  const { error: taskError } = await supabase
    .from('tasks')
    .update({ status })
    .eq('id', taskId)

  if (taskError) {
    console.warn('Supabase task review update failed:', taskError.message)
    return
  }

  const { data: latestSubmission } = await supabase
    .from('task_submissions')
    .select('id')
    .eq('task_id', taskId)
    .order('submitted_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { error: reviewError } = await supabase.from('task_reviews').insert({
    task_id: taskId,
    submission_id: latestSubmission?.id ?? null,
    status,
  })

  if (reviewError) console.warn('Supabase task review insert failed:', reviewError.message)
}

export async function updateBackendTaskPriority(taskId: string, priority: TaskItem['priority']): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase
    .from('tasks')
    .update({ priority })
    .eq('id', taskId)

  if (error) {
    console.warn('Supabase task priority update failed:', error.message)
    return false
  }

  return true
}

// ─── User Approval (profiles table) ──────────────────────────────────────────

export interface PendingUserRecord {
  id: string
  email: string
  fullName: string | null
  createdAt: string
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason: string | null
}

export async function loadBackendPendingUsers(): Promise<PendingUserRecord[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, status, rejection_reason, created_at')
    .in('status', ['pending', 'rejected'])
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Supabase pending users load failed:', error.message)
    return null
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    createdAt: row.created_at,
    status: row.status as PendingUserRecord['status'],
    rejectionReason: row.rejection_reason,
  }))
}

export async function approveBackendUser(userId: string, role: AppRole = 'Management Trainee'): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase
    .from('profiles')
    .update({ status: 'approved', rejection_reason: null })
    .eq('id', userId)

  if (error) {
    console.warn('Supabase user approve failed:', error.message)
    return false
  }

  const backendRole = Object.keys(ROLE_LABELS).find(k => ROLE_LABELS[k] === role) ?? 'management_trainee'
  await supabase.from('user_roles').delete().eq('user_id', userId)
  const { error: roleError } = await supabase.from('user_roles').insert({ user_id: userId, role: backendRole })
  if (roleError) console.warn('Supabase role assign failed:', roleError.message)

  return true
}

export async function rejectBackendUser(userId: string, reason: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase
    .from('profiles')
    .update({ status: 'rejected', rejection_reason: reason || 'Access declined.' })
    .eq('id', userId)

  if (error) {
    console.warn('Supabase user reject failed:', error.message)
    return false
  }
  return true
}

// ─── Ventures ────────────────────────────────────────────────────────────────

export interface VentureMilestone {
  id: string
  title: string
  done: boolean
  dueAt: string | null
}

export interface Venture {
  id: string
  ownerId: string
  ownerName?: string
  title: string
  description: string
  status: 'active' | 'paused' | 'shipped'
  kpiTarget: string
  kpiCurrent: string
  tags: string[]
  shippedAt: string | null
  createdAt: string
  milestones: VentureMilestone[]
}

type VentureRow = {
  id: string
  owner_id: string
  title: string
  description: string | null
  status: string
  kpi_target: string | null
  kpi_current: string | null
  tags: string[]
  shipped_at: string | null
  created_at: string
  profiles: { full_name: string | null } | null
  venture_milestones: { id: string; title: string; done: boolean; due_at: string | null }[]
}

function mapVentureRow(row: VentureRow): Venture {
  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerName: row.profiles?.full_name ?? undefined,
    title: row.title,
    description: row.description ?? '',
    status: (row.status as Venture['status']) ?? 'active',
    kpiTarget: row.kpi_target ?? '',
    kpiCurrent: row.kpi_current ?? '',
    tags: row.tags ?? [],
    shippedAt: row.shipped_at,
    createdAt: row.created_at,
    milestones: (row.venture_milestones ?? []).map((m) => ({
      id: m.id,
      title: m.title,
      done: m.done,
      dueAt: m.due_at,
    })),
  }
}

export async function loadBackendVentures(): Promise<Venture[] | null> {
  if (!isSupabaseConfigured || !supabase) return null

  const { data, error } = await supabase
    .from('ventures')
    .select(`
      id, owner_id, title, description, status,
      kpi_target, kpi_current, tags, shipped_at, created_at,
      profiles:owner_id(full_name),
      venture_milestones(id, title, done, due_at)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.warn('Supabase ventures load failed:', error.message)
    return null
  }

  return (data ?? []).map((row) => mapVentureRow(row as unknown as VentureRow))
}

export async function createBackendVenture(input: {
  title: string
  description: string
  kpiTarget: string
  tags: string[]
  milestones: string[]  // just titles for initial creation
}): Promise<Venture | null> {
  if (!isSupabaseConfigured || !supabase) return null

  const { data: authData } = await supabase.auth.getUser()
  if (!authData.user) return null

  const { data, error } = await supabase
    .from('ventures')
    .insert({
      owner_id: authData.user.id,
      title: input.title.trim(),
      description: input.description.trim(),
      kpi_target: input.kpiTarget.trim(),
      tags: input.tags,
    })
    .select('id, owner_id, title, description, status, kpi_target, kpi_current, tags, shipped_at, created_at')
    .single()

  if (error || !data) {
    console.warn('Supabase venture create failed:', error?.message)
    return null
  }

  // Insert initial milestones
  if (input.milestones.length > 0) {
    const { error: msError } = await supabase.from('venture_milestones').insert(
      input.milestones.filter(Boolean).map((title) => ({ venture_id: data.id, title })),
    )
    if (msError) console.warn('Supabase venture milestones insert failed:', msError.message)
  }

  // Reload with milestones
  const full = await loadBackendVentureById(data.id)
  return full
}

async function loadBackendVentureById(id: string): Promise<Venture | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('ventures')
    .select(`
      id, owner_id, title, description, status,
      kpi_target, kpi_current, tags, shipped_at, created_at,
      profiles:owner_id(full_name),
      venture_milestones(id, title, done, due_at)
    `)
    .eq('id', id)
    .single()
  if (error || !data) return null
  return mapVentureRow(data as unknown as VentureRow)
}

export async function updateBackendVentureStatus(
  id: string,
  status: Venture['status'],
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return
  const update: Record<string, unknown> = { status }
  if (status === 'shipped') update.shipped_at = new Date().toISOString()
  const { error } = await supabase.from('ventures').update(update).eq('id', id)
  if (error) console.warn('Supabase venture status update failed:', error.message)
}

export async function updateBackendVentureKpi(
  id: string,
  kpiCurrent: string,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('ventures').update({ kpi_current: kpiCurrent }).eq('id', id)
  if (error) console.warn('Supabase venture KPI update failed:', error.message)
}

export async function toggleBackendMilestone(
  milestoneId: string,
  done: boolean,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('venture_milestones').update({ done }).eq('id', milestoneId)
  if (error) console.warn('Supabase milestone toggle failed:', error.message)
}

export async function deleteBackendVenture(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.from('ventures').delete().eq('id', id)
  if (error) console.warn('Supabase venture delete failed:', error.message)
}
