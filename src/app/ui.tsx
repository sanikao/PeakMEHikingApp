import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import {
  ChevronRight,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { DayWeather, Difficulty, Risk } from './data'
import { useLang, type TKey } from './i18n'
import type { StatusTone } from './nav'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ---------- Brand ---------- */

export function LogoMark({ size = 64, tone = 'light' }: { size?: number; tone?: 'light' | 'dark' }) {
  const mountain = tone === 'light' ? '#FFFFFF' : '#0F1F18'
  const snow = tone === 'light' ? '#0F1F18' : '#FFFFFF'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path d="M3 56 L22 29 L29 38 L39 23 L61 56 Z" fill={mountain} />
      <path d="M39 23 L33.5 31.2 L36.5 30 L39 33 L41.8 29.6 L44.4 31 Z" fill={snow} opacity={0.85} />
      <path d="M22 29 L18.2 34.4 L20.6 33.6 L22.6 35.6 L24.6 33 Z" fill={snow} opacity={0.85} />
      <path d="M39 21.5 C39 21.5 30.5 14.6 30.5 9.8 A8.5 8.5 0 0 1 47.5 9.8 C47.5 14.6 39 21.5 39 21.5 Z" fill="#F4A259" />
      <circle cx="39" cy="9.8" r="3.2" fill={snow} />
    </svg>
  )
}

export function Wordmark({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  return (
    <span className={cx('font-extrabold tracking-[-0.03em]', tone === 'light' ? 'text-white' : 'text-night', className)}>
      Peak<span className="text-accent">ME</span>
    </span>
  )
}

export function Logo({ tone = 'light', size = 28 }: { tone?: 'light' | 'dark'; size?: number }) {
  return (
    <span className="flex items-center gap-1.5">
      <LogoMark size={size} tone={tone} />
      <Wordmark tone={tone} className="text-[19px]" />
    </span>
  )
}

/* ---------- Device chrome ---------- */

export function StatusBar({ tone }: { tone: StatusTone }) {
  const c = tone === 'light' ? 'text-white' : 'text-ink'
  return (
    <div className={cx('pointer-events-none absolute inset-x-0 top-0 z-[65] flex h-[47px] items-center justify-between px-8 pt-1 transition-colors duration-300', c)}>
      <span className="w-[54px] text-center text-[16px] font-semibold">9:41</span>
      <div className="flex items-center gap-1.5">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
          <path d="M8 2.6c2.2 0 4.2.8 5.7 2.2l1.1-1.2C13 1.9 10.6 1 8 1S3 1.9 1.2 3.6l1.1 1.2C3.8 3.4 5.8 2.6 8 2.6Z" />
          <path d="M8 5.8c1.3 0 2.5.5 3.4 1.3l1.1-1.2C11.3 4.8 9.7 4.2 8 4.2s-3.3.6-4.5 1.7l1.1 1.2c.9-.8 2.1-1.3 3.4-1.3Z" />
          <path d="M8 9 6 11l2 1 2-1-2-2Z" />
        </svg>
        <div className="flex items-center">
          <div className="h-[12px] w-[25px] rounded-[4px] border border-current/40 p-[2px]">
            <div className="h-full w-[80%] rounded-[2px] bg-current" />
          </div>
          <div className="ml-[1px] h-[4px] w-[1.5px] rounded-r bg-current/50" />
        </div>
      </div>
    </div>
  )
}

export function HomeIndicator({ tone }: { tone: StatusTone }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-2 z-[65] flex justify-center">
      <div className={cx('h-[5px] w-[134px] rounded-full', tone === 'light' ? 'bg-white' : 'bg-ink')} />
    </div>
  )
}

