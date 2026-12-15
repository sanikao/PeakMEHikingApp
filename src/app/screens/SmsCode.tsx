import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import AuthShell from '../components/AuthShell'
import { Button, cx } from '../ui'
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
    <AuthShell onBack={onBack}>
      <h1 className="text-h1 text-ink">{t('code.title')}</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
        {t('code.sub')} <span className="font-semibold whitespace-nowrap text-ink">+996 {formatPhone(phone || '700123456')}</span>
      </p>

      <div className="relative mt-8 flex gap-3" onClick={() => ref.current?.focus()}>
        {Array.from({ length: LEN }).map((_, i) => {
          const filled = !!code[i]
          const current = i === code.length
          return (
            <div
              key={i}
              className={cx(
                'grid h-[68px] flex-1 place-items-center rounded-[20px] text-[30px] font-semibold tracking-[-0.02em] text-ink transition-all duration-300',
                current ? 'bg-white shadow-soft ring-2 ring-primary/50' : filled ? 'bg-white/90 shadow-soft' : 'bg-white/50',
              )}
            >
              {code[i] ?? (current ? <span className="h-7 w-0.5 animate-pulse rounded-full bg-primary" /> : '')}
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

      <div className="mt-4 flex h-11 items-center text-[13px] text-ink-2">
        {sec > 0 ? (
          <span>
            {t('code.resend')} <span className="font-semibold text-ink">0:{String(sec).padStart(2, '0')}</span>
          </span>
        ) : (
          <button className="h-11 font-bold text-primary" onClick={() => setSec(59)}>
            Отправить код повторно
          </button>
        )}
      </div>

      <Button full variant="brand" className="mt-4" disabled={code.length < LEN} onClick={onDone}>
        {t('btn.confirm')}
      </Button>
      <p className="mt-4 text-center text-[12px] text-ink-2">Демо: подойдёт любой 4-значный код</p>
    </AuthShell>
  )
}
