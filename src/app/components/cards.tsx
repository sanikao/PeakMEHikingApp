import { Bookmark, Clock, MapPin, Mountain as MountainIcon, Star } from 'lucide-react'
import type { Group, Mountain } from '../data'
import { getMountain } from '../data'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { Avatar, Button, DifficultyBadge, IconButton, Photo, RiskBadge } from '../ui'

/** Full-width catalog card. */
export function MountainCard({ m }: { m: Mountain }) {
  const { push, saved, toggleSaved } = useNav()
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => push({ name: 'mountain', id: m.id })}
      className="overflow-hidden rounded-card bg-surface shadow-card transition-transform active:scale-[0.99]"
    >
      <Photo src={m.photo} className="h-[176px]" strength="sm">
        <div className="absolute left-3 top-3">
          <RiskBadge risk={m.risk} size="sm" />
        </div>
        <div className="absolute right-2 top-2" onClick={(e) => e.stopPropagation()}>
          <IconButton icon={Bookmark} label="Сохранить" variant="glass" active={saved.has(m.id)} onClick={() => toggleSaved(m.id)} />
        </div>
        <div className="absolute bottom-3 left-3">
          <DifficultyBadge difficulty={m.difficulty} tone="glass" />
        </div>
      </Photo>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[18px] leading-6 font-bold text-ink">{m.name}</h3>
          <span className="flex shrink-0 items-center gap-1 text-[14px] font-bold text-ink">
            <Star size={15} fill="#F2A541" color="#F2A541" />
            {m.rating}
            <span className="font-medium text-ink-2">({m.reviews})</span>
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1 text-caption text-ink-2">
          <MapPin size={14} /> {m.region} обл. · {m.area}
        </div>
        <div className="mt-3 flex items-center gap-4 text-[14px] font-semibold text-ink">
          <span className="flex items-center gap-1.5">
            <MountainIcon size={16} className="text-primary" /> {m.height.toLocaleString('ru-RU')} м
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={16} className="text-primary" /> {m.duration}
          </span>
        </div>
      </div>
    </div>
  )
}

/** Portrait card for horizontal carousels. */
export function PeakTile({ m }: { m: Mountain }) {
  const { push } = useNav()
  return (
    <button onClick={() => push({ name: 'mountain', id: m.id })} className="w-[200px] shrink-0 snap-start text-left active:scale-[0.98] transition-transform">
      <Photo src={m.photo} className="h-[256px] rounded-card" strength="md">
        <div className="absolute left-3 top-3">
          <RiskBadge risk={m.risk} size="sm" prefix={false} />
        </div>
        <div className="absolute inset-x-3 bottom-3 text-white">
          <DifficultyBadge difficulty={m.difficulty} tone="glass" />
          <div className="mt-2 text-[17px] leading-[22px] font-bold">{m.name}</div>
          <div className="mt-0.5 text-caption font-medium text-white/85">
            {m.height.toLocaleString('ru-RU')} м · {m.region}
          </div>
        </div>
      </Photo>
    </button>
  )
}

export function GroupCard({ g }: { g: Group }) {
  const { push } = useNav()
  const { t } = useLang()
  const m = getMountain(g.mountainId)
  const few = g.seatsLeft <= 2
  return (
    <div className="rounded-card bg-surface p-3 shadow-card">
      <button className="flex w-full gap-3 text-left" onClick={() => push({ name: 'placeholder', title: g.title, icon: 'users' })}>
        <img src={m.photo} alt="" className="size-[76px] shrink-0 rounded-control object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] leading-5 font-bold text-ink">{g.title}</h3>
          </div>
          <div className="mt-1 text-caption text-ink-2">
            {g.date} · {g.organizer.split(' ')[0]} {g.guide && '· гид'}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex -space-x-1.5">
              {g.members.slice(0, 4).map((a) => (
                <Avatar key={a} initials={a} size={24} ring />
              ))}
            </div>
            <span className="text-caption font-bold" style={{ color: few ? '#B86E0E' : '#2E7D4F' }}>
              {g.seatsLeft === 1 ? 'Осталось 1 место' : `Осталось ${g.seatsLeft} места`}
            </span>
          </div>
        </div>
      </button>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <div>
          <div className="text-[16px] font-extrabold text-ink">{g.price ? `${g.price.toLocaleString('ru-RU')} сом` : 'Бесплатно'}</div>
          <div className="text-[12px] text-ink-2">{g.price ? 'транспорт и гид включены' : 'складчина на бензин'}</div>
        </div>
        <Button size="sm" variant="secondary" onClick={() => push({ name: 'placeholder', title: g.title, icon: 'users' })}>
          {t('btn.join')}
        </Button>
      </div>
    </div>
  )
}