/* ---------- Buttons ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'brand' | 'secondary' | 'white' | 'glass' | 'surface' | 'ghost'
  size?: 'lg' | 'md' | 'sm'
  icon?: LucideIcon
  full?: boolean
}

/** Pill buttons. `primary` is the calm solid green for inner screens; `brand` (gradient) is reserved for the photo-led intro screens. */
export function Button({ variant = 'primary', size = 'lg', icon: Icon, full, className, children, ...rest }: BtnProps) {
  const v = {
    primary: 'bg-primary text-white active:bg-primary-dark disabled:bg-[#C9D3CD]',
    brand: 'bg-brand text-white shadow-glow disabled:bg-none disabled:bg-[#C9D3CD] disabled:shadow-none',
    secondary: 'bg-fill text-ink active:bg-hair',
    white: 'bg-white text-night shadow-float',
    glass: 'glass text-white',
    surface: 'bg-white text-ink shadow-soft',
    ghost: 'text-night',
  }[variant]
  const s = { lg: 'h-14 px-7 text-[16px]', md: 'h-[52px] px-6 text-[15px]', sm: 'h-11 px-5 text-[14px]' }[size]
  return (
    <button
      className={cx(
        'press inline-flex items-center justify-center gap-2 rounded-full font-bold tracking-[-0.01em] disabled:cursor-not-allowed disabled:active:scale-100',
        v,
        s,
        full && 'w-full',
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === 'sm' ? 18 : 20} />}
      {children}
    </button>
  )
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'mist',
  onClick,
  badge,
  active,
  size = 44,
}: {
  icon: LucideIcon
  label: string
  variant?: 'mist' | 'glass' | 'plain' | 'surface' | 'outline'
  onClick?: () => void
  badge?: boolean
  active?: boolean
  size?: number
}) {
  const v = {
    mist: 'bg-fill text-ink',
    outline: 'bg-surface text-ink border border-hair',
    glass: 'glass text-white',
    plain: 'text-ink',
    surface: 'bg-white text-ink shadow-soft',
  }[variant]
  return (
    <button aria-label={label} onClick={onClick} style={{ width: size, height: size }} className={cx('press relative grid shrink-0 place-items-center rounded-full', v)}>
      <Icon size={20} fill={active ? 'currentColor' : 'none'} />
      {badge && <span className="absolute right-[11px] top-[10px] size-2 rounded-full bg-sos ring-2 ring-surface" />}
    </button>
  )
}

/** Floating AI assistant: 52px round green button; shows its label only while `expanded` (screen at top). */
export function AIFab({ onClick, bottom, hidden, expanded }: { onClick: () => void; bottom: number | string; hidden?: boolean; expanded?: boolean }) {
  const { t } = useLang()
  return (
    <button
      onClick={onClick}
      aria-label={t('ai.helper')}
      style={{ bottom }}
      className={cx(
        'press absolute right-4 z-30 flex h-[52px] items-center overflow-hidden rounded-full bg-primary text-white shadow-[0_6px_18px_rgba(15,31,24,0.18)] transition-[translate,padding] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
        expanded ? 'pr-5 pl-[14px]' : 'px-[14px]',
        hidden && 'translate-y-[80px]',
      )}
    >
      <Sparkles size={24} className="shrink-0" />
      <span
        className={cx(
          'overflow-hidden text-[14px] font-semibold whitespace-nowrap transition-all duration-500',
          expanded ? 'ml-2 max-w-[120px] opacity-100' : 'ml-0 max-w-0 opacity-0',
        )}
      >
        {t('ai.helper')}
      </span>
    </button>
  )
}

/* ---------- Badges & chips ---------- */

export const riskColor: Record<Risk, string> = {
  low: '#4E9A6F',
  moderate: '#D4B65A',
  high: '#DD8A52',
  danger: '#C65A4E',
}

/** Safety indicator. `glass` for photos, `soft` for light surfaces, `solid` for maximum emphasis. */
export function RiskBadge({
  risk,
  size = 'md',
  prefix = true,
  variant = 'soft',
}: {
  risk: Risk
  size?: 'sm' | 'md'
  prefix?: boolean
  variant?: 'soft' | 'glass' | 'solid'
}) {
  const { t } = useLang()
  const c = riskColor[risk]
  const solidText = risk === 'moderate' || risk === 'high' ? '#111814' : '#FFFFFF'
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full font-bold whitespace-nowrap',
        size === 'sm' ? 'h-7 px-2.5 text-[12px]' : 'h-8 px-3 text-[13px]',
        variant === 'glass' && 'bg-black/30 text-white backdrop-blur-xl ring-1 ring-white/20',
        variant === 'soft' && 'text-ink',
      )}
      style={variant === 'soft' ? { background: `${c}24` } : variant === 'solid' ? { background: c, color: solidText } : undefined}
    >
      <span
        className="size-2 rounded-full"
        style={{ background: variant === 'solid' ? solidText : c, boxShadow: variant === 'glass' ? `0 0 0 3px ${c}55` : undefined }}
      />
      {prefix && `${t('r.prefix')}: `}
      {t(`r.${risk}` as TKey)}
    </span>
  )
}

