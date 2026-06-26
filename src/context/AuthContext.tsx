import {
  createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode,
} from 'react'
import { getAdminProfile, isAdminEmail, type AdminProfile } from '../data/adminConfig'

interface AuthUser {
  email: string
}

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isAdmin: boolean
  adminProfile: AdminProfile | null
  signIn: (email: string, password: string) => Promise<
    { ok: true; isAdmin: boolean; email: string } | { ok: false; error: string }
  >
  signOut: () => void
}

const STORAGE_KEY = 'adventures-auth'

const AuthContext = createContext<AuthContextValue | null>(null)

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthUser
    return parsed.email ? parsed : null
  } catch {
    return null
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadUser())

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEY)
  }, [user])

  const signIn = useCallback(async (email: string, password: string) => {
    const trimmed = email.trim().toLowerCase()
    if (!trimmed) return { ok: false as const, error: 'Please enter your email address.' }
    if (!isValidEmail(trimmed)) return { ok: false as const, error: 'Please enter a valid email address.' }
    if (!password) return { ok: false as const, error: 'Please enter your password.' }
    if (password.length < 6) return { ok: false as const, error: 'Password must be at least 6 characters.' }

    await new Promise((r) => setTimeout(r, 350))
    setUser({ email: trimmed })
    return { ok: true as const, isAdmin: isAdminEmail(trimmed), email: trimmed }
  }, [])

  const signOut = useCallback(() => setUser(null), [])

  const isAdmin = user ? isAdminEmail(user.email) : false
  const adminProfile = user ? getAdminProfile(user.email) : null

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin,
      adminProfile,
      signIn,
      signOut,
    }),
    [user, isAdmin, adminProfile, signIn, signOut],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
