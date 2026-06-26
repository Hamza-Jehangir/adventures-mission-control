import { FileText, Inbox } from 'lucide-react'
import { PageHeader } from '../components/TopBar'

export function AdminApplicantsPage() {
  return (
    <div>
      <PageHeader title="Applicants" subtitle="Google Form submissions awaiting review." />

      <div className="dashboard-card p-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
          <Inbox className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="font-display font-semibold text-slate-800 dark:text-slate-200 mb-2">No applications yet</h3>
        <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
          When candidates submit the Google Form, their applications will appear here for review and approval.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-400">
          <FileText className="w-3.5 h-3.5" />
          Connected to application form
        </div>
      </div>
    </div>
  )
}
