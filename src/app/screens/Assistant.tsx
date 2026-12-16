import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, CalendarDays, Check, ChevronLeft, Info, Mountain as MountainIcon, Sparkles } from 'lucide-react'
import { getMountain, weekWeather, type Mountain, type Risk } from '../data'
import { useLang } from '../i18n'
import { useAuth } from '../auth'
import { useNav } from '../nav'
import { IconButton, cx, riskColor } from '../ui'

type Msg = { id: number; role: 'ai' | 'user'; kind: 'text' | 'assessment'; text?: string }

const ASSESS_PROMPT = 'Оцени риски восхождения'
const PROMPTS = [ASSESS_PROMPT, 'Что взять с собой?', 'Когда лучше выйти?', 'Нужен ли гид?', 'Есть ли связь на маршруте?']
const REPLIES: Record<string, string> = {
  'Что взять с собой?': 'Отметьте собранное в чек-листе выше. Для кулуара обязательны кошки, ледоруб и каска — без них на маршрут лучше не выходить.',
  'Когда лучше выйти?': 'Лучшее окно — 04:00–12:00. Выходите с хижины Рацека до 4:00: к 9:00 будете на вершине и успеете спуститься до усиления ветра после 14:00.',
  'Нужен ли гид?': 'Если это ваша первая четырёхтысячница — да. Гида можно найти в альплагере Ала-Арча, в среднем от 6 000 сом в день. В PeakME есть группы с сертифицированными гидами.',
  'Есть ли связь на маршруте?': 'Связь устойчива до хижины Рацека (3370 м), выше — нестабильная. Скачайте офлайн-карту и оставьте план маршрута близким.',
}

const LEVELS: { id: Risk; label: string }[] = [
  { id: 'low', label: 'Низкий' },
  { id: 'moderate', label: 'Умеренный' },
  { id: 'high', label: 'Высокий' },
  { id: 'danger', label: 'Опасный' },
]

