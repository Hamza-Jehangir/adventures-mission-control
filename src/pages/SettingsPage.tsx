import { useState } from 'react'
import { User, Calendar, CheckCircle2, LogOut } from 'lucide-react'
import { PageHeader } from '../components/TopBar'

export function SettingsPage() {
  const [name, setName] = useState('Hamza Faheem')
  const [email, setEmail] = useState('hamzafjehangir@gmail.com')
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Your profile, roles, integrations and org structure." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white dark:bg-[#161b22] rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
              <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white">Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-500 mb-1.5">Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-teal-400 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-teal-400 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1.5">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder=""
                className="w-full px-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-teal-400 text-gray-900 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="w-full py-3 text-sm font-semibold text-gray-900 rounded-xl gradient-btn transition-shadow"
            >
              {saved ? 'Saved!' : 'Save profile'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161b22] rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-1">Your roles</h2>
          <p className="text-sm text-gray-500 mb-4">Granted by an administrator.</p>

          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl mb-6">
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">Intern</span>
            <span className="w-2 h-2 rounded-full bg-teal-500" />
          </div>

          <button
            type="button"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#161b22] rounded-2xl p-6 border border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="w-5 h-5 text-teal-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Integrations</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Send real Google Calendar invites with Meet links and reminders.
        </p>

        <div className="bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                Google Workspace connected
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Every meeting created in Mission Control becomes a real Google Calendar event sent
                from the connected org account, with reminders 1 day, 1 hour, and 10 minutes before.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
