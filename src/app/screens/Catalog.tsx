import { useMemo, useState } from 'react'
import { Check, List, Map as MapIcon, Search, SearchX, X } from 'lucide-react'
import { REGIONS, mountains, type Difficulty, type Region } from '../data'
import { useLang, type TKey } from '../i18n'
import { useNav } from '../nav'
import { MountainCard } from '../components/cards'
import PeakMap from '../components/PeakMap'
import { ABOVE_TAB_BAR, bottomOffset } from '../components/TabBar'
import { BottomSheet, Button, Chip, Segmented, cx } from '../ui'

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
  const { reportScroll } = useNav()
  const [q, setQ] = useState('')
  const [view, setView] = useState<'list' | 'map'>('list')
  const [sheet, setSheet] = useState<FilterKey | null>(null)
  const [f, setF] = useState<Record<FilterKey, string[]>>({ difficulty: [], height: [], region: [], duration: [] })

  const toggle = (k: FilterKey, v: string) => setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }))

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
    <div className="absolute inset-0 flex flex-col bg-bg">
      <div className="px-5 pt-[calc(var(--top-inset)_+_16px)]">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-title text-ink">{t('nav.peaks')}</h1>
          <div className="w-[168px]">
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { id: 'list', label: <><List size={16} /> {t('cat.list')}</> },
                { id: 'map', label: <><MapIcon size={16} /> {t('cat.map')}</> },
              ]}
            />
          </div>
        </div>

        <label className="mt-5 flex h-12 items-center gap-2.5 rounded-full border border-transparent bg-fill px-5 transition-colors focus-within:border-hair focus-within:bg-surface">
          <Search size={20} className="text-ink-2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('cat.search')}
            className="min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:text-ink-2"
            style={{ outline: 'none' }}
          />
          {q && (
            <button aria-label="Очистить" onClick={() => setQ('')} className="-mr-2 grid size-9 place-items-center rounded-full text-ink-2">
              <X size={18} />
            </button>
          )}
        </label>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-4 pb-1">
        {(Object.keys(titles) as FilterKey[]).map((k) => (
          <Chip key={k} dropdown active={f[k].length > 0} count={f[k].length} onClick={() => setSheet(k)}>
            {titles[k]}
          </Chip>
        ))}
      </div>

      <div className="flex h-11 items-center justify-between px-5">
        <span className="text-[13px] font-semibold text-ink-2">
          {items.length} {word(items.length)}
        </span>
        {anyFilter ? (
          <button
            onClick={() => {
              setF({ difficulty: [], height: [], region: [], duration: [] })
              setQ('')
            }}
            className="-mr-2 h-11 px-2 text-[13px] font-bold text-primary"
          >
            {t('btn.reset')}
          </button>
        ) : (
          <span className="text-[13px] font-medium text-ink-2">По популярности</span>
        )}
      </div>

      {view === 'list' ? (
        <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-1" style={{ paddingBottom: bottomOffset(ABOVE_TAB_BAR + 24) }} onScroll={(e) => reportScroll(e.currentTarget.scrollTop)}>
          {items.length ? (
            <div className="flex flex-col gap-7">
              {items.map((m) => (
                <MountainCard key={m.id} m={m} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center px-8 pt-20 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-fill text-ink-2">
                <SearchX size={30} />
              </span>
              <h3 className="mt-5 text-section text-ink">Ничего не нашли</h3>
              <p className="mt-2 text-[15px] leading-[22px] text-ink-2">Попробуйте смягчить фильтры — в этом регионе мы ещё добавляем маршруты.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 px-5 pt-1" style={{ paddingBottom: bottomOffset(ABOVE_TAB_BAR) }}>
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
        <div className="flex flex-col pt-2">
          {sheet &&
            options[sheet].map((o) => {
              const on = f[sheet].includes(o.id)
              return (
                <button key={o.id} onClick={() => toggle(sheet, o.id)} className="flex h-14 items-center justify-between text-left">
                  <span className={cx('text-[16px] text-ink', on ? 'font-semibold' : 'font-normal')}>{o.label}</span>
                  <span className={cx('grid size-7 place-items-center rounded-full transition-colors', on ? 'bg-primary text-white' : 'border border-hair')}>
                    {on && <Check size={16} strokeWidth={2.5} />}
                  </span>
                </button>
              )
            })}
        </div>
      </BottomSheet>
    </div>
  )
}
