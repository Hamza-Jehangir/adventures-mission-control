import {
  createContext, useContext, useState, useCallback, useEffect, useMemo, type ReactNode,
} from 'react'
import { getAdminProfile, isAdminEmail, type AdminProfile } from '../data/adminConfig'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export type BackendRole = 'super_admin' | 'coordinator' | 'track_lead' | 'trainer' | 'intern' | 'viewer'
export type ProfileStatus = 'pending' | 'approved' | 'rejected'

interface AuthUser {
  email: string
  id?: string
}

interface UserProfile {
  id: string
  email: string
  full_name: string | null
  status: ProfileStatus
  rejection_reason: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  profile: UserProfile | null
  roles: BackendRole[]
  authLoading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  isStaff: boolean
  isApproved: boolean
  isPendingApproval: boolean
  adminProfile: AdminProfile | null
  signIn: (email: string, password: string) => Promise<
    { ok: true; isAdmin: boolean; isStaff: boolean; email: string } | { ok: false; error: string }
  >
  signUp: (email: string, password: string, fullName: string) => Promise<
    { ok: true; message: string } | { ok: false; error: string }
  >
  signInWithGoogle: () => Promise<{ ok: true } | { ok: false; error: string }>
  refreshAccount: () => Promise<void>
  signOut: () => Promise<void>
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

function roleIsAdmin(roles: BackendRole[]): boolean {
  return roles.includes('super_admin') || roles.includes('coordinator')
}

function roleIsStaff(roles: BackendRole[]): boolean {
  return roles.some((role) => ['super_admin', 'coordinator', 'track_lead', 'trainer'].includes(role))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadUser())
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [roles, setRoles] = useState<BackendRole[]>([])
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)

  const loadAccount = useCallback(async (nextUser: AuthUser | null) => {
    setUser(nextUser)

    if (!nextUser || !isSupabaseConfigured || !supabase) {
      setProfile(null)
      setRoles([])
      setAuthLoading(false)
      return
    }

    setAuthLoading(true)
    const [{ data: profileData, error: profileError }, { data: roleData, error: roleError }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, email, full_name, status, rejection_reason')
        .eq('id', nextUser.id)
        .maybeSingle(),
      supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', nextUser.id),
    ])

    if (profileError) console.warn('Supabase profile load failed:', profileError.message)
    if (roleError) console.warn('Supabase role load failed:', roleError.message)

    setProfile((profileData as UserProfile | null) ?? null)
    setRoles(((roleData ?? []).map((row) => row.role) as BackendRole[]) ?? [])
    setAuthLoading(false)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user
      if (!mounted) return
      void loadAccount(sessionUser?.email ? { email: sessionUser.email.toLowerCase(), id: sessionUser.id } : null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user
      void loadAccount(sessionUser?.email ? { email: sessionUser.email.toLowerCase(), id: sessionUser.id } : null)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [loadAccount])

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

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      })

      if (error) return { ok: false as const, error: error.message }

      const signedInEmail = data.user?.email?.toLowerCase() ?? trimmed
      const nextUser = { email: signedInEmail, id: data.user?.id }
      await loadAccount(nextUser)
      const { data: signedInRoles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', data.user?.id)
      const nextRoles = ((signedInRoles ?? []).map((row) => row.role) as BackendRole[]) ?? []
      return {
        ok: true as const,
        isAdmin: roleIsAdmin(nextRoles),
        isStaff: roleIsStaff(nextRoles),
        email: signedInEmail,
      }
    }

    setUser({ email: trimmed })
    return { ok: true as const, isAdmin: isAdminEmail(trimmed), isStaff: isAdminEmail(trimmed), email: trimmed }
  }, [loadAccount])

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const trimmed = email.trim().toLowerCase()
    if (!trimmed) return { ok: false as const, error: 'Please enter your email address.' }
    if (!isValidEmail(trimmed)) return { ok: false as const, error: 'Please enter a valid email address.' }
    if (!fullName.trim()) return { ok: false as const, error: 'Please enter your full name.' }
    if (!password) return { ok: false as const, error: 'Please enter your password.' }
    if (password.length < 6) return { ok: false as const, error: 'Password must be at least 6 characters.' }

    if (!isSupabaseConfigured || !supabase) {
      setUser({ email: trimmed })
      return { ok: true as const, message: 'Demo account created.' }
    }

    const { error } = await supabase.auth.signUp({
      email: trimmed,
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })

    if (error) return { ok: false as const, error: error.message }
    return { ok: true as const, message: 'Account created. Please check your email if confirmation is enabled.' }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false as const, error: 'Google sign-in needs Supabase configuration.' }
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    })

    if (error) return { ok: false as const, error: error.message }
    return { ok: true as const }
  }, [])

  const refreshAccount = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return

    const { data } = await supabase.auth.getUser()
    const sessionUser = data.user
    await loadAccount(sessionUser?.email ? { email: sessionUser.email.toLowerCase(), id: sessionUser.id } : null)
  }, [loadAccount])

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    await loadAccount(null)
  }, [loadAccount])

  const isAdmin = user ? (isSupabaseConfigured ? roleIsAdmin(roles) : isAdminEmail(user.email)) : false
  const isStaff = user ? (isSupabaseConfigured ? roleIsStaff(roles) : isAdminEmail(user.email)) : false
  const isApproved = user ? (!isSupabaseConfigured || profile?.status === 'approved' || isAdmin) : false
  const isPendingApproval = user ? (isSupabaseConfigured && profile?.status !== 'approved' && !isAdmin) : false
  const fallbackAdminProfile = user ? getAdminProfile(user.email) : null
  const adminProfile = user
    ? fallbackAdminProfile ?? {
      email: user.email,
      name: profile?.full_name ?? user.email.split('@')[0],
      initials: (profile?.full_name ?? user.email).split(/\s+|@/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
    }
    : null

  const value = useMemo(
    () => ({
      user,
      profile,
      roles,
      authLoading,
      isAuthenticated: !!user,
      isAdmin,
      isStaff,
      isApproved,
      isPendingApproval,
      adminProfile,
      signIn,
      signUp,
      signInWithGoogle,
      refreshAccount,
      signOut,
    }),
    [
      user, profile, roles, authLoading, isAdmin, isStaff, isApproved,
      isPendingApproval, adminProfile, signIn, signUp, signInWithGoogle, refreshAccount, signOut,
    ],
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
