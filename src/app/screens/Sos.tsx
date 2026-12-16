import { useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, Crosshair, MessageSquareText, Mountain as MountainIcon, Phone, Send } from 'lucide-react'
import { useNav } from '../nav'
import { IconButton, cx } from '../ui'

const HOLD_MS = 3000
const R = 104
const C = 2 * Math.PI * R

export default function Sos() {
  const { back } = useNav()
  const [progress, setProgress] = useState(0)
  const [sent, setSent] = useState(false)
  const [shared, setShared] = useState(false)
  const start = useRef<number | null>(null)
  const raf = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const tick = () => {
    if (start.current === null) return
    const p = Math.min(1, (performance.now() - start.current) / HOLD_MS)
    setProgress(p)
    if (p >= 1) {
      start.current = null
      setSent(true)
      return
    }
    raf.current = requestAnimationFrame(tick)
  }
  const begin = () => {
    if (sent) return
    start.current = performance.now()
    raf.current = requestAnimationFrame(tick)
  }
  const cancel = () => {
    if (sent || start.current === null) return
    start.current = null
    cancelAnimationFrame(raf.current)
    setProgress(0)
  }

  const secondsLeft = Math.ceil((1 - progress) * (HOLD_MS / 1000))

  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-[calc(var(--top-inset)_+_5px)] pb-10">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <h1 className="mt-3 px-1 text-title text-ink">Экстренный вызов</h1>
        <p className="mt-1 px-1 text-[15px] leading-[22px] text-ink-2">
          {sent ? 'Сигнал отправлен в МЧС и вашим экстренным контактам.' : 'Сигнал получат горноспасатели МЧС и ваши экстренные контакты.'}
        </p>

        {/* hold-to-send button */}
        <div className="flex flex-col items-center pt-8">
          <div className="relative grid size-[232px] place-items-center">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 232 232" aria-hidden>
              <circle cx="116" cy="116" r={R} fill="none" strokeWidth="6" className="stroke-sos/15" />
              <circle cx="116" cy="116" r={R} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-sos" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
            </svg>
            {!sent && progress === 0 && <span className="absolute inset-[22px] animate-ping rounded-full bg-sos/15 [animation-duration:2s]" />}
            <button
              onPointerDown={begin}
              onPointerUp={cancel}
              onPointerLeave={cancel}
              onPointerCancel={cancel}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Удерживайте 3 секунды, чтобы отправить SOS"
              className={cx(
                'relative grid size-[188px] touch-none place-items-center rounded-full text-white transition-transform duration-200 select-none',
                sent ? 'bg-sos' : 'bg-sos shadow-[0_12px_36px_rgba(217,67,58,0.45)]',
                progress > 0 && !sent && 'scale-[0.96]',
              )}
            >
              {sent ? (
                <span className="flex flex-col items-center gap-1">
                  <Check size={48} style={{ strokeWidth: 2.5 }} />
                  <span className="text-[15px] font-semibold">Отправлено</span>
                </span>
              ) : (
                <span className="flex flex-col items-center">
                  <span className="text-[44px] leading-[48px] font-extrabold tracking-[0.04em]">SOS</span>
                  <span className="mt-1 max-w-[130px] text-center text-[13px] leading-[17px] font-medium text-white/90">
                    {progress > 0 ? `Ещё ${secondsLeft} с…` : 'Удерживайте 3 секунды'}
                  </span>
                </span>
              )}
            </button>
          </div>
        </div>

        {/* GPS */}
        <section className="mt-8 rounded-card border border-hair bg-surface p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] text-ink-2">
              <Crosshair size={16} /> Ваши координаты
            </span>
            <span className="flex items-center gap-1.5 text-[12px] text-ink-2">
              <span className="size-1.5 rounded-full bg-risk-low" /> GPS · ±5 м
            </span>
          </div>
          <div className="mt-2 text-[22px] leading-7 font-semibold tracking-[-0.01em] text-ink">42.5631° N, 74.4912° E</div>
          <div className="mt-3 flex items-center gap-4 border-t border-hair pt-3 text-[14px] text-ink">
            <span className="flex items-center gap-1.5">
              <MountainIcon size={16} className="text-ink-2" /> Высота 3050 м
            </span>
            <span className="text-ink-2">Ала-Арча, у хижины Рацека</span>
          </div>
        </section>

        {/* actions */}
        <div className="mt-4 flex flex-col gap-3">
          <a href="tel:112" className="press flex h-14 items-center justify-center gap-2 rounded-full bg-sos/10 text-[16px] font-semibold text-sos dark:bg-sos/20">
            <Phone size={20} /> Позвонить 112
          </a>
          <button
            onClick={() => setShared(true)}
            className={cx('press flex h-14 items-center justify-center gap-2 rounded-full text-[16px] font-semibold', shared ? 'bg-mist text-primary' : 'bg-fill text-ink')}
          >
            {shared ? <Check size={20} style={{ strokeWidth: 2.5 }} /> : <Send size={20} />}
            {shared ? 'Отправлено 2 контактам' : 'Отправить координаты контактам'}
          </button>
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-[13px] text-ink-2">
          <MessageSquareText size={16} /> Без интернета — по SMS
        </p>
      </div>
    </div>
  )
}
