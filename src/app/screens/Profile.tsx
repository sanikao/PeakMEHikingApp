import { useEffect, useState, type ReactNode } from 'react'
import { CalendarDays, Check, ChevronRight, Lock, Mail, Mountain as MountainIcon, Plus, Settings as SettingsIcon } from 'lucide-react'
import { countdown, fmtDate, getMountain, mountains, plural } from '../data'
import { supabase } from '../../lib/supabase'
import { useAuth, type ExperienceLevel } from '../auth'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { TAB_SCREEN_PADDING, bottomOffset } from '../components/TabBar'
import { Avatar, Button, IconButton, Segmented, Stat, cx } from '../ui'

const LEVELS = ['Новичок', 'Любитель', 'Опытный', 'Альпинист'] as const
const LEVEL_INDEX: Record<ExperienceLevel, number> = { beginner: 0, intermediate: 1, advanced: 2, expert: 3 }

type PastHike = { id: string; mountainId: string; startDate: string; km: number | null; duration: string | null }
type PastState = { status: 'loading' | 'ready' | 'error'; hikes: PastHike[] }

/** Completed hikes of the signed-in user. RLS returns only the user's own plans. */
function usePastHikes(userId: string | undefined) {
  const [state, setState] = useState<PastState>({ status: 'loading', hikes: [] })
  useEffect(() => {
    if (!userId) return
    let alive = true
    setState({ status: 'loading', hikes: [] })
    supabase
      .from('hiking_plans')
      .select('id, mountain_id, start_date, mountain_routes(distance_km, duration_label)')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('start_date', { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return
        if (error) {
          console.error('[PeakME] past hikes load failed', error)
          setState({ status: 'error', hikes: [] })
          return
        }
        type Row = { id: string; mountain_id: string; start_date: string; mountain_routes: { distance_km: number | string; duration_label: string } | null }
        const rows = (data ?? []) as unknown as Row[]
        setState({
          status: 'ready',
          hikes: rows.map((r) => ({
            id: r.id,
            mountainId: r.mountain_id,
            startDate: r.start_date,
            km: r.mountain_routes ? Number(r.mountain_routes.distance_km) : null,
            duration: r.mountain_routes?.duration_label ?? null,
          })),
        })
      })
    return () => {
      alive = false
    }
  }, [userId])
  return state
}

