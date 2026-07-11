import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Inbox, RefreshCw, XCircle } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import {
  loadBackendApplications,
  updateBackendApplicationStatus,
  type ApplicantRecord,
} from '../services/backendData'

const statusStyles: Record<ApplicantRecord['status'], string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800',
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function AdminApplicantsPage() {
  const [applications, setApplications] = useState<ApplicantRecord[]>([])
  const [loading, setLoading] = useState(true)

  const pendingCount = useMemo(
    () => applications.filter((application) => application.status === 'pending').length,
    [applications],
  )

  const loadApplications = async () => {
    setLoading(true)
    const remoteApplications = await loadBackendApplications()
    if (remoteApplications) setApplications(remoteApplications)
    setLoading(false)
  }

  useEffect(() => {
    void loadApplications()
  }, [])

  const updateStatus = async (id: string, status: ApplicantRecord['status']) => {
    setApplications((prev) =>
      prev.map((application) => (application.id === id ? { ...application, status } : application)),
    )
    const saved = await updateBackendApplicationStatus(id, status)
    if (!saved) void loadApplications()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <PageHeader title="Applicants" subtitle={`${pendingCount} pending Google Form submissions.`} />
        <button
          type="button"
          onClick={() => void loadApplications()}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/40"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="dashboard-card p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="font-display font-semibold text-slate-800 dark:text-slate-200 mb-2">No applications yet</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            New Google Form responses will appear here after the Apps Script bridge is attached.
          </p>
        </div>
      ) : (
        <div className="dashboard-card overflow-hidden">
          <div className="grid grid-cols-[1.1fr_1fr_120px_120px_160px] gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
            {['Applicant', 'Contact', 'Track', 'Status', 'Actions'].map((heading) => (
              <span key={heading} className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                {heading}
              </span>
            ))}
          </div>

          {applications.map((application) => (
            <div
              key={application.id}
              className="grid grid-cols-[1.1fr_1fr_120px_120px_160px] gap-4 items-center px-4 py-4 border-b border-slate-100 dark:border-slate-800/60 last:border-b-0"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white truncate">{application.fullName}</p>
                <p className="text-xs text-slate-400 mt-1">{formatDate(application.createdAt)}</p>
              </div>
              <div className="min-w-0">
                <p className="text-sm text-slate-700 dark:text-slate-300 truncate">{application.email}</p>
                <p className="text-xs text-slate-400 mt-1">{application.phone ?? 'No phone'}</p>
              </div>
              <span className="text-sm text-slate-600 dark:text-slate-300 truncate">{application.track ?? 'Unassigned'}</span>
              <span className={`w-fit px-2.5 py-1 rounded-full border text-xs font-semibold capitalize ${statusStyles[application.status]}`}>
                {application.status}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void updateStatus(application.id, 'approved')}
                  disabled={application.status === 'approved'}
                  className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 disabled:opacity-40"
                  title="Approve"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void updateStatus(application.id, 'rejected')}
                  disabled={application.status === 'rejected'}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-40"
                  title="Reject"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
