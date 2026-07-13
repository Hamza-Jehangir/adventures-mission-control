export { projects, organizations, getOrgByName } from './projects'
export type { ProjectOrg, TaskItem } from './projects'

export interface InboxMessage {
  id: string
  subject: string
  body: string
  time: string
  unread: boolean
  link: string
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
