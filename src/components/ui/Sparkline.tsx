interface SparklineProps {
  data: number[]
  className?: string
  color?: string
}

export function Sparkline({ data, className = '', color = '#14b8a6' }: SparklineProps) {
  if (data.length < 2) return null

  const min = Math.min(...data)
  const max = Math.max(...data)
  const allZero = max === 0 && min === 0
  const scaleMax = allZero ? 1 : max === min ? max + 1 : max
  const scaleMin = allZero ? 0 : min
  const range = scaleMax - scaleMin || 1

  const w = 80
  const h = 36
  const pad = 2
  const gradId = `spark-fill-${color.replace('#', '')}`

  const points = data
    .map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (w - pad * 2)
      const y = h - pad - ((v - scaleMin) / range) * (h - pad * 2)
      return `${x},${y}`
    })
    .join(' ')

  const areaPoints = `${pad},${h - pad} ${points} ${w - pad},${h - pad}`

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${gradId})`} />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
