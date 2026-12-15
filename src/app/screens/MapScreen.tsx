import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown, CloudDownload, Droplets, Flag, Layers, LocateFixed, Mountain, Navigation, Plus, Minus, Tent } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getMountain } from '../data'
import { TAB_BAR_BOTTOM, TAB_BAR_HEIGHT } from '../components/TabBar'
import { BottomSheet, Button, ElevationProfile, Stat, cx } from '../ui'

type Pt = [number, number]

/** Catmull-Rom spline through points → SVG path. */
function smooth(pts: Pt[], closed = false) {
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]]
  let d = `M${p[1][0].toFixed(1)} ${p[1][1].toFixed(1)}`
  for (let i = 1; i < p.length - 2; i++) {
    const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]]
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return closed ? d + ' Z' : d
}

/** Irregular closed contour around a peak. */
function contour(cx: number, cy: number, r: number, seed: number, stretch = 1.25): string {
  const pts: Pt[] = []
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const rr = r * (1 + 0.13 * Math.sin(3 * a + seed) + 0.07 * Math.sin(5 * a + seed * 1.7) + 0.035 * Math.sin(8 * a + seed * 2.3))
    pts.push([cx + rr * Math.cos(a) * stretch, cy + rr * Math.sin(a)])
  }
  return smooth(pts, true)
}

const PEAKS = [
  { x: 268, y: 168, levels: 15, seed: 0.4, stretch: 1.2 },
  { x: 54, y: 120, levels: 9, seed: 2.1, stretch: 1.4 },
  { x: 356, y: 470, levels: 10, seed: 4.2, stretch: 1.1 },
]
const CONTOURS = PEAKS.flatMap((p) => Array.from({ length: p.levels }, (_, k) => ({ d: contour(p.x, p.y, 12 + k * 19, p.seed + k * 0.15, p.stretch), index: k % 5 === 4 })))

const ROUTE: Pt[] = [
  [92, 476],
  [128, 438],
  [116, 392],
  [160, 352],
  [148, 306],
  [196, 272],
  [186, 228],
  [232, 194],
  [266, 170],
]
const ROUTE_D = smooth(ROUTE)
const RIVER_D = smooth([
  [390, 300],
  [320, 330],
  [250, 380],
  [190, 420],
  [150, 480],
  [120, 560],
  [60, 640],
])

const PROGRESS = 0.48
const WAYPOINTS: { f: number; label: string; icon: LucideIcon; tone: string }[] = [
  { f: 0, label: 'Старт', icon: Flag, tone: 'text-primary' },
  { f: 0.27, label: 'Вода', icon: Droplets, tone: 'text-[#3E86B8] dark:text-[#7DB7DE]' },
  { f: 0.66, label: 'Стоянка', icon: Tent, tone: 'text-[#B25E1E] dark:text-[#F0B47E]' },
  { f: 1, label: 'Вершина', icon: Mountain, tone: 'text-ink' },
]

