import { useState } from 'react'
import { Plus, Sparkles, Rocket, Flag, Target } from 'lucide-react'
import { PageHeader } from '../components/TopBar'

const filters = ['All', 'Mine', "I'm Helping", 'Active', 'Shipped'] as const

export function VenturesPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <PageHeader
          title="Ventures"
          subtitle="Personal initiatives interns own end-to-end — with their own KPIs, targets, and milestones."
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
          { label: 'Total', value: 1, icon: Sparkles },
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-teal-50/50 to-white dark:from-teal-900/10 dark:to-[#161b22] rounded-2xl p-6 border border-teal-100/50 dark:border-teal-900/20 hover:shadow-md transition-shadow cursor-pointer">
          <span className="inline-block px-2.5 py-0.5 mb-3 text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-full">
            Draft
          </span>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">TEST</h3>
          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Target className="w-4 h-4" />
              KPI progress <span className="ml-auto font-medium text-gray-700 dark:text-gray-300">0%</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Flag className="w-4 h-4" />
              Milestones <span className="ml-auto font-medium text-gray-700 dark:text-gray-300">0 (0/0)</span>
            </div>
          </div>
          <div className="text-sm text-gray-400">Hamza Faheem</div>
        </div>
      </div>
    </div>
  )
}
