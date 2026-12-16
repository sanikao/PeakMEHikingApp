import { useEffect, useRef, useState } from 'react'
import { photos } from '../data'
import { useLang } from '../i18n'
import LangPill from '../components/LangPill'
import { Button, Logo, cx } from '../ui'

const SLIDE_MS = 5500

export default function Onboarding({ onStart, onSignIn }: { onStart: () => void; onSignIn: () => void }) {
  const { t } = useLang()
  const [i, setI] = useState(0)
  const startX = useRef<number | null>(null)

  const slides = [
    { photo: photos.ob1, title: t('ob.1.title'), text: t('ob.1.text') },
    { photo: photos.ob2, title: t('ob.2.title'), text: t('ob.2.text') },
    { photo: photos.ob3, title: t('ob.3.title'), text: t('ob.3.text') },
  ]
  const go = (n: number) => setI(Math.max(0, Math.min(2, n)))

  // story-style auto advance
  useEffect(() => {
    if (i >= 2) return
    const id = setTimeout(() => setI((x) => Math.min(2, x + 1)), SLIDE_MS)
    return () => clearTimeout(id)
  }, [i])

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-night"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (dx < -40) go(i + 1)
        if (dx > 40) go(i - 1)
        startX.current = null
      }}
    >
      {slides.map((s, idx) => (
        <img
          key={idx}
          src={s.photo}
          alt=""
          draggable={false}
          className={cx(
            'absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1200ms] ease-out',
            idx === i ? 'scale-100 opacity-100' : 'scale-110 opacity-0',
          )}
        />
      ))}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(8,16,12,0.96) 0%, rgba(8,16,12,0.72) 30%, rgba(8,16,12,0) 58%), linear-gradient(to bottom, rgba(8,16,12,0.45) 0%, rgba(8,16,12,0) 22%)',
        }}
      />

      {/* tap zones for story navigation */}
      <button aria-label="Назад" className="absolute left-0 top-[120px] h-[360px] w-1/3" onClick={() => go(i - 1)} />
      <button aria-label={t('btn.next')} className="absolute right-0 top-[120px] h-[360px] w-2/3" onClick={() => go(i + 1)} />

      <div className="absolute inset-x-5 top-[calc(var(--top-inset)_+_7px)] flex items-center justify-between">
        <Logo size={26} />
        <LangPill />
      </div>

      <div className="absolute inset-x-6 bottom-[calc(var(--bottom-inset)_+_8px)] text-white">
        <div className="flex gap-1.5">
          {slides.map((_, idx) => (
            <button key={idx} aria-label={`Слайд ${idx + 1}`} onClick={() => go(idx)} className="flex h-6 flex-1 items-center">
              <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                <span
                  key={`${idx}-${i}`}
                  className={cx('block h-full origin-left rounded-full bg-white', idx < i && 'scale-x-100', idx > i && 'scale-x-0')}
                  style={idx === i ? { animation: i < 2 ? `progress ${SLIDE_MS}ms linear both` : 'none' } : undefined}
                />
              </span>
            </button>
          ))}
        </div>

        <h1 key={`h${i}`} className="mt-7 animate-fade-up text-[44px] leading-[46px] font-bold tracking-[-0.04em]">
          {slides[i].title}
        </h1>
        <p key={`p${i}`} className="mt-3 animate-[fadeUp_.6s_.08s_cubic-bezier(.2,.8,.2,1)_both] text-[17px] leading-[24px] font-medium text-white/75">
          {slides[i].text}
        </p>

        <Button full variant="white" className="mt-9" onClick={onStart}>
          {t('btn.start')}
        </Button>
        <button onClick={onSignIn} className="mt-2 h-11 w-full text-[15px] font-medium text-white/70">
          {t('ob.haveAccount')} <span className="font-bold text-white">{t('btn.signIn')}</span>
        </button>
      </div>
    </div>
  )
}
