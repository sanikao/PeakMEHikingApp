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
import { AIFab, Avatar, Button, DifficultyBadge, DifficultyBars, ElevationProfile, IconButton, Photo, RiskBadge, Stat, WeatherIcon, cx, riskColor } from '../ui'

type DTab = 'overview' | 'routes' | 'weather' | 'reviews'
const TABS: DTab[] = ['overview', 'routes', 'weather', 'reviews']
const HERO = 506 // 60% of the 844pt screen

/** "18–21 день" → ["18–21", "дн"], "5–6 ч" → ["5–6", "ч"] */
const splitDuration = (d: string): [string, string] => {
  const i = d.lastIndexOf(' ')
  const unit = d.slice(i + 1)
  return [d.slice(0, i), /^д/.test(unit) ? 'дн' : unit]
}

export default function MountainDetail({ id }: { id: string }) {
  const m = getMountain(id)
  const { t } = useLang()
  const { back, push, setStatusTone, saved, toggleSaved } = useNav()
  const [tab, setTab] = useState<DTab>('overview')
  const [day, setDay] = useState(0)
  const [compact, setCompact] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const title = useRef<HTMLDivElement>(null)

  useEffect(() => setStatusTone(compact ? 'dark' : 'light'), [compact, setStatusTone])

  const onScroll = (y: number) => {
    if (img.current) img.current.style.transform = `translate3d(0, ${Math.max(0, y) * 0.5}px, 0) scale(${1 + Math.max(0, -y) / 400})`
    if (title.current) {
      title.current.style.opacity = String(Math.max(0, 1 - y / 260))
      title.current.style.transform = `translate3d(0, ${y * 0.2}px, 0)`
    }
    setCompact(y > HERO - 130)
  }

  const goTab = (k: DTab) => {
    setTab(k)
    const el = scroller.current
    const stick = HERO + 80
    if (el && el.scrollTop > stick) el.scrollTo({ top: stick, behavior: 'smooth' })
  }

  const openAI = () => push({ name: 'placeholder', title: t('btn.assess'), icon: 'sparkles' })
  const [dur, durUnit] = splitDuration(m.duration)

  return (
    <div className="absolute inset-0 bg-bg">
      <div ref={scroller} onScroll={(e) => onScroll(e.currentTarget.scrollTop)} className="no-scrollbar absolute inset-0 overflow-y-auto pb-[200px]">
        {/* immersive hero */}
        <Photo src={m.photo} imgRef={img} className="bg-night" strength="lg" imgClassName="animate-[kenBurns_1.4s_ease-out]">
          <div style={{ height: HERO }} />
          <div ref={title} className="absolute inset-x-5 bottom-[52px] text-white">
            <RiskBadge risk={m.risk} variant="glass" />
            <h1 className="mt-3 text-[38px] leading-[42px] font-bold tracking-[-0.035em]">{m.name}</h1>
            <div className="mt-2 flex items-center gap-1.5 text-[15px] font-medium text-white/85">
              <MapPin size={16} /> {m.region} обл. · {m.area}
              <span className="mx-1 text-white/40">·</span>
              <Star size={14} fill="#F4A259" color="#F4A259" /> {m.rating}
            </div>
          </div>
        </Photo>

        {/* sheet */}
        <div className="relative -mt-7 rounded-t-[28px] bg-bg pt-7">
          <div className="flex items-start justify-between px-5">
            <Stat value={m.height} unit="м" label={t('f.height')} />
            <Stat value={m.gain} unit="м" label={t('f.gain')} />
            <Stat value={dur} unit={durUnit} label={t('f.duration')} />
            <div className="text-ink">
              <div className="flex h-[31px] items-end pb-1">
                <DifficultyBars difficulty={m.difficulty} scale={1.9} />
              </div>
              <div className="mt-1 text-[12px] font-medium text-ink-2">{t(`d.${m.difficulty}` as TKey)}</div>
            </div>
          </div>

          {/* safety warning — always visible */}
          {m.warning && (
            <div className="px-5 pt-6">
              <div className="flex gap-3 rounded-[20px] p-4" style={{ background: `${riskColor[m.risk]}1F` }}>
                <AlertTriangle size={20} className="mt-0.5 shrink-0" style={{ color: m.risk === 'moderate' ? '#9C8128' : riskColor[m.risk] }} />
                <p className="text-[15px] leading-[22px] font-medium text-ink">{m.warning}</p>
              </div>
            </div>
          )}

          {/* tabs */}
          <div className="sticky top-[99px] z-20 mt-6 bg-bg/90 px-5 backdrop-blur-xl">
            <div className="relative flex" role="tablist">
              {TABS.map((k) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => goTab(k)}
                  className={cx('h-12 flex-1 text-[15px] tracking-[-0.01em] transition-colors duration-300', tab === k ? 'font-bold text-ink' : 'font-medium text-ink-2')}
                >
                  {t(`tab.${k}` as TKey)}
                </button>
              ))}
              <span
                className="absolute bottom-1 h-[3px] w-[25%] rounded-full transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{ transform: `translateX(${TABS.indexOf(tab) * 100}%)` }}
              >
                <span className="mx-auto block h-full w-6 rounded-full bg-brand" />
              </span>
            </div>
          </div>

          <div key={tab} className="flex animate-[fadeUp_.45s_cubic-bezier(.2,.8,.2,1)] flex-col gap-10 px-5 pt-6">
            {tab === 'overview' && (
              <>
                <p className="text-[16px] leading-[26px] text-ink">{m.about}</p>
                <WeatherPreview day={day} setDay={setDay} />
                <AICard m={m} day={day} onClick={openAI} />
                <Section title={t('tab.routes')} action={`${t('btn.all')} · ${m.routes.length}`} onAction={() => goTab('routes')}>
                  <RouteCard r={m.routes[0]} />
                </Section>
                <InfoBlock m={m} />
              </>
            )}
            {tab === 'routes' && (
              <>
                <div className="flex flex-col gap-4">
                  {m.routes.map((r) => (
                    <RouteCard key={r.name} r={r} />
                  ))}
                </div>
                <AICard m={m} day={day} onClick={openAI} />
              </>
            )}
            {tab === 'weather' && (
              <>
                <WeatherPreview day={day} setDay={setDay} />
                <WeekList day={day} setDay={setDay} />
                <AICard m={m} day={day} onClick={openAI} />
              </>
            )}
            {tab === 'reviews' && <Reviews m={m} />}
          </div>
        </div>
      </div>

      {/* top controls */}
      <div
        className={cx(
          'absolute inset-x-0 top-0 z-30 flex h-[99px] items-end gap-2 px-4 pb-2 transition-all duration-300',
          compact ? 'glass-light shadow-[0_1px_0_rgba(15,31,24,0.06)]' : 'bg-transparent',
        )}
      >
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant={compact ? 'mist' : 'glass'} onClick={back} />
        <div className={cx('min-w-0 flex-1 truncate text-center text-[17px] font-bold tracking-[-0.02em] text-ink transition-opacity duration-300', compact ? 'opacity-100' : 'opacity-0')}>
          {m.name}
        </div>
        <IconButton icon={Share2} label="Поделиться" variant={compact ? 'mist' : 'glass'} />
        <IconButton icon={Bookmark} label="Сохранить" variant={compact ? 'mist' : 'glass'} active={saved.has(m.id)} onClick={() => toggleSaved(m.id)} />
      </div>

      <AIFab bottom={112} onClick={() => push({ name: 'placeholder', title: t('ai.helper'), icon: 'sparkles' })} />

      {/* sticky actions */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex gap-3 bg-gradient-to-t from-bg via-bg/95 to-bg/0 px-5 pt-8 pb-[34px]">
        <Button variant="secondary" className="flex-1" onClick={() => push({ name: 'placeholder', title: `${t('btn.findGroup')}: ${m.name}`, icon: 'users' })}>
          {t('btn.findGroup')}
        </Button>
        <Button className="flex-[1.5]" onClick={() => push({ name: 'placeholder', title: t('btn.plan'), icon: 'calendar' })}>
          {t('btn.plan')}
        </Button>
      </div>
    </div>
  )
}

