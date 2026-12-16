import { useEffect, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import type { EmailOtpType } from '@supabase/supabase-js'
import { useLang, type TKey } from '../i18n'
import { useAuth } from '../auth'
import AuthShell from '../components/AuthShell'
import { Button } from '../ui'

/** What an email link carried when the app was opened. */
export type AuthLink = { tokenHash: string; type: EmailOtpType } | { error: string }

const LINK_TYPES: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change']

/**
 * Reads an auth email link from the address bar and removes it, so the one-time token is not
 * kept in history or re-used on refresh. Two forms are understood:
 * `?token_hash=…&type=…` (current email templates) and `#error_code=…` (Supabase error redirects).
 * Fragments with access tokens are left for supabase-js to pick up (older template links).
 */
export function takeAuthLinkFromUrl(): AuthLink | null {
  try {
    const url = new URL(window.location.href)
    const q = url.searchParams
    const hash = new URLSearchParams(url.hash.replace(/^#/, ''))
    let link: AuthLink | null = null
    const tokenHash = q.get('token_hash')
    const type = q.get('type') as EmailOtpType | null
    if (tokenHash && type && LINK_TYPES.includes(type)) link = { tokenHash, type }
    else if (hash.get('error_code') || q.get('error_code')) link = { error: hash.get('error_code') || q.get('error_code') || 'unknown' }
    if (!link) return null
    for (const k of ['token_hash', 'type', 'error', 'error_code', 'error_description']) url.searchParams.delete(k)
    const rest = url.searchParams.toString()
    window.history.replaceState(null, '', url.pathname + (rest ? `?${rest}` : ''))
    return link
  } catch {
    return null
  }
}

/** Landing screen for email links: confirms the email (or recovery) and hands over to the app. */
export default function EmailLink({ link, onSignIn }: { link: AuthLink; onSignIn: () => void }) {
  const { t } = useLang()
  const { confirmFromLink } = useAuth()
  const [error, setError] = useState<TKey | null>('error' in link ? 'err.link' : null)
  const started = useRef(false)

  useEffect(() => {
    if ('error' in link || started.current) return
    started.current = true
    confirmFromLink(link.tokenHash, link.type)
      .then((r) => {
        // Success: the new session (or recovery mode) moves the app on by itself
        if (!r.ok) setError(r.error === 'err.code' || r.error === 'err.unknown' ? 'err.link' : r.error)
      })
      .catch((e) => {
        console.error('[PeakME] email link failed', e)
        setError('err.network')
      })
  }, [link, confirmFromLink])

  return (
    <AuthShell onBack={onSignIn}>
      {error ? (
        <>
          <h1 className="text-h1 text-ink">PeakME</h1>
          <p role="alert" className="mt-4 rounded-[16px] bg-sos/10 px-4 py-3 text-[15px] leading-[22px] font-medium text-sos">
            {t(error)}
          </p>
          <Button full variant="brand" className="mt-6" onClick={onSignIn}>
            {t('lk.toSignIn')}
          </Button>
        </>
      ) : (
        <div className="flex items-center gap-3 py-6 text-[17px] font-semibold text-ink" aria-live="polite">
          <LoaderCircle size={24} className="animate-spin text-primary" />
          {t('lk.checking')}
        </div>
      )}
    </AuthShell>
  )
}
