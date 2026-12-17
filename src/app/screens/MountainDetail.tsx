import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Droplets,
  IdCard,
  MapPin,
  Phone,
  Share2,
  Signal,
  Snowflake,
  Sparkles,
  Star,
  Sunrise,
  Tent,
  Wind,
} from 'lucide-react'
import { getMountain, reviews, weekWeather, type Mountain, type RouteInfo } from '../data'
import { useLang, type TKey } from '../i18n'
import { useNav } from '../nav'
import { GearSection } from '../components/cards'
import { AIFab, Avatar, Button, DifficultyBadge, ElevationProfile, IconButton, RiskBadge, Stat, WeatherIcon, cx, riskColor } from '../ui'

type DTab = 'overview' | 'routes' | 'weather' | 'reviews'
const TABS: DTab[] = ['overview', 'routes', 'weather', 'reviews']
const HERO = 360
const ACTION_BAR = 98 // 12 top + 52 buttons + 34 safe area
const FAB_BOTTOM = ACTION_BAR + 16

/** "18–21 день" → ["18–21", "дн"], "5–6 ч" → ["5–6", "ч"] */
const splitDuration = (d: string): [string, string] => {
  const i = d.lastIndexOf(' ')
  const unit = d.slice(i + 1)
  return [d.slice(0, i), /^д/.test(unit) ? 'дн' : unit]
}