function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="text-h2 text-ink">{title}</h2>
        {action && (
          <button onClick={onAction} className="-mr-2 flex h-10 items-center gap-0.5 px-2 text-[14px] font-semibold text-ink-2">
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
    <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 pb-4">
      {weekWeather.map((d, i) => (
        <button
          key={d.date}
          onClick={() => setDay(i)}
          className={cx(
            'press flex w-[50px] shrink-0 flex-col items-center gap-1 rounded-full py-3 transition-colors duration-300',
            i === day ? 'bg-night text-white' : 'text-ink',
          )}
        >
          <span className={cx('text-[12px] font-medium', i === day ? 'text-white/70' : 'text-ink-2')}>{d.day}</span>
          <span className="text-[17px] font-semibold tracking-[-0.02em]">{d.date}</span>
          <span className="size-1.5 rounded-full" style={{ background: riskColor[d.risk] }} />
        </button>
      ))}
    </div>
  )
}

function WeatherPreview({ day, setDay }: { day: number; setDay: (n: number) => void }) {
  const w = weekWeather[day]
  const bad = w.risk === 'high' || w.risk === 'danger'
  const details = [
    { icon: Wind, label: 'Ветер', value: `${w.wind}`, unit: 'м/с' },
    { icon: Droplets, label: 'Осадки', value: `${w.precip}`, unit: '%' },
    { icon: Snowflake, label: 'Нулевая изотерма', value: `${w.freezing}`, unit: 'м' },
    { icon: Sunrise, label: 'Окно восхождения', value: w.window, unit: '' },
  ]
  return (
    <Section title="Погода на дату">
      <DayPicker day={day} setDay={setDay} />
      <div className="rounded-card bg-surface p-5 shadow-soft">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[13px] font-medium text-ink-2">
              {w.day}, {w.date} июня · у подножия
            </div>
            <div className="mt-1 flex items-start gap-3">
              <span className="text-[56px] leading-[60px] font-extralight tracking-[-0.05em] text-ink">+{w.baseT}°</span>
              <WeatherIcon icon={w.icon} size={28} className="mt-3 text-ink-2" />
            </div>
            <div className="text-[14px] font-medium text-ink-2">
              На вершине <span className="font-semibold text-ink">{w.summitT}°</span>
            </div>
          </div>
          <RiskBadge risk={w.risk} size="sm" prefix={false} />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
          {details.map((d) => (
            <div key={d.label}>
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-ink-2">
                <d.icon size={14} /> {d.label}
              </div>
              <div className={cx('mt-1 flex items-baseline gap-1', d.unit ? 'text-[22px]' : 'text-[17px]', 'font-semibold tracking-[-0.02em]', !d.unit && bad ? 'text-risk-danger' : 'text-ink')}>
                {d.value}
                {d.unit && <span className="text-[12px] font-medium text-ink-2">{d.unit}</span>}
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
      <div className="rounded-card bg-surface px-5 py-2 shadow-soft">
        {weekWeather.map((d, i) => (
          <button key={d.date} onClick={() => setDay(i)} className="flex h-[52px] w-full items-center gap-3 text-left">
            <span className={cx('w-14 text-[15px]', i === day ? 'font-bold text-ink' : 'font-medium text-ink-2')}>
              {d.day} {d.date}
            </span>
            <WeatherIcon icon={d.icon} size={22} className="text-ink-2" />
            <span className="w-9 text-right text-[14px] font-medium text-ink-2">{d.summitT}°</span>
            <span className="relative h-1 flex-1 rounded-full bg-mist">
              <span
                className="absolute inset-y-0 rounded-full"
                style={{
                  left: `${((d.summitT - min) / (max - min)) * 100}%`,
                  right: `${100 - ((d.baseT - min) / (max - min)) * 100}%`,
                  background: 'linear-gradient(90deg,#8FBCD0,#F4A259)',
                }}
              />
            </span>
            <span className="w-9 text-[14px] font-semibold text-ink">+{d.baseT}°</span>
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
    <button onClick={onClick} className="press bg-night-grad relative overflow-hidden rounded-card p-5 text-left text-white shadow-float">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-full bg-[linear-gradient(135deg,#F8C27A,#F4A259_50%,#E07B3C)] text-night">
          <Sparkles size={22} />
        </span>
        <div className="flex-1">
          <div className="text-[19px] leading-6 font-bold tracking-[-0.02em]">{t('btn.assess')}</div>
          <div className="text-[13px] text-white/65">Персональный анализ за 10 секунд</div>
        </div>
        <span className="grid size-10 place-items-center rounded-full bg-white/10">
          <ChevronRight size={20} />
        </span>
      </div>
      <p className="mt-4 text-[15px] leading-[22px] text-white/85">
        Учтём прогноз на {w.day.toLowerCase()}, {w.date} июня, высоту {m.height} м, сложность маршрута и ваш опыт.
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {['Погода', 'Высота', 'Маршрут', 'Ваш опыт'].map((x) => (
          <span key={x} className="rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white/90 ring-1 ring-white/10">
            {x}
          </span>
        ))}
      </div>
    </button>
  )
}

function RouteCard({ r }: { r: RouteInfo }) {
  const { push } = useNav()
  return (
    <button onClick={() => push({ name: 'placeholder', title: r.name, icon: 'calendar' })} className="press w-full rounded-card bg-surface p-5 text-left shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[17px] leading-[22px] font-bold tracking-[-0.02em] text-ink">{r.name}</h3>
        <DifficultyBadge difficulty={r.difficulty} />
      </div>
      <div className="relative -mx-1 mt-4">
        <ElevationProfile points={r.profile} className="h-[88px] w-full" />
        <div className="mt-1 flex justify-between px-1 text-[11px] font-medium text-ink-2">
          <span>{r.profile[0]} м</span>
          <span className="text-[#B8692C]">{Math.max(...r.profile)} м</span>
        </div>
      </div>
      <div className="mt-4 flex justify-between">
        <Stat value={r.distanceKm} unit="км" label="Дистанция" size={22} />
        <Stat value={r.time.split(' ')[0]} unit={r.time.split(' ').slice(1).join(' ')} label="Время" size={22} />
        <Stat value={`+${r.gain}`} unit="м" label="Набор" size={22} />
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
      tag: m.permit ? { text: 'Нужен', bg: '#F4A259', fg: '#111814' } : { text: 'Не нужен', bg: '#DCE8E0', fg: '#0F1F18' },
    },
    { icon: Tent, label: 'Ближайший альплагерь', value: m.camp },
    { icon: Signal, label: 'Сотовая связь', value: m.signal },
    { icon: Phone, label: 'Спасатели МЧС КР', value: '112 · горноспасательная служба' },
  ]
  return (
    <Section title="Перед выходом">
      <div className="flex flex-col gap-5">
        {rows.map((r) => (
          <div key={r.label} className="flex gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-night">
              <r.icon size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-ink-2">{r.label}</span>
                {r.tag && (
                  <span className="rounded-full px-2.5 py-0.5 text-[12px] font-bold" style={{ background: r.tag.bg, color: r.tag.fg }}>
                    {r.tag.text}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-ink">{r.value}</div>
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
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-6 pb-2">
        <div>
          <div className="text-[56px] leading-[56px] font-semibold tracking-[-0.04em] text-ink">{m.rating}</div>
          <div className="mt-2 flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={14} fill="#F4A259" color="#F4A259" />
            ))}
          </div>
          <div className="mt-1 text-[12px] font-medium text-ink-2">{m.reviews} отзывов</div>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {dist.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px] font-semibold text-ink-2">
              <span className="w-2">{5 - i}</span>
              <span className="h-1 flex-1 rounded-full bg-mist">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${p}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
      {reviews.map((r) => (
        <div key={r.name} className="rounded-card bg-surface p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <Avatar initials={r.name.split(' ').map((x) => x[0]).join('')} size={40} />
            <div className="flex-1">
              <div className="text-[15px] font-bold tracking-[-0.01em] text-ink">{r.name}</div>
              <div className="text-[12px] text-ink-2">{r.date}</div>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} size={13} fill="#F4A259" color="#F4A259" />
              ))}
            </div>
          </div>
          <p className="mt-3 text-[15px] leading-[23px] text-ink">{r.text}</p>
        </div>
      ))}
    </div>
  )
}
