import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  IdCard,
  MapPin,
  Phone,
  Route as RouteIcon,
  Share2,
  Signal,
  Snowflake,
  Sparkles,
  Star,
  Sunrise,
  Tent,
  TrendingUp,
  Wind,
} from 'lucide-react'
import { getMountain, reviews, weekWeather, type Mountain, type RouteInfo } from '../data'
import { useLang, type TKey } from '../i18n'
import { useNav } from '../nav'
import { AIFab, Avatar, Button, DifficultyBadge, ElevationProfile, IconButton, Photo, RiskBadge, WeatherIcon, cx, riskColor } from '../ui'

type DTab = 'overview' | 'routes' | 'weather' | 'reviews'

export default function MountainDetail({ id }: { id: string }) {
  const m = getMountain(id)
  const { t } = useLang()
  const { back, push, setStatusTone, saved, toggleSaved } = useNav()
  const [tab, setTab] = useState<DTab>('overview')
  const [day, setDay] = useState(0)
  const [compact, setCompact] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => setStatusTone(compact ? 'dark' : 'light'), [compact, setStatusTone])

  const goTab = (k: DTab) => {
    setTab(k)
    const el = scroller.current
    if (el && el.scrollTop > 420) el.scrollTo({ top: 420, behavior: 'smooth' })
  }

  const openAI = () => push({ name: 'placeholder', title: t('btn.assess'), icon: 'sparkles' })

  const stats = [
    { label: t('f.height'), value: `${m.height.toLocaleString('ru-RU')} м` },
    { label: t('f.difficulty'), value: t(`d.${m.difficulty}` as TKey) },
    { label: t('f.duration'), value: m.duration },
    { label: t('f.gain'), value: `${m.gain.toLocaleString('ru-RU')} м` },
  ]

  return (
    <div className="absolute inset-0 bg-bg">
      <div ref={scroller} onScroll={(e) => setCompact(e.currentTarget.scrollTop > 300)} className="no-scrollbar absolute inset-0 overflow-y-auto pb-[200px]">
        {/* hero */}
        <Photo src={m.photo} className="h-[400px]" strength="lg">
          <div className="absolute inset-x-4 bottom-12 text-white">
            <RiskBadge risk={m.risk} />
            <h1 className="mt-3 text-[30px] leading-9 font-extrabold tracking-tight">{m.name}</h1>
            <div className="mt-1 flex items-center gap-1.5 text-[15px] font-medium text-white/90">
              <MapPin size={16} /> {m.region} обл. · {m.area}
              <span className="mx-1 text-white/50">·</span>
              <Star size={14} fill="#F2A541" color="#F2A541" /> {m.rating}
            </div>
          </div>
        </Photo>

        {/* stats */}
        <div className="relative -mt-8 px-4">
          <div className="grid grid-cols-4 rounded-card bg-surface py-3.5 shadow-card">
            {stats.map((s, i) => (
              <div key={s.label} className={cx('px-2 text-center', i > 0 && 'border-l border-line')}>
                <div className="text-[15px] leading-5 font-extrabold text-ink">{s.value}</div>
                <div className="mt-0.5 text-[11px] leading-[14px] font-semibold text-ink-2">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* safety warning — always visible */}
        {m.warning && (
          <div className="px-4 pt-3">
            <div className="flex gap-3 rounded-card border p-3.5" style={{ borderColor: `${riskColor[m.risk]}66`, background: `${riskColor[m.risk]}1A` }}>
              <AlertTriangle size={20} className="mt-0.5 shrink-0" style={{ color: m.risk === 'moderate' ? '#9A7A10' : riskColor[m.risk] }} />
              <p className="text-[14px] leading-5 font-semibold text-ink">{m.warning}</p>
            </div>
          </div>
        )}

        {/* tabs */}
        <div className="sticky top-[99px] z-20 mt-4 bg-bg/95 px-4 backdrop-blur">
          <div className="flex border-b border-line" role="tablist">
            {(['overview', 'routes', 'weather', 'reviews'] as DTab[]).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => goTab(k)}
                className={cx('relative h-12 flex-1 text-[14px] font-bold transition-colors', tab === k ? 'text-primary-dark' : 'text-ink-2')}
              >
                {t(`tab.${k}` as TKey)}
                {tab === k && <span className="absolute inset-x-3 -bottom-px h-[3px] rounded-full bg-primary" />}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 px-4 pt-5">
          {tab === 'overview' && (
            <>
              <p className="text-[15px] leading-[23px] text-ink">{m.about}</p>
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
              {m.routes.map((r) => (
                <RouteCard key={r.name} r={r} />
              ))}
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

      {/* top controls */}
      <div
        className={cx(
          'absolute inset-x-0 top-0 z-30 flex h-[99px] items-end gap-2 px-3 pb-1.5 transition-colors duration-200',
          compact ? 'border-b border-line bg-surface/95 backdrop-blur' : 'bg-transparent',
        )}
      >
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant={compact ? 'plain' : 'glass'} onClick={back} />
        <div className={cx('min-w-0 flex-1 truncate text-center text-[17px] font-bold text-ink transition-opacity', compact ? 'opacity-100' : 'opacity-0')}>
          {m.name}
        </div>
        <IconButton icon={Share2} label="Поделиться" variant={compact ? 'plain' : 'glass'} />
        <IconButton icon={Bookmark} label="Сохранить" variant={compact ? 'plain' : 'glass'} active={saved.has(m.id)} onClick={() => toggleSaved(m.id)} />
      </div>

      <AIFab bottom={118} onClick={() => push({ name: 'placeholder', title: t('ai.helper'), icon: 'sparkles' })} />

      {/* sticky actions */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-surface/95 px-4 pt-3 pb-[34px] backdrop-blur">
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
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[18px] font-bold text-ink">{title}</h2>
        {action && (
          <button onClick={onAction} className="-mr-2 h-10 px-2 text-[14px] font-bold text-primary">
            {action}
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

function WeatherPreview({ day, setDay }: { day: number; setDay: (n: number) => void }) {
  const w = weekWeather[day]
  const bad = w.risk === 'high' || w.risk === 'danger'
  return (
    <Section title="Погода на дату">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
        {weekWeather.map((d, i) => (
          <button
            key={d.date}
            onClick={() => setDay(i)}
            className={cx(
              'flex w-[54px] shrink-0 flex-col items-center gap-1 rounded-control border py-2 transition-colors',
              i === day ? 'border-primary-dark bg-primary-dark text-white' : 'border-line bg-surface text-ink',
            )}
          >
            <span className={cx('text-[12px] font-semibold', i === day ? 'text-white/80' : 'text-ink-2')}>{d.day}</span>
            <span className="text-[16px] font-extrabold">{d.date}</span>
            <span className="size-1.5 rounded-full" style={{ background: riskColor[d.risk] }} />
          </button>
        ))}
      </div>
      <div className="rounded-card bg-surface p-4 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-card bg-bg">
            <WeatherIcon icon={w.icon} size={30} className="text-ink-2" />
          </span>
          <div className="flex-1">
            <div className="text-[13px] font-semibold text-ink-2">{w.day}, {w.date} июня</div>
            <div className="flex items-baseline gap-2">
              <span className="text-[28px] leading-8 font-extrabold text-ink">+{w.baseT}°</span>
              <span className="text-[15px] font-semibold text-ink-2">вершина {w.summitT}°</span>
            </div>
          </div>
          <RiskBadge risk={w.risk} size="sm" prefix={false} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            [Wind, 'Ветер', `${w.wind} м/с`],
            [Droplets, 'Осадки', `${w.precip}%`],
            [Snowflake, 'Нулевая изотерма', `${w.freezing} м`],
            [Sunrise, 'Окно восхождения', w.window],
          ].map(([Icon, l, v]) => {
            const I = Icon as typeof Wind
            const isWindow = l === 'Окно восхождения'
            return (
              <div key={l as string} className="rounded-control bg-bg p-3">
                <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-2">
                  <I size={14} /> {l as string}
                </div>
                <div className={cx('mt-1 text-[15px] font-extrabold', isWindow && bad ? 'text-risk-danger' : 'text-ink')}>{v as string}</div>
              </div>
            )
          })}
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
      <div className="rounded-card bg-surface px-4 shadow-card">
        {weekWeather.map((d, i) => (
          <button key={d.date} onClick={() => setDay(i)} className={cx('flex h-14 w-full items-center gap-3 text-left', i > 0 && 'border-t border-line')}>
            <span className={cx('w-12 text-[15px] font-bold', i === day ? 'text-primary' : 'text-ink')}>{d.day} {d.date}</span>
            <WeatherIcon icon={d.icon} size={22} className="text-ink-2" />
            <span className="w-9 text-right text-[14px] font-semibold text-ink-2">{d.summitT}°</span>
            <span className="relative h-1.5 flex-1 rounded-full bg-bg">
              <span
                className="absolute inset-y-0 rounded-full"
                style={{
                  left: `${((d.summitT - min) / (max - min)) * 100}%`,
                  right: `${100 - ((d.baseT - min) / (max - min)) * 100}%`,
                  background: 'linear-gradient(90deg,#7FB8D6,#F2A541)',
                }}
              />
            </span>
            <span className="w-9 text-[14px] font-bold text-ink">+{d.baseT}°</span>
            <span className="size-2.5 rounded-full" style={{ background: riskColor[d.risk] }} />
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
    <button
      onClick={onClick}
      className="relative overflow-hidden rounded-card p-4 text-left text-white shadow-float"
      style={{ background: 'linear-gradient(140deg, #2E7D4F 0%, #14402B 70%)' }}
    >
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-accent/20 blur-2xl" />
      <div className="relative flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-control bg-accent text-primary-dark">
          <Sparkles size={22} strokeWidth={2.2} />
        </span>
        <div className="flex-1">
          <div className="text-[18px] leading-6 font-bold">{t('btn.assess')}</div>
          <div className="text-caption text-white/80">Персональный анализ за 10 секунд</div>
        </div>
        <ChevronRight size={22} className="text-white/70" />
      </div>
      <p className="relative mt-3 text-[14px] leading-5 text-white/90">
        Учтём прогноз на {w.day.toLowerCase()}, {w.date} июня, высоту {m.height.toLocaleString('ru-RU')} м, сложность маршрута и ваш опыт.
      </p>
      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {['Погода', 'Высота', 'Маршрут', 'Ваш опыт'].map((x) => (
          <span key={x} className="rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-bold">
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
    <button onClick={() => push({ name: 'placeholder', title: r.name, icon: 'calendar' })} className="w-full rounded-card bg-surface p-4 text-left shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-control bg-tint text-primary">
            <RouteIcon size={18} />
          </span>
          <h3 className="text-[16px] leading-5 font-bold text-ink">{r.name}</h3>
        </div>
        <DifficultyBadge difficulty={r.difficulty} />
      </div>
      <div className="relative mt-3">
        <ElevationProfile points={r.profile} className="h-14 w-full" />
        <div className="mt-1 flex justify-between text-[11px] font-semibold text-ink-2">
          <span>{r.profile[0]} м</span>
          <span>{Math.max(...r.profile)} м</span>
        </div>
      </div>
      <div className="mt-3 flex gap-4 text-[14px] font-bold text-ink">
        <span className="flex items-center gap-1.5"><ArrowUpRight size={16} className="text-primary" />{r.distanceKm} км</span>
        <span className="flex items-center gap-1.5"><Clock size={16} className="text-primary" />{r.time}</span>
        <span className="flex items-center gap-1.5"><TrendingUp size={16} className="text-primary" />+{r.gain} м</span>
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
      tag: m.permit ? { text: 'Нужен', bg: '#F2A541', fg: '#12201A' } : { text: 'Не нужен', bg: '#E6F2EA', fg: '#14402B' },
    },
    { icon: Tent, label: 'Ближайший альплагерь', value: m.camp },
    { icon: Signal, label: 'Сотовая связь', value: m.signal },
    { icon: Phone, label: 'Спасатели МЧС КР', value: '112 · горноспасательная служба' },
  ]
  return (
    <Section title="Перед выходом">
      <div className="rounded-card bg-surface px-4 shadow-card">
        {rows.map((r, i) => (
          <div key={r.label} className={cx('flex gap-3 py-3.5', i > 0 && 'border-t border-line')}>
            <span className="grid size-10 shrink-0 place-items-center rounded-control bg-bg text-primary-dark">
              <r.icon size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-caption font-semibold text-ink-2">{r.label}</span>
                {r.tag && (
                  <span className="rounded-full px-2.5 py-0.5 text-[12px] font-bold" style={{ background: r.tag.bg, color: r.tag.fg }}>
                    {r.tag.text}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[15px] leading-5 font-bold text-ink">{r.value}</div>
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
    <>
      <div className="flex gap-5 rounded-card bg-surface p-4 shadow-card">
        <div className="text-center">
          <div className="text-[44px] leading-[48px] font-extrabold text-ink">{m.rating}</div>
          <div className="flex justify-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={14} fill="#F2A541" color="#F2A541" />
            ))}
          </div>
          <div className="mt-1 text-[12px] font-semibold text-ink-2">{m.reviews} отзывов</div>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-1.5">
          {dist.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-[12px] font-bold text-ink-2">
              <span className="w-2">{5 - i}</span>
              <span className="h-1.5 flex-1 rounded-full bg-bg">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${p}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
      {reviews.map((r) => (
        <div key={r.name} className="rounded-card bg-surface p-4 shadow-card">
          <div className="flex items-center gap-3">
            <Avatar initials={r.name.split(' ').map((x) => x[0]).join('')} size={40} />
            <div className="flex-1">
              <div className="text-[15px] font-bold text-ink">{r.name}</div>
              <div className="text-[12px] text-ink-2">{r.date}</div>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} size={13} fill="#F2A541" color="#F2A541" />
              ))}
            </div>
          </div>
          <p className="mt-3 text-[15px] leading-[22px] text-ink">{r.text}</p>
        </div>
      ))}
    </>
  )
}
