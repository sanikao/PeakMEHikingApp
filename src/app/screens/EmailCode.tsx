import { useEffect, useRef, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useAuth } from '../auth'
import AuthShell from '../components/AuthShell'
import { Button, cx } from '../ui'

/** Supabase sends a 6-digit code when the "Confirm signup" template contains {{ .Token }}. */
const LEN = 6
const RESEND_AFTER = 60

/** Email confirmation code, on the same layout as the original SMS code screen. */
export default function EmailCode({ email, notice, onBack }: { email: string; notice?: TKey; onBack: () => void }) {
  const { t } = useLang()
  const { verifyCode, resendCode } = useAuth()
  const [code, setCode] = useState('')
  const [sec, setSec] = useState(RESEND_AFTER)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<TKey | null>(null)
  const [info, setInfo] = useState<TKey | null>(notice ?? null)
  const ref = useRef<HTMLInputElement>(null)
  const submitted = useRef('')

  useEffect(() => {
    ref.current?.focus()
    const id = setInterval(() => setSec((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [])

  const submit = async (value: string) => {
    if (value.length !== LEN || busy) return
    submitted.current = value
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      const r = await verifyCode(email, value)
      // On success the session change opens the app
      if (!r.ok) {
        setError(r.error)
        setCode('')
        ref.current?.focus()
      }
    } catch (e) {
      console.error('[PeakME] code check failed', e)
      setError('err.network')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (code.length === LEN && submitted.current !== code) void submit(code)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const resend = async () => {
    setError(null)
    setInfo(null)
    const r = await resendCode(email)
    if (r.ok) {
      setInfo('ea.resent')
      setSec(RESEND_AFTER)
      submitted.current = ''
    } else setError(r.error)
  }

  return (
    <AuthShell onBack={onBack}>
      <h1 className="text-h1 text-ink">{t('code.title')}</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
        {t('ea.codeSub')} <span className="font-semibold break-all text-ink">{email}</span>
      </p>

      <div className="relative mt-7 flex gap-2" onClick={() => ref.current?.focus()}>
        {Array.from({ length: LEN }).map((_, i) => {
          const filled = !!code[i]
          const current = i === code.length && !busy
          return (
            <div
              key={i}
              className={cx(
                'grid h-[60px] flex-1 place-items-center rounded-[18px] text-[26px] font-semibold tracking-[-0.02em] text-ink transition-all duration-300',
                error ? 'bg-white/90 ring-2 ring-sos/50' : current ? 'bg-white shadow-soft ring-2 ring-primary/50' : filled ? 'bg-white/90 shadow-soft' : 'bg-white/50',
              )}
            >
              {code[i] ?? (current ? <span className="h-6 w-0.5 animate-pulse rounded-full bg-primary" /> : '')}
            </div>
          )
        })}
        <input
          ref={ref}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={t('code.title')}
          value={code}
          disabled={busy}
          onChange={(e) => {
            setError(null)
            setCode(e.target.value.replace(/\D/g, '').slice(0, LEN))
          }}
          className="absolute inset-0 opacity-0"
        />
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[14px] font-medium text-sos">
          {t(error)}
        </p>
      )}
      {!error && info && <p className="mt-3 text-[14px] font-medium text-primary">{t(info)}</p>}

      <div className="mt-2 flex h-11 items-center text-[13px] text-ink-2">
        {sec > 0 ? (
          <span>
            {t('code.resend')} <span className="font-semibold text-ink">0:{String(sec).padStart(2, '0')}</span>
          </span>
        ) : (
          <button className="h-11 font-bold text-primary" onClick={() => void resend()}>
            {t('ea.resendNow')}
          </button>
        )}
      </div>

      <Button full variant="brand" className="mt-3" disabled={code.length < LEN || busy} onClick={() => void submit(code)}>
        {busy && <LoaderCircle size={20} className="animate-spin" />}
        {t('btn.confirm')}
      </Button>
      <p className="mt-4 text-center text-[12px] leading-[17px] text-ink-2">{t('ea.codeHint')}</p>
    </AuthShell>
  )
}
