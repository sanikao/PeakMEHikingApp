import { useEffect, useRef } from 'react'
import { Bell, ChevronRight, Compass, Download, MapPin, Plus, ShieldAlert, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getMountain, groups, mountains } from '../data'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { GroupCard, PeakTile } from '../components/cards'
import { AIFab, Avatar, IconButton, Photo, RiskBadge, SectionHeader, WeatherIcon } from '../ui'

const HERO = 560

export default function Home() {
  const { t } = useLang()
  const { push, setTab, reportScroll, setHomeTone, barHidden } = useNav()
  const next = getMountain('uchitel')
  const img = useRef<HTMLImageElement>(null)
  const heroContent = useRef<HTMLDivElement>(null)
  const topBar = useRef<HTMLDivElement>(null)

  useEffect(() => setHomeTone('light'), [setHomeTone])

  const onScroll = (y: number) => {
    // subtle parallax + fade for the hero; frosted strip under the status bar once the photo is gone
    if (img.current) img.current.style.transform = `translate3d(0, ${Math.max(0, y) * 0.45}px, 0) scale(${1 + Math.max(0, -y) / 500})`
    if (heroContent.current) heroContent.current.style.opacity = String(Math.max(0, 1 - y / 320))
    const past = y > HERO - 90
    if (topBar.current) topBar.current.style.opacity = past ? '1' : '0'
    setHomeTone(past ? 'dark' : 'light')
    reportScroll(y)
  }

  const actions: { label: string; icon: LucideIcon; onClick: () => void }[] = [
    { label: t('qa.find'), icon: Compass, onClick: () => setTab('peaks') },
    { label: t('qa.ai'), icon: Sparkles, onClick: () => push({ name: 'placeholder', title: t('ai.helper'), icon: 'sparkles' }) },
    { label: t('qa.create'), icon: Plus, onClick: () => push({ name: 'placeholder', title: t('qa.create'), icon: 'plus' }) },
    { label: t('qa.offline'), icon: Download, onClick: () => push({ name: 'placeholder', title: t('qa.offline'), icon: 'download' }) },
  ]

  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto" onScroll={(e) => onScroll(e.currentTarget.scrollTop)}>
        {/* immersive hero: upcoming trip */}
        <Photo src={next.photo} imgRef={img} className="bg-night" strength="lg" imgClassName="animate-[kenBurns_1.6s_ease-out]">
          <div style={{ height: HERO }} />
          <div ref={heroContent} className="absolute inset-0 flex flex-col px-5 pt-[59px] pb-[60px] text-white">
            <header className="flex items-center gap-3">
              <Avatar initials="АТ" size={44} color="rgba(255,255,255,0.18)" />
              <div className="min-w-0 flex-1">
                <h1 className="text-[22px] leading-7 font-bold tracking-[-0.02em]">{t('home.greeting')}</h1>
                <p className="text-[13px] font-medium text-white/75">{t('home.sub')}</p>
              </div>
              <IconButton icon={Bell} label="Уведомления" variant="glass" badge onClick={() => push({ name: 'placeholder', title: 'Уведомления', icon: 'bell' })} />
            </header>

            {/* Apple Weather–style widget */}
            <button onClick={() => push({ name: 'mountain', id: 'aksai' })} className="mt-7 w-fit text-left">
              <div className="flex items-center gap-1.5 text-[15px] font-semibold">
                <MapPin size={15} /> Ала-Арча
              </div>
              <div className="flex items-start">
                <span className="text-[88px] leading-[92px] font-extralight tracking-[-0.05em]">+12°</span>
                <WeatherIcon icon="sun" size={26} className="mt-5 ml-2" />
              </div>
              <div className="text-[14px] font-medium text-white/80">Солнечно · ветер 5 м/с</div>
            </button>

            {/* upcoming hike */}
            <button onClick={() => push({ name: 'mountain', id: next.id })} className="mt-auto text-left">
              <div className="text-[12px] font-bold tracking-[0.14em] text-white/70 uppercase">{t('home.upcoming')}</div>
              <div className="mt-1.5 flex items-end justify-between gap-3">
                <h2 className="text-display">{next.name}</h2>
                <ChevronRight size={28} className="mb-1 shrink-0 text-white/80" />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <RiskBadge risk={next.risk} size="sm" variant="glass" />
                <span className="text-[14px] font-semibold text-white/90">Сб, 21 июня · через 3 дня</span>
                <span className="ml-auto flex -space-x-2">
                  {['ЭК', 'ТА', 'МР'].map((a) => (
                    <Avatar key={a} initials={a} size={28} ring />
                  ))}
                </span>
              </div>
            </button>
          </div>
        </Photo>

        {/* content sheet */}
        <div className="relative -mt-7 rounded-t-[28px] bg-bg pt-7 pb-[180px]">
          <section className="grid grid-cols-4 gap-2 px-5">
            {actions.map((a) => (
              <button key={a.label} onClick={a.onClick} className="press flex flex-col items-center gap-2.5">
                <span className="grid size-[60px] place-items-center rounded-full bg-mist text-night">
                  <a.icon size={24} />
                </span>
                <span className="text-center text-[12px] leading-4 font-semibold text-ink">{a.label}</span>
              </button>
            ))}
          </section>

          <section className="pt-10">
            <SectionHeader title={t('home.popular')} action={t('btn.all')} onAction={() => setTab('peaks')} />
            <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pt-3 pb-4">
              {['lenin', 'alakul', 'korea', 'khan', 'aksai'].map((id) => (
                <PeakTile key={id} m={mountains.find((m) => m.id === id)!} />
              ))}
            </div>
          </section>

          <section className="pt-6">
            <SectionHeader title={t('home.groups')} action={t('btn.all')} onAction={() => setTab('groups')} />
            <div className="flex flex-col gap-4 px-5 pt-3">
              {groups.map((g) => (
                <GroupCard key={g.id} g={g} />
              ))}
            </div>
          </section>

          <section className="px-5 pt-10">
            <div className="bg-sunrise-soft rounded-card p-5">
              <div className="flex items-center gap-2.5">
                <ShieldAlert size={22} className="text-[#C2621F]" />
                <h3 className="text-[16px] font-bold tracking-[-0.01em] text-ink">{t('home.tip')}</h3>
              </div>
              <p className="mt-3 text-[16px] leading-[24px] text-ink">
                Выходите на маршрут до рассвета. После полудня в Ала-Арче чаще собираются грозы, а на ледниках растёт риск камнепадов.
              </p>
              <button
                onClick={() => push({ name: 'placeholder', title: 'Безопасность в горах', icon: 'shield' })}
                className="mt-2 -ml-1 flex h-11 items-center gap-0.5 px-1 text-[14px] font-bold text-[#A4521A]"
              >
                Все советы гида <ChevronRight size={16} />
              </button>
            </div>
          </section>
        </div>
      </div>

      <div ref={topBar} className="glass-light pointer-events-none absolute inset-x-0 top-0 z-20 h-[47px] opacity-0 transition-opacity duration-300" />
      <AIFab bottom={106} hidden={barHidden} onClick={() => push({ name: 'placeholder', title: t('ai.helper'), icon: 'sparkles' })} />
    </div>
  )
}
