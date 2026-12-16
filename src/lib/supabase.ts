import { createClient } from '@supabase/supabase-js'

/**
 * Public Supabase settings. Both values are meant for the browser: access is
 * limited by Row Level Security in the database. Never put the service_role
 * key here. Values from .env.local win; the fallbacks keep the Figma Make
 * preview working, where .env files are not available.
 */
const url = import.meta.env.VITE_SUPABASE_URL || 'https://gixcrxnncwkdeqgznefr.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_yxybQQBf2hg4ZaKb_M-Ipg_ImdpN09z'

/** localStorage key where supabase-js keeps the session. */
export const AUTH_STORAGE_KEY = 'peakme.auth'

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: AUTH_STORAGE_KEY,
  },
})

/** True when a saved session exists, so returning users can skip onboarding while it is restored. */
export function hasStoredSession() {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) !== null
  } catch {
    return false
  }
}