const diffLevel: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3, expert: 4 }

export function DifficultyBars({ difficulty, scale = 1 }: { difficulty: Difficulty; scale?: number }) {
  const n = diffLevel[difficulty]
  return (
    <span className="flex items-end" style={{ gap: 2 * scale }} aria-hidden>
      {[1, 2, 3, 4].map((i) => (
        <span key={i} className={cx('rounded-full', i <= n ? 'bg-current' : 'bg-current/25')} style={{ width: 3 * scale, height: (3 + i * 2.2) * scale }} />
      ))}
    </span>
  )
}

export function DifficultyBadge({ difficulty, tone = 'sage' }: { difficulty: Difficulty; tone?: 'sage' | 'glass' | 'plain' }) {
  const { t } = useLang()
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full text-[12px] font-bold whitespace-nowrap',
        tone === 'sage' && 'h-7 bg-fill px-2.5 text-ink',
        tone === 'glass' && 'h-7 bg-white/15 px-2.5 text-white backdrop-blur-xl ring-1 ring-white/20',
        tone === 'plain' && 'text-current',
      )}
    >
      <DifficultyBars difficulty={difficulty} />
      {t(`d.${difficulty}` as TKey)}
    </span>
  )
}

export function Chip({ children, active, onClick, dropdown, count }: { children: ReactNode; active?: boolean; onClick?: () => void; dropdown?: boolean; count?: number }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition-colors duration-300',
        active ? 'bg-primary text-white' : 'bg-fill text-ink',
      )}
    >
      {children}
      {!!count && <span className="grid size-5 place-items-center rounded-full bg-white text-[11px] font-bold text-primary">{count}</span>}
      {dropdown && (
        <svg width="10" height="10" viewBox="0 0 10 10" className="opacity-60" aria-hidden>
          <path d="M2 3.5 5 6.5 8 3.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-center justify-between px-5">
      <h2 className="text-section text-ink">{title}</h2>
      {action && (
        <button onClick={onAction} className="-mr-2 flex h-11 items-center gap-0.5 px-2 text-[14px] font-semibold text-ink-2">
          {action}
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  )
}

export function Avatar({ initials, size = 32, ring, color }: { initials: string; size?: number; ring?: boolean; color?: string }) {
  const palette = ['#2F6B4F', '#1E4A36', '#C98A4B', '#6E8F7C', '#4F6F86', '#8C6A55']
  const bg = color ?? palette[(initials.charCodeAt(0) + (initials.charCodeAt(1) || 0)) % palette.length]
  return (
    <span
      className={cx('grid shrink-0 place-items-center rounded-full font-bold text-white', ring && 'ring-2 ring-surface')}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  )
}

/** Big number with a small, light unit and a quiet label. */
export function Stat({ value, unit, label, size = 28, tone = 'dark' }: { value: ReactNode; unit?: string; label: string; size?: number; tone?: 'dark' | 'light' }) {
  return (
    <div className="min-w-0">
      <div className={cx('flex items-baseline gap-1 whitespace-nowrap', tone === 'dark' ? 'text-ink' : 'text-white')}>
        <span className="font-semibold tracking-[-0.03em]" style={{ fontSize: size, lineHeight: 1.1 }}>
          {value}
        </span>
        {unit && <span className={cx('text-[13px] font-medium', tone === 'dark' ? 'text-ink-2' : 'text-white/70')}>{unit}</span>}
      </div>
      <div className={cx('mt-1 text-[12px] font-medium', tone === 'dark' ? 'text-ink-2' : 'text-white/70')}>{label}</div>
    </div>
  )
}

/* ---------- Data viz ---------- */

/** Smooth elevation curve with a soft fill. */
export function ElevationProfile({ points, className, marker = true }: { points: number[]; className?: string; marker?: boolean }) {
  const w = 300
  const h = 90
  const min = Math.min(...points)
  const max = Math.max(...points)
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - 6 - ((p - min) / (max - min || 1)) * (h - 22)] as const)
  // Catmull-Rom → cubic Bézier for a smooth curve
  let d = `M${xy[0][0]} ${xy[0][1]}`
  for (let i = 0; i < xy.length - 1; i++) {
    const p0 = xy[i - 1] ?? xy[i]
    const p1 = xy[i]
    const p2 = xy[i + 1]
    const p3 = xy[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  const peak = xy[points.indexOf(max)]
  const id = `ep${points.join('-')}`
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-primary)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" style={{ stroke: 'var(--color-primary)' }} strokeWidth="2" strokeLinecap="round" />
      {marker && <circle cx={peak[0]} cy={peak[1]} r="3.5" style={{ fill: 'var(--color-primary)', stroke: 'var(--color-surface)' }} strokeWidth="1.5" />}
    </svg>
  )
}