export default function MountainDetail({ id }: { id: string }) {
  const m = getMountain(id)
  const { t } = useLang()
  const { back, push, setStatusTone, saved, toggleSaved, setTab: openTab } = useNav()
  const [tab, setTab] = useState<DTab>('overview')
  const [day, setDay] = useState(0)
  const [y, setY] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const compact = y > HERO - 110

  useEffect(() => setStatusTone(compact ? 'dark' : 'light'), [compact, setStatusTone])

  const onScroll = (top: number) => {
    // gentle parallax on the single hero photo
    if (img.current) img.current.style.transform = `translate3d(0, ${Math.max(0, top) * 0.35}px, 0) scale(${1 + Math.max(0, -top) / 500})`
    setY(top)
  }

  const goTab = (k: DTab) => {
    setTab(k)
    const el = scroller.current
    const stick = HERO + 150
    if (el && el.scrollTop > stick) el.scrollTo({ top: stick, behavior: 'smooth' })
  }

  const openAI = () => push({ name: 'ai', mountainId: m.id, day, intent: 'assess' })
  const openWeather = () => push({ name: 'weather', id: m.id })
  const [dur, durUnit] = splitDuration(m.duration)

  return (
    <div className="absolute inset-0 bg-bg">
      <div
        ref={scroller}
        onScroll={(e) => onScroll(e.currentTarget.scrollTop)}
        className="no-scrollbar absolute inset-0 overflow-y-auto"
        style={{ paddingBottom: FAB_BOTTOM + 52 + 24 }}
      >
        {/* hero */}
        <div className="relative overflow-hidden bg-fill" style={{ height: HERO }}>
          <img ref={img} src={m.photo} alt="" className="absolute inset-0 size-full object-cover will-change-transform" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" />
        </div>

        {/* title */}
        <div className="px-5 pt-5">
          <RiskBadge risk={m.risk} />
          <h1 className="mt-3 text-title text-ink">{m.name}</h1>
          <div className="mt-1 flex items-center gap-1.5 text-[15px] text-ink-2">
            <MapPin size={15} /> {m.region} обл. · {m.area}
            <span className="mx-0.5">·</span>
            <Star size={14} fill="currentColor" className="text-ink" />
            <span className="font-medium text-ink">{m.rating}</span>
          </div>
        </div>

        {/* stats */}
        <div className="mx-5 mt-5 grid grid-cols-4 border-y border-hair py-4">
          <Stat value={m.height} unit="м" label={t('f.height')} size={20} />
          <Stat value={m.gain} unit="м" label={t('f.gain')} size={20} />
          <Stat value={dur} unit={durUnit} label={t('f.duration')} size={20} />
          <div>
            <div className="text-[15px] leading-[22px] font-semibold text-ink">{t(`d.${m.difficulty}` as TKey)}</div>
            <div className="mt-1 text-[12px] font-medium text-ink-2">{t('f.difficulty')}</div>
          </div>
        </div>

        {/* safety warning — always visible */}
        {m.warning && (
          <div className="px-5 pt-5">
            <div className="flex gap-3 rounded-[16px] p-4" style={{ background: `${riskColor[m.risk]}1A` }}>
              <AlertTriangle size={20} className="mt-0.5 shrink-0" style={{ color: m.risk === 'moderate' ? '#9C8128' : riskColor[m.risk] }} />
              <p className="text-[15px] leading-[22px] text-ink">{m.warning}</p>
            </div>
          </div>
        )}

        {/* tabs */}
        <div className="sticky top-[calc(var(--top-inset)_+_52px)] z-20 mt-6 bg-bg px-5">
          <div className="relative flex border-b border-hair" role="tablist">
            {TABS.map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => goTab(k)}
                className={cx('h-12 flex-1 text-[15px] transition-colors duration-300', tab === k ? 'font-semibold text-ink' : 'font-medium text-ink-2')}
              >
                {t(`tab.${k}` as TKey)}
              </button>
            ))}
            <span
              className="absolute -bottom-px h-0.5 w-[25%] transition-transform duration-400 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ transform: `translateX(${TABS.indexOf(tab) * 100}%)` }}
            >
              <span className="mx-auto block h-full w-10 rounded-full bg-primary" />
            </span>
          </div>
        </div>

        <div key={tab} className="flex animate-[fadeIn_.3s_ease-out] flex-col gap-9 px-5 pt-6">
          {tab === 'overview' && (
            <>
              <p className="text-[16px] leading-[25px] text-ink">{m.about}</p>
              <WeatherPreview day={day} setDay={setDay} onMore={openWeather} />
              <AICard m={m} day={day} onClick={openAI} />
              <GearSection key={m.id} m={m} />
              <Section title={t('tab.routes')} action={`${t('btn.all')} · ${m.routes.length}`} onAction={() => goTab('routes')}>
                <RouteCard r={m.routes[0]} />
              </Section>
              <InfoBlock m={m} />
            </>
          )}
          {tab === 'routes' && (
            <>
              <div className="flex flex-col gap-3">
                {m.routes.map((r) => (
                  <RouteCard key={r.name} r={r} />
                ))}
              </div>
              <AICard m={m} day={day} onClick={openAI} />
            </>
          )}
          {tab === 'weather' && (
            <>
              <WeatherPreview day={day} setDay={setDay} onMore={openWeather} />
              <WeekList day={day} setDay={setDay} />
              <AICard m={m} day={day} onClick={openAI} />
            </>
          )}
          {tab === 'reviews' && <Reviews m={m} />}
        </div>
      </div>

      {/* top controls: glass on the photo, solid white once scrolled */}
      <div className={cx('absolute inset-x-0 top-0 z-30 flex h-[calc(var(--top-inset)_+_52px)] items-end gap-2 px-4 pb-2 transition-colors duration-300', compact ? 'border-b border-hair bg-surface' : 'bg-transparent')}>
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant={compact ? 'plain' : 'glass'} onClick={back} />
        <div className={cx('min-w-0 flex-1 truncate text-center text-[16px] font-semibold text-ink transition-opacity duration-300', compact ? 'opacity-100' : 'opacity-0')}>{m.name}</div>
        <IconButton icon={Share2} label="Поделиться" variant={compact ? 'plain' : 'glass'} />
        <IconButton icon={Bookmark} label="Сохранить" variant={compact ? 'plain' : 'glass'} active={saved.has(m.id)} onClick={() => toggleSaved(m.id)} />
      </div>

      <AIFab bottom={FAB_BOTTOM} expanded={y < 24} onClick={() => push({ name: 'ai', mountainId: m.id, day })} />

      {/* sticky actions */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex gap-3 border-t border-hair bg-surface px-5 pt-3 pb-[var(--bottom-inset)]">
        <Button size="md" variant="secondary" className="flex-1" onClick={() => openTab('groups')}>
          {t('btn.findGroup')}
        </Button>
        <Button size="md" className="flex-[1.5]" onClick={() => push({ name: 'plan', mountainId: m.id })}>
          {t('btn.plan')}
        </Button>
      </div>
    </div>
  )
}

