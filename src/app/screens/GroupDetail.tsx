import { useEffect, useRef, useState } from 'react'
import { Check, ChevronLeft, MapPin, MessageCircle, Pencil, Share2, ShieldCheck, Trash2 } from 'lucide-react'
import { buildPlan, getMountain, type Group } from '../data'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { useAuth } from '../auth'
import { Avatar, BottomSheet, Button, DifficultyBadge, IconButton, RiskBadge, Stat, cx } from '../ui'

const HERO = 300

export default function GroupDetail({ id }: { id: string }) {
  const { back, setStatusTone } = useNav()
  const { getGroup, status } = useTrips()
  const g = getGroup(id)

  useEffect(() => {
    if (!g) setStatusTone('dark')
  }, [g, setStatusTone])

  if (!g)
    return (
      <div className="absolute inset-0 bg-bg px-4 pt-[calc(var(--top-inset)_+_5px)]">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <p className="px-1 pt-10 text-center text-[14px] text-ink-2">
          {status === 'loading' ? 'Загрузка…' : status === 'error' ? 'Не удалось загрузить группу. Проверьте интернет.' : 'Группа не найдена'}
        </p>
      </div>
    )
  return <GroupView g={g} />
}

function GroupView({ g }: { g: Group }) {
  const { back, push, setStatusTone, setTab } = useNav()
  const { isJoined, join, leave, deleteGroup, seatsLeft } = useTrips()
  const { displayName, initials } = useAuth()
  const m = getMountain(g.mountainId)
  const joined = isJoined(g.id)
  const left = seatsLeft(g)
  const people = g.people ?? []
  const plan = buildPlan(g)
  const [compact, setCompact] = useState(false)
  const [justJoined, setJustJoined] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const img = useRef<HTMLImageElement>(null)

  useEffect(() => setStatusTone(compact ? 'dark' : 'light'), [compact, setStatusTone])

  const onJoin = async () => {
    setBusy(true)
    setError('')
    const r = await join(g.id)
    setBusy(false)
    if (r.ok) setJustJoined(true)
    else setError(r.error)
  }
  const onDelete = async () => {
    setBusy(true)
    setDeleteError('')
    const r = await deleteGroup(g.id)
    setBusy(false)
    if (!r.ok) return setDeleteError(r.error)
    setConfirmDelete(false)
    setTab('groups')
  }
  const onLeave = async () => {
    setBusy(true)
    setError('')
    const r = await leave(g.id)
    setBusy(false)
    setConfirmLeave(false)
    if (!r.ok) setError(r.error)
  }

  return (
    <div className="absolute inset-0 bg-bg">
      <div
        className="no-scrollbar absolute inset-0 overflow-y-auto pb-[calc(var(--bottom-inset)_+_96px)]"
        onScroll={(e) => {
          const y = e.currentTarget.scrollTop
          if (img.current) img.current.style.transform = `translate3d(0, ${Math.max(0, y) * 0.35}px, 0)`
          setCompact(y > HERO - 110)
        }}
      >
        <div className="relative overflow-hidden bg-fill" style={{ height: HERO }}>
          <img ref={img} src={g.photo} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" />
        </div>

        <div className="px-5 pt-5">
          <div className="text-[14px] font-medium text-ink-2">{g.date}</div>
          <h1 className="mt-1 text-title text-ink">{g.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <RiskBadge risk={m.risk} size="sm" />
            <DifficultyBadge difficulty={m.difficulty} />
            <span className="text-[14px] text-ink-2">
              {m.name} · {m.height} м
            </span>
          </div>
        </div>

        <div className="mx-5 mt-5 grid grid-cols-3 border-y border-hair py-4">
          <Stat value={left} unit={`из ${g.seatsTotal}`} label="Свободно мест" size={20} />
          <Stat value={g.price ? g.price.toLocaleString('ru-RU') : '0'} unit="сом" label={g.price ? 'За участника' : 'Бесплатно'} size={20} />
          <Stat value={m.duration.split(' ')[0]} unit={m.duration.split(' ').slice(1).join(' ')} label="Длительность" size={20} />
        </div>

        {g.description && (
          <section className="px-5 pt-7">
            <h2 className="text-section text-ink">О походе</h2>
            <p className="mt-2 text-[15px] leading-[22px] break-words whitespace-pre-wrap text-ink">{g.description}</p>
          </section>
        )}

        {/* meeting point */}
        <section className="px-5 pt-7">
          <h2 className="text-section text-ink">Место встречи</h2>
          <div className="mt-3 flex items-center gap-3.5 rounded-card border border-hair bg-surface p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-primary">
              <MapPin size={20} />
            </span>
            <div>
              <div className="text-[16px] font-medium text-ink">{g.meet}</div>
              <div className="text-[13px] text-ink-2">{g.date}</div>
            </div>
          </div>
        </section>

        {/* organizer */}
        <section className="px-5 pt-7">
          <h2 className="text-section text-ink">Организатор</h2>
          <div className="mt-3 flex items-center gap-3.5">
            <Avatar initials={g.organizer.split(' ').map((x) => x[0]).join('')} size={48} />
            <div className="min-w-0 flex-1">
              <div className="text-[16px] font-semibold text-ink">{g.organizer}{g.mine && ' (вы)'}</div>
              <div className="flex items-center gap-1 text-[13px] text-ink-2">
                {g.mine ? (
                  'Вы собрали эту группу'
                ) : g.guide ? (
                  <>
                    <ShieldCheck size={14} className="text-primary" /> С группой идёт гид
                  </>
                ) : (
                  'Организатор группы'
                )}
              </div>
            </div>
          </div>
        </section>

        {/* day plan */}
        <section className="px-5 pt-8">
          <h2 className="text-section text-ink">План по дням</h2>
          <div className="mt-4 flex flex-col gap-5">
            {plan.map((d) => (
              <div key={d.day}>
                <div className="text-[13px] font-semibold text-ink-2">{d.day}</div>
                <ol className="mt-2">
                  {d.steps.map((s, i) => (
                    <li key={i} className="relative flex gap-4 pb-4 last:pb-0">
                      {i < d.steps.length - 1 && <span className="absolute top-4 left-[5px] h-full w-px bg-hair" />}
                      <span className={cx('relative mt-1.5 size-[11px] shrink-0 rounded-full border-2', s.title === m.name ? 'border-primary bg-primary' : 'border-primary bg-bg')} />
                      <span className="w-12 shrink-0 text-[14px] font-semibold text-ink">{s.time}</span>
                      <span className="min-w-0">
                        <span className="block text-[15px] text-ink">{s.title}</span>
                        {s.note && <span className="block text-[13px] text-ink-2">{s.note}</span>}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* participants */}
        <section className="px-5 pt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-section text-ink">Участники</h2>
            <span className="text-[14px] text-ink-2">
              {people.length} из {g.seatsTotal}
            </span>
          </div>
          <div className="mt-3 overflow-hidden rounded-card border border-hair bg-surface">
            {people.map((p, i) => (
              <div key={p.key} className={cx('flex items-center gap-3 px-4 py-3', i > 0 && 'border-t border-hair', p.self && justJoined && 'animate-[fadeIn_.5s_ease-out]')}>
                <Avatar initials={p.self ? initials : p.initials} size={36} />
                <span className="flex-1 text-[15px] text-ink">
                  {p.self ? displayName : p.name}
                  {p.self && <span className="text-ink-2"> · вы</span>}
                </span>
                {p.organizer && <span className="text-[12px] font-medium text-ink-2">организатор</span>}
              </div>
            ))}
            {Array.from({ length: Math.min(left, 2) }).map((_, i) => (
              <div key={`free${i}`} className="flex items-center gap-3 border-t border-hair px-4 py-3">
                <span className="size-9 rounded-full border-[1.5px] border-dashed border-hair" />
                <span className="text-[15px] text-ink-2">Свободное место</span>
              </div>
            ))}
          </div>
          {g.mine && (
            <div className="mt-4 text-center">
              <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-[14px] font-medium text-sos">
                <Trash2 size={15} /> Удалить поход
              </button>
            </div>
          )}
          {joined && !g.mine && (
            <div className="mt-4 text-center">
              {confirmLeave ? (
                <div className="flex items-center justify-center gap-4 text-[14px]">
                  <span className="text-ink-2">Выйти из группы?</span>
                  <button disabled={busy} onClick={() => void onLeave()} className="font-semibold text-sos disabled:opacity-50">
                    Выйти
                  </button>
                  <button disabled={busy} onClick={() => setConfirmLeave(false)} className="font-semibold text-ink">
                    Отмена
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmLeave(true)} className="text-[14px] font-medium text-ink-2">
                  Выйти из группы
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* top controls */}
      <div className={cx('absolute inset-x-0 top-0 z-30 flex h-[calc(var(--top-inset)_+_52px)] items-end gap-2 px-4 pb-2 transition-colors duration-300', compact ? 'border-b border-hair bg-surface' : 'bg-transparent')}>
        <IconButton icon={ChevronLeft} label="Назад" variant={compact ? 'plain' : 'glass'} onClick={back} />
        <div className={cx('min-w-0 flex-1 truncate text-center text-[16px] font-semibold text-ink transition-opacity', compact ? 'opacity-100' : 'opacity-0')}>{g.title}</div>
        <IconButton icon={Share2} label="Поделиться" variant={compact ? 'plain' : 'glass'} />
      </div>

      {/* actions */}
      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-hair bg-surface px-5 pt-3 pb-[var(--bottom-inset)]">
        {error && <p className="pb-2 text-[13px] leading-[18px] text-sos">{error}</p>}
        <div className="flex gap-3">
        {joined ? (
          <>
            {g.mine ? (
              <Button size="md" variant="secondary" icon={Pencil} className="flex-1" onClick={() => push({ name: 'editGroup', id: g.id })}>
                Редактировать
              </Button>
            ) : (
              <div className="flex h-[52px] flex-1 items-center justify-center gap-1.5 rounded-full bg-mist text-[15px] font-semibold text-primary">
                <Check size={18} style={{ strokeWidth: 2.5 }} /> Вы в группе
              </div>
            )}
            <Button size="md" icon={MessageCircle} className="flex-[1.3]" onClick={() => push({ name: 'chat', id: g.id })}>
              Открыть чат
            </Button>
          </>
        ) : (
          <Button size="md" full disabled={left === 0 || busy} onClick={() => void onJoin()}>
            {left === 0 ? 'Мест нет' : busy ? 'Присоединяем…' : 'Присоединиться'}
          </Button>
        )}
        </div>
      </div>
      <BottomSheet open={confirmDelete} title="Удалить поход?" onClose={() => !busy && setConfirmDelete(false)}>
        <div className="pb-4">
          <p className="text-[15px] leading-[22px] text-ink-2">
            «{g.title}» исчезнет из списка, участникам отменится поход, а переписка в чате удалится. Это нельзя отменить.
          </p>
          {deleteError && <p className="pt-3 text-[13px] text-sos">{deleteError}</p>}
          <div className="mt-5 flex gap-3">
            <Button size="md" variant="secondary" className="flex-1" disabled={busy} onClick={() => setConfirmDelete(false)}>
              Отмена
            </Button>
            <Button size="md" className="flex-1 bg-sos!" disabled={busy} onClick={() => void onDelete()}>
              {busy ? 'Удаляем…' : 'Удалить'}
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>
  )
}
