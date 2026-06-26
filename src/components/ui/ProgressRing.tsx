interface ProgressRingProps {
  value: number
  max?: number
  size?: number
  label?: string
  sublabel?: string
}

export function ProgressRing({
  value,
  max = 100,
  size = 120,
  label,
  sublabel,
}: ProgressRingProps) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  const r = (size - 12) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  const pctClass = size <= 72 ? 'text-base' : size <= 96 ? 'text-xl' : 'text-2xl'
  const strokeWidth = size <= 72 ? 6 : 8

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="url(#ring-gradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
          <defs>
            <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-display font-bold text-slate-900 dark:text-white ${pctClass}`}>
            {pct}%
          </span>
        </div>
      </div>
      {label && (
        <p className={`font-medium text-slate-700 dark:text-slate-300 ${size <= 72 ? 'mt-1 text-xs' : 'mt-2 text-sm'}`}>{label}</p>
      )}
      {sublabel && <p className={`text-slate-400 ${size <= 72 ? 'text-[10px] text-center leading-tight' : 'text-xs'}`}>{sublabel}</p>}
    </div>
  )
}
