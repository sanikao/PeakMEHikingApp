import { useState } from 'react'
import { Backpack, Bookmark, Check, Clock, HardHat, HeartPulse, MapPin, Mountain as MountainIcon, Shirt, Star, Tent, type LucideIcon } from 'lucide-react'
import { ME, getMountain, plural, type Difficulty, type Group, type Mountain } from '../data'
import { useTrips } from '../trips'
import { useAuth } from '../auth'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { Avatar, Button, DifficultyBadge, IconButton, RiskBadge, cx } from '../ui'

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
  const { seatsLeft } = useTrips()
  const { initials } = useAuth()
  const left = seatsLeft(g)
  const few = left <= 2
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
              {g.members.slice(0, 4).map((a, i) => (
                <Avatar key={`${a}${i}`} initials={a === ME ? initials : a} size={22} ring />
              ))}
            </div>
            <span className={few ? 'text-[13px] font-semibold text-[#B25E1E] dark:text-[#F0B47E]' : 'text-[13px] font-medium text-ink-2'}>
              {left === 0 ? 'Мест нет' : `Осталось ${left} ${plural(left, 'место', 'места', 'мест')}`}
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
  const { initials } = useAuth()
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
              {people.slice(0, 5).map((a, i) => (
                <Avatar key={`${a}${i}`} initials={a === ME ? initials : a} size={26} ring />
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

/* ---------- Снаряжение по сложности ---------- */

type GearItem = { name: string; note?: string; must?: boolean }
type GearCat = { id: string; title: string; icon: LucideIcon; items: GearItem[] }

const GC = {
  clothes: { id: 'clothes', title: 'Одежда', icon: Shirt },
  gear: { id: 'gear', title: 'Снаряжение', icon: Backpack },
  tech: { id: 'tech', title: 'Техника', icon: HardHat },
  camp: { id: 'camp', title: 'Ночёвка', icon: Tent },
  safety: { id: 'safety', title: 'Безопасность', icon: HeartPulse },
}

const GEAR_LEVEL: Record<Difficulty, { title: string; text: string }> = {
  easy: { title: 'Базовый набор', text: 'Однодневный поход по тропе — хватит удобной обуви, тёплого слоя и воды.' },
  medium: { title: 'Треккинговый набор', text: 'Несколько дней с ночёвками в палатке и перевалом выше 3500 м.' },
  hard: { title: 'Альпинистский набор', text: 'Ледник и скалы: нужны кошки, ледоруб, каска и умение ими пользоваться.' },
  expert: { title: 'Высотная экспедиция', text: 'Высота выше 7000 м, мороз до −30° и работа на перилах.' },
}

const GEAR: Record<Difficulty, GearCat[]> = {
  easy: [
    { ...GC.clothes, items: [
      { name: 'Треккинговые ботинки', note: 'Разношенные, с протектором', must: true },
      { name: 'Ветровка или мембрана', must: true },
      { name: 'Флиска', note: 'У водопада прохладно даже летом' },
      { name: 'Кепка и солнцезащитные очки', must: true },
    ] },
    { ...GC.gear, items: [
      { name: 'Рюкзак 20–30 л', must: true },
      { name: 'Вода 1,5 л и перекус', must: true },
      { name: 'Треккинговые палки', note: 'Берегут колени на спуске' },
    ] },
    { ...GC.safety, items: [
      { name: 'Аптечка', must: true },
      { name: 'Крем SPF 50', must: true },
      { name: 'Заряженный телефон', must: true },
    ] },
  ],
  medium: [
    { ...GC.clothes, items: [
      { name: 'Треккинговые ботинки', note: 'С жёсткой подошвой', must: true },
      { name: 'Мембранная куртка и штаны', must: true },
      { name: 'Лёгкий пуховик', note: 'На перевале бывает 0°', must: true },
      { name: 'Термобельё' },
      { name: 'Шапка и перчатки', must: true },
    ] },
    { ...GC.gear, items: [
      { name: 'Рюкзак 50–65 л', must: true },
      { name: 'Треккинговые палки', must: true },
      { name: 'Налобный фонарь', must: true },
      { name: 'Горелка и газ' },
    ] },
    { ...GC.camp, items: [
      { name: 'Палатка', must: true },
      { name: 'Спальник', note: 'Комфорт до −5°', must: true },
      { name: 'Коврик', must: true },
    ] },
    { ...GC.safety, items: [
      { name: 'Аптечка', must: true },
      { name: 'Очки категории 3', must: true },
      { name: 'Крем SPF 50', must: true },
      { name: 'Пауэрбанк' },
    ] },
  ],
  hard: [
    { ...GC.clothes, items: [
      { name: 'Альпинистские ботинки', note: 'Под полуавтоматические кошки', must: true },
      { name: 'Пуховка', must: true },
      { name: 'Мембранная куртка и штаны', must: true },
      { name: 'Термобельё и флис', must: true },
      { name: 'Две пары перчаток', note: 'Тонкие и тёплые', must: true },
      { name: 'Гамаши' },
    ] },
    { ...GC.tech, items: [
      { name: 'Кошки', must: true },
      { name: 'Ледоруб', must: true },
      { name: 'Каска', must: true },
      { name: 'Страховочная система', must: true },
      { name: 'Карабины и самостраховка', must: true },
      { name: 'Спусковое устройство' },
    ] },
    { ...GC.camp, items: [
      { name: 'Палатка', note: 'Или место в хижине Рацека' },
      { name: 'Спальник', note: 'Комфорт до −15°', must: true },
      { name: 'Коврик', must: true },
      { name: 'Горелка и газ', must: true },
    ] },
    { ...GC.safety, items: [
      { name: 'Аптечка', must: true },
      { name: 'Очки категории 4', must: true },
      { name: 'Налобный фонарь', note: 'Выход в 3–4 утра', must: true },
      { name: 'Рация или GPS-трекер' },
    ] },
  ],
  expert: [
    { ...GC.clothes, items: [
      { name: 'Высотные ботинки', note: 'Тройные, до −40°', must: true },
      { name: 'Пуховый костюм или куртка', must: true },
      { name: 'Пуховые варежки', must: true },
      { name: 'Балаклава и маска', must: true },
      { name: 'Термобельё', must: true },
    ] },
    { ...GC.tech, items: [
      { name: 'Кошки', must: true },
      { name: 'Ледоруб', must: true },
      { name: 'Каска', must: true },
      { name: 'Страховочная система', must: true },
      { name: 'Жумар и спусковое', note: 'Для работы на перилах', must: true },
      { name: 'Карабины и усы самостраховки', must: true },
    ] },
    { ...GC.camp, items: [
      { name: 'Штурмовая палатка', must: true },
      { name: 'Спальник', note: 'Комфорт до −30°', must: true },
      { name: 'Два коврика', must: true },
      { name: 'Высотная горелка', must: true },
    ] },
    { ...GC.safety, items: [
      { name: 'Спутниковый телефон или трекер', must: true },
      { name: 'Экспедиционная аптечка', must: true },
      { name: 'Очки категории 4', must: true },
    ] },
  ],
}

function gearFor(m: Mountain): GearCat[] {
  const cats = GEAR[m.difficulty].map((c) => ({ ...c, items: [...c.items] }))
  if (m.permit) cats[cats.length - 1].items.unshift({ name: 'Пропуск в погранзону и паспорт', note: 'Оформление 10–15 дней', must: true })
  return cats
}

/** Gear checklist for a mountain, based on its difficulty. */
export function GearSection({ m }: { m: Mountain }) {
  const cats = gearFor(m)
  const [cat, setCat] = useState(cats[0].id)
  const [done, setDone] = useState<Set<string>>(new Set())
  const all = cats.flatMap((c) => c.items)
  const must = all.filter((i) => i.must).length
  const current = cats.find((c) => c.id === cat) ?? cats[0]
  const lvl = GEAR_LEVEL[m.difficulty]
  const toggle = (name: string) =>
    setDone((s) => {
      const n = new Set(s)
      n.has(name) ? n.delete(name) : n.add(name)
      return n
    })

  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-section text-ink">Снаряжение</h2>
        <span className="text-[13px] text-ink-2">
          {done.size} из {all.length} собрано
        </span>
      </div>
      <div className="overflow-hidden rounded-card border border-hair bg-surface">
        <div className="flex gap-3.5 p-5 pb-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-primary">
            <Backpack size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[16px] font-semibold text-ink">{lvl.title}</span>
              <DifficultyBadge difficulty={m.difficulty} />
            </div>
            <p className="mt-1 text-[14px] leading-[20px] text-ink-2">{lvl.text}</p>
          </div>
        </div>

        <div className="mx-5 h-1 overflow-hidden rounded-full bg-fill">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(done.size / all.length) * 100}%` }} />
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-4 pb-1">
          {cats.map((c) => (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={cx('flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors', cat === c.id ? 'bg-primary text-white' : 'bg-fill text-ink')}
            >
              <c.icon size={15} /> {c.title}
            </button>
          ))}
        </div>

        <div key={cat} className="animate-[fadeIn_.3s_ease-out] px-5 pt-1 pb-2">
          {current.items.map((it, i) => {
            const on = done.has(it.name)
            return (
              <button key={it.name} onClick={() => toggle(it.name)} className={cx('flex w-full items-center gap-3 py-3 text-left', i > 0 && 'border-t border-hair')}>
                <span className={cx('grid size-[22px] shrink-0 place-items-center rounded-full transition-colors', on ? 'bg-primary text-white' : 'border-[1.5px] border-hair')}>
                  {on && <Check size={13} style={{ strokeWidth: 3 }} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cx('block text-[15px] text-ink transition-opacity', on && 'line-through opacity-50')}>{it.name}</span>
                  {it.note && <span className="block text-[12px] text-ink-2">{it.note}</span>}
                </span>
                {it.must && <span className="shrink-0 rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold text-primary">Обязательно</span>}
              </button>
            )
          })}
        </div>

        <div className="border-t border-hair px-5 py-3 text-[12px] leading-[17px] text-ink-2">
          {must} обязательных предметов. Список ориентировочный — уточните его у гида перед выходом.
        </div>
      </div>
    </section>
  )
}
