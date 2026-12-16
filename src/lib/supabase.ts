import { createClient } from '@supabase/supabase-js'

/**
 * Public Supabase settings. Both values are meant for the browser: access is
 * limited by Row Level Security in the database. Never put the service_role
 * key here. Values from .env.local win; the fallbacks keep the Figma Make
 * preview working, where .env files are not available.
 */
const url = import.meta.env.VITE_SUPABASE_URL || 'https://gixcrxnncwkdeqgznefr.supabase.co'
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_yxybQQBf2hg4ZaKb_M-Ipg_ImdpN09z'

/**
 * Public address of the published app (GitHub Pages). Links in auth emails lead here, so they
 * open on any phone or computer; localhost would only exist on the developer's machine.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://sanikao.github.io/PeakMEHikingApp/').replace(/\/?$/, '/')

/** localStorage key where supabase-js keeps the session. */
export const AUTH_STORAGE_KEY = 'peakme.auth'

export const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // Keeps older-style email links (tokens in the URL fragment) working. The flow type is left at
    // the library default; current email templates link to the app with a token_hash instead.
    detectSessionInUrl: true,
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
