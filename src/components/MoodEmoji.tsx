import { useEffect, useState, type CSSProperties } from 'react'
import { useAppData } from '../context/AppDataContext'

export type MoodKind = 'normal' | 'struggling' | 'great' | 'celebrating'

const MOOD_EMOJI: Record<MoodKind, string> = {
  normal: '🙂',
  struggling: '😑',
  great: '😄',
  celebrating: '🥳',
}

const MOOD_HINT: Record<MoodKind, string> = {
  normal: 'Steady day — keep going!',
  struggling: 'Rough patch — you’ve got this.',
  great: 'Crushing it today!',
  celebrating: 'Amazing work!',
}

function deriveMood(
  celebrating: boolean,
  dailyGoalComplete: boolean,
  checkedIn: boolean,
  openTasks: number,
): MoodKind {
  if (celebrating || dailyGoalComplete) return 'celebrating'
  if (!checkedIn) return 'struggling'
  if (openTasks === 0) return 'great'
  return 'normal'
}

export function MoodEmoji() {
  const { attendance, metrics, celebrating, dailyGoalComplete } = useAppData()
  const [bounce, setBounce] = useState(false)
  const mood = deriveMood(celebrating, dailyGoalComplete, attendance.checkedIn, metrics.openTasks)
  const emoji = MOOD_EMOJI[mood]

  useEffect(() => {
    if (celebrating) {
      setBounce(true)
      const t = setTimeout(() => setBounce(false), 2400)
      return () => clearTimeout(t)
    }
  }, [celebrating])

  return (
    <span
      className="relative inline-flex items-center justify-center ml-2 align-middle"
      title={MOOD_HINT[mood]}
      role="img"
      aria-label={MOOD_HINT[mood]}
    >
      {celebrating && (
        <span className="celebration-burst pointer-events-none" aria-hidden="true">
          {[...Array(8)].map((_, i) => (
            <span key={i} className="celebration-particle" style={{ '--i': i } as CSSProperties} />
          ))}
        </span>
      )}
      <span
        className={`text-3xl lg:text-4xl leading-none inline-block cursor-default select-none ${
          bounce ? 'emoji-celebrate' : mood === 'great' ? 'emoji-happy' : ''
        } ${mood === 'struggling' ? 'emoji-droop' : ''}`}
      >
        {emoji}
      </span>
    </span>
  )
}
