import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import { filterNavItems, getNavSearchItems } from '../data/navigation'

interface SearchPaletteProps {
  open: boolean
  onClose: () => void
}

export function SearchPalette({ open, onClose }: SearchPaletteProps) {
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navItems = getNavSearchItems(pathname)
  const results = filterNavItems(query, navItems)

  useEffect(() => {
    if (open) {
      setQuery('')
      setHighlight(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    setHighlight(0)
  }, [query])

  const goTo = (path: string) => {
    navigate(path)
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter' && results[highlight]) {
      goTo(results[highlight].path)
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close search"
      />
      <div className="relative w-full max-w-xl bg-white dark:bg-[#161b22] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages and navigation..."
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none"
          />
          <kbd className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">ESC</kbd>
        </div>
        <div className="max-h-72 overflow-y-auto py-2">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-sm text-gray-400 text-center">No matching pages</p>
          ) : (
            results.map((item, i) => {
              const Icon = item.icon
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => goTo(item.path)}
                  onMouseEnter={() => setHighlight(i)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === highlight
                      ? 'bg-teal-50 dark:bg-teal-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</div>
                    <div className="text-xs text-gray-400">{item.section}</div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

interface InlineSearchProps {
  onOpenPalette: () => void
}

export function InlineSearch({ onOpenPalette }: InlineSearchProps) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const containerRef = useRef<HTMLDivElement>(null)
  const navItems = getNavSearchItems(pathname)
  const results = filterNavItems(query, navItems)
  const showDropdown = focused && query.length > 0

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const goTo = (path: string) => {
    navigate(path)
    setQuery('')
    setFocused(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div
        className="flex items-center gap-2.5 px-4 py-2 min-w-[280px] md:min-w-[340px] bg-white dark:bg-[#161b22] rounded-full border border-gray-200 dark:border-gray-700 text-sm shadow-sm transition-colors focus-within:border-teal-400 dark:focus-within:border-teal-600"
      >
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results[0]) goTo(results[0].path)
            if (e.key === 'Escape') { setQuery(''); setFocused(false) }
          }}
          placeholder="Search pages..."
          className="flex-1 bg-transparent text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:outline-none min-w-0"
        />
        <button
          type="button"
          onClick={onOpenPalette}
          className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded shrink-0 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          ⌘K
        </button>
      </div>

      {showDropdown && (
        <div className="absolute top-full right-0 left-0 mt-2 bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl overflow-hidden z-40">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">No matching pages</p>
          ) : (
            results.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => goTo(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors"
                >
                  <Icon className="w-4 h-4 text-teal-500 shrink-0" />
                  <span className="text-sm text-gray-800 dark:text-gray-200">{item.label}</span>
                  <span className="ml-auto text-xs text-gray-400">{item.section}</span>
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
