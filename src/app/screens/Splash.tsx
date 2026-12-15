import { useEffect } from 'react'
import { LogoMark, Wordmark } from '../ui'

export default function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2600)
    return () => clearTimeout(id)
  }, [onDone])

  return (
    <button onClick={onDone} className="absolute inset-0 flex flex-col items-center overflow-hidden bg-primary-dark text-white" aria-label="PeakME">
      {/* topographic contour backdrop */}
      <svg className="absolute inset-0 size-full opacity-[0.09]" viewBox="0 0 390 844" fill="none" aria-hidden>
        {Array.from({ length: 9 }).map((_, i) => (
          <ellipse key={i} cx={210} cy={360} rx={60 + i * 42} ry={40 + i * 30} stroke="#fff" strokeWidth="1.2" transform={`rotate(${-12 + i * 2} 210 360)`} />
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-[320px] bg-gradient-to-t from-black/40 to-transparent" />
      <svg className="absolute inset-x-0 bottom-0 w-full" viewBox="0 0 390 220" fill="none" aria-hidden>
        <path d="M0 220V140l60-50 40 30 70-80 50 50 40-30 60 60 70-50v150Z" fill="#0F3322" />
        <path d="M0 220v-40l80-40 50 30 80-60 60 40 50-20 70 40v50Z" fill="#0B2A1C" />
      </svg>

      <div className="relative mt-[260px] flex flex-col items-center animate-[fadeUp_.8s_ease-out_both]">
        <div className="grid size-[112px] place-items-center rounded-[32px] bg-white/[0.07] ring-1 ring-white/15 backdrop-blur">
          <LogoMark size={76} />
        </div>
        <Wordmark className="mt-6 text-[40px] leading-none" />
      </div>

      <p className="relative mt-6 px-10 text-center text-[17px] leading-[26px] font-medium text-white/85 animate-[fadeUp_.8s_.25s_ease-out_both]">
        Исследуй горы.
        <br />
        Оценивай риски.
        <br />
        Находи свою команду.
      </p>

      <div className="absolute bottom-[64px] flex flex-col items-center gap-3">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-white/70 animate-[pulseDot_1.2s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
        <span className="text-caption font-semibold tracking-[0.12em] text-white/55 uppercase">Кыргызстан · Центральная Азия</span>
      </div>
    </button>
  )
}
