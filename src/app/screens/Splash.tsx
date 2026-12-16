import { useEffect } from 'react'
import { photos } from '../data'
import { LogoMark, Wordmark } from '../ui'

export default function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2600)
    return () => clearTimeout(id)
  }, [onDone])

  return (
    <button onClick={onDone} className="absolute inset-0 flex flex-col items-center overflow-hidden bg-night text-white" aria-label="PeakME">
      <img src={photos.khan} alt="" className="absolute inset-0 size-full animate-[kenBurns_3s_ease-out_both] object-cover opacity-40" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(15,31,24,0.85)_0%,rgba(15,31,24,0.55)_45%,rgba(15,31,24,0.95)_100%)]" />

      <div className="relative mt-[290px] flex animate-fade-up flex-col items-center">
        <LogoMark size={84} />
        <Wordmark className="mt-5 text-[42px] leading-none" />
      </div>

      <p className="relative mt-5 animate-[fadeUp_.8s_.3s_cubic-bezier(.2,.8,.2,1)_both] px-10 text-center text-[16px] leading-[25px] font-medium text-white/75">
        Исследуй горы. Оценивай риски.
        <br />
        Находи свою команду.
      </p>

      <div className="absolute bottom-[calc(var(--bottom-inset)_+_26px)] flex flex-col items-center gap-4">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 animate-[pulseDot_1.2s_ease-in-out_infinite] rounded-full bg-white/80" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
        <span className="text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase">Кыргызстан · Центральная Азия</span>
      </div>
    </button>
  )
}
