import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Moon, Sun, Bell, Sparkles, Inbox, ClipboardList, Calendar, CheckCheck,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAppData } from '../context/AppDataContext'
import { InlineSearch, SearchPalette } from './SearchPalette'

const notificationIcons = {
  inbox: Inbox,
  task: ClipboardList,
  meeting: Calendar,
}

export function TopBar() {
  const { theme, toggleTheme } = useTheme()
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppData()
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <>
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-teal-600 dark:text-teal-400 uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          Trainee View
        </div>

        <div className="flex items-center gap-2">
          <InlineSearch onOpenPalette={() => setSearchOpen(true)} />

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2.5 rounded-full bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-teal-600 dark:hover:text-teal-400 hover:border-teal-300 dark:hover:border-teal-700 transition-all shadow-sm"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2.5 rounded-full bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors shadow-sm"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-0.5 bg-teal-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#161b22] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</span>
                  {unreadNotificationCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-8 text-sm text-gray-400 text-center">No notifications</p>
                  ) : (
                    notifications.map((n) => {
                      const Icon = notificationIcons[n.type]
                      return (
                        <Link
                          key={n.id}
                          to={n.link}
                          onClick={() => {
                            markNotificationRead(n.id)
                            setNotifOpen(false)
                          }}
                          className={`flex gap-3 px-4 py-3 border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                            !n.read ? 'bg-teal-50/50 dark:bg-teal-900/10' : ''
                          }`}
                        >
                          <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</span>
                              {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                            <span className="text-[10px] text-gray-400 mt-1 block">{n.time}</span>
                          </div>
                        </Link>
                      )
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
        <button
          type="button"
          className="w-5 h-5 rounded-full border border-gray-300 dark:border-gray-600 text-gray-400 text-xs flex items-center justify-center hover:border-gray-400"
          aria-label="Help"
        >
          ?
        </button>
      </div>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
    </div>
  )
}
