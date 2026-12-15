import { useState, type ReactNode } from 'react'
import { CalendarDays, Check, ChevronRight, Lock, MapPin, Mountain as MountainIcon, Plus, Settings as SettingsIcon } from 'lucide-react'
import { countdown, fmtDate, getMountain, mountains, photos } from '../data'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { TAB_SCREEN_PADDING } from '../components/TabBar'
import { Avatar, Button, IconButton, Segmented, Stat, cx } from '../ui'

const LEVELS = ['Новичок', 'Любитель', 'Опытный', 'Альпинист'] as const
const LEVEL = 2 // Опытный

const CLIMBED = ['korea', 'uchitel', 'alakul', 'aksai']
const PAST = [
  { id: 'p1', mountainId: 'korea', date: '7–8 июня', km: 15.4, days: '2 дня', summit: true },
  { id: 'p2', mountainId: 'uchitel', date: '17–18 мая', km: 14.2, days: '2 дня', summit: true },
  { id: 'p3', mountainId: 'alakul', date: '2–4 мая', km: 38, days: '3 дня', summit: true },
  { id: 'p4', mountainId: 'aksai', date: '20 апреля', km: 8.4, days: '6 ч', summit: false },
]

function HikeRow({ photo, title, meta, right, onClick, first }: { photo: string; title: string; meta: string; right?: ReactNode; onClick?: () => void; first?: boolean }) {
  return (
    <button onClick={onClick} className={cx('flex w-full items-center gap-3.5 px-4 py-3 text-left active:bg-fill', !first && 'border-t border-hair')}>
      <img src={photo} alt="" className="size-14 shrink-0 rounded-[14px] object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-medium text-ink">{title}</span>
        <span className="block truncate text-[13px] text-ink-2">{meta}</span>
      </span>
      {right}
      <ChevronRight size={18} className="shrink-0 text-ink-2/70" />
    </button>
  )
}

