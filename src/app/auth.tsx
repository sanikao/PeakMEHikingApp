import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthError, EmailOtpType, User } from '@supabase/supabase-js'
import { SITE_URL, supabase } from '../lib/supabase'
import type { TKey } from './i18n'

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export type Profile = {
  id: string
  full_name: string
  experience_level: ExperienceLevel
  avatar_url: string | null
  bio: string | null
  nick: string | null
  city: string | null
}

export type ProfilePatch = Partial<Pick<Profile, 'full_name' | 'experience_level' | 'bio' | 'nick' | 'city'>>

/** Columns read for any profile (own or another user's). */
export const PROFILE_COLUMNS = 'id, full_name, experience_level, avatar_url, bio, nick, city'
const BASE_COLUMNS = 'id, full_name, experience_level, avatar_url, bio'

/** False once the database turns out not to have `nick` / `city` yet (migration not applied). */
let socialColumns = true
export const hasSocialColumns = () => socialColumns

type QueryResult = { data: unknown; error: { code?: string; message: string } | null }
/**
 * Runs a profiles query with the full column list; if the database does not have the
 * nick/city columns yet, repeats it with the base columns so the app keeps working.
 */
export async function queryProfiles(run: (columns: string, social: boolean) => PromiseLike<QueryResult>): Promise<QueryResult> {
  if (!socialColumns) return run(BASE_COLUMNS, false)
  const res = await run(PROFILE_COLUMNS, true)
  if (res.error?.code === '42703') {
    socialColumns = false
    return run(BASE_COLUMNS, false)
  }
  return res
}

/** Result of an auth action: either success or an i18n key with a user-facing message. */
export type AuthResult = { ok: true } | { ok: false; error: TKey }

type Ctx = {
  /** False until the saved session has been checked on startup. */
  ready: boolean
  user: User | null
  profile: Profile | null
  /** Full name from the profile, or the email name while the profile loads. */
  displayName: string
  firstName: string
  initials: string
  /** Signs up and sends the confirmation code. `needsCode: false` means the project auto-confirms. */
  signUp: (name: string, email: string, password: string) => Promise<(AuthResult & { needsCode?: boolean })>
  /** `unconfirmed: true` means the account exists but the email is not confirmed yet. */
  signIn: (email: string, password: string) => Promise<AuthResult & { unconfirmed?: boolean }>
  verifyCode: (email: string, code: string) => Promise<AuthResult>
  /** Resends the sign-up confirmation email (link to the published app). */
  resendCode: (email: string) => Promise<AuthResult>
  /** Confirms an email link (`?token_hash=…&type=…`): sign-up confirmation or password recovery. */
  confirmFromLink: (tokenHash: string, type: EmailOtpType) => Promise<AuthResult>
  /** Sends a password reset link. Supabase does not reveal whether the email is registered. */
  requestPasswordReset: (email: string) => Promise<AuthResult>
  updatePassword: (password: string) => Promise<AuthResult>
  /** True after opening a password recovery link, until a new password is saved. */
  recovery: boolean
  endRecovery: () => void
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  /** Saves the user's own profile; `error: 'nick_taken'` when the nickname belongs to someone else. */
  updateProfile: (patch: ProfilePatch) => Promise<{ ok: true } | { ok: false; error: 'nick_taken' | 'network' | 'unknown' }>
}

const AuthContext = createContext<Ctx | null>(null)

