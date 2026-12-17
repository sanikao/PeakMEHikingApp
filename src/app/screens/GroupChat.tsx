import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ChevronLeft, Pin } from 'lucide-react'
import { type Group } from '../data'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { useAuth } from '../auth'
import { useGroupChat } from '../chat'
import { Avatar, IconButton, cx } from '../ui'

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?'

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
const dayOf = (iso: string) => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })

export default function GroupChat({ id }: { id: string }) {
  const { back } = useNav()
  const { getGroup, status } = useTrips()
  const g = getGroup(id)
  if (!g)
    return (
      <div className="absolute inset-0 bg-bg px-4 pt-[calc(var(--top-inset)_+_5px)]">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <p className="px-1 pt-10 text-center text-[14px] text-ink-2">{status === 'loading' ? 'Загрузка…' : 'Группа не найдена'}</p>
      </div>
    )
  return <ChatView g={g} />
}

function ChatView({ g }: { g: Group }) {
  const { back } = useNav()
  const { user } = useAuth()
  const people = g.people ?? []
  const organizerId = people.find((p) => p.organizer && !p.key.startsWith('ext-'))?.key
  const nameOf = (uid: string) => people.find((p) => p.key === uid)?.name
  const { status, messages, send } = useGroupChat(g.id, nameOf)

  const scroller = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length])

  const onSend = async () => {
    const text = input.trim()
    if (!text || sending) return
    setSending(true)
    setError('')
    const err = await send(text)
    setSending(false)
    if (err) setError(err)
    else setInput('')
  }

  const notice =
    status === 'loading'
      ? 'Загрузка сообщений…'
      : status === 'unavailable'
        ? 'Общий чат станет доступен после обновления базы данных.'
        : status === 'error'
          ? 'Не удалось загрузить сообщения. Проверьте интернет.'
          : !messages.length
            ? 'Сообщений пока нет. Напишите первым — их увидят все участники похода.'
            : ''

  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <header className="border-b border-hair bg-surface px-4 pt-[calc(var(--top-inset)_+_5px)] pb-2.5">
        <div className="flex items-center gap-2.5">
          <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
          <img src={g.photo} alt="" className="size-10 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold text-ink">{g.title}</div>
            <div className="text-[12px] text-ink-2">{people.length} участников</div>
          </div>
        </div>
      </header>

      {/* pinned meeting point */}
      <div className="flex items-center gap-3 border-b border-hair bg-surface px-5 py-2.5">
        <Pin size={16} className="shrink-0 rotate-45 text-primary" />
        <span className="min-w-0">
          <span className="block text-[12px] font-medium text-primary">Закреплено · место встречи</span>
          <span className="block truncate text-[14px] text-ink">
            {g.meet} · {g.date}
          </span>
        </span>
      </div>

      <div ref={scroller} className="no-scrollbar flex-1 overflow-y-auto px-4 pt-4 pb-3">
        <div className="flex flex-col gap-3">
          {notice && <div className="mx-auto max-w-[300px] rounded-[14px] bg-fill px-3 py-1.5 text-center text-[12px] leading-[17px] text-ink-2">{notice}</div>}
          {messages.map((x, i) => {
            const mine = x.userId === user?.id
            const prev = messages[i - 1]
            const newDay = !prev || dayOf(prev.createdAt) !== dayOf(x.createdAt)
            const showHead = !mine && (newDay || prev.userId !== x.userId)
            return (
              <div key={x.id}>
                {newDay && <div className="py-1 text-center text-[12px] font-medium text-ink-2">{dayOf(x.createdAt)}</div>}
                <div className={cx('flex animate-[fadeIn_.3s_ease-out] gap-2', mine && 'justify-end pl-14')}>
                  {!mine && <div className="w-8 shrink-0">{showHead && <Avatar initials={initialsOf(x.name)} size={32} />}</div>}
                  <div className={cx('min-w-0', !mine && 'pr-10')}>
                    {showHead && (
                      <div className="mb-1 px-1 text-[12px] font-medium text-ink-2">
                        {x.name}
                        {x.userId === organizerId && ' · организатор'}
                      </div>
                    )}
                    <div className={cx('rounded-[18px] px-3.5 py-2 text-[15px] leading-[21px] break-words whitespace-pre-wrap', mine ? 'rounded-br-[6px] bg-primary text-white' : 'rounded-tl-[6px] bg-surface text-ink ring-1 ring-hair')}>
                      {x.body}
                      <span className={cx('ml-2 inline-block translate-y-0.5 text-[11px]', mine ? 'text-white/70' : 'text-ink-2')}>{timeOf(x.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {error && <p className="border-t border-hair bg-surface px-5 pt-2 text-[13px] text-sos">{error}</p>}
      <form
        className="flex items-center gap-2 border-t border-hair bg-surface px-3 pt-3 pb-[calc(var(--bottom-inset)_-_4px)]"
        onSubmit={(e) => {
          e.preventDefault()
          void onSend()
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Сообщение"
          maxLength={1000}
          disabled={status === 'unavailable'}
          className="h-11 min-w-0 flex-1 rounded-full bg-fill px-4 text-[15px] text-ink outline-none placeholder:text-ink-2"
          style={{ outline: 'none' }}
        />
        <button
          type="submit"
          aria-label="Отправить"
          disabled={!input.trim() || sending || status === 'unavailable'}
          className="press grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white disabled:bg-fill disabled:text-ink-2"
        >
          <ArrowUp size={20} />
        </button>
      </form>
    </div>
  )
}
