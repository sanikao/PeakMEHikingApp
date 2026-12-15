import type { ButtonHTMLAttributes, ReactNode } from 'react'
import {
  ChevronDown,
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
  const mountain = tone === 'light' ? '#FFFFFF' : '#14402B'
  const snow = tone === 'light' ? '#14402B' : '#FFFFFF'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path d="M3 56 L22 29 L29 38 L39 23 L61 56 Z" fill={mountain} />
      <path d="M39 23 L33.5 31.2 L36.5 30 L39 33 L41.8 29.6 L44.4 31 Z" fill={snow} opacity={0.9} />
      <path d="M22 29 L18.2 34.4 L20.6 33.6 L22.6 35.6 L24.6 33 Z" fill={snow} opacity={0.9} />
      <path
        d="M39 21.5 C39 21.5 30.5 14.6 30.5 9.8 A8.5 8.5 0 0 1 47.5 9.8 C47.5 14.6 39 21.5 39 21.5 Z"
        fill="#F2A541"
      />
      <circle cx="39" cy="9.8" r="3.2" fill={tone === 'light' ? '#14402B' : '#FFFFFF'} />
    </svg>
  )
}

export function Wordmark({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  return (
    <span className={cx('font-extrabold tracking-tight', tone === 'light' ? 'text-white' : 'text-primary-dark', className)}>
      Peak<span className="text-accent">ME</span>
    </span>
  )
}

/* ---------- Device chrome ---------- */

export function StatusBar({ tone }: { tone: StatusTone }) {
  const c = tone === 'light' ? 'text-white' : 'text-ink'
  return (
    <div className={cx('pointer-events-none absolute inset-x-0 top-0 z-[65] flex h-[47px] items-center justify-between px-8 pt-1', c)}>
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
  variant?: 'primary' | 'secondary' | 'ghost' | 'light' | 'outline'
  size?: 'md' | 'lg' | 'sm'
  icon?: LucideIcon
  full?: boolean
}

export function Button({ variant = 'primary', size = 'lg', icon: Icon, full, className, children, ...rest }: BtnProps) {
  const v = {
    primary: 'bg-primary text-white shadow-[0_6px_16px_rgba(46,125,79,0.28)] active:bg-primary-dark disabled:bg-[#B9C7BF] disabled:shadow-none',
    secondary: 'bg-tint text-primary-dark active:bg-[#d4e8db]',
    outline: 'bg-surface text-ink border border-line active:bg-bg',
    ghost: 'text-primary-dark active:bg-tint',
    light: 'bg-white text-primary-dark active:bg-white/90',
  }[variant]
  const s = { lg: 'h-14 px-6 text-[16px]', md: 'h-12 px-5 text-[15px]', sm: 'h-11 px-4 text-[14px]' }[size]
  return (
    <button
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-control font-bold transition-colors disabled:cursor-not-allowed',
        v,
        s,
        full && 'w-full',
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === 'sm' ? 18 : 20} strokeWidth={2.2} />}
      {children}
    </button>
  )
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'surface',
  onClick,
  badge,
  active,
}: {
  icon: LucideIcon
  label: string
  variant?: 'surface' | 'glass' | 'plain'
  onClick?: () => void
  badge?: boolean
  active?: boolean
}) {
  const v = {
    surface: 'bg-surface text-ink shadow-card',
    glass: 'bg-black/30 text-white backdrop-blur-md border border-white/20',
    plain: 'text-ink',
  }[variant]
  return (
    <button aria-label={label} onClick={onClick} className={cx('relative grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-95', v)}>
      <Icon size={20} strokeWidth={2} fill={active ? 'currentColor' : 'none'} />
      {badge && <span className="absolute right-[11px] top-[10px] size-2.5 rounded-full border-2 border-white bg-sos" />}
    </button>
  )
}

/** Floating AI assistant entry point, used on Home and Mountain detail. */
export function AIFab({ onClick, bottom }: { onClick: () => void; bottom: number }) {
  const { t } = useLang()
  return (
    <button
      onClick={onClick}
      style={{ bottom }}
      className="absolute right-4 z-30 flex h-12 items-center gap-2 rounded-full bg-primary-dark pl-3.5 pr-4 text-[14px] font-bold text-white shadow-float active:scale-[0.97] transition-transform"
    >
      <span className="grid size-7 place-items-center rounded-full bg-accent text-primary-dark">
        <Sparkles size={16} strokeWidth={2.4} />
      </span>
      {t('ai.helper')}
    </button>
  )
}

/* ---------- Badges & chips ---------- */

export const riskColor: Record<Risk, string> = {
  low: '#3FA66B',
  moderate: '#E5C14A',
  high: '#F08A3C',
  danger: '#D9483B',
}
const riskText: Record<Risk, string> = { low: '#FFFFFF', moderate: '#12201A', high: '#12201A', danger: '#FFFFFF' }