function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-section text-ink">{title}</h2>
        {action && (
          <button onClick={onAction} className="-mr-2 flex h-10 items-center gap-0.5 px-2 text-[14px] font-medium text-ink-2">
            {action} <ChevronRight size={16} />
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

function DayPicker({ day, setDay }: { day: number; setDay: (n: number) => void }) {
  return (
    <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 pb-3">
      {weekWeather.map((d, i) => (
        <button
          key={d.date}
          onClick={() => setDay(i)}
          className={cx('flex w-[50px] shrink-0 flex-col items-center gap-1 rounded-[16px] py-2.5 transition-colors duration-200', i === day ? 'bg-primary text-white' : 'text-ink')}
        >
          <span className={cx('text-[12px]', i === day ? 'text-white/75' : 'text-ink-2')}>{d.day}</span>
          <span className="text-[16px] font-semibold">{d.date}</span>
          <span className={cx('size-1.5 rounded-full', i === day && 'ring-2 ring-white/70')} style={{ background: riskColor[d.risk] }} />
        </button>
      ))}
    </div>
  )
}

function WeatherPreview({ day, setDay, onMore }: { day: number; setDay: (n: number) => void; onMore: () => void }) {
  const w = weekWeather[day]
  const bad = w.risk === 'high' || w.risk === 'danger'
  const details = [
    { icon: Wind, label: 'Ветер', value: `${w.wind}`, unit: 'м/с' },
    { icon: Droplets, label: 'Осадки', value: `${w.precip}`, unit: '%' },
    { icon: Snowflake, label: 'Нулевая изотерма', value: `${w.freezing}`, unit: 'м' },
    { icon: Sunrise, label: 'Окно восхождения', value: w.window, unit: '' },
  ]
  return (
    <Section title="Погода на дату" action="Подробный прогноз" onAction={onMore}>
      <DayPicker day={day} setDay={setDay} />
      <div className="rounded-card border border-hair bg-surface p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[13px] text-ink-2">
              {w.day}, {w.date} июня · у подножия
            </div>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="text-[44px] leading-[48px] font-light tracking-[-0.04em] text-ink">+{w.baseT}°</span>
              <WeatherIcon icon={w.icon} size={26} className="text-ink-2" />
            </div>
            <div className="text-[14px] text-ink-2">
              На вершине <span className="font-medium text-ink">{w.summitT}°</span>
            </div>
          </div>
          <RiskBadge risk={w.risk} size="sm" prefix={false} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-hair pt-4">
          {details.map((d) => (
            <div key={d.label}>
              <div className="flex items-center gap-1.5 text-[12px] text-ink-2">
                <d.icon size={14} /> {d.label}
              </div>
              <div className={cx('mt-0.5 flex items-baseline gap-1 text-[17px] font-semibold', !d.unit && bad ? 'text-risk-danger' : 'text-ink')}>
                {d.value}
                {d.unit && <span className="text-[12px] font-normal text-ink-2">{d.unit}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}

function WeekList({ day, setDay }: { day: number; setDay: (n: number) => void }) {
  const min = -14
  const max = 20
  return (
    <Section title="Прогноз на 7 дней">
      <div className="rounded-card border border-hair bg-surface px-5">
        {weekWeather.map((d, i) => (
          <button key={d.date} onClick={() => setDay(i)} className={cx('flex h-[52px] w-full items-center gap-3 text-left', i > 0 && 'border-t border-hair')}>
            <span className={cx('w-14 text-[15px]', i === day ? 'font-semibold text-primary' : 'text-ink')}>
              {d.day} {d.date}
            </span>
            <WeatherIcon icon={d.icon} size={20} className="text-ink-2" />
            <span className="w-9 text-right text-[14px] text-ink-2">{d.summitT}°</span>
            <span className="relative h-1 flex-1 rounded-full bg-fill">
              <span
                className="absolute inset-y-0 rounded-full bg-ink/25"
                style={{ left: `${((d.summitT - min) / (max - min)) * 100}%`, right: `${100 - ((d.baseT - min) / (max - min)) * 100}%` }}
              />
            </span>
            <span className="w-9 text-[14px] font-medium text-ink">+{d.baseT}°</span>
            <span className="size-2 rounded-full" style={{ background: riskColor[d.risk] }} />
          </button>
        ))}
      </div>
    </Section>
  )
}

function AICard({ m, day, onClick }: { m: Mountain; day: number; onClick: () => void }) {
  const { t } = useLang()
  const w = weekWeather[day]
  return (
    <button onClick={onClick} className="press rounded-card bg-mist p-5 text-left">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white">
          <Sparkles size={22} />
        </span>
        <div className="flex-1">
          <div className="text-[17px] leading-[22px] font-semibold text-ink">{t('btn.assess')}</div>
          <div className="text-[13px] text-ink-2">Персональный анализ за 10 секунд</div>
        </div>
        <ChevronRight size={20} className="text-ink-2" />
      </div>
      <p className="mt-3 text-[15px] leading-[22px] text-ink">
        Учтём прогноз на {w.day.toLowerCase()}, {w.date} июня, высоту {m.height} м, сложность маршрута и ваш опыт.
      </p>
    </button>
  )
}

function RouteCard({ r }: { r: RouteInfo }) {
  const { push } = useNav()
  const [time, ...timeUnit] = r.time.split(' ')
  return (
    <button onClick={() => push({ name: 'placeholder', title: r.name, icon: 'calendar' })} className="press w-full rounded-card border border-hair bg-surface p-5 text-left">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[16px] leading-[21px] font-semibold text-ink">{r.name}</h3>
        <DifficultyBadge difficulty={r.difficulty} />
      </div>
      <div className="-mx-1 mt-4">
        <ElevationProfile points={r.profile} className="h-[72px] w-full" />
        <div className="mt-1 flex justify-between px-1 text-[11px] text-ink-2">
          <span>{r.profile[0]} м</span>
          <span>{Math.max(...r.profile)} м</span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3">
        <Stat value={r.distanceKm} unit="км" label="Дистанция" size={18} />
        <Stat value={time} unit={timeUnit.join(' ')} label="Время" size={18} />
        <Stat value={`+${r.gain}`} unit="м" label="Набор" size={18} />
      </div>
    </button>
  )
}

function InfoBlock({ m }: { m: Mountain }) {
  const rows = [
    {
      icon: IdCard,
      label: 'Пропуск в погранзону',
      value: m.permit ? 'Нужен — оформление 10–15 дней' : 'Не нужен',
      tag: m.permit ? { text: 'Нужен', bg: '#FDF1E4', fg: '#9A4F14' } : { text: 'Не нужен', bg: '#EEF3EF', fg: '#1E4A36' },
    },
    { icon: Tent, label: 'Ближайший альплагерь', value: m.camp },
    { icon: Signal, label: 'Сотовая связь', value: m.signal },
    { icon: Phone, label: 'Спасатели МЧС КР', value: '112 · горноспасательная служба' },
  ]
  return (
    <Section title="Перед выходом">
      <div className="rounded-card border border-hair bg-surface px-5">
        {rows.map((r, i) => (
          <div key={r.label} className={cx('flex gap-3.5 py-4', i > 0 && 'border-t border-hair')}>
            <r.icon size={20} className="mt-0.5 shrink-0 text-ink-2" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] text-ink-2">{r.label}</span>
                {r.tag && (
                  <span className="rounded-full px-2.5 py-0.5 text-[12px] font-semibold" style={{ background: r.tag.bg, color: r.tag.fg }}>
                    {r.tag.text}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[15px] leading-[21px] font-medium text-ink">{r.value}</div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Reviews({ m }: { m: Mountain }) {
  const dist = [72, 18, 6, 3, 1]
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-6 pb-3">
        <div>
          <div className="text-[44px] leading-[48px] font-semibold tracking-[-0.03em] text-ink">{m.rating}</div>
          <div className="mt-1 flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={13} fill="currentColor" className="text-ink" />
            ))}
          </div>
          <div className="mt-1 text-[12px] text-ink-2">{m.reviews} отзывов</div>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {dist.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px] text-ink-2">
              <span className="w-2">{5 - i}</span>
              <span className="h-1 flex-1 rounded-full bg-fill">
                <span className="block h-full rounded-full bg-ink/70" style={{ width: `${p}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
      {reviews.map((r) => (
        <div key={r.name} className="rounded-card border border-hair bg-surface p-5">
          <div className="flex items-center gap-3">
            <Avatar initials={r.name.split(' ').map((x) => x[0]).join('')} size={36} />
            <div className="flex-1">
              <div className="text-[15px] font-semibold text-ink">{r.name}</div>
              <div className="text-[12px] text-ink-2">{r.date}</div>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} size={12} fill="currentColor" className="text-ink" />
              ))}
            </div>
          </div>
          <p className="mt-3 text-[15px] leading-[22px] text-ink">{r.text}</p>
        </div>
      ))}
    </div>
  )
}
