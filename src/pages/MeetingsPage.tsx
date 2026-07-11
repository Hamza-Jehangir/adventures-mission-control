import { useState } from 'react'
import { Calendar, Clock, Video, Users } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'

type Tab = 'upcoming' | 'past' | 'actions'

export function MeetingsPage() {
  const { adminMeetings } = useAppData()
  const [activeTab, setActiveTab] = useState<Tab>('upcoming')

  const upcoming = adminMeetings.filter((m) => m.when === 'upcoming')
  const past = adminMeetings.filter((m) => m.when === 'past')

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'upcoming', label: 'Upcoming', count: upcoming.length },
    { key: 'past', label: 'Past', count: past.length },
    { key: 'actions', label: 'All actions', count: 0 },
  ]

  const displayed = activeTab === 'upcoming' ? upcoming : activeTab === 'past' ? past : []

  return (
    <div>
      <PageHeader title="Meetings" subtitle="Schedule, run, and capture outcomes." />

      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm rounded-full transition-colors ${
              activeTab === tab.key
                ? 'bg-orange-100 dark:bg-orange-900/20 text-gray-800 dark:text-gray-200 font-medium'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {activeTab === 'actions' ? (
        <div className="flex flex-col items-center py-16 text-center">
          <p className="text-sm text-gray-400">No action items yet</p>
        </div>
      ) : displayed.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-16">No meetings in this tab</p>
      ) : (
        <div className="space-y-3">
          {displayed.map((meeting) => (
            <div
              key={meeting.id}
              className="dashboard-card p-5 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-display font-semibold text-slate-900 dark:text-white">{meeting.title}</h3>
                    <span className="px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 rounded-full capitalize">
                      {meeting.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 flex-wrap text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {meeting.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {meeting.time}
                    </span>
                    <button
                      type="button"
                      onClick={() => window.open(meeting.meetLink, '_blank', 'noopener,noreferrer')}
                      className="flex items-center gap-1.5 text-teal-600 hover:text-teal-700 font-medium"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Link
                    </button>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {meeting.recipientLabel}
                    </span>
                  </div>
                </div>
                {meeting.when === 'upcoming' && (
                  <a
                    href={meeting.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 rounded-full hover:bg-teal-100 dark:hover:bg-teal-900/30 transition-colors shrink-0"
                  >
                    <Video className="w-4 h-4" />
                    Join
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
