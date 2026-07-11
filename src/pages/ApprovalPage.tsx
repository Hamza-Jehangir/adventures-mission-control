import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Clock, LogOut, XCircle } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthContext'

export function ApprovalPage() {
  const {
    authLoading, isAuthenticated, isApproved, isAdmin, profile, user, refreshAccount, signOut,
  } = useAuth()
  const navigate = useNavigate()
  const rejected = profile?.status === 'rejected'

  useEffect(() => {
    if (!isAuthenticated) return
    void refreshAccount()
  }, [isAuthenticated, refreshAccount])

  useEffect(() => {
    if (!isAuthenticated || isApproved) return undefined
    const timer = window.setInterval(() => {
      void refreshAccount()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [isAuthenticated, isApproved, refreshAccount])

  useEffect(() => {
    if (!isAuthenticated || !isApproved) return
    navigate(isAdmin ? '/admin' : '/dashboard', { replace: true })
  }, [isAuthenticated, isApproved, isAdmin, navigate])

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-8 h-8 border-2 border-teal-400/30 border-t-teal-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />
  }

  return (
    <div className="app-shell min-h-screen relative overflow-hidden flex flex-col">
      <div className="app-shell-bg" aria-hidden="true" />

      <header className="relative z-10 flex items-center justify-between px-8 lg:px-12 py-6 max-w-7xl mx-auto w-full">
        <Link to="/" className="hover:opacity-90 transition-opacity">
          <Logo size="md" />
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-10">
        <div className="dashboard-card w-full max-w-md p-8 text-center shadow-xl shadow-slate-900/5 dark:shadow-black/20" data-accent="teal">
          <div className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${
            rejected ? 'bg-red-50 text-red-600 dark:bg-red-900/25 dark:text-red-300' : 'bg-teal-50 text-teal-600 dark:bg-teal-900/25 dark:text-teal-300'
          }`}>
            {rejected ? <XCircle className="h-7 w-7" /> : <Clock className="h-7 w-7" />}
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {rejected ? 'Access not granted' : 'Waiting for approval'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {rejected
              ? 'Your access request was declined. Please contact your program lead if this looks wrong.'
              : "Your account is being reviewed by an AdVentures admin. You'll be able to enter Mission Control once approved."}
          </p>

          {profile?.rejection_reason && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-left text-sm text-red-700 dark:border-red-800/60 dark:bg-red-900/20 dark:text-red-300">
              <span className="font-semibold">Reason:</span> {profile.rejection_reason}
            </div>
          )}

          <div className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
            Signed in as {profile?.email ?? user?.email}
          </div>

          <button
            type="button"
            onClick={async () => {
              await signOut()
              navigate('/sign-in', { replace: true })
            }}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800/60"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </main>
    </div>
  )
}