/** Maps Supabase Auth errors to i18n keys (see the `err.*` keys in i18n.tsx). */
export function authErrorKey(e: AuthError | Error | null | undefined): TKey {
  if (!e) return 'err.unknown'
  const code = 'code' in e ? (e as AuthError).code : undefined
  const status = 'status' in e ? (e as AuthError).status : undefined
  const msg = (e.message || '').toLowerCase()
  switch (code) {
    case 'invalid_credentials':
      return 'err.credentials'
    case 'email_not_confirmed':
      return 'err.notConfirmed'
    case 'user_already_exists':
    case 'email_exists':
      return 'err.exists'
    case 'weak_password':
      return 'err.weakPassword'
    case 'same_password':
      return 'err.samePassword'
    case 'otp_expired':
      return 'err.code'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'err.rateLimit'
    case 'email_address_invalid':
    case 'validation_failed':
      return 'err.email'
    case 'signup_disabled':
    case 'email_provider_disabled':
      return 'err.signupDisabled'
  }
  if (status === 429) return 'err.rateLimit'
  if (status === 0 || msg.includes('failed to fetch') || msg.includes('network')) return 'err.network'
  if (msg.includes('invalid login credentials')) return 'err.credentials'
  if (msg.includes('email not confirmed')) return 'err.notConfirmed'
  if (msg.includes('expired') || (msg.includes('invalid') && msg.includes('token'))) return 'err.code'
  return 'err.unknown'
}

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    // Leftovers from the prototype's fake user (not tied to any account)
    try {
      for (const k of ['peakme.loggedIn', 'peakme.trips', 'peakme.groups', 'peakme.joined']) localStorage.removeItem(k)
    } catch {
      /* storage unavailable */
    }
    let alive = true
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    // Keep the callback synchronous: awaiting Supabase calls inside it can deadlock the client.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      setUser(session?.user ?? null)
      setReady(true)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const userId = user?.id
  const loadProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null)
      return
    }
    const { data, error } = await queryProfiles((cols) => supabase.from('profiles').select(cols).eq('id', userId).maybeSingle())
    if (error) {
      console.error('[PeakME] profile load failed', error)
      return
    }
    setProfile((data as Profile | null) ?? null)
  }, [userId])

  useEffect(() => {
    setProfile(null)
    void loadProfile()
  }, [loadProfile])

  const signUp: Ctx['signUp'] = async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: name.trim() }, emailRedirectTo: SITE_URL },
    })
    if (error) return { ok: false, error: authErrorKey(error) }
    // With email confirmation on, an existing confirmed account comes back as a user without identities
    // (Supabase hides whether the email is registered) and no email is sent.
    if (data.user && data.user.identities && data.user.identities.length === 0) return { ok: false, error: 'err.exists' }
    return { ok: true, needsCode: !data.session }
  }

  const signIn: Ctx['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (!error) return { ok: true }
    const key = authErrorKey(error)
    return { ok: false, error: key, unconfirmed: key === 'err.notConfirmed' }
  }

  const verifyCode: Ctx['verifyCode'] = async (email, code) => {
    const token = code.trim()
    let { error } = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'email' })
    // Older projects issue signup confirmation codes under the 'signup' type
    if (error) {
      const retry = await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'signup' })
      if (!retry.error) error = null
    }
    return error ? { ok: false, error: authErrorKey(error) } : { ok: true }
  }

  const resendCode: Ctx['resendCode'] = async (email) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: SITE_URL } })
    return error ? { ok: false, error: authErrorKey(error) } : { ok: true }
  }

  const confirmFromLink: Ctx['confirmFromLink'] = async (tokenHash, type) => {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    if (error) return { ok: false, error: authErrorKey(error) }
    if (type === 'recovery') setRecovery(true)
    return { ok: true }
  }

  const requestPasswordReset: Ctx['requestPasswordReset'] = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: SITE_URL })
    return error ? { ok: false, error: authErrorKey(error) } : { ok: true }
  }

  const updatePassword: Ctx['updatePassword'] = async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return { ok: false, error: authErrorKey(error) }
    setRecovery(false)
    return { ok: true }
  }
  const endRecovery = useCallback(() => setRecovery(false), [])

  const updateProfile: Ctx['updateProfile'] = async (patch) => {
    if (!userId) return { ok: false, error: 'unknown' }
    if (!socialColumns) {
      delete patch.nick
      delete patch.city
    }
    const run = () => queryProfiles((cols) => supabase.from('profiles').update(patch).eq('id', userId).select(cols).maybeSingle())
    let { data, error } = await run()
    // Database without the nick/city columns yet: save the rest of the profile
    if ((error?.code === 'PGRST204' || error?.code === '42703') && ('nick' in patch || 'city' in patch)) {
      socialColumns = false
      delete patch.nick
      delete patch.city
      ;({ data, error } = await run())
    }
    if (error) {
      console.error('[PeakME] profile update failed', error)
      if (error.code === '23505') return { ok: false, error: 'nick_taken' }
      return { ok: false, error: /fetch|network/i.test(error.message) ? 'network' : 'unknown' }
    }
    if (data) setProfile(data as Profile)
    return { ok: true }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    // If the server can't be reached, still end the session on this device
    if (error) await supabase.auth.signOut({ scope: 'local' })
    setUser(null)
    setProfile(null)
    setRecovery(false)
  }

  const fallbackName = (user?.user_metadata?.full_name as string | undefined) || user?.email?.split('@')[0] || ''
  const displayName = profile?.full_name?.trim() || fallbackName
  const firstName = displayName.split(/\s+/)[0] ?? ''
  const initials = initialsOf(displayName) || '?'

  return (
    <AuthContext.Provider
      value={{
        ready,
        user,
        profile,
        displayName,
        firstName,
        initials,
        signUp,
        signIn,
        verifyCode,
        resendCode,
        confirmFromLink,
        requestPasswordReset,
        updatePassword,
        recovery,
        endRecovery,
        signOut,
        refreshProfile: loadProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const c = useContext(AuthContext)
  if (!c) throw new Error('useAuth outside AuthProvider')
  return c
}
