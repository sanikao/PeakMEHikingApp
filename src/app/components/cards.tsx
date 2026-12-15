import { Bookmark, Clock, MapPin, Star } from 'lucide-react'
import type { Group, Mountain } from '../data'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { Avatar, Button, DifficultyBadge, IconButton, Photo, RiskBadge } from '../ui'

export const fmtHeight = (h: number) => String(h)

/** Tall 4:5 magazine-style catalog card. */
export function MountainCard({ m }: { m: Mountain }) {
  const { push, saved, toggleSaved } = useNav()
  return (
    <div role="button" tabIndex={0} onClick={() => push({ name: 'mountain', id: m.id })} className="press overflow-hidden rounded-card shadow-soft">
      <Photo src={m.photo} className="aspect-[4/5]" strength="md" imgClassName="transition-transform duration-700 hover:scale-[1.03]">
        <div className="absolute inset-x-4 top-4 flex items-start justify-between">
          <RiskBadge risk={m.risk} size="sm" variant="glass" />
          <div onClick={(e) => e.stopPropagation()}>
            <IconButton icon={Bookmark} label="Сохранить" variant="glass" active={saved.has(m.id)} onClick={() => toggleSaved(m.id)} />
          </div>
        </div>
        <div className="absolute inset-x-5 bottom-5 text-white">
          <div className="flex items-center gap-1 text-[13px] font-medium text-white/75">
            <MapPin size={14} /> {m.region} обл. · {m.area}
          </div>
          <h3 className="mt-1 text-[30px] leading-[34px] font-bold tracking-[-0.03em]">{m.name}</h3>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="flex items-baseline gap-1">
              <span className="text-[34px] leading-none font-semibold tracking-[-0.03em]">{fmtHeight(m.height)}</span>
              <span className="text-[14px] font-medium text-white/70">м</span>
            </div>
            <div className="flex items-center gap-3 pb-1 text-[13px] font-semibold text-white/90">
              <span className="flex items-center gap-1">
                <Clock size={14} /> {m.duration}
              </span>
              <span className="flex items-center gap-1">
                <Star size={14} fill="#F4A259" color="#F4A259" /> {m.rating}
              </span>
            </div>
          </div>
          <div className="mt-3">
            <DifficultyBadge difficulty={m.difficulty} tone="glass" />
          </div>
        </div>
      </Photo>
    </div>
  )
}

/** Portrait 3:4 card for horizontal carousels. */
export function PeakTile({ m }: { m: Mountain }) {
  const { push } = useNav()
  return (
    <button onClick={() => push({ name: 'mountain', id: m.id })} className="press w-[220px] shrink-0 snap-start text-left">
      <Photo src={m.photo} className="aspect-[3/4] rounded-card shadow-soft" strength="md">
        <div className="absolute left-3.5 top-3.5">
          <RiskBadge risk={m.risk} size="sm" prefix={false} variant="glass" />
        </div>
        <div className="absolute inset-x-4 bottom-4 text-white">
          <div className="text-[20px] leading-6 font-bold tracking-[-0.02em]">{m.name}</div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[24px] leading-none font-semibold tracking-[-0.03em]">{fmtHeight(m.height)}</span>
            <span className="text-[12px] font-medium text-white/70">м</span>
            <span className="ml-auto">
              <DifficultyBadge difficulty={m.difficulty} tone="glass" />
            </span>
          </div>
        </div>
      </Photo>
    </button>
  )
}

export function GroupCard({ g }: { g: Group }) {
  const { push } = useNav()
  const { t } = useLang()
  const few = g.seatsLeft <= 2
  const open = () => push({ name: 'placeholder', title: g.title, icon: 'users' })
  return (
    <div className="press overflow-hidden rounded-card bg-surface shadow-soft">
      <button onClick={open} className="block w-full text-left">
        <Photo src={g.photo} className="h-[168px]" strength="sm">
          <div className="absolute left-4 top-4 rounded-full bg-black/30 px-3 py-1.5 text-[12px] font-bold text-white ring-1 ring-white/20 backdrop-blur-xl">{g.date}</div>
          <div
            className="absolute right-4 top-4 rounded-full px-3 py-1.5 text-[12px] font-bold"
            style={{ background: few ? '#F4A259' : 'rgba(255,255,255,0.9)', color: '#111814' }}
          >
            {g.seatsLeft === 1 ? 'Осталось 1 место' : `Осталось ${g.seatsLeft} места`}
          </div>
          <div className="absolute bottom-3 left-4 flex -space-x-2">
            {g.members.slice(0, 4).map((a) => (
              <Avatar key={a} initials={a} size={28} ring />
            ))}
          </div>
        </Photo>
        <div className="px-5 pt-4">
          <h3 className="text-[18px] leading-6 font-bold tracking-[-0.02em] text-ink">{g.title}</h3>
          <div className="mt-1 text-[13px] text-ink-2">
            {g.organizer} {g.guide && '· сертифицированный гид'}
          </div>
        </div>
      </button>
      <div className="flex items-center justify-between px-5 pt-4 pb-5">
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-[22px] leading-none font-semibold tracking-[-0.03em] text-ink">{g.price ? g.price.toLocaleString('ru-RU') : 'Бесплатно'}</span>
            {!!g.price && <span className="text-[13px] font-medium text-ink-2">сом</span>}
          </div>
          <div className="mt-1 text-[12px] text-ink-2">{g.price ? 'транспорт и гид включены' : 'складчина на бензин'}</div>
        </div>
        <Button size="sm" variant="secondary" onClick={open}>
          {t('btn.join')}
        </Button>
      </div>
    </div>
  )
}
