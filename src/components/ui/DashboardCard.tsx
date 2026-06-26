import type { ReactNode } from 'react'

interface DashboardCardProps {
  children: ReactNode
  className?: string
  accent?: 'teal' | 'orange' | 'violet' | 'none'
  padding?: 'sm' | 'md' | 'lg'
}

const paddingMap = {
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

export function DashboardCard({
  children,
  className = '',
  accent = 'none',
  padding = 'md',
}: DashboardCardProps) {
  return (
    <div
      data-accent={accent}
      className={`dashboard-card relative ${paddingMap[padding]} ${className}`}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  subtitle,
  action,
  className = '',
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex items-start justify-between gap-3 mb-4 ${className}`}>
      <div>
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white tracking-tight">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  )
}