const weatherIcons: Record<DayWeather['icon'], LucideIcon> = {
  sun: Sun,
  'cloud-sun': CloudSun,
  cloud: Cloud,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
}

export function WeatherIcon({ icon, size = 24, className, warm = true }: { icon: DayWeather['icon']; size?: number; className?: string; warm?: boolean }) {
  const I = weatherIcons[icon]
  const color = warm && (icon === 'sun' || icon === 'cloud-sun') ? '#F4A259' : undefined
  return <I size={size} className={className} color={color} />
}

/* ---------- Overlays ---------- */

export function BottomSheet({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className={cx('absolute inset-0 z-[60] transition-opacity duration-300', open ? 'opacity-100' : 'pointer-events-none opacity-0')}>
      <div className="absolute inset-0 bg-night/30" onClick={onClose} />
      <div
        className={cx(
          'absolute inset-x-0 bottom-0 rounded-t-[24px] bg-elevated pb-[var(--bottom-inset)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
          open ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        <div className="flex justify-center pt-2.5">
          <div className="h-1 w-9 rounded-full bg-hair" />
        </div>
        <div className="flex items-center justify-between px-5 pt-3 pb-1">
          <h3 className="text-section">{title}</h3>
          <IconButton icon={X} label="Закрыть" variant="mist" size={36} onClick={onClose} />
        </div>
        <div className="px-5">{children}</div>
        {footer && <div className="px-5 pt-5">{footer}</div>}
      </div>
    </div>
  )
}

/** Photo with a deep bottom gradient so white type stays legible. */
export function Photo({
  src,
  className,
  children,
  strength = 'md',
  imgRef,
  imgClassName,
}: {
  src: string
  className?: string
  children?: ReactNode
  strength?: 'sm' | 'md' | 'lg'
  imgRef?: Ref<HTMLImageElement>
  imgClassName?: string
}) {
  const g = {
    sm: 'linear-gradient(to top, rgba(10,20,15,.65) 0%, rgba(10,20,15,.15) 40%, rgba(10,20,15,0) 65%)',
    md: 'linear-gradient(to top, rgba(10,20,15,.85) 0%, rgba(10,20,15,.35) 45%, rgba(10,20,15,0) 75%)',
    lg: 'linear-gradient(to top, rgba(10,20,15,.9) 0%, rgba(10,20,15,.4) 45%, rgba(10,20,15,.05) 70%, rgba(10,20,15,.35) 100%)',
  }[strength]
  return (
    <div className={cx('relative overflow-hidden', className)}>
      <img ref={imgRef} src={src} alt="" draggable={false} className={cx('absolute inset-0 size-full object-cover will-change-transform', imgClassName)} />
      <div className="absolute inset-0" style={{ background: g }} />
      {children}
    </div>
  )
}

/** Quiet segmented control. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  tone = 'mist',
}: {
  value: T
  onChange: (v: T) => void
  options: { id: T; label: ReactNode }[]
  tone?: 'mist' | 'glass'
}) {
  return (
    <div className={cx('flex rounded-full p-1', tone === 'mist' ? 'bg-fill' : 'glass')} role="tablist">
      {options.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-bold whitespace-nowrap transition-all duration-300',
            value === o.id ? (tone === 'mist' ? 'bg-surface text-ink shadow-[0_1px_3px_rgba(15,31,24,0.1)] dark:bg-[#34403A]' : 'bg-white text-night') : tone === 'mist' ? 'text-ink-2' : 'text-white',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** iOS-style switch. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cx('relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300', on ? 'bg-primary' : 'bg-hair dark:bg-[#3A4540]')}
    >
      <span
        className={cx(
          'absolute top-[2px] left-[2px] size-[27px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]',
          on && 'translate-x-5',
        )}
      />
    </button>
  )
}
