import { useEffect } from 'react'
import { LogoMark } from '../ui'

const LETTERS = ['P', 'e', 'a', 'k', 'M', 'E']

/**
 * Returning-user launch: logo scales in, shifts left as the wordmark is revealed
 * letter by letter from behind it, then the overlay fades into Главная.
 */
export default function Launch({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 2300)
    return () => clearTimeout(id)
  }, [onDone])

  return (
    <div
      className="absolute inset-0 z-[64] grid place-items-center bg-night"
      style={{ animation: 'launchOut 450ms cubic-bezier(.4,0,.2,1) 1850ms forwards' }}
      aria-label="PeakME"
      role="img"
    >
      <div className="flex items-center">
        <span className="relative z-10 block" style={{ animation: 'launchLogo 550ms cubic-bezier(.2,.8,.2,1) both' }}>
          <LogoMark size={64} />
        </span>
        {/* growing container moves the centred logo left; letters slide out from behind it */}
        <span className="flex overflow-hidden" style={{ animation: 'launchReveal 500ms cubic-bezier(.4,0,.2,1) 550ms both' }}>
          {LETTERS.map((l, i) => (
            <span
              key={i}
              className={`text-[40px] leading-[48px] font-extrabold tracking-[-0.03em] ${i >= 4 ? 'text-accent' : 'text-white'}`}
              style={{ animation: `launchLetter 420ms cubic-bezier(.2,.8,.2,1) ${800 + i * 70}ms both` }}
            >
              {l}
            </span>
          ))}
        </span>
      </div>
    </div>
  )
}
