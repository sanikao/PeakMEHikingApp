import { useState } from 'react'
import { useLang } from '../i18n'
import AuthShell from '../components/AuthShell'
import { Button } from '../ui'

export const formatPhone = (d: string) => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join(' ')

function KgFlag() {
  return (
    <svg width="22" height="15" viewBox="0 0 24 16" className="rounded-[3px]" aria-hidden>
      <rect width="24" height="16" fill="#E8112D" />
      <circle cx="12" cy="8" r="4.2" fill="#FFEF00" />
      <circle cx="12" cy="8" r="2.4" fill="#E8112D" />
    </svg>
  )
}

export function GoogleG() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export default function PhoneSignIn({ onBack, onSubmit }: { onBack: () => void; onSubmit: (digits: string) => void }) {
  const { t } = useLang()
  const [digits, setDigits] = useState('')
  const valid = digits.length === 9

  return (
    <AuthShell onBack={onBack}>
      <h1 className="text-h1 text-ink">{t('auth.title')}</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">{t('auth.sub')}</p>

      <label className="mt-7 block text-[13px] font-semibold text-ink-2" htmlFor="phone">
        {t('auth.phone')}
      </label>
      <div className="mt-2 flex h-14 items-center rounded-full bg-white/80 shadow-soft ring-1 ring-ink/5 transition-shadow focus-within:ring-2 focus-within:ring-primary/50">
        <div className="flex h-full items-center gap-2 pr-2 pl-5">
          <KgFlag />
          <span className="text-[17px] font-semibold text-ink">+996</span>
          <span className="ml-1 h-6 w-px bg-ink/10" />
        </div>
        <input
          id="phone"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="700 123 456"
          value={formatPhone(digits)}
          onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, 9))}
          onKeyDown={(e) => e.key === 'Enter' && valid && onSubmit(digits)}
          className="h-full min-w-0 flex-1 bg-transparent pr-5 pl-2 text-[17px] font-semibold tracking-[0.02em] text-ink outline-none placeholder:font-medium placeholder:text-ink-2/60"
          style={{ outline: 'none' }}
        />
      </div>
      <p className="mt-2 pl-5 text-[12px] text-ink-2">Мегаком, Beeline, О! — любой оператор Кыргызстана</p>

      <Button full variant="brand" className="mt-6" disabled={!valid} onClick={() => onSubmit(digits)}>
        {t('btn.getCode')}
      </Button>
      <div className="my-4 flex items-center gap-3 text-[13px] font-medium text-ink-2">
        <span className="h-px flex-1 bg-ink/10" />
        {t('auth.or')}
        <span className="h-px flex-1 bg-ink/10" />
      </div>
      <Button full variant="surface" onClick={() => onSubmit('')}>
        <GoogleG />
        {t('btn.google')}
      </Button>

      <p className="mt-5 px-4 text-center text-[12px] leading-[17px] text-ink-2">
        Продолжая, вы принимаете <span className="font-semibold text-ink">Условия</span> и{' '}
        <span className="font-semibold text-ink">Политику конфиденциальности</span>
      </p>
    </AuthShell>
  )
}
