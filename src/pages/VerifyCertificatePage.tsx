import { useEffect, useState, type FormEvent } from 'react'
import { Award, Search, CheckCircle2, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { verifyBackendCertificate, type VerifiedCertificate } from '../services/backendData'

export function VerifyCertificatePage() {
  const [code, setCode] = useState('')
  const [result, setResult] = useState<VerifiedCertificate | null | 'loading' | 'not_found'>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const paramCode = params.get('code')
    if (paramCode) {
      setCode(paramCode)
      void runVerification(paramCode)
    }
  }, [])

  async function runVerification(inputCode: string) {
    const trimmed = inputCode.trim()
    if (!trimmed) {
      setResult(null)
      return
    }
    setResult('loading')
    const verified = await verifyBackendCertificate(trimmed)
    setResult(verified ?? 'not_found')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void runVerification(code)
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-4">
            <Award className="w-8 h-8 text-amber-500" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Certificate Verification</h1>
          <p className="text-sm text-slate-500 mt-2">Enter a certificate code to verify its authenticity.</p>
        </div>

        <form onSubmit={handleSubmit} className="dashboard-card p-6 space-y-4">
          <div>
            <label htmlFor="cert-code" className="block text-xs font-bold tracking-widest text-slate-400 uppercase mb-2">
              Certificate code
            </label>
            <div className="flex gap-2">
              <input
                id="cert-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="AV-xxxxxxxx"
                className="flex-1 px-4 py-3 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
              />
              <button
                type="submit"
                disabled={!code.trim() || result === 'loading'}
                className="px-5 py-3 text-sm font-bold rounded-xl gradient-btn disabled:opacity-50 flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Verify
              </button>
            </div>
          </div>
        </form>

        {result === 'loading' && (
          <div className="mt-6 dashboard-card p-8 text-center text-sm text-slate-500">
            Verifying certificate…
          </div>
        )}

        {result && result !== 'loading' && result !== 'not_found' && (
          <div className="mt-6 dashboard-card p-6 border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-900/10">
            <div className="flex items-center gap-2 mb-4 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-semibold">Valid certificate</span>
            </div>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Awarded to</dt>
                <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">{result.internName}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Achievement</dt>
                <dd className="text-slate-700 dark:text-slate-300 mt-0.5">{result.description}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Certificate code</dt>
                <dd className="font-mono text-slate-600 dark:text-slate-400 mt-0.5">{result.certificateCode}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Issued</dt>
                <dd className="text-slate-600 dark:text-slate-400 mt-0.5">
                  {new Date(result.issuedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {result === 'not_found' && (
          <div className="mt-6 dashboard-card p-6 border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <XCircle className="w-5 h-5" />
              <span className="font-semibold">Certificate not found</span>
            </div>
            <p className="text-sm text-slate-500 mt-2">
              No certificate matches code <span className="font-mono">{code.trim()}</span>. Check the code and try again.
            </p>
          </div>
        )}

        <p className="text-center text-xs text-slate-400 mt-8">
          <Link to="/" className="hover:text-teal-600 transition-colors">← Back to Adventures Mission Control</Link>
        </p>
      </div>
    </div>
  )
}
