import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface AuthState { user: User | null; session: Session | null; isAdmin: boolean; loading: boolean }
const Ctx = createContext<AuthState>({ user: null, session: null, isAdmin: false, loading: true })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (!data.session) setLoading(false) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); if (!s) { setIsAdmin(false); setLoading(false) } })
    return () => sub.subscription.unsubscribe()
  }, [])

  const uid = session?.user.id
  useEffect(() => {
    if (!uid) return
    let cancelled = false
    // UI hint only. Real authorization is enforced by RLS and server-side functions.
    supabase.rpc('is_admin').then(({ data }) => { if (!cancelled) { setIsAdmin(data === true); setLoading(false) } })
    return () => { cancelled = true }
  }, [uid])

  return <Ctx.Provider value={{ user: session?.user ?? null, session, isAdmin, loading }}>{children}</Ctx.Provider>
}
export const useAuth = () => useContext(Ctx)
