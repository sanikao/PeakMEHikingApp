import { useRef, useState } from 'react'
import { ArrowRight, MapPin, Sparkles, Star } from 'lucide-react'
import { photos } from '../data'
import { LANGS, useLang } from '../i18n'
import { Avatar, Button, RiskBadge, cx } from '../ui'

export default function Onboarding({ onStart, onSignIn }: { onStart: () => void; onSignIn: () => void }) {
  const { t, lang, setLang } = useLang()
  const [i, setI] = useState(0)
  const startX = useRef<number | null>(null)

  const slides = [
    { photo: photos.lenin, title: t('ob.1.title'), text: t('ob.1.text') },
    { photo: photos.korea, title: t('ob.2.title'), text: t('ob.2.text') },
    { photo: photos.hikers, title: t('ob.3.title'), text: t('ob.3.text') },
  ]

  const go = (n: number) => setI(Math.max(0, Math.min(2, n)))

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-surface"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (dx < -40) go(i + 1)
        if (dx > 40) go(i - 1)
        startX.current = null
      }}
    >
      {/* photo track */}
      <div className="absolute inset-x-0 top-0 h-[540px] overflow-hidden">
        <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {slides.map((s, idx) => (
            <div key={idx} className="relative h-full w-full shrink-0">
              <img src={s.photo} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />
              <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/30" />
            </div>
          ))}
        </div>

        {/* floating preview cards illustrate each value proposition */}
        <div className="absolute inset-x-4 bottom-[64px]">
          {i === 0 && (
            <div className="flex w-fit items-center gap-3 rounded-card bg-black/35 p-3 pr-4 text-white backdrop-blur-md ring-1 ring-white/20 animate-[fadeUp_.5s_ease-out_both]">
              <div className="grid size-11 place-items-center rounded-control bg-white/15">
                <MapPin size={20} />
              </div>
              <div>
                <div className="text-[15px] font-bold">Пик Ленина · 7134 м</div>
                <div className="flex items-center gap-1 text-caption text-white/80">
                  Ошская обл. · <Star size={12} fill="#F2A541" color="#F2A541" /> 4.9
                </div>
              </div>
            </div>
          )}
          {i === 1 && (
            <div className="w-[260px] rounded-card bg-surface p-3.5 shadow-float animate-[fadeUp_.5s_ease-out_both]">
              <div className="flex items-center gap-2 text-caption font-bold text-ink-2">
                <Sparkles size={14} className="text-primary" /> ИИ-оценка · Свободная Корея
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[15px] font-bold text-ink">Сб, 21 июня</span>
                <RiskBadge risk="moderate" size="sm" prefix={false} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {[
                  ['Погода', '#3FA66B'],
                  ['Высота', '#E5C14A'],
                  ['Маршрут', '#F08A3C'],
                ].map(([l, c]) => (
                  <div key={l} className="rounded-lg bg-bg px-2 py-1.5">
                    <div className="h-1 rounded-full" style={{ background: c }} />
                    <div className="mt-1 text-[11px] font-semibold text-ink-2">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {i === 2 && (
            <div className="flex w-fit items-center gap-3 rounded-card bg-surface p-3 pr-4 shadow-float animate-[fadeUp_.5s_ease-out_both]">
              <div className="flex -space-x-2">
                {['НТ', 'АС', 'ЭК', 'ДМ'].map((a) => (
                  <Avatar key={a} initials={a} ring size={34} />
                ))}
              </div>
              <div>
                <div className="text-[15px] font-bold text-ink">Ала-Куль, 27–29 июня</div>
                <div className="text-caption font-semibold text-[#B86E0E]">Осталось 2 места</div>
              </div>
            </div>
          )}
        </div>

        {i === 0 ? (
          <div className="absolute inset-x-4 top-[56px]">
            <div className="mb-2 text-caption font-semibold text-white/85">{t('ob.lang')}</div>
            <div className="flex rounded-full bg-black/30 p-1 ring-1 ring-white/20 backdrop-blur-md" role="radiogroup">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  role="radio"
                  aria-checked={lang === l.id}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setLang(l.id)}
                  className={cx(
                    'h-10 flex-1 rounded-full text-[14px] font-bold transition-colors',
                    lang === l.id ? 'bg-white text-primary-dark' : 'text-white',
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button onClick={onSignIn} className="absolute right-2 top-[50px] h-11 px-4 text-[15px] font-bold text-white">
            {t('btn.skip')}
          </button>
        )}
      </div>

      {/* content panel */}
      <div className="absolute inset-x-0 bottom-0 flex h-[340px] flex-col rounded-t-[28px] bg-surface px-6 pt-7 pb-[42px]">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {slides.map((_, idx) => (
              <button key={idx} aria-label={`Слайд ${idx + 1}`} onClick={() => go(idx)} className="flex h-6 items-center">
                <span className={cx('block h-2 rounded-full transition-all', idx === i ? 'w-7 bg-primary' : 'w-2 bg-line')} />
              </button>
            ))}
          </div>
          {i < 2 && (
            <button
              aria-label={t('btn.next')}
              onClick={() => go(i + 1)}
              className="flex h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-bold text-primary active:bg-tint"
            >
              {t('btn.next')} <ArrowRight size={18} strokeWidth={2.4} />
            </button>
          )}
        </div>
        <h1 key={`t${i}`} className="mt-3 text-h1 text-ink animate-[fadeUp_.4s_ease-out_both]">
          {slides[i].title}
        </h1>
        <p key={`p${i}`} className="mt-2 text-body text-ink-2 animate-[fadeUp_.4s_.05s_ease-out_both]">
          {slides[i].text}
        </p>
        <div className="mt-auto flex flex-col gap-2">
          <Button full onClick={onStart}>
            {t('btn.start')}
          </Button>
          <Button full variant="ghost" onClick={onSignIn}>
            {t('btn.signIn')}
          </Button>
        </div>
      </div>
    </div>
  )
}
