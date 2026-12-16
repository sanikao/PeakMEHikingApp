import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useAuth } from '../auth'
import AuthShell from '../components/AuthShell'
import { Button } from '../ui'
import { Field, MIN_PASSWORD, inputCls } from './EmailAuth'

/** Shown after opening a password recovery link: the user is signed in and sets a new password. */
export default function NewPassword({ onBack }: { onBack: () => void }) {
  const { t } = useLang()
  const { updatePassword } = useAuth()
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<TKey | null>(null)
  const errs = {
    password: password.length < MIN_PASSWORD ? t('v.password') : undefined,
    repeat: repeat !== password ? t('np.mismatch') : undefined,
  }

  const submit = async () => {
    setTried(true)
    setError(null)
    if (errs.password || errs.repeat || busy) return
    setBusy(true)
    try {
      const r = await updatePassword(password)
      if (!r.ok) setError(r.error) // on success recovery ends and the app opens
    } catch (e) {
      console.error('[PeakME] password update failed', e)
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
        <h1 className="text-h1 text-ink">{t('np.title')}</h1>
        <p className="mt-2 text-[15px] leading-[22px] text-ink-2">{t('np.sub')}</p>
        <Field id="new-password" first label={t('ea.password')} error={tried ? errs.password : undefined}>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            placeholder={t('ea.passwordHint')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            style={{ outline: 'none' }}
          />
        </Field>
        <Field id="repeat-password" label={t('np.repeat')} error={tried ? errs.repeat : undefined}>
          <input
            id="repeat-password"
            type="password"
            autoComplete="new-password"
            value={repeat}
            onChange={(e) => setRepeat(e.target.value)}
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
          {t('np.submit')}
        </Button>
      </form>
    </AuthShell>
  )
}
