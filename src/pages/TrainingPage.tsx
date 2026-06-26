import { useState } from 'react'
import { GraduationCap } from 'lucide-react'
import { PageHeader } from '../components/TopBar'

export function TrainingPage() {
  const [tab, setTab] = useState<'modules' | 'certificates'>('modules')

  return (
    <div>
      <PageHeader title="Training" subtitle="Pod-targeted modules, attendance, scores." />

      <div className="flex gap-1 p-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-full w-fit">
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
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-[#161b22] rounded-2xl p-16 border border-gray-100 dark:border-gray-800 flex flex-col items-center text-center">
        <GraduationCap className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-4" />
        <p className="text-sm text-gray-400">No training modules yet</p>
      </div>
    </div>
  )
}
