import { useMemo, useState } from 'react'
import { Check, List, Map as MapIcon, Search, SearchX, X } from 'lucide-react'
import { REGIONS, mountains, type Difficulty, type Region } from '../data'
import { useLang, type TKey } from '../i18n'
import { MountainCard } from '../components/cards'
import PeakMap from '../components/PeakMap'
import { BottomSheet, Button, Chip, cx } from '../ui'

type FilterKey = 'difficulty' | 'height' | 'region' | 'duration'

const HEIGHTS = [
  { id: 'h1', label: 'До 3000 м', test: (h: number) => h <= 3000 },
  { id: 'h2', label: '3000–4500 м', test: (h: number) => h > 3000 && h <= 4500 },
  { id: 'h3', label: '4500–6000 м', test: (h: number) => h > 4500 && h <= 6000 },
  { id: 'h4', label: 'Выше 6000 м', test: (h: number) => h > 6000 },
]
const DURATIONS = [
  { id: 'd1', label: '1 день', test: (d: number) => d <= 1 },
  { id: 'd2', label: '2–3 дня', test: (d: number) => d >= 2 && d <= 3 },
  { id: 'd3', label: '4–10 дней', test: (d: number) => d >= 4 && d <= 10 },
  { id: 'd4', label: 'Экспедиция 2+ недели', test: (d: number) => d > 10 },
]
const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert']

export default function Catalog() {
  const { t } = useLang()
  const [q, setQ] = useState('')
  const [view, setView] = useState<'list' | 'map'>('list')
  const [sheet, setSheet] = useState<FilterKey | null>(null)
  const [f, setF] = useState<Record<FilterKey, string[]>>({ difficulty: [], height: [], region: [], duration: [] })

  const toggle = (k: FilterKey, v: string) =>
    setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }))

  const items = useMemo(() => {
    const query = q.trim().toLowerCase()
    return mountains.filter((m) => {
      if (query && !`${m.name} ${m.area} ${m.region}`.toLowerCase().includes(query)) return false
      if (f.difficulty.length && !f.difficulty.includes(m.difficulty)) return false
      if (f.region.length && !f.region.includes(m.region)) return false
      if (f.height.length && !HEIGHTS.filter((h) => f.height.includes(h.id)).some((h) => h.test(m.height))) return false
      if (f.duration.length && !DURATIONS.filter((d) => f.duration.includes(d.id)).some((d) => d.test(m.durationDays))) return false
      return true
    })
  }, [q, f])

  const options: Record<FilterKey, { id: string; label: string }[]> = {
    difficulty: DIFFS.map((d) => ({ id: d, label: t(`d.${d}` as TKey) })),
    height: HEIGHTS,
    region: REGIONS.map((r: Region) => ({ id: r, label: `${r} обл.` })),
    duration: DURATIONS,
  }
  const titles: Record<FilterKey, string> = {
    difficulty: t('f.difficulty'),
    height: t('f.height'),
    region: t('f.region'),
    duration: t('f.duration'),
  }
  const anyFilter = Object.values(f).some((v) => v.length) || q

  const word = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'место' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'места' : 'мест')

  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="bg-bg px-4 pt-[59px]">
        <div className="flex items-center justify-between">
          <h1 className="text-h1 text-ink">{t('nav.peaks')}</h1>
          <div className="flex rounded-full bg-[#E7ECE8] p-1" role="tablist">
            {(
              [
                ['list', List, t('cat.list')],
                ['map', MapIcon, t('cat.map')],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={view === id}
                onClick={() => setView(id)}
                className={cx(
                  'flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold transition-colors',
                  view === id ? 'bg-surface text-primary-dark shadow-card' : 'text-ink-2',
                )}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </div>

        <label className="mt-4 flex h-12 items-center gap-2 rounded-control border border-line bg-surface px-3.5 shadow-card focus-within:border-primary">
          <Search size={20} className="text-ink-2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('cat.search')}
            className="min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:text-ink-2/80"
            style={{ outline: 'none' }}
          />
          {q && (
            <button aria-label="Очистить" onClick={() => setQ('')} className="grid size-8 place-items-center rounded-full text-ink-2">
              <X size={18} />
            </button>
          )}
        </label>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto bg-bg px-4 py-3">
        {(Object.keys(titles) as FilterKey[]).map((k) => (
          <Chip key={k} dropdown active={f[k].length > 0} count={f[k].length} onClick={() => setSheet(k)}>
            {titles[k]}
          </Chip>
        ))}
      </div>

      <div className="flex items-center justify-between px-4 pb-2">
        <span className="text-caption font-bold text-ink-2">
          {items.length} {word(items.length)}
        </span>
        {anyFilter ? (
          <button
            onClick={() => {
              setF({ difficulty: [], height: [], region: [], duration: [] })
              setQ('')
            }}
            className="-mr-2 h-9 px-2 text-caption font-bold text-primary"
          >
            {t('btn.reset')}
          </button>
        ) : (
          <span className="text-caption font-semibold text-ink-2">По популярности</span>
        )}
      </div>

      {view === 'list' ? (
        <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-[110px]">
          {items.length ? (
            <div className="flex flex-col gap-4">
              {items.map((m) => (
                <MountainCard key={m.id} m={m} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-8 pt-16 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-tint text-primary">
                <SearchX size={28} />
              </span>
              <h3 className="mt-4 text-[18px] font-bold text-ink">Ничего не нашли</h3>
              <p className="mt-1 text-[15px] text-ink-2">Попробуйте смягчить фильтры — в этом регионе мы ещё добавляем маршруты.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 px-4 pb-[106px]">
          <PeakMap key={items.map((m) => m.id).join()} items={items} />
        </div>
      )}

      <BottomSheet
        open={sheet !== null}
        title={sheet ? titles[sheet] : ''}
        onClose={() => setSheet(null)}
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => sheet && setF((s) => ({ ...s, [sheet]: [] }))}>
              {t('btn.reset')}
            </Button>
            <Button className="flex-[1.6]" onClick={() => setSheet(null)}>
              {t('btn.apply')} · {items.length}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col">
          {sheet &&
            options[sheet].map((o) => {
              const on = f[sheet].includes(o.id)
              return (
                <button key={o.id} onClick={() => toggle(sheet, o.id)} className="flex h-14 items-center justify-between border-b border-line text-left last:border-0">
                  <span className="text-[16px] font-semibold text-ink">{o.label}</span>
                  <span className={cx('grid size-6 place-items-center rounded-md border-2', on ? 'border-primary bg-primary text-white' : 'border-line')}>
                    {on && <Check size={16} strokeWidth={3} />}
                  </span>
                </button>
              )
            })}
        </div>
      </BottomSheet>
    </div>
  )
}