function EmptyRow({ text }: { text: string }) {
  return <p className="px-4 py-5 text-center text-[14px] text-ink-2">{text}</p>
}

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
  const { user, profile, displayName, initials } = useAuth()
  const [list, setList] = useState<'next' | 'past'>('next')
  const past = usePastHikes(user?.id)

  const level = LEVEL_INDEX[profile?.experience_level ?? 'beginner']
  const climbed = [...new Set(past.hikes.map((h) => h.mountainId))]
  const totalKm = Math.round(past.hikes.reduce((sum, h) => sum + (h.km ?? 0), 0) * 10) / 10
  const maxHeight = past.hikes.reduce((mx, h) => Math.max(mx, getMountain(h.mountainId).height), 0)
  const loading = past.status === 'loading'
  const statValue = (v: number) => (loading ? '–' : v)

  const next = upcoming.map((tr) => {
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

  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto bg-bg px-5 pt-[calc(var(--top-inset)_+_12px)]" style={{ paddingBottom: bottomOffset(TAB_SCREEN_PADDING - 60) }} onScroll={(e) => reportScroll(e.currentTarget.scrollTop)}>
      <div className="flex items-center justify-between">
        <h1 className="text-title text-ink">{t('nav.profile')}</h1>
        <IconButton icon={SettingsIcon} label={t('settings.title')} variant="outline" onClick={() => push({ name: 'settings' })} />
      </div>

      {/* identity */}
      <div className="mt-6 flex items-center gap-4">
        <Avatar initials={initials} size={76} color="#2F6B4F" />
        <div className="min-w-0">
          <div className="truncate text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">{displayName}</div>
          {user?.email && (
            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[14px] text-ink-2">
              <Mail size={14} className="shrink-0" /> <span className="truncate">{user.email}</span>
            </div>
          )}
          <span className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-full bg-mist px-3 text-[13px] font-semibold text-primary">
            <MountainIcon size={14} /> {LEVELS[level]}
          </span>
        </div>
      </div>

      {/* level scale */}
      <div className="mt-5">
        <div className="grid grid-cols-4 gap-1">
          {LEVELS.map((l, i) => (
            <div key={l}>
              <div className={cx('h-1 rounded-full', i <= level ? 'bg-primary' : 'bg-fill')} />
              <div className={cx('mt-1.5 text-[11px]', i === level ? 'font-semibold text-ink' : 'text-ink-2')}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* stats */}
      <div className="mt-6 grid grid-cols-4 border-y border-hair py-4">
        <Stat value={statValue(past.hikes.length)} label="походов" size={22} />
        <Stat value={statValue(climbed.length)} label="вершин" size={22} />
        <Stat value={statValue(totalKm)} unit="км" label="пройдено" size={22} />
        <Stat value={statValue(maxHeight)} unit="м" label="макс. высота" size={22} />
      </div>
      {past.status === 'error' && <p className="mt-2 text-[13px] text-sos">Не удалось загрузить статистику. Проверьте интернет.</p>}

      {/* summit badges */}
      <section className="pt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-section text-ink">Мои вершины</h2>
          <span className="text-[14px] text-ink-2">
            {climbed.length} из {mountains.length}
          </span>
        </div>
        <div className="no-scrollbar -mx-5 mt-4 flex gap-4 overflow-x-auto px-5">
          {[...mountains].sort((a, b) => Number(climbed.includes(b.id)) - Number(climbed.includes(a.id))).map((m) => {
            const got = climbed.includes(m.id)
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
              { id: 'past', label: `Прошедшие · ${past.hikes.length}` },
            ]}
          />
        </div>
        <div key={list} className="mt-3 animate-[fadeIn_.25s_ease-out] overflow-hidden rounded-card border border-hair bg-surface">
          {list === 'next' ? (
            next.length ? (
              next.map((h, i) => (
                <HikeRow key={h.id} first={i === 0} photo={h.photo} title={h.title} meta={h.meta} onClick={h.open} right={<span className="shrink-0 text-[12px] font-medium text-primary">{h.when}</span>} />
              ))
            ) : (
              <EmptyRow text="Пока нет запланированных походов" />
            )
          ) : past.status === 'loading' ? (
            <EmptyRow text="Загрузка…" />
          ) : past.status === 'error' ? (
            <EmptyRow text="Не удалось загрузить походы" />
          ) : past.hikes.length ? (
            past.hikes.map((h, i) => {
              const m = getMountain(h.mountainId)
              return (
                <HikeRow
                  key={h.id}
                  first={i === 0}
                  photo={m.photo}
                  title={m.name}
                  meta={[fmtDate(h.startDate), h.km != null ? `${h.km} км` : null, h.duration].filter(Boolean).join(' · ')}
                  onClick={() => push({ name: 'mountain', id: m.id })}
                  right={
                    <span className="flex shrink-0 items-center gap-1 text-[12px] font-medium text-primary">
                      <Check size={13} style={{ strokeWidth: 2.5 }} /> Пройден
                    </span>
                  }
                />
              )
            })
          ) : (
            <EmptyRow text="Прошедших походов пока нет" />
          )}
        </div>
        {list === 'next' && (
          <Button size="md" variant="secondary" full icon={Plus} className="mt-3" onClick={() => push({ name: 'plan' })}>
            Запланировать поход
          </Button>
        )}
        {list === 'past' && past.hikes.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 px-1 text-[13px] text-ink-2">
            <CalendarDays size={14} /> Всего · {past.hikes.length} {plural(past.hikes.length, 'поход', 'похода', 'походов')}, {totalKm} км
          </p>
        )}
      </section>
    </div>
  )
}