export function RiskBadge({ risk, size = 'md', prefix = true }: { risk: Risk; size?: 'sm' | 'md'; prefix?: boolean }) {
  const { t } = useLang()
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full font-bold whitespace-nowrap',
        size === 'sm' ? 'h-6 px-2.5 text-[12px]' : 'h-7 px-3 text-[13px]',
      )}
      style={{ background: riskColor[risk], color: riskText[risk] }}
    >
      <span className="size-1.5 rounded-full" style={{ background: riskText[risk] }} />
      {prefix && `${t('r.prefix')}: `}
      {t(`r.${risk}` as TKey)}
    </span>
  )
}

const diffLevel: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3, expert: 4 }

export function DifficultyBadge({ difficulty, tone = 'tint' }: { difficulty: Difficulty; tone?: 'tint' | 'glass' }) {
  const { t } = useLang()
  const n = diffLevel[difficulty]
  return (
    <span
      className={cx(
        'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-bold whitespace-nowrap',
        tone === 'tint' ? 'bg-tint text-primary-dark' : 'bg-white/20 text-white backdrop-blur-md',
      )}
    >
      <span className="flex items-end gap-[2px]">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cx('w-[3px] rounded-full', i <= n ? 'bg-current' : 'bg-current/25')} style={{ height: 4 + i * 2 }} />
        ))}
      </span>
      {t(`d.${difficulty}` as TKey)}
    </span>
  )
}

export function Chip({
  children,
  active,
  onClick,
  dropdown,
  count,
}: {
  children: ReactNode
  active?: boolean
  onClick?: () => void
  dropdown?: boolean
  count?: number
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold whitespace-nowrap transition-colors',
        active ? 'border-primary-dark bg-primary-dark text-white' : 'border-line bg-surface text-ink active:bg-bg',
      )}
    >
      {children}
      {!!count && <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-extrabold text-primary-dark">{count}</span>}
      {dropdown && <ChevronDown size={16} strokeWidth={2.4} className="opacity-70" />}
    </button>
  )
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-center justify-between px-4">
      <h2 className="text-[20px] leading-[26px] font-bold text-ink">{title}</h2>
      {action && (
        <button onClick={onAction} className="-mr-2 h-11 px-2 text-[14px] font-bold text-primary">
          {action}
        </button>
      )}
    </div>
  )
}

export function Avatar({ initials, size = 32, ring, color }: { initials: string; size?: number; ring?: boolean; color?: string }) {
  const palette = ['#2E7D4F', '#14402B', '#F2A541', '#5E8C74', '#3B6B8C', '#9B5D3A']
  const bg = color ?? palette[(initials.charCodeAt(0) + (initials.charCodeAt(1) || 0)) % palette.length]
  return (
    <span
      className={cx('grid shrink-0 place-items-center rounded-full font-bold text-white', ring && 'ring-2 ring-white')}
      style={{ width: size, height: size, background: bg, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  )
}

/* ---------- Data viz ---------- */

export function ElevationProfile({ points, className, stroke = '#2E7D4F' }: { points: number[]; className?: string; stroke?: string }) {
  const w = 100
  const h = 36
  const min = Math.min(...points)
  const max = Math.max(...points)
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - 3 - ((p - min) / (max - min || 1)) * (h - 8)])
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const id = `g${points.join('').slice(0, 10)}`
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w} ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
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

export function WeatherIcon({ icon, size = 24, className }: { icon: DayWeather['icon']; size?: number; className?: string }) {
  const I = weatherIcons[icon]
  const color = icon === 'sun' ? '#F2A541' : icon === 'cloud-sun' ? '#F2A541' : undefined
  return <I size={size} strokeWidth={2} className={className} color={color} />
}

/* ---------- Overlays ---------- */

export function BottomSheet({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className={cx('absolute inset-0 z-[60] transition-opacity', open ? 'opacity-100' : 'pointer-events-none opacity-0')}>
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div
        className={cx(
          'absolute inset-x-0 bottom-0 rounded-t-[24px] bg-surface pb-[34px] transition-transform duration-300',
          open ? 'translate-y-0' : 'translate-y-full',
        )}
      >
        <div className="flex justify-center pt-2">
          <div className="h-1 w-10 rounded-full bg-line" />
        </div>
        <div className="flex items-center justify-between px-4 pt-2 pb-2">
          <h3 className="text-h2">{title}</h3>
          <IconButton icon={X} label="Закрыть" variant="plain" onClick={onClose} />
        </div>
        <div className="px-4">{children}</div>
        {footer && <div className="px-4 pt-6">{footer}</div>}
      </div>
    </div>
  )
}

/** Photo with a bottom-weighted dark gradient so white text stays legible in sunlight. */
export function Photo({ src, className, children, strength = 'md' }: { src: string; className?: string; children?: ReactNode; strength?: 'sm' | 'md' | 'lg' }) {
  const g = {
    sm: 'from-black/60 via-black/10 to-transparent',
    md: 'from-black/75 via-black/25 to-transparent',
    lg: 'from-black/85 via-black/40 to-black/10',
  }[strength]
  return (
    <div className={cx('relative overflow-hidden', className)}>
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      <div className={cx('absolute inset-0 bg-gradient-to-t', g)} />
      {children}
    </div>
  )
}
