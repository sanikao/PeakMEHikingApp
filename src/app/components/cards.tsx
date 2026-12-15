import { Bookmark, Check, Clock, MapPin, Mountain as MountainIcon, Star } from 'lucide-react'
import { getMountain, type Group, type Mountain } from '../data'
import { useTrips } from '../trips'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { Avatar, Button, DifficultyBadge, IconButton, RiskBadge } from '../ui'

/** Catalog card: medium rounded photo, details on white below. */
export function MountainCard({ m }: { m: Mountain }) {
  const { push, saved, toggleSaved } = useNav()
  return (
    <div role="button" tabIndex={0} onClick={() => push({ name: 'mountain', id: m.id })} className="press">
      <div className="relative h-[200px] overflow-hidden rounded-card bg-fill">
        <img src={m.photo} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute left-3 top-3">
          <RiskBadge risk={m.risk} size="sm" variant="glass" />
        </div>
        <div className="absolute right-3 top-3" onClick={(e) => e.stopPropagation()}>
          <IconButton icon={Bookmark} label="Сохранить" variant="glass" size={40} active={saved.has(m.id)} onClick={() => toggleSaved(m.id)} />
        </div>
      </div>
      <div className="px-1 pt-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] leading-[22px] font-semibold text-ink">{m.name}</h3>
          <span className="flex shrink-0 items-center gap-1 text-[14px] font-semibold text-ink">
            <Star size={14} fill="currentColor" className="text-ink" />
            {m.rating}
            <span className="font-normal text-ink-2">({m.reviews})</span>
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-[14px] text-ink-2">
          <MapPin size={14} /> {m.region} обл. · {m.area}
        </div>
        <div className="mt-2.5 flex items-center gap-4 text-[14px] font-medium text-ink">
          <span className="flex items-center gap-1.5">
            <MountainIcon size={16} className="text-ink-2" /> {m.height} м
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={16} className="text-ink-2" /> {m.duration}
          </span>
          <DifficultyBadge difficulty={m.difficulty} />
        </div>
      </div>
    </div>
  )
}

/** Compact carousel tile. */
export function PeakTile({ m }: { m: Mountain }) {
  const { push } = useNav()
  return (
    <button onClick={() => push({ name: 'mountain', id: m.id })} className="press w-[164px] shrink-0 snap-start text-left">
      <div className="relative h-[124px] overflow-hidden rounded-[16px] bg-fill">
        <img src={m.photo} alt="" className="absolute inset-0 size-full object-cover" />
      </div>
      <div className="pt-2.5">
        <div className="truncate text-[15px] leading-5 font-semibold text-ink">{m.name}</div>
        <div className="mt-0.5 text-[13px] text-ink-2">
          {m.height} м · {m.region}
        </div>
        <div className="mt-2">
          <RiskBadge risk={m.risk} size="sm" prefix={false} />
        </div>
      </div>
    </button>
  )
}

export function GroupCard({ g }: { g: Group }) {
  const { push } = useNav()
  const { t } = useLang()
  const few = g.seatsLeft <= 2
  const open = () => push({ name: 'group', id: g.id })
  return (
    <div className="rounded-card border border-hair bg-surface p-4">
      <button onClick={open} className="flex w-full gap-3.5 text-left">
        <img src={g.photo} alt="" className="size-[72px] shrink-0 rounded-[14px] object-cover" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] leading-[21px] font-semibold text-ink">{g.title}</h3>
          <div className="mt-0.5 text-[13px] text-ink-2">
            {g.date} · {g.organizer.split(' ')[0]}
            {g.guide && ', гид'}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex -space-x-1.5">
              {g.members.slice(0, 4).map((a) => (
                <Avatar key={a} initials={a} size={22} ring />
              ))}
            </div>
            <span className={few ? 'text-[13px] font-semibold text-[#B25E1E] dark:text-[#F0B47E]' : 'text-[13px] font-medium text-ink-2'}>
              {g.seatsLeft === 1 ? 'Осталось 1 место' : `Осталось ${g.seatsLeft} места`}
            </span>
          </div>
        </div>
      </button>
      <div className="mt-4 flex items-center justify-between">
        <div>
          <div className="text-[16px] font-semibold text-ink">{g.price ? `${g.price.toLocaleString('ru-RU')} сом` : 'Бесплатно'}</div>
          <div className="text-[12px] text-ink-2">{g.price ? 'транспорт и гид включены' : 'складчина на бензин'}</div>
        </div>
        <Button size="sm" variant="secondary" onClick={open}>
          {t('btn.join')}
        </Button>
      </div>
    </div>
  )
}

/** Groups tab card: photo, date, peak, meeting point, participants and seats. */
export function GroupTile({ g }: { g: Group }) {
  const { push } = useNav()
  const { isJoined, seatsLeft, members } = useTrips()
  const m = getMountain(g.mountainId)
  const left = seatsLeft(g)
  const joined = isJoined(g.id)
  const people = members(g)
  return (
    <button onClick={() => push({ name: 'group', id: g.id })} className="press block w-full overflow-hidden rounded-card border border-hair bg-surface text-left">
      <div className="relative h-[150px] bg-fill">
        <img src={g.photo} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute left-3 top-3 rounded-full bg-black/35 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">{g.date}</div>
        {joined && (
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-surface px-2.5 py-1.5 text-[12px] font-semibold text-primary">
            <Check size={13} style={{ strokeWidth: 2.5 }} /> {g.mine ? 'Ваша группа' : 'Вы в группе'}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-[17px] leading-[22px] font-semibold text-ink">{g.title}</h3>
        <div className="mt-1 flex items-center gap-1.5 text-[14px] text-ink-2">
          <MountainIcon size={14} /> {m.name} · {m.height} м
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[14px] text-ink-2">
          <MapPin size={14} /> {g.meet}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1.5">
              {people.slice(0, 5).map((a) => (
                <Avatar key={a} initials={a} size={26} ring />
              ))}
            </div>
            <span className={left === 0 ? 'text-[13px] font-medium text-ink-2' : left <= 2 ? 'text-[13px] font-semibold text-[#B25E1E] dark:text-[#F0B47E]' : 'text-[13px] font-medium text-ink'}>
              {left === 0 ? 'Мест нет' : `Осталось ${left} ${left === 1 ? 'место' : left < 5 ? 'места' : 'мест'} из ${g.seatsTotal}`}
            </span>
          </div>
          <span className="text-[14px] font-semibold text-ink">{g.price ? `${g.price.toLocaleString('ru-RU')} сом` : 'Бесплатно'}</span>
        </div>
      </div>
    </button>
  )
}
