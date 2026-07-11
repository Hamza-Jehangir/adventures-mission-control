import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CheckCircle2, Clock, RefreshCw, UserCheck, UserX, XCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PageHeader } from '../components/TopBar'
import {
  approveBackendUser,
  loadBackendPendingUsers,
  rejectBackendUser,
  type PendingUserRecord,
} from '../services/backendData'
import { APP_ROLES, type AppRole } from '../data/roles'

const statusStyles: Record<PendingUserRecord['status'], string> = {
  pending:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800',
  approved:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
  rejected:
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800',
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function StatusIcon({ status }: { status: PendingUserRecord['status'] }) {
  if (status === 'approved') return <CheckCircle2 className="w-4 h-4 text-emerald-500" />
  if (status === 'rejected') return <XCircle className="w-4 h-4 text-rose-500" />
  return <Clock className="w-4 h-4 text-amber-500" />
}

export function AdminUsersPage() {
  const { roles } = useAuth()
  const canManageUsers = roles.includes('super_admin') || roles.includes('admin')

  const [users, setUsers] = useState<PendingUserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!canManageUsers) {
    return <Navigate to="/admin" replace />
  }
  const [rejectingId, setRejectingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [selectedRoles, setSelectedRoles] = useState<Record<string, AppRole>>({})

  const pendingCount = useMemo(
    () => users.filter((u) => u.status === 'pending').length,
    [users],
  )

  const loadUsers = async () => {
    setLoading(true)
    setErrorMsg(null)
    try {
      const data = await loadBackendPendingUsers()
      if (data) setUsers(data)
    } catch (err) {
      setErrorMsg('Failed to fetch pending users. Please try again later.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  const handleApprove = async (id: string) => {
    const role = selectedRoles[id] || APP_ROLES[0]
    const previousUsers = [...users]
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: 'approved' } : u)))
    setErrorMsg(null)
    
    try {
      const ok = await approveBackendUser(id, role)
      if (!ok) throw new Error('Backend approval failed')
    } catch (err) {
      setUsers(previousUsers)
      setErrorMsg('Failed to approve user. Please check your connection and try again.')
      console.error(err)
    }
  }

  const handleReject = async (id: string) => {
    const reason = rejectReason.trim() || 'Access declined.'
    const previousUsers = [...users]
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: 'rejected', rejectionReason: reason } : u)))
    setRejectingId(null)
    setRejectReason('')
    setErrorMsg(null)
    
    try {
      const ok = await rejectBackendUser(id, reason)
      if (!ok) throw new Error('Backend rejection failed')
    } catch (err) {
      setUsers(previousUsers)
      setErrorMsg('Failed to reject user. Please check your connection and try again.')
      console.error(err)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="User Access"
          subtitle={`${pendingCount} pending approval${pendingCount !== 1 ? 's' : ''}. Approve or reject sign-up requests.`}
        />
        <button
          type="button"
          onClick={() => void loadUsers()}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/40"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {users.length === 0 && !loading && !errorMsg ? (
        <div className="dashboard-card p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-display font-semibold text-slate-800 dark:text-slate-200 mb-2">
            No pending users
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            All sign-up requests have been reviewed. New requests will appear here.
          </p>
        </div>
      ) : (
        <div className="dashboard-card overflow-hidden">
          <div className="grid grid-cols-[1.2fr_1fr_100px_130px_180px] gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            {['Name / Email', 'Signed up', 'Status', 'Role', 'Actions'].map((heading) => (
              <span
                key={heading}
                className="text-[10px] font-bold tracking-widest text-slate-400 uppercase"
              >
                {heading}
              </span>
            ))}
          </div>

          {loading && users.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-teal-400/30 border-t-teal-500 rounded-full animate-spin" />
            </div>
          ) : (
            users.map((user) => (
              <div key={user.id}>
                <div className="grid grid-cols-[1.2fr_1fr_100px_130px_180px] gap-4 items-center px-4 py-4 border-b border-slate-100 dark:border-slate-800/60 last:border-b-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {user.fullName ?? '—'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 truncate">{user.email}</p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm text-slate-600 dark:text-slate-300">{formatDate(user.createdAt)}</p>
                    {user.rejectionReason && (
                      <p className="text-xs text-rose-500 mt-1 truncate" title={user.rejectionReason}>
                        Reason: {user.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <StatusIcon status={user.status} />
                    <span
                      className={`px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${statusStyles[user.status]}`}
                    >
                      {user.status}
                    </span>
                  </div>

                  <div className="flex items-center">
                    <select
                      value={selectedRoles[user.id] || 'Management Trainee'}
                      onChange={(e) => setSelectedRoles({ ...selectedRoles, [user.id]: e.target.value as AppRole })}
                      disabled={user.status !== 'pending'}
                      className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50"
                    >
                      {APP_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleApprove(user.id)}
                      disabled={user.status === 'approved'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      title="Approve access"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Approve
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRejectingId((prev) => (prev === user.id ? null : user.id))
                        setRejectReason('')
                      }}
                      disabled={user.status === 'rejected'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 dark:bg-rose-900/20 hover:bg-rose-100 dark:hover:bg-rose-900/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      title="Reject access"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>

                {/* Inline rejection reason form */}
                {rejectingId === user.id && (
                  <div className="px-4 pb-4 border-b border-slate-100 dark:border-slate-800/60 bg-rose-50/40 dark:bg-rose-900/10">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2 mt-2">
                      Rejection reason (optional)
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="e.g. Application not yet accepted…"
                        className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-400/50"
                      />
                      <button
                        type="button"
                        onClick={() => void handleReject(user.id)}
                        className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
                      >
                        Confirm reject
                      </button>
                      <button
                        type="button"
                        onClick={() => { setRejectingId(null); setRejectReason('') }}
                        className="px-3 py-2 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
