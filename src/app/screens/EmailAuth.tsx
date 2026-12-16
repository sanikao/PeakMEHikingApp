import { useState, type ReactNode } from 'react'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useAuth } from '../auth'
import AuthShell from '../components/AuthShell'
import { Button, cx } from '../ui'
import { GoogleG } from './PhoneSignIn'

export type AuthMode = 'signin' | 'signup'

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const MIN_PASSWORD = 8

export function Field({ id, label, error, first, children }: { id: string; label: string; error?: string; first?: boolean; children: ReactNode }) {
  return (
    <div>
      <label className={cx('block text-[13px] font-semibold text-ink-2', first ? 'mt-6' : 'mt-4')} htmlFor={id}>
        {label}
      </label>
      <div
        className={cx(
          'mt-2 flex h-14 items-center rounded-full bg-white/80 shadow-soft ring-1 transition-shadow focus-within:ring-2',
          error ? 'ring-sos/60 focus-within:ring-sos/60' : 'ring-ink/5 focus-within:ring-primary/50',
        )}
      >
        {children}
      </div>
      {error && <p className="mt-1.5 pl-5 text-[12px] font-medium text-sos">{error}</p>}
    </div>
  )
}

export const inputCls =
  'h-full min-w-0 flex-1 bg-transparent px-5 text-[17px] font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-2/60'

/** Email + password sign-in and sign-up on the existing photo + glass-card auth layout. */
export default function EmailAuth({
  mode,
  onModeChange,
  onBack,
  onNeedConfirm,
  onForgot,
}: {
  mode: AuthMode
  onModeChange: (m: AuthMode) => void
  onBack: () => void
  /**
   * Account needs email confirmation. The password is passed (kept in memory only) so the
   * "check your email" screen can sign in automatically once the link has been opened anywhere.
   */
  onNeedConfirm: (email: string, password: string, notice?: TKey) => void
  onForgot: (email: string) => void
}) {
  const { t } = useLang()
  const { signIn, signUp, resendCode } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<TKey | null>(null)

  const signup = mode === 'signup'
  const errs = {
    name: signup && !name.trim() ? t('v.name') : undefined,
    email: !EMAIL_RE.test(email.trim()) ? t('v.email') : undefined,
    password: password.length < MIN_PASSWORD ? t('v.password') : undefined,
  }
  const valid = !errs.name && !errs.email && !errs.password

  const switchMode = (m: AuthMode) => {
    setError(null)
    setTried(false)
    onModeChange(m)
  }

  const submit = async () => {
    setTried(true)
    setError(null)
    if (!valid || busy) return
    setBusy(true)
    try {
      if (signup) {
        const r = await signUp(name, email, password)
        if (!r.ok) setError(r.error)
        else if (r.needsCode) onNeedConfirm(email.trim(), password)
        // otherwise the project auto-confirms and the session change opens the app
      } else {
        const r = await signIn(email, password)
        if (r.ok) return // the session change opens the app
        if (r.unconfirmed) {
          const sent = await resendCode(email)
          // A resend within a minute is refused by Supabase; the earlier email is still valid then
          if (sent.ok || sent.error === 'err.rateLimit') onNeedConfirm(email.trim(), password, sent.ok ? 'ea.notConfirmedSent' : 'err.notConfirmed')
          else setError(sent.error)
        } else setError(r.error)
      }
    } catch (e) {
      console.error('[PeakME] auth failed', e)
      setError('err.network')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell onBack={onBack}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <h1 className="text-h1 text-ink">{t(signup ? 'ea.signupTitle' : 'ea.signinTitle')}</h1>
        <p className="mt-2 text-[15px] leading-[22px] text-ink-2">{t(signup ? 'ea.signupSub' : 'ea.signinSub')}</p>

        {signup && (
          <Field id="name" first label={t('ea.name')} error={tried ? errs.name : undefined}>
            <input
              id="name"
              autoComplete="name"
              placeholder={t('ea.namePh')}
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
              style={{ outline: 'none' }}
            />
          </Field>
        )}
        <Field id="email" first={!signup} label={t('ea.email')} error={tried ? errs.email : undefined}>
          <input
            id="email"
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
        <Field id="password" label={t('ea.password')} error={tried ? errs.password : undefined}>
          <input
            id="password"
            type={show ? 'text' : 'password'}
            autoComplete={signup ? 'new-password' : 'current-password'}
            placeholder={t('ea.passwordHint')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={cx(inputCls, 'pr-2')}
            style={{ outline: 'none' }}
          />
          <button
            type="button"
            aria-label={t('ea.showPassword')}
            aria-pressed={show}
            onClick={() => setShow((s) => !s)}
            className="grid h-full w-14 shrink-0 place-items-center text-ink-2"
          >
            {show ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </Field>
        {!signup && (
          <button type="button" onClick={() => onForgot(email.trim())} className="mt-1 h-9 pl-5 text-[13px] font-semibold text-primary">
            {t('ea.forgot')}
          </button>
        )}

        {error && (
          <p role="alert" className="mt-4 rounded-[16px] bg-sos/10 px-4 py-3 text-[14px] leading-[20px] font-medium text-sos">
            {t(error)}
          </p>
        )}

        <Button type="submit" full variant="brand" className="mt-5" disabled={busy || (tried && !valid)}>
          {busy && <LoaderCircle size={20} className="animate-spin" />}
          {t(signup ? 'ea.submitSignup' : 'ea.submitSignin')}
        </Button>
      </form>

      <div className="my-3 flex items-center gap-3 text-[13px] font-medium text-ink-2">
        <span className="h-px flex-1 bg-ink/10" />
        {t('auth.or')}
        <span className="h-px flex-1 bg-ink/10" />
      </div>
      {/* Google sign-in needs a Google Cloud OAuth client configured in Supabase; until then it is disabled. */}
      <Button full variant="surface" disabled className="opacity-60">
        <GoogleG />
        {t('btn.google')}
        <span className="rounded-full bg-fill px-2 py-0.5 text-[11px] font-semibold text-ink-2">{t('ea.soon')}</span>
      </Button>

      <button type="button" onClick={() => switchMode(signup ? 'signin' : 'signup')} className="mt-2 h-11 w-full text-[14px] font-medium text-ink-2">
        {t(signup ? 'ea.toSignin' : 'ea.toSignup')} <span className="font-bold text-primary">{t(signup ? 'btn.signIn' : 'ea.toSignupLink')}</span>
      </button>

      <p className="mt-1 px-4 text-center text-[12px] leading-[17px] text-ink-2">
        Продолжая, вы принимаете <span className="font-semibold text-ink">Условия</span> и{' '}
        <span className="font-semibold text-ink">Политику конфиденциальности</span>
      </p>
    </AuthShell>
  )
}