function RiskCard({ m }: { m: Mountain }) {
  const factors: { name: string; note: string; risk: Risk }[] = [
    { name: 'Погода', note: 'Ясно утром, ветер до 16 м/с после 14:00', risk: 'moderate' },
    { name: 'Высота', note: `${m.height} м — возможны симптомы горной болезни`, risk: 'moderate' },
    { name: 'Сложность', note: 'Ледник и кулуар, нужны кошки и ледоруб', risk: 'high' },
    { name: 'Световой день', note: '15 ч 20 мин · рассвет 5:04, закат 20:24', risk: 'low' },
  ]
  return (
    <div className="rounded-card border border-hair bg-surface p-5">
      <div className="text-[13px] text-ink-2">Оценка риска</div>
      <div className="mt-0.5 text-[22px] leading-7 font-semibold tracking-[-0.02em] text-ink">Умеренный риск</div>
      {/* 4-colour scale with marker */}
      <div className="mt-4 grid grid-cols-4 gap-1">
        {LEVELS.map((l) => (
          <div key={l.id}>
            <div className={cx('h-1.5 rounded-full', l.id !== 'moderate' && 'opacity-35')} style={{ background: riskColor[l.id] }} />
            <div className={cx('mt-1.5 text-[11px]', l.id === 'moderate' ? 'font-semibold text-ink' : 'text-ink-2')}>{l.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-col">
        {factors.map((f, i) => (
          <div key={f.name} className={cx('flex items-start gap-3 py-3', i > 0 && 'border-t border-hair')}>
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: riskColor[f.risk] }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-ink">{f.name}</span>
                <span className="text-[12px] text-ink-2">{LEVELS.find((l) => l.id === f.risk)?.label}</span>
              </div>
              <div className="mt-0.5 text-[14px] leading-[20px] text-ink-2">{f.note}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 rounded-[14px] bg-fill p-3.5 text-[14px] leading-[20px] text-ink">Выходите с хижины Рацека до 4:00 и начинайте спуск не позже 12:00.</p>
    </div>
  )
}

const GEAR: { cat: string; items: [string, boolean][] }[] = [
  { cat: 'Одежда', items: [['Мембранная куртка', true], ['Пуховка', true], ['Термобельё', true], ['Перчатки — 2 пары', true], ['Шапка и бафф', true], ['Солнцезащитные очки', false]] },
  { cat: 'Снаряжение', items: [['Кошки', true], ['Ледоруб', false], ['Каска', false], ['Налобный фонарь', true], ['Треккинговые палки', true], ['Пауэрбанк', false]] },
  { cat: 'Еда и вода', items: [['Вода, 2 л', true], ['Термос', false], ['Перекусы на 2 дня', true], ['Газ и горелка', false]] },
  { cat: 'Аптечка', items: [['Обезболивающее', true], ['Пластыри и бинт', true], ['Крем SPF 50', false], ['Таблетки от горной болезни', false]] },
]

function GearCard() {
  const [done, setDone] = useState(() => new Set(GEAR.flatMap((g) => g.items.filter(([, d]) => d).map(([n]) => n))))
  const total = GEAR.reduce((n, g) => n + g.items.length, 0)
  const toggle = (n: string) =>
    setDone((s) => {
      const x = new Set(s)
      x.has(n) ? x.delete(n) : x.add(n)
      return x
    })
  return (
    <div className="rounded-card border border-hair bg-surface p-5">
      <div className="flex items-baseline justify-between">
        <span className="text-section text-ink">Снаряжение</span>
        <span className="text-[14px] text-ink-2">
          <span className="font-semibold text-ink">{done.size}</span> из {total}
        </span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-fill">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(done.size / total) * 100}%` }} />
      </div>
      {GEAR.map((g) => (
        <div key={g.cat} className="pt-5">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[13px] font-medium text-ink-2">{g.cat}</span>
            <span className="text-[12px] text-ink-2">
              {g.items.filter(([n]) => done.has(n)).length}/{g.items.length}
            </span>
          </div>
          {g.items.map(([n]) => {
            const on = done.has(n)
            return (
              <button key={n} role="checkbox" aria-checked={on} onClick={() => toggle(n)} className="flex h-11 w-full items-center gap-3 text-left">
                <span className={cx('grid size-[22px] shrink-0 place-items-center rounded-[7px] transition-colors', on ? 'bg-primary text-white' : 'border-[1.5px] border-hair')}>
                  {on && <Check size={14} strokeWidth={3} style={{ strokeWidth: 3 }} />}
                </span>
                <span className={cx('text-[15px] transition-colors', on ? 'text-ink-2 line-through decoration-ink-2/40' : 'text-ink')}>{n}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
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

export default function Assistant({ mountainId = 'uchitel', day = 0, intent }: { mountainId?: string; day?: number; intent?: 'assess' }) {
  const m = getMountain(mountainId)
  const w = weekWeather[day]
  const { back } = useNav()
  const { t } = useLang()
  const { firstName } = useAuth()
  const nextId = useRef(3)
  const scroller = useRef<HTMLDivElement>(null)
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    { id: 0, role: 'ai', kind: 'text', text: `Салам${firstName ? `, ${firstName}` : ''}! Я помогу оценить риски и собрать снаряжение для восхождения на ${m.name}.` },
    ...(intent === 'assess'
      ? ([
          { id: 1, role: 'user', kind: 'text', text: `${ASSESS_PROMPT} на ${w.day.toLowerCase()}, ${w.date} июня` },
          { id: 2, role: 'ai', kind: 'assessment' },
        ] as Msg[])
      : []),
  ])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  const send = (text: string) => {
    const q = text.trim()
    if (!q || typing) return
    setInput('')
    setMsgs((s) => [...s, { id: nextId.current++, role: 'user', kind: 'text', text: q }])
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      const reply: Msg = q.startsWith(ASSESS_PROMPT)
        ? { id: nextId.current++, role: 'ai', kind: 'assessment' }
        : { id: nextId.current++, role: 'ai', kind: 'text', text: REPLIES[q] ?? `Учту это в плане восхождения на ${m.name}. Уточните дату или маршрут — и я пересчитаю риски.` }
      setMsgs((s) => [...s, reply])
    }, 1100)
  }

  const hasAssessment = msgs.some((x) => x.kind === 'assessment')
  const prompts = PROMPTS.filter((p) => !(p === ASSESS_PROMPT && hasAssessment))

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
            <MountainIcon size={14} className="text-ink-2" /> {m.name}
          </span>
          <span className="flex h-8 items-center gap-1.5 rounded-full bg-fill px-3 text-[13px] font-medium text-ink">
            <CalendarDays size={14} className="text-ink-2" /> {w.day}, {w.date} июня
          </span>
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
            ) : x.kind === 'text' ? (
              <AIBubble key={x.id}>
                <div className="w-fit rounded-[20px] rounded-tl-[6px] bg-surface px-4 py-2.5 text-[15px] leading-[22px] text-ink ring-1 ring-hair">{x.text}</div>
              </AIBubble>
            ) : (
              <AIBubble key={x.id}>
                <div className="flex flex-col gap-3">
                  <RiskCard m={m} />
                  <GearCard />
                  <p className="flex items-start gap-1.5 px-1 text-[12px] leading-[17px] text-ink-2">
                    <Info size={14} className="mt-px shrink-0" /> Рекомендации ИИ не заменяют опытного гида
                  </p>
                </div>
              </AIBubble>
            ),
          )}
          {typing && (
            <AIBubble>
              <div className="flex h-10 w-fit items-center gap-1 rounded-[20px] rounded-tl-[6px] bg-surface px-4 ring-1 ring-hair" aria-label="ИИ печатает">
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
            <button key={p} onClick={() => send(p === ASSESS_PROMPT ? `${p} на ${w.day.toLowerCase()}, ${w.date} июня` : p)} className="press h-9 shrink-0 rounded-full border border-hair px-3.5 text-[13px] font-medium whitespace-nowrap text-ink">
              {p}
            </button>
          ))}
        </div>
        <form
          className="mt-3 flex items-center gap-2 px-4"
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Спросите о маршруте, погоде, снаряжении"
            className="h-12 min-w-0 flex-1 rounded-full bg-fill px-5 text-[15px] text-ink outline-none placeholder:text-ink-2"
            style={{ outline: 'none' }}
          />
          <button type="submit" aria-label="Отправить" disabled={!input.trim()} className="press grid size-12 shrink-0 place-items-center rounded-full bg-primary text-white disabled:bg-hair disabled:text-ink-2">
            <ArrowUp size={22} />
          </button>
        </form>
      </div>
    </div>
  )
}
