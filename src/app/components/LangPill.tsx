import { useState } from 'react'
import { Check } from 'lucide-react'
import { LANGS, useLang } from '../i18n'
import { cx } from '../ui'

/** Small glass "RU ▾" language selector for photo backgrounds. */
export default function LangPill() {
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative" onPointerDown={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="press glass flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold tracking-[0.04em] text-white"
      >
        {lang === 'ky' ? 'KY' : lang.toUpperCase()}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={cx('transition-transform', open && 'rotate-180')}>
          <path d="M2 3.5 5 6.5 8 3.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div role="listbox" className="glass-light absolute right-0 top-[calc(var(--top-inset)_+_5px)] z-20 w-[180px] animate-[fadeUp_.25s_ease-out] overflow-hidden rounded-[20px] p-1.5 shadow-float">
          {LANGS.map((l) => (
            <button
              key={l.id}
              role="option"
              aria-selected={lang === l.id}
              onClick={() => {
                setLang(l.id)
                setOpen(false)
              }}
              className="flex h-11 w-full items-center justify-between rounded-[14px] px-3 text-left text-[15px] font-semibold text-ink active:bg-ink/5"
            >
              {l.label}
              {lang === l.id && <Check size={18} className="text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
