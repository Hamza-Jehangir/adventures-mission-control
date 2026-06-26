import { useEffect, useRef } from 'react'

/** Persist to storage after changes settle — skips the initial mount write. */
export function useDebouncedSave<T>(value: T, save: (v: T) => void, delay = 400) {
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    const id = window.setTimeout(() => save(value), delay)
    return () => window.clearTimeout(id)
  }, [value, save, delay])
}
