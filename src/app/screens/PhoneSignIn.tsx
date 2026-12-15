import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { useLang } from '../i18n'
import { Button, IconButton, LogoMark } from '../ui'

export const formatPhone = (d: string) => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join(' ')

function KgFlag() {
  return (
    <svg width="24" height="16" viewBox="0 0 24 16" className="rounded-[3px]" aria-hidden>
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
    <div className="absolute inset-0 flex flex-col bg-surface px-4 pt-[51px] pb-[42px]">
      <IconButton icon={ChevronLeft} label={t('btn.back')} variant="plain" onClick={onBack} />
      <div className="mt-4 px-2">
        <div className="grid size-14 place-items-center rounded-card bg-tint">
          <LogoMark size={38} tone="dark" />
        </div>
        <h1 className="mt-6 text-h1 text-ink">{t('auth.title')}</h1>
        <p className="mt-2 text-body text-ink-2">{t('auth.sub')}</p>

        <label className="mt-8 block text-caption font-bold text-ink-2" htmlFor="phone">
          {t('auth.phone')}
        </label>
        <div className="mt-2 flex h-14 items-center rounded-control border-2 border-line bg-surface focus-within:border-primary transition-colors">
          <div className="flex h-full items-center gap-2 border-r border-line pr-3 pl-4">
            <KgFlag />
            <span className="text-[17px] font-bold text-ink">+996</span>
          </div>
          <input
            id="phone"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="700 123 456"
            value={formatPhone(digits)}
            onChange={(e) => setDigits(e.target.value.replace(/\D/g, '').slice(0, 9))}
            onKeyDown={(e) => e.key === 'Enter' && valid && onSubmit(digits)}
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-[17px] font-bold tracking-wide text-ink outline-none placeholder:font-semibold placeholder:text-[#A9B3AE]"
            style={{ outline: 'none' }}
          />
        </div>
        <p className="mt-2 text-caption text-ink-2">Мегаком, Beeline, О! — любой оператор Кыргызстана</p>
      </div>

      <div className="mt-8 flex flex-col gap-4 px-2">
        <Button full disabled={!valid} onClick={() => onSubmit(digits)}>
          {t('btn.getCode')}
        </Button>
        <div className="flex items-center gap-3 text-caption font-semibold text-ink-2">
          <span className="h-px flex-1 bg-line" />
          {t('auth.or')}
          <span className="h-px flex-1 bg-line" />
        </div>
        <Button full variant="outline" onClick={() => onSubmit('')}>
          <GoogleG />
          {t('btn.google')}
        </Button>
      </div>

      <p className="mt-auto px-6 text-center text-caption text-ink-2">
        Продолжая, вы принимаете <span className="font-bold text-primary-dark">Условия</span> и{' '}
        <span className="font-bold text-primary-dark">Политику конфиденциальности</span>
      </p>
    </div>
  )
}
