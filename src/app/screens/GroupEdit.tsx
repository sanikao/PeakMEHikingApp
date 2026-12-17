import { useState, type ReactNode } from 'react'
import { Banknote, CalendarDays, ChevronLeft, Clock, MapPin, Minus, Plus, Users } from 'lucide-react'
import { TODAY, toISO } from '../data'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { Button, IconButton, cx } from '../ui'

const inputCls = 'h-12 w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-2'

function Field({ title, hint, error, children }: { title: string; hint?: string; error?: boolean; children: ReactNode }) {
  return (
    <section className="pt-6">
      <h2 className="px-1 pb-2 text-[13px] font-medium text-ink-2">{title}</h2>
      {children}
      {hint && <p className={cx('px-1 pt-2 text-[12px] leading-[17px]', error ? 'text-risk-danger' : 'text-ink-2')}>{hint}</p>}
    </section>
  )
}

/** Organizer's form for changing a group hike; opens with the current values. */
export default function GroupEdit({ id }: { id: string }) {
  const { back } = useNav()
  const { getGroup, updateGroup } = useTrips()
  const g = getGroup(id)

  const [title, setTitle] = useState(g?.title ?? '')
  const [description, setDescription] = useState(g?.description ?? '')
  const [date, setDate] = useState(g?.dateISO ?? '')
  const [place, setPlace] = useState(g?.meetPlace ?? '')
  const [time, setTime] = useState(g?.meetTime ?? '06:00')
  const [seats, setSeats] = useState(g?.seatsTotal ?? 8)
  const [price, setPrice] = useState(g ? String(g.price) : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  if (!g || !g.mine)
    return (
      <div className="absolute inset-0 bg-bg px-4 pt-[calc(var(--top-inset)_+_5px)]">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <p className="px-1 pt-10 text-center text-[14px] text-ink-2">{g ? 'Изменять поход может только организатор.' : 'Поход не найден'}</p>
      </div>
    )

  // seats already taken: members in the app plus people who signed up elsewhere
  const taken = g.seatsTotal - g.seatsLeft
  const today = toISO(TODAY)
  const titleOk = title.trim().length >= 3 && title.trim().length <= 80
  const placeOk = place.trim().length >= 2
  const dateOk = !!date && date >= today
  const valid = titleOk && placeOk && dateOk && /^\d{2}:\d{2}$/.test(time) && seats >= Math.max(2, taken)
  const changed =
    title.trim() !== g.title ||
    description.trim() !== (g.description ?? '') ||
    date !== g.dateISO ||
    place.trim() !== g.meetPlace ||
    time !== g.meetTime ||
    seats !== g.seatsTotal ||
    (Number(price) || 0) !== g.price

  const save = async () => {
    setSaving(true)
    setError('')
    const r = await updateGroup(g.id, {
      title: title.trim(),
      description: description.trim(),
      dateISO: date,
      meetingPoint: place.trim(),
      meetingTime: time,
      seatsTotal: seats,
      price: Number(price) || 0,
    })
    setSaving(false)
    if (r.ok) back()
    else setError(r.error)
  }

  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto px-5 pt-[calc(var(--top-inset)_+_5px)] pb-[calc(var(--bottom-inset)_+_110px)]">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <h1 className="mt-3 px-1 text-title text-ink">Редактировать поход</h1>

        <Field title="Название" hint={titleOk ? undefined : 'От 3 до 80 символов'} error={!titleOk}>
          <div className="rounded-card border border-hair bg-surface px-4">
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Название похода" className={inputCls} style={{ outline: 'none' }} />
          </div>
        </Field>

        <Field title="Описание" hint={`${description.length} / 1000`}>
          <div className="rounded-card border border-hair bg-surface px-4">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Что взять, какой темп, где ночуем"
              className="w-full resize-none bg-transparent py-3 text-[16px] leading-[22px] text-ink outline-none placeholder:text-ink-2"
              style={{ outline: 'none' }}
            />
          </div>
        </Field>

        <Field title="Дата и сбор" hint={dateOk ? 'Если вы перенесёте дату, она изменится и у всех участников.' : 'Выберите сегодняшнюю или будущую дату'} error={!dateOk}>
          <div className="overflow-hidden rounded-card border border-hair bg-surface">
            <label className="flex items-center gap-3.5 px-4">
              <CalendarDays size={20} className="shrink-0 text-ink-2" />
              <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} aria-label="Дата" className={inputCls} style={{ outline: 'none' }} />
            </label>
            <label className="flex items-center gap-3.5 border-t border-hair px-4">
              <Clock size={20} className="shrink-0 text-ink-2" />
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Время сбора" className={inputCls} style={{ outline: 'none' }} />
            </label>
            <label className="flex items-center gap-3.5 border-t border-hair px-4">
              <MapPin size={20} className="shrink-0 text-ink-2" />
              <input value={place} onChange={(e) => setPlace(e.target.value)} maxLength={120} placeholder="Место сбора" aria-label="Место сбора" className={inputCls} style={{ outline: 'none' }} />
            </label>
          </div>
        </Field>

        <Field title="Участники и цена" hint={`Уже записано: ${taken}. Мест не может быть меньше.`}>
          <div className="overflow-hidden rounded-card border border-hair bg-surface">
            <div className="flex items-center gap-3.5 px-4 py-2">
              <Users size={20} className="shrink-0 text-ink-2" />
              <span className="flex-1 text-[16px] text-ink">Всего мест</span>
              <div className="flex items-center gap-1">
                <IconButton icon={Minus} label="Меньше" size={36} onClick={() => setSeats((n) => Math.max(Math.max(2, taken), n - 1))} />
                <span className="w-8 text-center text-[17px] font-semibold text-ink">{seats}</span>
                <IconButton icon={Plus} label="Больше" size={36} onClick={() => setSeats((n) => Math.min(50, n + 1))} />
              </div>
            </div>
            <label className="flex items-center gap-3.5 border-t border-hair px-4">
              <Banknote size={20} className="shrink-0 text-ink-2" />
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 7))}
                inputMode="numeric"
                placeholder="Цена за участника, 0 — бесплатно"
                aria-label="Цена за участника"
                className={inputCls}
                style={{ outline: 'none' }}
              />
              <span className="shrink-0 text-[15px] text-ink-2">сом</span>
            </label>
          </div>
        </Field>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-hair bg-surface px-5 pt-3 pb-[var(--bottom-inset)]">
        {error && <p className="pb-2 text-[13px] leading-[18px] text-sos">{error}</p>}
        <Button size="md" full disabled={!valid || !changed || saving} onClick={() => void save()}>
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </div>
    </div>
  )
}
