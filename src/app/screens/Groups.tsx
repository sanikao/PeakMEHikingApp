import { useMemo, useState } from 'react'
import { Check, Plus, Users } from 'lucide-react'
import { getMountain, parseISO, type Difficulty } from '../data'
import { useLang, type TKey } from '../i18n'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { GroupTile } from '../components/cards'
import { TAB_SCREEN_PADDING, bottomOffset } from '../components/TabBar'
import { BottomSheet, Button, Chip, cx } from '../ui'

const DATES = [
  { id: 'week', label: 'Эта неделя', test: (d: Date) => d <= new Date(2025, 5, 22) },
  { id: 'next', label: 'Следующая неделя', test: (d: Date) => d >= new Date(2025, 5, 23) && d <= new Date(2025, 5, 29) },
  { id: 'july', label: 'Июль', test: (d: Date) => d.getMonth() === 6 },
]
const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert']

export default function Groups() {
  const { t } = useLang()
  const { push, reportScroll } = useNav()
  const { allGroups, seatsLeft } = useTrips()
  const [dates, setDates] = useState<string[]>([])
  const [diffs, setDiffs] = useState<string[]>([])
  const [hasSeats, setHasSeats] = useState(false)
  const [sheet, setSheet] = useState<'date' | 'difficulty' | null>(null)

  const items = useMemo(
    () =>
      allGroups
        .filter((g) => {
          const d = parseISO(g.dateISO)
          if (dates.length && !DATES.filter((x) => dates.includes(x.id)).some((x) => x.test(d))) return false
          if (diffs.length && !diffs.includes(getMountain(g.mountainId).difficulty)) return false
          if (hasSeats && seatsLeft(g) === 0) return false
          return true
        })
        .sort((a, b) => parseISO(a.dateISO).getTime() - parseISO(b.dateISO).getTime()),
    [allGroups, dates, diffs, hasSeats, seatsLeft],
  )

  const opts = sheet === 'date' ? DATES.map((d) => ({ id: d.id, label: d.label })) : DIFFS.map((d) => ({ id: d, label: t(`d.${d}` as TKey) }))
  const sel = sheet === 'date' ? dates : diffs
  const setSel = sheet === 'date' ? setDates : setDiffs
  const word = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'группа' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'группы' : 'групп')

  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <div className="px-5 pt-[calc(var(--top-inset)_+_12px)]">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-title text-ink">{t('nav.groups')}</h1>
          <Button size="sm" icon={Plus} onClick={() => push({ name: 'plan', group: true })}>
            Создать группу
          </Button>
        </div>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-4 pb-1">
        <Chip dropdown active={dates.length > 0} count={dates.length} onClick={() => setSheet('date')}>
          Дата
        </Chip>
        <Chip dropdown active={diffs.length > 0} count={diffs.length} onClick={() => setSheet('difficulty')}>
          {t('f.difficulty')}
        </Chip>
        <Chip active={hasSeats} onClick={() => setHasSeats((v) => !v)}>
          Есть места
        </Chip>
      </div>
      <div className="flex h-11 items-center px-5 text-[13px] font-medium text-ink-2">
        {items.length} {word(items.length)} рядом с Бишкеком
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-1" style={{ paddingBottom: bottomOffset(TAB_SCREEN_PADDING - 60) }} onScroll={(e) => reportScroll(e.currentTarget.scrollTop)}>
        {items.length ? (
          <div className="flex flex-col gap-4">
            {items.map((g) => (
              <GroupTile key={g.id} g={g} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center px-8 pt-16 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-fill text-ink-2">
              <Users size={28} />
            </span>
            <h3 className="mt-5 text-section text-ink">Групп не нашлось</h3>
            <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">Измените фильтры или соберите свою группу — попутчики найдутся.</p>
            <Button size="md" variant="secondary" className="mt-6" icon={Plus} onClick={() => push({ name: 'plan', group: true })}>
              Создать группу
            </Button>
          </div>
        )}
      </div>

      <BottomSheet
        open={sheet !== null}
        title={sheet === 'date' ? 'Дата' : t('f.difficulty')}
        onClose={() => setSheet(null)}
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setSel([])}>
              {t('btn.reset')}
            </Button>
            <Button className="flex-[1.6]" onClick={() => setSheet(null)}>
              {t('btn.apply')} · {items.length}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col pt-2">
          {opts.map((o) => {
            const on = sel.includes(o.id)
            return (
              <button key={o.id} onClick={() => setSel((s) => (s.includes(o.id) ? s.filter((x) => x !== o.id) : [...s, o.id]))} className="flex h-14 items-center justify-between text-left">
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
