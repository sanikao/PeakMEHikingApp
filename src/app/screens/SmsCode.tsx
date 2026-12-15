import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, MessageSquareText } from 'lucide-react'
import { useLang } from '../i18n'
import { Button, IconButton, cx } from '../ui'
import { formatPhone } from './PhoneSignIn'

const LEN = 4

export default function SmsCode({ phone, onBack, onDone }: { phone: string; onBack: () => void; onDone: () => void }) {
  const { t } = useLang()
  const [code, setCode] = useState('')
  const [sec, setSec] = useState(59)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    ref.current?.focus()
    const id = setInterval(() => setSec((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (code.length === LEN) {
      const id = setTimeout(onDone, 450)
      return () => clearTimeout(id)
    }
  }, [code, onDone])

  return (
    <div className="absolute inset-0 flex flex-col bg-surface px-4 pt-[51px] pb-[42px]">
      <IconButton icon={ChevronLeft} label={t('btn.back')} variant="plain" onClick={onBack} />
      <div className="mt-4 px-2">
        <div className="grid size-14 place-items-center rounded-card bg-tint text-primary">
          <MessageSquareText size={26} />
        </div>
        <h1 className="mt-6 text-h1 text-ink">{t('code.title')}</h1>
        <p className="mt-2 text-body text-ink-2">
          {t('code.sub')} <span className="font-bold whitespace-nowrap text-ink">+996 {formatPhone(phone || '700123456')}</span>
        </p>

        <div className="relative mt-8 flex gap-3" onClick={() => ref.current?.focus()}>
          {Array.from({ length: LEN }).map((_, i) => {
            const filled = !!code[i]
            const current = i === code.length
            return (
              <div
                key={i}
                className={cx(
                  'grid h-16 flex-1 place-items-center rounded-control border-2 text-[28px] font-extrabold text-ink transition-colors',
                  current ? 'border-primary bg-surface' : filled ? 'border-primary/40 bg-tint' : 'border-line bg-bg',
                )}
              >
                {code[i] ?? (current ? <span className="h-7 w-0.5 animate-pulse bg-primary" /> : '')}
              </div>
            )
          })}
          <input
            ref={ref}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={t('code.title')}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, LEN))}
            className="absolute inset-0 opacity-0"
          />
        </div>
        <p className="mt-4 text-caption text-ink-2">
          {sec > 0 ? (
            <>
              {t('code.resend')} <span className="font-bold text-ink">0:{String(sec).padStart(2, '0')}</span>
            </>
          ) : (
            <button className="h-11 font-bold text-primary" onClick={() => setSec(59)}>
              Отправить код повторно
            </button>
          )}
        </p>
      </div>

      <div className="mt-auto px-2">
        <p className="mb-3 text-center text-caption text-ink-2">Демо: подойдёт любой 4-значный код</p>
        <Button full disabled={code.length < LEN} onClick={onDone}>
          {t('btn.confirm')}
        </Button>
      </div>
    </div>
  )
}
