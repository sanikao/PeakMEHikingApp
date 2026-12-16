import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useAuth } from '../auth'
import AuthShell from '../components/AuthShell'
import { Button } from '../ui'
import { EMAIL_RE, Field, inputCls } from './EmailAuth'

/** Asks for the account email and sends a password reset link. */
export default function ForgotPassword({ initialEmail, onBack }: { initialEmail: string; onBack: () => void }) {
  const { t } = useLang()
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState(initialEmail)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<TKey | null>(null)
  const invalid = !EMAIL_RE.test(email.trim())

  const submit = async () => {
    setTried(true)
    setError(null)
    if (invalid || busy) return
    setBusy(true)
    try {
      const r = await requestPasswordReset(email)
      if (r.ok) setSent(true)
      else setError(r.error)
    } catch (e) {
      console.error('[PeakME] password reset failed', e)
      setError('err.network')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell onBack={onBack}>
      <h1 className="text-h1 text-ink">{t('fp.title')}</h1>
      {sent ? (
        <>
          <p role="status" className="mt-4 rounded-[16px] bg-mist px-4 py-3 text-[15px] leading-[22px] font-medium text-primary">
            {t('fp.sent')}
          </p>
          <p className="mt-3 text-[13px] text-ink-2">{t('ce.spam')}</p>
          <Button full variant="brand" className="mt-6" onClick={onBack}>
            {t('fp.back')}
          </Button>
        </>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          <p className="mt-2 text-[15px] leading-[22px] text-ink-2">{t('fp.sub')}</p>
          <Field id="reset-email" first label={t('ea.email')} error={tried && invalid ? t('v.email') : undefined}>
            <input
              id="reset-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="name@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              style={{ outline: 'none' }}
            />
          </Field>
          {error && (
            <p role="alert" className="mt-4 rounded-[16px] bg-sos/10 px-4 py-3 text-[14px] leading-[20px] font-medium text-sos">
              {t(error)}
            </p>
          )}
          <Button type="submit" full variant="brand" className="mt-6" disabled={busy}>
            {busy && <LoaderCircle size={20} className="animate-spin" />}
            {t('fp.submit')}
          </Button>
          <button type="button" onClick={onBack} className="mt-2 h-11 w-full text-[14px] font-semibold text-ink-2">
            {t('fp.back')}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
