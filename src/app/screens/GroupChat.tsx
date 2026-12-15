import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ChevronLeft, MapPin, Navigation, Pin, Plus } from 'lucide-react'
import { PEOPLE, ME, getMountain } from '../data'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { Avatar, IconButton, cx } from '../ui'

type Msg =
  | { id: number; kind: 'day'; text: string }
  | { id: number; kind: 'system'; text: string }
  | { id: number; kind: 'text'; from: string; text: string; time: string; pinned?: boolean }
  | { id: number; kind: 'location'; from: string; place: string; note?: string; time: string }

const initialsOf = (name: string) =>
  Object.entries(PEOPLE).find(([, n]) => n === name)?.[0] ?? name.split(' ').map((x) => x[0]).join('')

/** Tiny topographic preview used in shared-location messages. */
function MiniMap() {
  return (
    <div className="relative h-[110px] overflow-hidden bg-[#EEF1EA] dark:bg-[#121A16]">
      <svg className="absolute inset-0 size-full" viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {[16, 30, 44, 58, 72, 86].map((r, i) => (
          <ellipse key={r} cx={150} cy={50} rx={r * 1.4} ry={r} fill="none" strokeWidth={i === 3 ? 1 : 0.6} className="stroke-[#C3D0C1] dark:stroke-[#2B3B32]" transform={`rotate(${-8 + i * 3} 150 50)`} />
        ))}
        <path d="M0 92 C 40 80, 70 96, 110 78 S 170 70, 240 84" fill="none" strokeWidth="2.5" className="stroke-[#A3C9DA] dark:stroke-[#2E5566]" />
      </svg>
      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#3B82F6]/40" />
        <span className="relative block size-4 rounded-full border-[3px] border-white bg-[#3B82F6]" />
      </span>
    </div>
  )
}

