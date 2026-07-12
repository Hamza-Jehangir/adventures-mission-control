import { useState } from 'react'
import { Plus, Sparkles, Rocket, Flag } from 'lucide-react'
import { PageHeader } from '../components/TopBar'

const filters = ['All', 'Mine', "I'm Helping", 'Active', 'Shipped'] as const

export function VenturesPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <PageHeader
          title="Ventures"
          subtitle="Personal initiatives trainees own end-to-end, with their own KPIs, targets, and milestones."
        />
        <button
          type="button"
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-gray-900 rounded-full gradient-btn shrink-0"
        >
          <Plus className="w-4 h-4" />
          New venture
        </button>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        {[
          { label: 'Total', value: 0, icon: Sparkles },
          { label: 'Active', value: 0, icon: Rocket },
          { label: 'Shipped', value: 0, icon: Flag },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#161b22] rounded-full border border-gray-200 dark:border-gray-700 text-sm"
          >
            <Icon className="w-4 h-4 text-teal-500" />
            <span className="text-gray-500">{label}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-sm rounded-full border transition-colors ${
              filter === f
                ? 'border-teal-400 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 font-medium'
                : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-[#161b22]/70 p-10 text-center">
        <Sparkles className="mx-auto mb-3 h-8 w-8 text-teal-500" />
        <h3 className="font-display text-lg font-semibold text-gray-900 dark:text-white">No ventures yet</h3>
        <p className="mt-2 text-sm text-gray-500">
          Ventures will appear here once they are created and connected to the backend.
        </p>
      </div>
    </div>
  )
}