export default function MapScreen() {
  const m = getMountain('uchitel')
  const route = m.routes[0]
  const path = useRef<SVGPathElement>(null)
  const [pos, setPos] = useState<{ user: Pt; wps: Pt[] } | null>(null)
  const [expanded, setExpanded] = useState(true)
  const [sos, setSos] = useState(false)
  const [sent, setSent] = useState(false)

  // place the user dot and waypoints exactly on the route line
  useLayoutEffect(() => {
    const el = path.current
    if (!el) return
    const len = el.getTotalLength()
    const at = (f: number): Pt => {
      const p = el.getPointAtLength(len * f)
      return [p.x, p.y]
    }
    setPos({ user: at(PROGRESS), wps: WAYPOINTS.map((w) => at(w.f)) })
  }, [])

  const sheetBottom = TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 12

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#EEF1EA] dark:bg-[#121A16]">
      {/* topographic map */}
      <svg className="absolute inset-0 size-full" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-label="Топографическая карта маршрута">
        <path d={contour(140, 560, 120, 1.3, 1.5)} className="fill-[#DFE8D9] dark:fill-[#16211B]" />
        <path d={contour(300, 640, 90, 3.3, 1.3)} className="fill-[#DFE8D9] dark:fill-[#16211B]" />
        <path d={contour(268, 168, 46, 0.9, 1.3)} className="fill-white/80 dark:fill-[#1F2A25]" />
        <g fill="none">
          {CONTOURS.map((c, i) => (
            <path
              key={i}
              d={c.d}
              strokeWidth={c.index ? 1.1 : 0.6}
              className={c.index ? 'stroke-[#B4C3B3] dark:stroke-[#33453A]' : 'stroke-[#CAD6C8] dark:stroke-[#243229]'}
            />
          ))}
        </g>
        <path d={RIVER_D} fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-[#A3C9DA] dark:stroke-[#2E5566]" />
        <text x="276" y="148" className="fill-ink-2 text-[10px] font-semibold">4527</text>
        <text x="300" y="370" className="fill-ink-2 text-[10px] font-medium italic">р. Ала-Арча</text>
        <text x="30" y="96" className="fill-ink-2 text-[10px] font-medium">пик Корона</text>

        {/* route: dashed remaining, solid travelled */}
        <path d={ROUTE_D} fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className="stroke-white dark:stroke-[#0E1411]" />
        <path d={ROUTE_D} fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 8" style={{ stroke: 'var(--color-primary)' }} />
        <path ref={path} d={ROUTE_D} pathLength={100} fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${PROGRESS * 100} 100`} style={{ stroke: 'var(--color-primary)' }} />
      </svg>

      {/* waypoints */}
      {pos?.wps.map(([x, y], i) => {
        const w = WAYPOINTS[i]
        return (
          <div key={w.label} className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5" style={{ left: x, top: y }}>
            <span className={cx('grid size-8 place-items-center rounded-full border border-hair bg-surface shadow-[0_2px_6px_rgba(15,31,24,0.15)]', w.tone)}>
              <w.icon size={16} />
            </span>
            <span className="absolute left-9 rounded-full bg-surface/90 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-ink">{w.label}</span>
          </div>
        )
      })}

      {/* user location */}
      {pos && (
        <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pos.user[0], top: pos.user[1] }} aria-label="Вы здесь">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#3B82F6]/40" />
          <span className="relative block size-[18px] rounded-full border-[3px] border-white bg-[#3B82F6] shadow-[0_2px_8px_rgba(59,130,246,0.5)]" />
        </div>
      )}

      {/* top: route card + SOS */}
      <div className="absolute inset-x-4 top-[56px] flex items-start gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[18px] bg-surface p-3 shadow-subtle">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fill text-primary">
            <Navigation size={18} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold text-ink">{m.name}</div>
            <div className="flex items-center gap-1 truncate text-[12px] text-ink-2">
              <CloudDownload size={13} /> {route.name} · офлайн
            </div>
          </div>
        </div>
        <button
          onClick={() => setSos(true)}
          aria-label="SOS — экстренный вызов"
          className="press grid size-[60px] shrink-0 place-items-center rounded-full bg-sos text-[15px] font-extrabold tracking-wide text-white shadow-[0_6px_18px_rgba(217,67,58,0.4)] ring-4 ring-sos/20"
        >
          SOS
        </button>
      </div>

      {/* map controls */}
      <div className="absolute right-4 top-[150px] flex flex-col gap-2">
        <div className="flex flex-col overflow-hidden rounded-full border border-hair bg-surface">
          <button aria-label="Приблизить" className="grid size-11 place-items-center text-ink"><Plus size={18} /></button>
          <button aria-label="Отдалить" className="grid size-11 place-items-center border-t border-hair text-ink"><Minus size={18} /></button>
        </div>
        <button aria-label="Слои карты" className="grid size-11 place-items-center rounded-full border border-hair bg-surface text-ink"><Layers size={18} /></button>
        <button aria-label="Моё местоположение" className="grid size-11 place-items-center rounded-full border border-hair bg-surface text-primary"><LocateFixed size={18} /></button>
      </div>

      {/* progress sheet */}
      <div className="absolute inset-x-4 rounded-[24px] bg-elevated px-5 pt-2 pb-5 shadow-subtle" style={{ bottom: sheetBottom }}>
        <button onClick={() => setExpanded((e) => !e)} className="flex h-8 w-full items-center justify-center" aria-label={expanded ? 'Свернуть' : 'Развернуть'} aria-expanded={expanded}>
          <span className="h-1 w-9 rounded-full bg-hair" />
        </button>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13px] text-ink-2">В пути 3 ч 20 мин</div>
            <div className="text-[17px] font-semibold text-ink">До стоянки 2,1 км</div>
          </div>
          <ChevronDown size={20} className={cx('text-ink-2 transition-transform', !expanded && 'rotate-180')} />
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-fill">
          <div className="h-full rounded-full bg-primary" style={{ width: `${PROGRESS * 100}%` }} />
        </div>
        <div className="mt-4 grid grid-cols-4">
          <Stat value="6,8" unit="км" label="Пройдено" size={20} />
          <Stat value="7,4" unit="км" label="Осталось" size={20} />
          <Stat value={3050} unit="м" label="Высота" size={20} />
          <Stat value="3:20" unit="ч" label="Время" size={20} />
        </div>
        <div className={cx('grid transition-all duration-300', expanded ? 'mt-4 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
          <div className="overflow-hidden">
            <div className="relative">
              <ElevationProfile points={route.profile} className="h-[56px] w-full" marker={false} />
              <div className="absolute inset-y-0 border-l-2 border-dashed border-[#3B82F6]" style={{ left: `${PROGRESS * 100}%` }}>
                <span className="absolute -top-1 -left-[5px] size-2 rounded-full bg-[#3B82F6]" />
              </div>
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-ink-2">
              <span>{route.profile[0]} м</span>
              <span>Вы здесь</span>
              <span>{m.height} м</span>
            </div>
          </div>
        </div>
      </div>

      <BottomSheet
        open={sos}
        title={sent ? 'Сигнал отправлен' : 'Экстренный вызов'}
        onClose={() => {
          setSos(false)
          setSent(false)
        }}
        footer={
          sent ? (
            <Button size="md" full variant="secondary" onClick={() => (setSos(false), setSent(false))}>
              Закрыть
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Button size="md" full className="bg-sos! active:opacity-90" onClick={() => setSent(true)}>
                Отправить SOS · 112
              </Button>
              <Button size="md" full variant="secondary" onClick={() => setSos(false)}>
                Отмена
              </Button>
            </div>
          )
        }
      >
        <p className="text-[15px] leading-[22px] text-ink-2">
          {sent
            ? 'Координаты переданы в горноспасательную службу МЧС и вашим экстренным контактам. Оставайтесь на месте и берегите заряд телефона.'
            : 'Мы отправим ваши координаты в МЧС Кыргызстана и экстренным контактам, даже при слабой связи — по SMS.'}
        </p>
        <div className="mt-4 rounded-[16px] bg-fill p-4">
          <div className="text-[12px] text-ink-2">Ваши координаты</div>
          <div className="mt-0.5 text-[16px] font-semibold text-ink">42.5631° N, 74.4912° E · 3050 м</div>
        </div>
      </BottomSheet>
    </div>
  )
}
