import { useEffect, useState } from 'react'
import { Bell, ChevronRight, Compass, Download, Droplets, MapPin, Plus, ShieldAlert, Snowflake, Sparkles, Wind } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ME, countdown, fmtDate, getMountain, mountains, plural } from '../data'
import { useTrips } from '../trips'
import { useAuth } from '../auth'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { GroupCard, PeakTile } from '../components/cards'
import ReturnCheck from '../components/ReturnCheck'
import { ABOVE_TAB_BAR, TAB_SCREEN_PADDING, bottomOffset } from '../components/TabBar'
import { AIFab, Avatar, IconButton, RiskBadge, SectionHeader, WeatherIcon, cx } from '../ui'

export default function Home() {
  const { t } = useLang()
  const { push, setTab, reportScroll, setHomeTone, barHidden } = useNav()
  const { upcoming, getGroup, members, allGroups, status } = useTrips()
  const { firstName, initials } = useAuth()
  // nearest trip the user planned or joined; none for a new account
  const trip = upcoming[0]
  const next = trip ? getMountain(trip.mountainId) : null
  const tripMeta = trip && next ? `${fmtDate(trip.dateISO)} · ${trip.mode === 'group' ? 'в группе' : 'личный'} · ${next.height} м` : ''
  const tripCountdown = trip ? countdown(trip.dateISO) : ''
  const tripGroup = trip?.groupId ? getGroup(trip.groupId) : undefined
  const tripAvatars = tripGroup ? members(tripGroup).slice(0, 3) : [ME]
  const more = Math.max(0, upcoming.length - 1)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => setHomeTone('dark'), [setHomeTone])

  const actions: { label: string; icon: LucideIcon; onClick: () => void }[] = [
    { label: t('qa.find'), icon: Compass, onClick: () => setTab('peaks') },
    { label: t('qa.ai'), icon: Sparkles, onClick: () => push({ name: 'ai', mountainId: trip?.mountainId }) },
    { label: t('qa.create'), icon: Plus, onClick: () => push({ name: 'plan' }) },
    { label: t('qa.offline'), icon: Download, onClick: () => push({ name: 'placeholder', title: t('qa.offline'), icon: 'download' }) },
  ]

  return (
    <div className="absolute inset-0 bg-bg">
      <div
        className="no-scrollbar absolute inset-0 overflow-y-auto"
        style={{ paddingBottom: bottomOffset(TAB_SCREEN_PADDING) }}
        onScroll={(e) => {
          const y = e.currentTarget.scrollTop
          setScrolled(y > 24)
          reportScroll(y)
        }}
      >
        <header className="flex items-center gap-3 px-5 pt-[calc(var(--top-inset)_+_16px)]">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-title text-ink">{firstName ? `${t('home.greeting')}, ${firstName}!` : `${t('home.greeting')}!`}</h1>
            <p className="mt-0.5 text-[15px] text-ink-2">{t('home.sub')}</p>
          </div>
          <IconButton icon={Bell} label="Уведомления" variant="outline" badge onClick={() => push({ name: 'placeholder', title: 'Уведомления', icon: 'bell' })} />
          <button aria-label={t('nav.profile')} onClick={() => setTab('profile')} className="press shrink-0 rounded-full">
            <Avatar initials={initials} size={44} color="#2F6B4F" />
          </button>
        </header>

        <ReturnCheck />

        {/* weather */}
        <section className="px-5 pt-6">
          <button onClick={() => push({ name: 'mountain', id: 'aksai' })} className="press w-full rounded-card border border-hair bg-surface p-5 text-left">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[14px] font-medium text-ink-2">
                <MapPin size={15} /> Ала-Арча · 2150 м
              </span>
              <RiskBadge risk="low" size="sm" />
            </div>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[48px] leading-[52px] font-light tracking-[-0.04em] text-ink">+12°</span>
                  <WeatherIcon icon="sun" size={26} />
                </div>
                <div className="text-[15px] text-ink-2">Солнечно, к вечеру облака</div>
              </div>
              <div className="flex flex-col gap-1.5 pb-0.5 text-[13px] text-ink">
                <span className="flex items-center gap-1.5"><Wind size={15} className="text-ink-2" /> 5 м/с</span>
                <span className="flex items-center gap-1.5"><Droplets size={15} className="text-ink-2" /> 10%</span>
                <span className="flex items-center gap-1.5"><Snowflake size={15} className="text-ink-2" /> 0° на 3900 м</span>
              </div>
            </div>
          </button>
        </section>

        {/* upcoming hike — the one large photo on this screen */}
        <section className="pt-9">
          <SectionHeader title={t('home.upcoming')} />
          <div className="px-5 pt-3">
            {!trip || !next ? (
              <div className="rounded-card border border-hair bg-surface p-5">
                <div className="text-[17px] font-semibold text-ink">Пока нет запланированных походов</div>
                <p className="mt-1 text-[14px] leading-[20px] text-ink-2">Выберите вершину и дату или присоединитесь к группе.</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => push({ name: 'plan' })} className="press h-11 flex-1 rounded-full bg-primary px-4 text-[14px] font-bold text-white">
                    {t('btn.plan')}
                  </button>
                  <button onClick={() => setTab('groups')} className="press h-11 flex-1 rounded-full bg-fill px-4 text-[14px] font-bold text-ink">
                    {t('btn.findGroup')}
                  </button>
                </div>
              </div>
            ) : (
            <button onClick={() => push(trip.groupId ? { name: 'group', id: trip.groupId } : { name: 'mountain', id: next.id })} className="press w-full text-left">
              <div className="relative h-[200px] overflow-hidden rounded-card bg-fill">
                <img src={next.photo} alt="" className="absolute inset-0 size-full object-cover" />
                <div className="absolute left-3 top-3">
                  <RiskBadge risk={next.risk} size="sm" variant="glass" />
                </div>
                <div className="absolute right-3 top-3 rounded-full bg-black/35 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">{tripCountdown}</div>
              </div>
              <div className="flex items-center gap-3 px-1 pt-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[17px] font-semibold text-ink">{next.name}</div>
                  <div className="mt-0.5 text-[14px] text-ink-2">{tripMeta}</div>
                </div>
                <div className="flex -space-x-2">
                  {tripAvatars.map((a, i) => (
                    <Avatar key={`${a}${i}`} initials={a === ME ? initials : a} size={28} ring />
                  ))}
                </div>
              </div>
            </button>
            )}
            {more > 0 && (
              <p className="px-1 pt-2 text-[13px] text-ink-2">
                Ещё {more} {plural(more, 'поход', 'похода', 'походов')} в планах
              </p>
            )}
          </div>
        </section>

        {/* quick actions */}
        <section className="grid grid-cols-4 gap-2 px-5 pt-9">
          {actions.map((a) => (
            <button key={a.label} onClick={a.onClick} className="press flex flex-col items-center gap-2">
              <span className="grid size-14 place-items-center rounded-full bg-fill text-ink">
                <a.icon size={22} />
              </span>
              <span className="text-center text-[12px] leading-4 font-medium text-ink">{a.label}</span>
            </button>
          ))}
        </section>

        <section className="pt-10">
          <SectionHeader title={t('home.popular')} action={t('btn.all')} onAction={() => setTab('peaks')} />
          <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pt-3">
            {['lenin', 'alakul', 'korea', 'khan', 'aksai'].map((id) => (
              <PeakTile key={id} m={mountains.find((m) => m.id === id)!} />
            ))}
          </div>
        </section>

        <section className="pt-10">
          <SectionHeader title={t('home.groups')} action={t('btn.all')} onAction={() => setTab('groups')} />
          <div className="flex flex-col gap-3 px-5 pt-3">
            {allGroups.slice(0, 3).map((g) => (
              <GroupCard key={g.id} g={g} />
            ))}
            {status !== 'ready' && !allGroups.length && (
              <p className="py-4 text-center text-[14px] text-ink-2">{status === 'loading' ? 'Загрузка групп…' : 'Не удалось загрузить группы. Проверьте интернет.'}</p>
            )}
          </div>
        </section>

        <section className="px-5 pt-10">
          <div className="rounded-card border border-hair bg-surface p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-[#FDF1E4] text-[#B25E1E] dark:bg-[#3A2A1C] dark:text-[#F0B47E]">
                <ShieldAlert size={18} />
              </span>
              <h3 className="text-section text-ink">{t('home.tip')}</h3>
            </div>
            <p className="mt-3 text-[15px] leading-[23px] text-ink">
              Выходите на маршрут до рассвета. После полудня в Ала-Арче чаще собираются грозы, а на ледниках растёт риск камнепадов.
            </p>
            <button
              onClick={() => push({ name: 'placeholder', title: 'Безопасность в горах', icon: 'shield' })}
              className="mt-1 -ml-1 flex h-11 items-center gap-0.5 px-1 text-[14px] font-semibold text-primary"
            >
              Все советы гида <ChevronRight size={16} />
            </button>
          </div>
        </section>
      </div>

      <div className={cx('pointer-events-none absolute inset-x-0 top-0 z-20 h-[47px] bg-bg transition-shadow duration-300', scrolled && 'shadow-[0_1px_0_var(--color-hair)]')} />
      <AIFab bottom={bottomOffset(ABOVE_TAB_BAR)} hidden={barHidden} expanded={!scrolled} onClick={() => push({ name: 'ai', mountainId: trip?.mountainId })} />
    </div>
  )
}