export default function GroupChat({ id }: { id: string }) {
  const { back, setTab } = useNav()
  const { getGroup, members } = useTrips()
  const g = getGroup(id)
  const m = getMountain(g.mountainId)
  const people = members(g)
  const org = initialsOf(g.organizer)
  const others = people.filter((p) => p !== org && p !== ME)
  const [a, b] = [others[0] ?? org, others[1] ?? org]

  const nextId = useRef(100)
  const scroller = useRef<HTMLDivElement>(null)
  const pinnedRef = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    { id: 1, kind: 'day', text: 'Вчера' },
    { id: 2, kind: 'text', from: org, time: '19:42', pinned: true, text: `Место встречи: ${g.meet}. Выезжаем ровно по времени, ждём не больше 10 минут.` },
    { id: 3, kind: 'text', from: a, time: '19:50', text: 'Кто-то едет из Джала? Могу подхватить двоих по пути.' },
    { id: 4, kind: 'text', from: org, time: '20:05', text: `Напоминаю: для маршрута на ${m.name} нужны треккинговые палки и налобный фонарь. Прогноз — ясно утром, ветер усилится после 14:00.` },
    { id: 5, kind: 'day', text: 'Сегодня' },
    { id: 6, kind: 'location', from: b, time: '08:14', place: 'Альплагерь Ала-Арча · 2150 м', note: 'Проверил тропу — сухо, мост через реку в порядке.' },
    { id: 7, kind: 'text', from: a, time: '08:20', text: 'Отлично! Возьму термос с чаем на всех.' },
    ...(people.includes(ME) && !g.mine ? [{ id: 8, kind: 'system' as const, text: 'Айбек Турдубаев присоединился к группе' }] : []),
  ])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [msgs])

  const now = () => {
    const d = new Date()
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }
  const reply = () =>
    setTimeout(() => {
      setMsgs((s) => [...s, { id: nextId.current++, kind: 'text', from: org, time: now(), text: 'Отлично, ждём! Если есть вопросы по снаряжению — пишите сюда.' }])
    }, 1400)

  const send = () => {
    const text = input.trim()
    if (!text) return
    setInput('')
    setMsgs((s) => [...s, { id: nextId.current++, kind: 'text', from: ME, time: now(), text }])
    if (org !== ME) reply()
  }
  const shareLocation = () => setMsgs((s) => [...s, { id: nextId.current++, kind: 'location', from: ME, time: now(), place: 'Бишкек, проспект Чуй' }])

  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <header className="border-b border-hair bg-surface px-4 pt-[52px] pb-2.5">
        <div className="flex items-center gap-2.5">
          <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
          <img src={g.photo} alt="" className="size-10 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold text-ink">{g.title}</div>
            <div className="text-[12px] text-ink-2">
              {people.length} участников · 3 в сети
            </div>
          </div>
        </div>
      </header>

      {/* pinned meeting point */}
      <button onClick={() => pinnedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })} className="flex items-center gap-3 border-b border-hair bg-surface px-5 py-2.5 text-left">
        <Pin size={16} className="shrink-0 rotate-45 text-primary" />
        <span className="min-w-0">
          <span className="block text-[12px] font-medium text-primary">Закреплено · место встречи</span>
          <span className="block truncate text-[14px] text-ink">{g.meet}</span>
        </span>
      </button>

      <div ref={scroller} className="no-scrollbar flex-1 overflow-y-auto px-4 pt-4 pb-3">
        <div className="flex flex-col gap-3">
          {msgs.map((x, i) => {
            if (x.kind === 'day')
              return (
                <div key={x.id} className="py-1 text-center text-[12px] font-medium text-ink-2">
                  {x.text}
                </div>
              )
            if (x.kind === 'system')
              return (
                <div key={x.id} className="mx-auto rounded-full bg-fill px-3 py-1 text-[12px] text-ink-2">
                  {x.text}
                </div>
              )
            const mine = x.from === ME
            const prev = msgs[i - 1]
            const showHead = !mine && !(prev && 'from' in prev && prev.from === x.from)
            return (
              <div key={x.id} ref={x.kind === 'text' && x.pinned ? pinnedRef : undefined} className={cx('flex animate-[fadeIn_.3s_ease-out] gap-2', mine && 'justify-end pl-14')}>
                {!mine && <div className="w-8 shrink-0">{showHead && <Avatar initials={x.from} size={32} />}</div>}
                <div className={cx('min-w-0', !mine && 'pr-10')}>
                  {showHead && (
                    <div className="mb-1 px-1 text-[12px] font-medium text-ink-2">
                      {PEOPLE[x.from] ?? x.from}
                      {x.from === org && ' · организатор'}
                    </div>
                  )}
                  {x.kind === 'text' ? (
                    <div className={cx('rounded-[18px] px-3.5 py-2 text-[15px] leading-[21px]', mine ? 'rounded-br-[6px] bg-primary text-white' : 'rounded-tl-[6px] bg-surface text-ink ring-1 ring-hair')}>
                      {x.pinned && (
                        <span className="mb-1 flex items-center gap-1 text-[12px] font-semibold text-primary">
                          <Pin size={12} className="rotate-45" /> Закреплено
                        </span>
                      )}
                      {x.text}
                      <span className={cx('ml-2 inline-block translate-y-0.5 text-[11px]', mine ? 'text-white/70' : 'text-ink-2')}>{x.time}</span>
                    </div>
                  ) : (
                    <div className={cx('w-[240px] overflow-hidden rounded-[18px] bg-surface ring-1 ring-hair', mine ? 'rounded-br-[6px]' : 'rounded-tl-[6px]')}>
                      <MiniMap />
                      <div className="px-3.5 py-2.5">
                        <div className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                          <MapPin size={14} className="text-primary" /> {mine ? 'Вы поделились геопозицией' : 'Геопозиция'}
                        </div>
                        <div className="text-[13px] text-ink-2">{x.place}</div>
                        {x.note && <div className="mt-1.5 text-[14px] leading-[20px] text-ink">{x.note}</div>}
                        <div className="mt-2 flex items-center justify-between">
                          <button onClick={() => setTab('map')} className="-ml-1 flex h-9 items-center gap-1 px-1 text-[13px] font-semibold text-primary">
                            <Navigation size={14} /> Открыть на карте
                          </button>
                          <span className="text-[11px] text-ink-2">{x.time}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <form
        className="flex items-center gap-2 border-t border-hair bg-surface px-3 pt-3 pb-[30px]"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <IconButton icon={Plus} label="Вложение" variant="plain" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Сообщение"
          className="h-11 min-w-0 flex-1 rounded-full bg-fill px-4 text-[15px] text-ink outline-none placeholder:text-ink-2"
          style={{ outline: 'none' }}
        />
        {input.trim() ? (
          <button type="submit" aria-label="Отправить" className="press grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white">
            <ArrowUp size={20} />
          </button>
        ) : (
          <IconButton icon={MapPin} label="Поделиться геопозицией" variant="mist" onClick={shareLocation} />
        )}
      </form>
    </div>
  )
}
