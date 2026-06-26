import { useState, type FormEvent } from 'react'
import { GraduationCap, Award, Plus, Send } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { TRAINING_FIELDS } from '../data/adminContent'
import { createDefaultInternRoster } from '../data/interns'

export function AdminTrainingPage() {
  const { adminTrainingNotes, publishTrainingNote, adminCertificates, issueCertificate } = useAppData()
  const [activeField, setActiveField] = useState<string>(TRAINING_FIELDS[0])
  const [draft, setDraft] = useState('')
  const [showCertForm, setShowCertForm] = useState(false)
  const [certIntern, setCertIntern] = useState('')
  const [certDescription, setCertDescription] = useState('')
  const [generatedCert, setGeneratedCert] = useState<{ code: string; name: string } | null>(null)

  const internOptions = createDefaultInternRoster()
  const publishedForField = adminTrainingNotes.filter((n) => n.field === activeField)

  function handlePublish(e: FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    publishTrainingNote(activeField, draft.trim())
    setDraft('')
  }

  function handleGenerateCert(e: FormEvent) {
    e.preventDefault()
    if (!certIntern || !certDescription.trim()) return
    const intern = internOptions.find((i) => i.id === certIntern)
    if (!intern) return
    const cert = issueCertificate(intern.id, intern.name, certDescription.trim())
    setGeneratedCert({ code: cert.certificateCode, name: intern.name })
    setCertDescription('')
    setCertIntern('')
    setShowCertForm(false)
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Training" subtitle="Track intern progress and issue certificates." />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 dashboard-card p-4">
          <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">Progress fields</p>
          <div className="space-y-1">
            {TRAINING_FIELDS.map((field) => {
              const count = adminTrainingNotes.filter((n) => n.field === field).length
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => { setActiveField(field); setDraft('') }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-xl text-left transition-colors ${
                    activeField === field
                      ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/30'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 shrink-0 opacity-70" />
                  <span className="flex-1 truncate">{field}</span>
                  {count > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-400">
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="dashboard-card p-6">
            <h3 className="font-display font-semibold text-slate-900 dark:text-white mb-4">{activeField}</h3>
            <form onSubmit={handlePublish} className="space-y-4">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Write a progress note for ${activeField.toLowerCase()}…`}
                rows={4}
                className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50 resize-none"
              />
              <button type="submit" disabled={!draft.trim()} className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-900 rounded-xl gradient-btn disabled:opacity-50">
                <Send className="w-4 h-4" />
                Publish note
              </button>
            </form>
          </div>

          {publishedForField.length > 0 && (
            <div className="dashboard-card p-6">
              <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-3">Published notes</p>
              <div className="space-y-3">
                {publishedForField.map((note) => (
                  <div key={note.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{note.content}</p>
                    <p className="text-[10px] text-slate-400 mt-2">
                      Published {new Date(note.publishedAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-card p-6">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-5">
          <div>
            <h3 className="font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Issue certificate
            </h3>
          </div>
          <button type="button" onClick={() => setShowCertForm((v) => !v)} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full border border-teal-300 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20">
            <Plus className="w-4 h-4" />
            New certificate
          </button>
        </div>
        {generatedCert && (
          <div className="mb-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Certificate generated for {generatedCert.name}</p>
            <p className="text-xs font-mono text-amber-700/80 mt-1">{generatedCert.code}</p>
          </div>
        )}
        {showCertForm && (
          <form onSubmit={handleGenerateCert} className="space-y-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800">
            <select value={certIntern} onChange={(e) => setCertIntern(e.target.value)} required className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50">
              <option value="">Choose an intern...</option>
              {internOptions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
            <textarea value={certDescription} onChange={(e) => setCertDescription(e.target.value)} placeholder="Certificate description..." rows={3} required className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 resize-none" />
            <button type="submit" className="px-6 py-3 text-sm font-bold text-slate-900 rounded-xl gradient-btn">Generate certificate</button>
          </form>
        )}
        {adminCertificates.length > 0 && (
          <div className="space-y-2 mt-4">
            {adminCertificates.map((cert) => (
              <div key={cert.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                <Award className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">{cert.internName}</p>
                  <p className="text-xs text-slate-500">{cert.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
