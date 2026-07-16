import { useMemo, useState } from 'react'
import { GraduationCap, Award, CheckCircle2, Circle, Copy, ExternalLink } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { TRAINING_FIELDS } from '../data/adminContent'

export function TrainingPage() {
  const {
    adminTrainingNotes,
    trainingCompletedModuleIds,
    completeTrainingModule,
    adminCertificates,
    internRoster,
  } = useAppData()
  const { user } = useAuth()
  const [tab, setTab] = useState<'modules' | 'certificates'>('modules')
  const [activeField, setActiveField] = useState<string>(TRAINING_FIELDS[0])
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const currentIntern = useMemo(
    () => internRoster.find((intern) => user?.id && intern.userId === user.id),
    [internRoster, user?.id],
  )

  const myCertificates = useMemo(
    () => (currentIntern
      ? adminCertificates.filter((cert) => cert.internId === currentIntern.id)
      : []),
    [adminCertificates, currentIntern],
  )

  const notesForField = adminTrainingNotes.filter((note) => note.field === activeField)
  const completedCount = trainingCompletedModuleIds.filter((id) =>
    adminTrainingNotes.some((note) => note.id === id),
  ).length
  const progressPct = adminTrainingNotes.length > 0
    ? Math.round((completedCount / adminTrainingNotes.length) * 100)
    : 0

  function copyCode(code: string) {
    void navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  function downloadCertificate(cert: { internName: string; description: string; certificateCode: string; issuedAt: string }) {
    const lines = [
      'ADVENTURES MISSION CONTROL',
      'Certificate of Completion',
      '',
      `Awarded to: ${cert.internName}`,
      `Achievement: ${cert.description}`,
      `Certificate code: ${cert.certificateCode}`,
      `Issued: ${new Date(cert.issuedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}`,
      '',
      `Verify at: ${window.location.origin}/verify?code=${encodeURIComponent(cert.certificateCode)}`,
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${cert.certificateCode}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <PageHeader
        title="Training"
        subtitle="Pod-targeted modules, progress tracking, and certificates."
      />

      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-full w-fit">
          {(['modules', 'certificates'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-5 py-2 text-sm rounded-full capitalize transition-colors ${
                tab === t
                  ? 'bg-white dark:bg-[#161b22] text-gray-900 dark:text-white font-medium shadow-sm'
                  : 'text-gray-500'
              }`}
            >
              {t}
              {t === 'certificates' && myCertificates.length > 0 && (
                <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400">
                  {myCertificates.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'modules' && adminTrainingNotes.length > 0 && (
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <div className="w-32 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span>{completedCount}/{adminTrainingNotes.length} completed ({progressPct}%)</span>
          </div>
        )}
      </div>

      {tab === 'modules' ? (
        adminTrainingNotes.length === 0 ? (
          <div className="bg-white dark:bg-[#161b22] rounded-2xl p-16 border border-gray-100 dark:border-gray-800 flex flex-col items-center text-center">
            <GraduationCap className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-sm text-gray-400">No training modules yet</p>
            <p className="text-xs text-gray-400 mt-2 max-w-sm">Your admin team will publish progress notes here as training modules become available.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 dashboard-card p-4">
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">Training fields</p>
              <div className="space-y-1">
                {TRAINING_FIELDS.map((field) => {
                  const count = adminTrainingNotes.filter((n) => n.field === field).length
                  if (count === 0) return null
                  const fieldCompleted = adminTrainingNotes
                    .filter((n) => n.field === field)
                    .filter((n) => trainingCompletedModuleIds.includes(n.id)).length
                  return (
                    <button
                      key={field}
                      type="button"
                      onClick={() => setActiveField(field)}
                      className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-xl text-left transition-colors ${
                        activeField === field
                          ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/30'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 shrink-0 opacity-70" />
                      <span className="flex-1 truncate">{field}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {fieldCompleted}/{count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-3">
              {notesForField.length === 0 ? (
                <div className="dashboard-card p-8 text-center text-sm text-slate-400">
                  No modules in this field yet.
                </div>
              ) : (
                notesForField.map((note) => {
                  const done = trainingCompletedModuleIds.includes(note.id)
                  return (
                    <div
                      key={note.id}
                      className={`dashboard-card p-5 border transition-colors ${
                        done
                          ? 'border-teal-200 dark:border-teal-900/50 bg-teal-50/30 dark:bg-teal-900/10'
                          : 'border-slate-100 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => completeTrainingModule(note.id, !done)}
                          className="mt-0.5 shrink-0 text-teal-500 hover:text-teal-600 transition-colors"
                          aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                        >
                          {done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {note.content}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-2">
                            Published {new Date(note.publishedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )
      ) : myCertificates.length === 0 ? (
        <div className="bg-white dark:bg-[#161b22] rounded-2xl p-16 border border-gray-100 dark:border-gray-800 flex flex-col items-center text-center">
          <Award className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4" />
          <p className="text-sm text-gray-400">No certificates yet</p>
          <p className="text-xs text-gray-400 mt-2 max-w-sm">Certificates issued by your admin team will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {myCertificates.map((cert) => (
            <div
              key={cert.id}
              className="dashboard-card p-5 flex flex-col sm:flex-row sm:items-start gap-4"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-amber-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white">{cert.description}</p>
                <p className="text-xs font-mono text-slate-500 mt-1">{cert.certificateCode}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Issued {new Date(cert.issuedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyCode(cert.certificateCode)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copiedCode === cert.certificateCode ? 'Copied' : 'Copy code'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadCertificate(cert)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700"
                >
                  Download
                </button>
                <a
                  href={`/verify?code=${encodeURIComponent(cert.certificateCode)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-teal-200 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Verify
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
