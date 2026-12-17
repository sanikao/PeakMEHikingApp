import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, CalendarDays, ChevronLeft, Info, Mountain as MountainIcon, Sparkles } from 'lucide-react'
import { TODAY, addDays, fmtDate, getMountain, toISO } from '../data'
import { supabase } from '../../lib/supabase'
import { useLang } from '../i18n'
import { useAuth } from '../auth'
import { useNav } from '../nav'
import { IconButton, cx } from '../ui'

type Msg = { id: number; role: 'ai' | 'user'; text: string; error?: boolean }

const ASSESS_PROMPT = 'Оцени риски восхождения'
const PROMPTS = [ASSESS_PROMPT, 'Что взять с собой?', 'Когда лучше выйти?', 'Нужен ли гид?', 'Есть ли связь на маршруте?']
/** Opened without a mountain: questions about the whole catalog. */
const GENERAL_PROMPTS = ['Куда пойти новичку?', 'Что взять в поход на один день?', 'Как добраться до Ала-Арчи?', 'Что делать при горной болезни?', 'Сравни Ала-Куль и Ак-Сай']

/** Light clean-up of model formatting: no markdown asterisks or headings. */
const clean = (s: string) =>
  s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .trim()

async function errorText(error: unknown): Promise<string> {
  const ctx = (error as { context?: Response })?.context
  let code = ''
  let limit = 0
  if (ctx && typeof ctx.json === 'function') {
    try {
      const b = (await ctx.clone().json()) as { error?: string; limit?: number }
      code = b.error ?? ''
      limit = b.limit ?? 0
    } catch {
      /* not JSON */
    }
  }
  const status = ctx?.status
  if (code === 'not_configured') return 'ИИ-помощник ещё не подключён: в Supabase не добавлен ключ модели.'
  if (code === 'limit_reached') return `Сегодня исчерпан лимит вопросов${limit ? ` (${limit} в сутки)` : ''}. Попробуйте завтра.`
  if (code === 'not_authenticated' || status === 401) return 'Сессия истекла. Войдите в аккаунт заново.'
  if (status === 404) return 'ИИ-помощник пока недоступен на сервере.'
  if (code === 'model_error') return 'Модель не ответила. Попробуйте ещё раз через минуту.'
  if (!ctx) return 'Нет соединения. Проверьте интернет и попробуйте ещё раз.'
  return 'Не удалось получить ответ. Попробуйте ещё раз.'
}

function AIBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex animate-[fadeUp_.4s_cubic-bezier(.2,.8,.2,1)] gap-2.5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-primary text-white">
        <Sparkles size={16} />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export default function Assistant({ mountainId, day, intent }: { mountainId?: string; day?: number; intent?: 'assess' }) {
  // without a mountain the assistant answers about the whole catalog
  const m = mountainId ? getMountain(mountainId) : null
  // `day` is the index of the day picked in the mountain's weather strip (starts 3 days from today)
  const dateISO = day !== undefined ? toISO(addDays(TODAY, day + 3)) : null
  const { back } = useNav()
  const { t, lang } = useLang()
  const { firstName } = useAuth()
  const nextId = useRef(1)
  const scroller = useRef<HTMLDivElement>(null)
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const hello = `Салам${firstName ? `, ${firstName}` : ''}!`
  const greeting = m
    ? `${hello} Я помогу оценить риски, погоду и снаряжение для восхождения на ${m.name}. Можно спрашивать и про другие горы.`
    : `${hello} Помогу выбрать гору и маршрут, подсказать погоду, снаряжение, дорогу и безопасность в горах Кыргызстана. Спрашивайте.`
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 0, role: 'ai', text: greeting }])
  const assessText = `${ASSESS_PROMPT}${dateISO ? ` на ${fmtDate(dateISO).toLowerCase()}` : ' на ближайшие дни'}`
  const started = useRef(false)

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  const send = async (text: string) => {
    const q = text.trim().slice(0, 2000)
    if (!q || typing) return
    setInput('')
    const history = [...msgs.filter((x) => x.id !== 0 && !x.error), { id: nextId.current++, role: 'user' as const, text: q }]
    setMsgs((s) => [...s, history[history.length - 1]])
    setTyping(true)
    const { data, error } = await supabase.functions.invoke('ai-assistant', {
      body: {
        mountainId: m?.id,
        date: dateISO,
        lang,
        messages: history.map((x) => ({ role: x.role === 'ai' ? 'assistant' : 'user', content: x.text })),
      },
    })
    setTyping(false)
    const answer = !error && typeof (data as { answer?: unknown })?.answer === 'string' ? clean((data as { answer: string }).answer) : ''
    if (answer) setMsgs((s) => [...s, { id: nextId.current++, role: 'ai', text: answer }])
    else {
      if (error) console.error('[PeakME] AI request failed', error)
      const text = error ? await errorText(error) : 'Не удалось получить ответ. Попробуйте ещё раз.'
      setMsgs((s) => [...s, { id: nextId.current++, role: 'ai', text, error: true }])
    }
  }

  // Opened with "Оценить риски": ask right away
  useEffect(() => {
    if (intent === 'assess' && m && !started.current) {
      started.current = true
      void send(assessText)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const asked = new Set(msgs.filter((x) => x.role === 'user').map((x) => x.text))
  const prompts = (m ? PROMPTS : GENERAL_PROMPTS).filter((p) => !asked.has(p) && !(p === ASSESS_PROMPT && asked.has(assessText)))

  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      {/* header with context chips */}
      <header className="border-b border-hair bg-surface px-4 pt-[calc(var(--top-inset)_+_5px)] pb-3">
        <div className="flex items-center gap-2">
          <IconButton icon={ChevronLeft} label={t('btn.back')} variant="plain" onClick={back} />
          <div className="min-w-0 flex-1">
            <div className="text-[17px] font-semibold text-ink">{t('ai.helper')}</div>
            <div className="flex items-center gap-1.5 text-[12px] text-ink-2">
              <span className="size-1.5 rounded-full bg-risk-low" /> Учитывает прогноз и маршрут
            </div>
          </div>
        </div>
        <div className="mt-3 flex gap-2 pl-1">
          <span className="flex h-8 items-center gap-1.5 rounded-full bg-fill px-3 text-[13px] font-medium text-ink">
            <MountainIcon size={14} className="text-ink-2" /> {m ? m.name : 'Все горы каталога'}
          </span>
          {m && (
            <span className="flex h-8 items-center gap-1.5 rounded-full bg-fill px-3 text-[13px] font-medium text-ink">
              <CalendarDays size={14} className="text-ink-2" /> {dateISO ? fmtDate(dateISO) : 'Прогноз на 10 дней'}
            </span>
          )}
        </div>
      </header>

      {/* conversation */}
      <div ref={scroller} className="no-scrollbar flex-1 overflow-y-auto px-4 pt-5 pb-4">
        <div className="flex flex-col gap-5">
          {msgs.map((x) =>
            x.role === 'user' ? (
              <div key={x.id} className="flex animate-[fadeUp_.3s_ease-out] justify-end pl-12">
                <div className="rounded-[20px] rounded-br-[6px] bg-primary px-4 py-2.5 text-[15px] leading-[21px] text-white">{x.text}</div>
              </div>
            ) : (
              <AIBubble key={x.id}>
                <div className={cx('w-fit rounded-[20px] rounded-tl-[6px] px-4 py-2.5 text-[15px] leading-[22px] break-words whitespace-pre-wrap ring-1', x.error ? 'bg-fill text-ink-2 ring-transparent' : 'bg-surface text-ink ring-hair')}>{x.text}</div>
              </AIBubble>
            ),
          )}
          {msgs.length > 1 && (
            <p className="flex items-start gap-1.5 pl-[42px] text-[12px] leading-[17px] text-ink-2">
              <Info size={14} className="mt-px shrink-0" /> Ответы ИИ могут ошибаться и не заменяют гида. Прогноз погоды — Open-Meteo.
            </p>
          )}
          {typing && (
            <AIBubble>
              <div className="flex h-10 w-fit items-center gap-1 rounded-[20px] rounded-tl-[6px] bg-surface px-4 ring-1 ring-hair" aria-label="ИИ думает">
                <span className="mr-1.5 text-[13px] text-ink-2">{m ? 'Смотрю прогноз и маршрут' : 'Думаю'}</span>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 animate-[pulseDot_1s_ease-in-out_infinite] rounded-full bg-ink-2" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </AIBubble>
          )}
        </div>
      </div>

      {/* suggested prompts + input */}
      <div className="border-t border-hair bg-surface pt-3 pb-[calc(var(--bottom-inset)_-_4px)]">
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4">
          {prompts.map((p) => (
            <button key={p} disabled={typing} onClick={() => void send(p === ASSESS_PROMPT ? assessText : p)} className="press h-9 shrink-0 rounded-full border border-hair px-3.5 text-[13px] font-medium whitespace-nowrap text-ink">
              {p}
            </button>
          ))}
        </div>
        <form
          className="mt-3 flex items-center gap-2 px-4"
          onSubmit={(e) => {
            e.preventDefault()
            void send(input)
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={2000}
            placeholder="Спросите о горах, погоде, снаряжении"
            className="h-12 min-w-0 flex-1 rounded-full bg-fill px-5 text-[15px] text-ink outline-none placeholder:text-ink-2"
            style={{ outline: 'none' }}
          />
          <button type="submit" aria-label="Отправить" disabled={!input.trim() || typing} className="press grid size-12 shrink-0 place-items-center rounded-full bg-primary text-white disabled:bg-hair disabled:text-ink-2">
            <ArrowUp size={22} />
          </button>
        </form>
      </div>
    </div>
  )
}
