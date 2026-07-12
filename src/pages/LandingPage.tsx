import { Link } from 'react-router-dom'
import { ArrowRight, Users, ClipboardCheck, Calendar, GraduationCap, Sparkles } from 'lucide-react'
import { Logo } from '../components/Logo'

const features = [
  {
    icon: Users,
    title: 'Pods & roles',
    description: 'Cohorts, tracks, pods, leads — multi-role support built in.',
    gradient: 'from-teal-500 to-emerald-600',
  },
  {
    icon: ClipboardCheck,
    title: 'Tasks & reviews',
    description: 'Kanban tasks, submissions, rubric-based quality reviews.',
    gradient: 'from-orange-400 to-amber-500',
  },
  {
    icon: Calendar,
    title: 'Meetings + Calendar',
    description: 'Schedule with Google Calendar, auto invites, attendance.',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: GraduationCap,
    title: 'Training',
    description: '8-week curriculum, attendance, assignments and certificates.',
    gradient: 'from-cyan-500 to-teal-600',
  },
]

export function LandingPage() {
  return (
    <div className="app-shell min-h-screen relative overflow-hidden">
      <div className="app-shell-bg" aria-hidden="true" />

      <header className="relative z-10 flex items-center justify-between px-8 lg:px-12 py-6 max-w-7xl mx-auto">
        <Logo size="md" />
        <Link
          to="/sign-in"
          className="px-6 py-2.5 text-sm font-semibold bg-white/90 dark:bg-slate-900/90 rounded-full border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-teal-300 dark:hover:border-teal-700 transition-all shadow-sm backdrop-blur-sm"
        >
          Sign in
        </Link>
      </header>

      <section className="relative z-10 max-w-5xl mx-auto px-8 lg:px-12 pt-12 pb-16 lg:pt-20 lg:pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 text-xs font-semibold text-teal-700 dark:text-teal-400 bg-white/80 dark:bg-slate-900/60 border border-teal-200/60 dark:border-teal-800/40 rounded-full backdrop-blur-sm shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          AdVentures · Internship OS
        </div>

        <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight text-slate-900 dark:text-white mb-6">
          The command center
          <br />
          <span className="gradient-text">for every trainee, every task.</span>
        </h1>

        <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed font-light">
          Cohorts, pods, tasks, meetings, training, reviews and reporting — wired together in one
          mission control built for AdVentures.
        </p>

        <Link
          to="/sign-in"
          className="inline-flex items-center gap-2.5 px-8 py-4 text-sm font-bold text-slate-900 rounded-full gradient-btn"
        >
          Launch dashboard
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      <section id="features" className="relative z-10 max-w-7xl mx-auto px-8 lg:px-12 pb-24 lg:pb-32">
        <div className="text-center mb-12">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-3">
            Everything your cohort needs
          </h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            One platform for daily work, growth, and visibility — designed for trainees and team leads alike.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {features.map(({ icon: Icon, title, description, gradient }) => (
            <div key={title} className="feature-card p-6 lg:p-7 text-left group">
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 shadow-lg shadow-teal-500/10 group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5 text-white" strokeWidth={1.75} />
              </div>
              <h3 className="font-display font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-slate-200/60 dark:border-slate-800/60 py-8 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} AdVentures · Mission Control
      </footer>
    </div>
  )
}