export default function Profile() {
  const { t } = useLang()
  const { push, reportScroll } = useNav()
  const { upcoming } = useTrips()
  const [list, setList] = useState<'next' | 'past'>('next')

  // Same fallback as Главная: the demo hike when nothing is saved yet
  const next = upcoming.length
    ? upcoming.map((tr) => {
        const m = getMountain(tr.mountainId)
        return {
          id: tr.id,
          photo: m.photo,
          title: m.name,
          meta: `${fmtDate(tr.dateISO)} · ${tr.mode === 'group' ? 'в группе' : 'личный'}`,
          when: countdown(tr.dateISO),
          open: () => push(tr.groupId ? { name: 'group', id: tr.groupId } : { name: 'mountain', id: m.id }),
        }
      })
    : [{ id: 'demo', photo: photos.alaarcha, title: 'Пик Учитель', meta: 'Сб, 21 июня · через хижину Рацека', when: 'через 3 дня', open: () => push({ name: 'mountain', id: 'uchitel' }) }]

  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto bg-bg px-5 pt-[59px]" style={{ paddingBottom: TAB_SCREEN_PADDING - 60 }} onScroll={(e) => reportScroll(e.currentTarget.scrollTop)}>
      <div className="flex items-center justify-between">
        <h1 className="text-title text-ink">{t('nav.profile')}</h1>
        <IconButton icon={SettingsIcon} label={t('settings.title')} variant="outline" onClick={() => push({ name: 'settings' })} />
      </div>

      {/* identity */}
      <div className="mt-6 flex items-center gap-4">
        <Avatar initials="АТ" size={76} color="#2F6B4F" />
        <div className="min-w-0">
          <div className="text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">Айбек Турдубаев</div>
          <div className="mt-0.5 flex items-center gap-1 text-[14px] text-ink-2">
            <MapPin size={14} /> Бишкек
          </div>
          <span className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-full bg-mist px-3 text-[13px] font-semibold text-primary">
            <MountainIcon size={14} /> {LEVELS[LEVEL]}
          </span>
        </div>
      </div>

      {/* level scale */}
      <div className="mt-5">
        <div className="grid grid-cols-4 gap-1">
          {LEVELS.map((l, i) => (
            <div key={l}>
              <div className={cx('h-1 rounded-full', i <= LEVEL ? 'bg-primary' : 'bg-fill')} />
              <div className={cx('mt-1.5 text-[11px]', i === LEVEL ? 'font-semibold text-ink' : 'text-ink-2')}>{l}</div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-ink-2">До уровня «Альпинист»: восхождение выше 5000 м</p>
      </div>

      {/* stats */}
      <div className="mt-6 grid grid-cols-4 border-y border-hair py-4">
        <Stat value={12} label="походов" size={22} />
        <Stat value={CLIMBED.length + 4} label="вершин" size={22} />
        <Stat value={186} unit="км" label="пройдено" size={22} />
        <Stat value={4740} unit="м" label="макс. высота" size={22} />
      </div>

      {/* summit badges */}
      <section className="pt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-section text-ink">Мои вершины</h2>
          <span className="text-[14px] text-ink-2">
            {CLIMBED.length} из {mountains.length}
          </span>
        </div>
        <div className="no-scrollbar -mx-5 mt-4 flex gap-4 overflow-x-auto px-5">
          {[...mountains].sort((a, b) => Number(CLIMBED.includes(b.id)) - Number(CLIMBED.includes(a.id))).map((m) => {
            const got = CLIMBED.includes(m.id)
            return (
              <button key={m.id} onClick={() => push({ name: 'mountain', id: m.id })} className="press flex w-[76px] shrink-0 flex-col items-center text-center">
                <span className={cx('relative size-[72px] rounded-full p-[3px]', got ? 'bg-primary' : 'bg-hair')}>
                  <img src={m.photo} alt="" className={cx('size-full rounded-full border-2 border-surface object-cover', !got && 'opacity-50 grayscale')} />
                  <span className={cx('absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full border-2 border-bg', got ? 'bg-primary text-white' : 'bg-fill text-ink-2')}>
                    {got ? <Check size={12} style={{ strokeWidth: 3 }} /> : <Lock size={11} />}
                  </span>
                </span>
                <span className={cx('mt-2 line-clamp-2 text-[12px] leading-[15px] font-medium', got ? 'text-ink' : 'text-ink-2')}>{m.name.replace('Пик ', '')}</span>
                <span className="text-[11px] text-ink-2">{m.height} м</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* hikes */}
      <section className="pt-8">
        <h2 className="text-section text-ink">Мои походы</h2>
        <div className="mt-3">
          <Segmented
            value={list}
            onChange={setList}
            options={[
              { id: 'next', label: `Предстоящие · ${next.length}` },
              { id: 'past', label: `Прошедшие · ${PAST.length}` },
            ]}
          />
        </div>
        <div key={list} className="mt-3 animate-[fadeIn_.25s_ease-out] overflow-hidden rounded-card border border-hair bg-surface">
          {list === 'next'
            ? next.map((h, i) => (
                <HikeRow key={h.id} first={i === 0} photo={h.photo} title={h.title} meta={h.meta} onClick={h.open} right={<span className="shrink-0 text-[12px] font-medium text-primary">{h.when}</span>} />
              ))
            : PAST.map((h, i) => {
                const m = getMountain(h.mountainId)
                return (
                  <HikeRow
                    key={h.id}
                    first={i === 0}
                    photo={m.photo}
                    title={m.name}
                    meta={`${h.date} · ${h.km} км · ${h.days}`}
                    onClick={() => push({ name: 'mountain', id: m.id })}
                    right={
                      h.summit ? (
                        <span className="flex shrink-0 items-center gap-1 text-[12px] font-medium text-primary">
                          <Check size={13} style={{ strokeWidth: 2.5 }} /> Вершина
                        </span>
                      ) : undefined
                    }
                  />
                )
              })}
        </div>
        {list === 'next' && (
          <Button size="md" variant="secondary" full icon={Plus} className="mt-3" onClick={() => push({ name: 'plan' })}>
            Запланировать поход
          </Button>
        )}
        {list === 'past' && (
          <p className="mt-3 flex items-center gap-1.5 px-1 text-[13px] text-ink-2">
            <CalendarDays size={14} /> Сезон 2025 · 4 похода, 76 км
          </p>
        )}
      </section>
    </div>
  )
}
