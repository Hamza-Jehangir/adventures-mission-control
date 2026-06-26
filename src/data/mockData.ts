export { projects, organizations, getOrgByName } from './projects'
export type { ProjectOrg, TaskItem } from './projects'

export interface InboxMessage {
  id: number
  subject: string
  body: string
  time: string
  unread: boolean
}

export interface Meeting {
  id: number
  title: string
  status: 'scheduled' | 'completed'
  date: string
  time: string
  participants: number
  when: 'upcoming' | 'past'
}

export interface AdminMeeting {
  id: number
  title: string
  description: string
  date: string
  time: string
  meetLink: string
  recipientLabel: string
  recipientIds: string[] | 'all'
  when: 'upcoming' | 'past'
  status: 'scheduled' | 'completed'
}

export interface AppNotification {
  id: string
  type: 'inbox' | 'task' | 'meeting'
  title: string
  body: string
  time: string
  read: boolean
  link: string
}

export const inboxMessages: InboxMessage[] = [
  {
    id: 1,
    subject: "You're in!",
    body: 'Your AdVentures account has been approved.',
    time: '5 days ago',
    unread: true,
  },
]

export const meetings: Meeting[] = [
  {
    id: 1,
    title: 'Team Catch-up (4/4)',
    status: 'scheduled',
    date: 'Jul 9, 2026',
    time: '9:00 PM – 9:30 PM',
    participants: 1,
    when: 'upcoming',
  },
  {
    id: 2,
    title: 'Team Catch-up (2/4)',
    status: 'scheduled',
    date: 'Jul 9, 2026',
    time: '9:00 PM – 9:30 PM',
    participants: 1,
    when: 'upcoming',
  },
  {
    id: 3,
    title: 'Team Catch-up (3/4)',
    status: 'scheduled',
    date: 'Jul 9, 2026',
    time: '9:00 PM – 9:30 PM',
    participants: 1,
    when: 'upcoming',
  },
  {
    id: 4,
    title: 'Team Catch-up (1/4)',
    status: 'scheduled',
    date: 'Jun 18, 2026',
    time: '9:00 PM – 9:30 PM',
    participants: 1,
    when: 'past',
  },
]

export const upcomingMeetings = meetings.filter((m) => m.when === 'upcoming')

export const initialNotifications: AppNotification[] = [
  {
    id: 'inbox-1',
    type: 'inbox',
    title: 'New inbox message',
    body: "You're in! — Your AdVentures account has been approved.",
    time: '5 days ago',
    read: false,
    link: '/dashboard/inbox',
  },
  {
    id: 'task-1',
    type: 'task',
    title: 'New task assigned',
    body: 'Review onboarding checklist — Recruitify project.',
    time: '2 hours ago',
    read: false,
    link: '/dashboard/tasks',
  },
  {
    id: 'meeting-1',
    type: 'meeting',
    title: '3 meetings scheduled',
    body: 'Team Catch-up sessions added for Jul 9, 2026.',
    time: '1 day ago',
    read: false,
    link: '/dashboard/meetings',
  },
]

export const knowledgeArticles = [
  {
    id: 1,
    tag: 'Onboarding',
    title: 'Welcome to AdVentures',
    updated: 'Jun 2, 2026',
    preview: '# Welcome\nGlad to have you. Read the playbook below to get started....',
  },
]

