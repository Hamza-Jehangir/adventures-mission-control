import { useState, type FormEvent } from 'react'
import { Calendar, Clock, Video, Users, Plus, Send, Copy, Check } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'

type Tab = 'upcoming' | 'past'

export function AdminMeetingsPage() {
  const { adminMeetings, createAdminMeeting, internRoster } = useAppData()
  const [activeTab, setActiveTab] = useState<Tab>('upcoming')
  const [showForm, setShowForm] = useState(false)
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [recipient, setRecipient] = useState<string>('all')

  const internOptions = internRoster
  const reachableInterns = internOptions.filter((intern) => intern.email || intern.userId)

  const upcoming = adminMeetings.filter((m) => m.when === 'upcoming')
  const past = adminMeetings.filter((m) => m.when === 'past')
  const displayed = activeTab === 'upcoming' ? upcoming : past

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !date || !time) return

    const recipientIds = recipient === 'all' ? 'all' as const : [recipient]
    const recipientLabel = recipient === 'all'
      ? 'All interns'
      : internOptions.find((i) => i.id === recipient)?.name ?? 'Selected intern'

    createAdminMeeting({ title: title.trim(), description: description.trim(), date, time, recipientIds, recipientLabel })

    setTitle('')
    setDescription('')
    setDate('')
    setTime('')
    setRecipient('all')
    setShowForm(false)
  }

  function copyLink(id: number, link: string) {
    navigator.clipboard.writeText(link)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <PageHeader title="Meetings" subtitle="Create Google Meet links and send to interns." />
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-gray-900 rounded-full gradient-btn shrink-0"
        >
          <Plus className="w-4 h-4" />
          New meeting
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="dashboard-card p-6 mb-6 space-y-4" data-accent="teal">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Schedule a meeting</h3>

          <div>
            <label htmlFor="meet-title" className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
              Title
            </label>
            <input
              id="meet-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Weekly sync"
              required
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
            />
          </div>

          <div>
            <label htmlFor="meet-desc" className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
              Explanation
            </label>
            <textarea
              id="meet-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Agenda and what interns should prepare..."
              rows={3}
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="meet-date" className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
                Date
              </label>
              <input
                id="meet-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
              />
            </div>
            <div>
              <label htmlFor="meet-time" className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
                Time
              </label>
              <input
                id="meet-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
              />
            </div>
          </div>

          <div>
            <label htmlFor="meet-recipient" className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
              Send to
            </label>
            <select
              id="meet-recipient"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
            >
              <option value="all">All registered interns ({reachableInterns.length || internOptions.length})</option>
              {(reachableInterns.length > 0 ? reachableInterns : internOptions).map((intern) => (
                <option key={intern.id} value={intern.id}>
                  {intern.name}{intern.email ? ` - ${intern.email}` : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-slate-900 rounded-xl gradient-btn"
          >
            <Send className="w-4 h-4" />
            Create &amp; send meeting
          </button>
        </form>
      )}

      <div className="flex gap-2 mb-6 flex-wrap">
        {([
          { key: 'upcoming' as Tab, label: 'Upcoming', count: upcoming.length },
          { key: 'past' as Tab, label: 'Past', count: past.length },
        ]).map((tab) => (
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

      {displayed.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-16">No meetings in this tab. Create one above.</p>
      ) : (
        <div className="space-y-3">
          {displayed.map((meeting) => (
            <div key={meeting.id} className="dashboard-card p-5 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-display font-semibold text-slate-900 dark:text-white">{meeting.title}</h3>
                    <span className="px-2.5 py-0.5 text-xs font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/20 rounded-full capitalize">
                      {meeting.status}
                    </span>
                  </div>
                  {meeting.description && (
                    <p className="text-sm text-slate-500 mb-3">{meeting.description}</p>
                  )}
                  <div className="flex items-center gap-4 flex-wrap text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {meeting.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {meeting.time}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {meeting.recipientLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <a
                      href={meeting.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-teal-600 hover:text-teal-700 font-medium text-sm"
                    >
                      <Video className="w-3.5 h-3.5" />
                      {meeting.meetLink.replace('https://', '')}
                    </a>
                    <button
                      type="button"
                      onClick={() => copyLink(meeting.id, meeting.meetLink)}
                      className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-teal-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900/30"
                    >
                      {copiedId === meeting.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedId === meeting.id ? 'Copied' : 'Copy'}
                    </button>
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
