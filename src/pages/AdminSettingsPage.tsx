import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Calendar, CheckCircle2, LogOut, Shield, ChevronDown, Users } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAuth } from '../context/AuthContext'
import { useAppData } from '../context/AppDataContext'
import { APP_ROLES, INTERN_DEPARTMENTS, type AppRole, type InternDepartment } from '../data/roles'
import { getPersonByEmail } from '../utils/peopleRegistry'

export function AdminSettingsPage() {
  const navigate = useNavigate()
  const { user, adminProfile, signOut } = useAuth()
  const { peopleRegistry, setOwnAdminRole, setPersonRole, setPersonDepartment } = useAppData()
  const email = user?.email ?? ''

  const [name, setName] = useState(adminProfile?.name ?? 'Admin')
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)

  const currentPerson = useMemo(() => getPersonByEmail(peopleRegistry, email), [peopleRegistry, email])
  const currentRole = currentPerson?.role ?? 'Super Admin'

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleRoleChange(role: AppRole) {
    if (email) setOwnAdminRole(email, role)
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Your profile, roles, integrations and org structure." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="dashboard-card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
              <User className="w-5 h-5 text-violet-600 dark:text-violet-400" />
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
                readOnly
                className="w-full px-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-500 mb-1.5">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-teal-400 text-gray-900 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="w-full py-3 text-sm font-semibold text-gray-900 rounded-xl gradient-btn"
            >
              {saved ? 'Saved!' : 'Save profile'}
            </button>
          </div>
        </div>

        <div className="dashboard-card p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
            <Shield className="w-4 h-4 text-violet-500" />
            Your role
          </h2>
          <p className="text-sm text-gray-500 mb-4">Select your role in the organization.</p>
          <div className="relative mb-6">
            <select
              value={currentRole}
              onChange={(e) => handleRoleChange(e.target.value as AppRole)}
              className="appearance-none w-full px-4 py-3 text-sm font-medium rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#0d1117] text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50 cursor-pointer"
            >
              {APP_ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          <button
            type="button"
            onClick={() => { signOut(); navigate('/sign-in', { replace: true, state: null }) }}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>

      <div className="dashboard-card p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="w-5 h-5 text-teal-500" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Integrations</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">Send real Google Calendar invites with Meet links and reminders.</p>
        <div className="bg-gray-50 dark:bg-[#0d1117] border border-gray-200 dark:border-gray-700 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-1">Google Workspace connected</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Every meeting created in Mission Control becomes a real Google Calendar event with reminders.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <Users className="w-5 h-5 text-violet-500" />
          <h2 className="font-display font-semibold text-slate-900 dark:text-white">Role Management</h2>
        </div>
        <p className="text-sm text-slate-500 mb-4">Manage roles and departments for everyone in the program.</p>
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-[1fr_150px_150px] gap-4 px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Name</span>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Role</span>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Department</span>
            </div>
            {peopleRegistry.map((person) => (
              <div
                key={person.id}
                className="grid grid-cols-[1fr_150px_150px] gap-4 items-center px-3 py-3 border-b border-slate-50 dark:border-slate-800/60 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-900/20"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shrink-0 ${
                    person.kind === 'admin' ? 'bg-gradient-to-br from-violet-500 to-indigo-600' : 'bg-gradient-to-br from-teal-400 to-emerald-500'
                  }`}>
                    {person.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{person.name}</span>
                </div>
                <div className="relative">
                  <select
                    value={person.role}
                    onChange={(e) => setPersonRole(person.id, e.target.value as AppRole)}
                    className="appearance-none w-full pl-2 pr-7 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 cursor-pointer"
                  >
                    {APP_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
                <div className="relative">
                  <select
                    value={person.department ?? ''}
                    disabled={person.kind === 'admin'}
                    onChange={(e) => setPersonDepartment(person.id, (e.target.value || null) as InternDepartment | null)}
                    className="appearance-none w-full pl-2 pr-7 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 cursor-pointer disabled:opacity-40"
                  >
                    <option value="">—</option>
                    {INTERN_DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
