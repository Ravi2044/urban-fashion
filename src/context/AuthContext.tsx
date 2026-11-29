import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { OwnerProfile } from '../types'

type AuthContextValue = {
  session: Session | null
  user: User | null
  profile: OwnerProfile | null
  isOwner: boolean
  loading: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<OwnerProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    const client = supabase
    let active = true
    let revision = 0
    let authEventSeen = false
    const load = async (nextSession: Session | null) => {
      if (!active) return
      const current = ++revision
      setLoading(true)
      setSession(nextSession)
      setProfile(null)
      if (!nextSession) { setLoading(false); return }
      const { data } = await client.from('owner_profiles').select('user_id, display_name, is_owner')
        .eq('user_id', nextSession.user.id).maybeSingle()
      if (active && current === revision) { setProfile((data as OwnerProfile | null) ?? null); setLoading(false) }
    }
    void client.auth.getSession().then(({ data }) => { if (!authEventSeen) void load(data.session) })
    const { data: listener } = client.auth.onAuthStateChange((_event, next) => { authEventSeen = true; void load(next) })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    session, user: session?.user ?? null, profile, isOwner: Boolean(profile?.is_owner),
    loading, configured: isSupabaseConfigured,
    signIn: async (email, password) => {
      if (!supabase) throw new Error('Supabase is not configured.')
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
    },
    signUp: async (email, password) => {
      if (!supabase) throw new Error('Supabase is not configured.')
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/account/login?next=%2Fcheckout` },
      })
      if (error) throw error
      return Boolean(data.session)
    },
    signOut: async () => { if (supabase) await supabase.auth.signOut() },
  }), [session, profile, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth requires AuthProvider')
  return value
}
