import { useMemo } from 'react'

const COLORS = ['#48C9B0', '#F5B041', '#9333EA', '#6366F1', '#22C55E', '#FF1493', '#06B6D4', '#F97316']

interface ConfettiShowerProps {
  active: boolean
}

export function ConfettiShower({ active }: ConfettiShowerProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 72 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + (i % 7) * 11) % 100}%`,
        delay: `${(i % 12) * 0.08}s`,
        duration: `${2.8 + (i % 5) * 0.35}s`,
        color: COLORS[i % COLORS.length],
        size: 6 + (i % 4) * 2,
        rotate: (i * 47) % 360,
        drift: `${-30 + (i % 60)}px`,
      })),
    [],
  )

  if (!active) return null

  return (
    <div
      className="confetti-layer pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            backgroundColor: p.color,
            width: p.size,
            height: p.size * 0.6,
            ['--drift' as string]: p.drift,
            ['--spin' as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  )
}
