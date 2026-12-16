import { useCallback, useEffect, useRef, useState } from 'react'
import { LoaderCircle, MailCheck } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useAuth } from '../auth'
import AuthShell from '../components/AuthShell'
import { Button } from '../ui'

/** Supabase refuses a new confirmation email within 60 seconds of the previous one. */
const RESEND_AFTER = 60
/** How often to check whether the email has been confirmed (stays well within sign-in rate limits). */
const CHECK_EVERY_MS = 20_000
/** Stop checking automatically after this long; the manual button keeps working. */
const CHECK_FOR_MS = 15 * 60_000
/** Focus and visibility events often fire together; never check automatically more often than this. */
const MIN_GAP_MS = 5_000

/**
 * "Check your email" after sign-up. While it is open, the app quietly tries to sign in with the
 * credentials just entered (kept in memory only). As soon as the email link has been opened —
 * on this or any other device — the sign-in succeeds and the app opens by itself.
 */
export default function CheckEmail({
  email,
  password,
  notice,
  onBack,
}: {
  email: string
  password: string
  notice?: TKey
  onBack: () => void
}) {
  const { t } = useLang()
  const { signIn, resendCode } = useAuth()
  const [sec, setSec] = useState(RESEND_AFTER)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<TKey | null>(null)
  const [info, setInfo] = useState<TKey | null>(notice ?? null)
  const busy = useRef(false)
  const stopped = useRef(false)
  const lastAuto = useRef(0)

  /** One attempt to sign in. Returns quietly while the email is still unconfirmed. */
  const check = useCallback(
    async (manual: boolean) => {
      if (busy.current || (stopped.current && !manual)) return
      if (!manual) {
        if (Date.now() - lastAuto.current < MIN_GAP_MS) return
        lastAuto.current = Date.now()
      }
      busy.current = true
      if (manual) setChecking(true)
      try {
        const r = await signIn(email, password)
        if (r.ok) return // the session change opens the app
        if (r.unconfirmed) {
          if (manual) {
            setInfo(null)
            setError('ce.notYet')
          }
        } else if (r.error === 'err.rateLimit' || r.error === 'err.network') {
          if (manual) setError(r.error)
        } else {
          // Anything else (e.g. the password was changed elsewhere) will not fix itself: stop checking
          stopped.current = true
          setError(r.error)
        }
      } finally {
        busy.current = false
        if (manual) setChecking(false)
      }
    },
    [email, password, signIn],
  )

  useEffect(() => {
    const started = Date.now()
    const tick = setInterval(() => setSec((s) => (s > 0 ? s - 1 : 0)), 1000)
    const poll = setInterval(() => {
      if (Date.now() - started > CHECK_FOR_MS) return clearInterval(poll)
      if (document.visibilityState === 'visible') void check(false)
    }, CHECK_EVERY_MS)
    // Coming back to this tab after tapping the link elsewhere is the most common moment to succeed
    const onVisible = () => {
      if (document.visibilityState === 'visible') void check(false)
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => {
      clearInterval(tick)
      clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [check])

  const resend = async () => {
    setError(null)
    setInfo(null)
    const r = await resendCode(email)
    if (r.ok) {
      setInfo('ce.resent')
      setSec(RESEND_AFTER)
    } else setError(r.error)
  }

  return (
    <AuthShell onBack={onBack}>
      <span className="grid size-14 place-items-center rounded-full bg-mist text-primary">
        <MailCheck size={28} />
      </span>
      <h1 className="mt-4 text-h1 text-ink">{t('ce.title')}</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
        {t('ce.sub')} <span className="font-semibold break-all text-ink">{email}</span>
      </p>
      <p className="mt-3 text-[14px] leading-[20px] text-ink-2">{t('ce.steps')}</p>

      <div className="mt-4 flex items-center gap-2 text-[13px] font-medium text-ink-2" aria-live="polite">
        <LoaderCircle size={16} className="animate-spin text-primary" />
        {t('ce.waiting')}
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-[16px] bg-sos/10 px-4 py-3 text-[14px] leading-[20px] font-medium text-sos">
          {t(error)}
        </p>
      )}
      {!error && info && <p className="mt-3 text-[14px] font-medium text-primary">{t(info)}</p>}

      <Button full variant="brand" className="mt-5" disabled={checking} onClick={() => void check(true)}>
        {checking && <LoaderCircle size={20} className="animate-spin" />}
        {t('ce.check')}
      </Button>

      <div className="mt-2 flex h-11 items-center justify-center text-[13px] text-ink-2">
        {sec > 0 ? (
          <span>
            {t('ce.resendIn')} <span className="font-semibold text-ink">0:{String(sec).padStart(2, '0')}</span>
          </span>
        ) : (
          <button className="h-11 font-bold text-primary" onClick={() => void resend()}>
            {t('ce.resend')}
          </button>
        )}
      </div>
      <p className="text-center text-[12px] leading-[17px] text-ink-2">{t('ce.spam')}</p>
      <button type="button" onClick={onBack} className="mt-1 h-10 w-full text-[13px] font-semibold text-ink-2">
        {t('ce.changeEmail')}
      </button>
    </AuthShell>
  )
}
