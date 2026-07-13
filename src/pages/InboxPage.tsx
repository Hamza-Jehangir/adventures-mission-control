import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCheck } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'

export function InboxPage() {
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const { inbox, setInbox, markAllNotificationsRead, markNotificationRead } = useAppData()

  const unreadCount = inbox.filter((m) => m.unread).length
  const filtered = tab === 'unread' ? inbox.filter((m) => m.unread) : inbox

  const markRead = (id: string) => {
    setInbox((prev) => prev.map((m) => (m.id === id ? { ...m, unread: false } : m)))
    markNotificationRead(id)
  }

  return (
    <div>
      <div className="flex items-start justify-between mb-2">
        <div>
          <PageHeader title="Inbox" />
          <p className="-mt-4 mb-6 text-sm text-gray-500">{unreadCount} unread</p>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-[#161b22] rounded-full border border-gray-200 dark:border-gray-700 hover:border-gray-300 transition-colors"
        >
          <CheckCheck className="w-4 h-4" />
          Mark all read
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {(['all', 'unread'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors capitalize ${
              tab === t
                ? 'bg-orange-100 dark:bg-orange-900/20 text-gray-800 dark:text-gray-200'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center dashboard-card">
          <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCheck className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No messages</h3>
          <p className="text-sm text-slate-500">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div key={msg.id} className="dashboard-card p-5">
              <div className="flex items-start gap-3">
                {msg.unread && <span className="w-2 h-2 mt-2 rounded-full bg-teal-500 shrink-0" />}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{msg.subject}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">{msg.body}</p>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0 ml-4">{msg.time}</span>
                  </div>
                  <div className="flex gap-4 mt-3">
                    <Link
                      to={msg.link}
                      onClick={() => markRead(msg.id)}
                      className="text-sm font-medium text-teal-600 hover:text-teal-700"
                    >
                      Open
                    </Link>
                    {msg.unread && (
                      <button
                        type="button"
                        onClick={() => markRead(msg.id)}
                        className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
