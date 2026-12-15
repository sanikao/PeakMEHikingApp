import { Bell, Calendar, ChevronRight, Compass, Download, Droplets, MapPin, Plus, ShieldAlert, Snowflake, Sparkles, Wind } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getMountain, groups, mountains } from '../data'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { GroupCard, PeakTile } from '../components/cards'
import { AIFab, Avatar, IconButton, Photo, RiskBadge, SectionHeader, WeatherIcon } from '../ui'

export default function Home() {
  const { t } = useLang()
  const { push, setTab } = useNav()
  const next = getMountain('uchitel')

  const actions: { label: string; icon: LucideIcon; onClick: () => void }[] = [
    { label: t('qa.find'), icon: Compass, onClick: () => setTab('peaks') },
    { label: t('qa.ai'), icon: Sparkles, onClick: () => push({ name: 'placeholder', title: t('ai.helper'), icon: 'sparkles' }) },
    { label: t('qa.create'), icon: Plus, onClick: () => push({ name: 'placeholder', title: t('qa.create'), icon: 'plus' }) },
    { label: t('qa.offline'), icon: Download, onClick: () => push({ name: 'placeholder', title: t('qa.offline'), icon: 'download' }) },
  ]

  return (
    <div className="absolute inset-0">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto pb-[170px]">
        {/* header */}
        <header className="flex items-center gap-3 px-4 pt-[59px]">
          <Avatar initials="АТ" size={48} color="#14402B" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[24px] leading-[30px] font-bold text-ink">{t('home.greeting')}</h1>
            <p className="text-caption font-medium text-ink-2">{t('home.sub')}</p>
          </div>
          <IconButton icon={Bell} label="Уведомления" badge onClick={() => push({ name: 'placeholder', title: 'Уведомления', icon: 'bell' })} />
        </header>

        {/* weather widget */}
        <section className="px-4 pt-5">
          <button
            onClick={() => push({ name: 'mountain', id: 'aksai' })}
            className="relative w-full overflow-hidden rounded-card p-4 text-left text-white shadow-card"
            style={{ background: 'linear-gradient(155deg, #3A8F5E 0%, #1E5A3A 55%, #14402B 100%)' }}
          >
            <svg className="absolute inset-x-0 bottom-0 w-full opacity-25" viewBox="0 0 358 80" fill="none" aria-hidden>
              <path d="M0 80V50l40-25 30 18 50-38 40 30 35-20 45 32 55-30 63 38v25Z" fill="#0B2A1C" />
            </svg>
            <div className="relative flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[14px] font-bold">
                <MapPin size={16} /> Ала-Арча · 2150 м
              </span>
              <RiskBadge risk="low" size="sm" />
            </div>
            <div className="relative mt-2 flex items-end justify-between">
              <div>
                <div className="text-[64px] leading-[64px] font-light tracking-tight">+12°</div>
                <div className="mt-1 text-[14px] font-semibold text-white/90">Солнечно, к вечеру облака</div>
              </div>
              <div className="flex flex-col gap-1.5 pb-1 text-[13px] font-semibold">
                <span className="flex items-center gap-1.5"><Wind size={15} /> ветер 5 м/с</span>
                <span className="flex items-center gap-1.5"><Droplets size={15} /> осадки 10%</span>
                <span className="flex items-center gap-1.5"><Snowflake size={15} /> 0° на 3900 м</span>
              </div>
            </div>
            <div className="relative mt-4 grid grid-cols-5 rounded-control bg-black/20 px-1 py-2 backdrop-blur-sm">
              {(
                [
                  ['Сейчас', 'sun', 12],
                  ['12:00', 'sun', 15],
                  ['15:00', 'cloud-sun', 14],
                  ['18:00', 'cloud', 10],
                  ['21:00', 'cloud', 6],
                ] as const
              ).map(([h, ic, tmp]) => (
                <div key={h} className="flex flex-col items-center gap-1">
                  <span className="text-[12px] font-semibold text-white/80">{h}</span>
                  <WeatherIcon icon={ic} size={20} className="text-white" />
                  <span className="text-[14px] font-bold">+{tmp}°</span>
                </div>
              ))}
            </div>
          </button>
        </section>

        {/* upcoming hike */}
        <section className="pt-7">
          <SectionHeader title={t('home.upcoming')} />
          <div className="px-4 pt-2">
            <button onClick={() => push({ name: 'mountain', id: next.id })} className="w-full overflow-hidden rounded-card bg-surface text-left shadow-card">
              <Photo src={next.photo} className="h-[168px]" strength="md">
                <div className="absolute left-3 top-3">
                  <RiskBadge risk={next.risk} size="sm" />
                </div>
                <div className="absolute right-3 top-3 rounded-full bg-black/35 px-3 py-1 text-[12px] font-bold text-white backdrop-blur-md ring-1 ring-white/20">
                  через 3 дня
                </div>
                <div className="absolute inset-x-4 bottom-3 text-white">
                  <div className="text-[22px] leading-7 font-bold">{next.name}</div>
                  <div className="text-caption font-medium text-white/85">
                    {next.area} · {next.height.toLocaleString('ru-RU')} м · через хижину Рацека
                  </div>
                </div>
              </Photo>
              <div className="flex items-center gap-3 p-4">
                <div className="grid size-11 place-items-center rounded-control bg-tint text-primary">
                  <Calendar size={20} />
                </div>
                <div className="flex-1">
                  <div className="text-[15px] font-bold text-ink">Сб, 21 июня · выход 04:00</div>
                  <div className="mt-0.5 flex gap-1.5 text-caption text-ink-2">
                    {[['03', 'д'], ['14', 'ч'], ['26', 'мин']].map(([n, u]) => (
                      <span key={u} className="rounded-md bg-bg px-1.5 font-bold text-ink">
                        {n}
                        <span className="font-semibold text-ink-2"> {u}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex -space-x-2">
                  {['ЭК', 'ТА', 'МР'].map((a) => (
                    <Avatar key={a} initials={a} size={30} ring />
                  ))}
                  <span className="grid size-[30px] place-items-center rounded-full bg-tint text-[11px] font-bold text-primary-dark ring-2 ring-white">+2</span>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* quick actions */}
        <section className="grid grid-cols-4 gap-2 px-4 pt-6">
          {actions.map((a) => (
            <button key={a.label} onClick={a.onClick} className="flex flex-col items-center gap-2 rounded-card py-1 active:bg-tint/60">
              <span className="grid size-[56px] place-items-center rounded-card bg-surface text-primary shadow-card">
                <a.icon size={24} strokeWidth={2} />
              </span>
              <span className="text-center text-[12px] leading-4 font-bold text-ink">{a.label}</span>
            </button>
          ))}
        </section>

        {/* popular peaks */}
        <section className="pt-7">
          <SectionHeader title={t('home.popular')} action={t('btn.all')} onAction={() => setTab('peaks')} />
          <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-2 pb-1">
            {['lenin', 'alakul', 'korea', 'khan', 'aksai'].map((id) => (
              <PeakTile key={id} m={mountains.find((m) => m.id === id)!} />
            ))}
          </div>
        </section>

        {/* groups */}
        <section className="pt-7">
          <SectionHeader title={t('home.groups')} action={t('btn.all')} onAction={() => setTab('groups')} />
          <div className="flex flex-col gap-3 px-4 pt-2">
            {groups.map((g) => (
              <GroupCard key={g.id} g={g} />
            ))}
          </div>
        </section>

        {/* safety tip */}
        <section className="px-4 pt-7">
          <div className="rounded-card border border-accent/40 bg-[#FFF5E6] p-4">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-full bg-accent text-primary-dark">
                <ShieldAlert size={18} strokeWidth={2.2} />
              </span>
              <h3 className="text-[16px] font-bold text-ink">{t('home.tip')}</h3>
            </div>
            <p className="mt-3 text-[15px] leading-[22px] text-ink">
              Выходите на маршрут до рассвета. После полудня в Ала-Арче чаще собираются грозы, а на ледниках растёт риск камнепадов.
            </p>
            <button
              onClick={() => push({ name: 'placeholder', title: 'Безопасность в горах', icon: 'shield' })}
              className="mt-1 flex h-11 items-center gap-1 text-[14px] font-bold text-[#8A520A]"
            >
              Все советы гида <ChevronRight size={16} />
            </button>
          </div>
        </section>
      </div>

      <AIFab bottom={106} onClick={() => push({ name: 'placeholder', title: t('ai.helper'), icon: 'sparkles' })} />
    </div>
  )
}
