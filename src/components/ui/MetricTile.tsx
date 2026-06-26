import type { LucideIcon } from 'lucide-react'
import { Sparkline } from './Sparkline'

interface MetricTileProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
  trendUp?: boolean
  sparkData?: number[]
  accent?: string
  sparkColor?: string
}

export function MetricTile({
  label,
  value,
  icon: Icon,
  trend,
  trendUp,
  sparkData,
  accent = 'from-teal-500 to-emerald-500',
  sparkColor = '#14b8a6',
}: MetricTileProps) {
  return (
    <div className="dashboard-card p-5 group hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-slate-400">
          {label}
        </span>
        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${accent} flex items-center justify-center shadow-sm`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div>
          <div className="font-display text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {value}
          </div>
          {trend && (
            <span
              className={`inline-flex items-center mt-1 text-xs font-medium ${
                trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
              }`}
            >
              {trendUp ? '▲' : '—'} {trend}
            </span>
          )}
        </div>
        {sparkData && (
          <Sparkline data={sparkData} color={sparkColor} className="w-20 h-10 opacity-80 group-hover:opacity-100 transition-opacity" />
        )}
      </div>
    </div>
  )
}
