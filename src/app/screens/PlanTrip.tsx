import { useState, type ReactNode } from 'react'
import { Banknote, Check, ChevronLeft, ChevronRight, Clock, MapPin, Minus, Phone, Plus, ShieldCheck, Trash2, UserRound, Users } from 'lucide-react'
import { TODAY, addDays, fmtDate, getMountain, mountains, toISO, weatherFor, weekday } from '../data'
import { useNav } from '../nav'
import { useTrips, type Trip } from '../trips'
import { GearSection } from '../components/cards'
import { BottomSheet, Button, IconButton, Segmented, cx, riskColor } from '../ui'

function Field({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="pt-7">
      <h2 className="px-1 pb-2 text-[13px] font-medium text-ink-2">{title}</h2>
      {children}
      {hint && <p className="px-1 pt-2 text-[12px] leading-[17px] text-ink-2">{hint}</p>}
    </section>
  )
}

const inputCls = 'h-12 w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-2'
const DAYS = Array.from({ length: 14 }, (_, i) => toISO(addDays(TODAY, i + 1)))
const RETURN_TIMES = ['14:00', '16:00', '18:00', '20:00', '22:00']

export default function PlanTrip({ mountainId = 'uchitel', group = false, tripId }: { mountainId?: string; group?: boolean; tripId?: string }) {
  const { back } = useNav()
  const { trips, status } = useTrips()
  if (!tripId) return <TripForm mountainId={mountainId} group={group} />
  const trip = trips.find((t) => t.id === tripId && !t.groupId)
  if (!trip)
    return (
      <div className="absolute inset-0 bg-bg px-4 pt-[calc(var(--top-inset)_+_5px)]">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <p className="px-1 pt-10 text-center text-[14px] text-ink-2">{status === 'loading' ? 'Загрузка…' : 'Поход не найден — возможно, он уже отменён.'}</p>
      </div>
    )
  return <TripForm mountainId={trip.mountainId} trip={trip} />
}

function TripForm({ mountainId, group = false, trip }: { mountainId: string; group?: boolean; trip?: Trip }) {
  const { back, setTab, push } = useNav()
  const { addTrip, createGroup, updateTrip, cancelTrip } = useTrips()
  const editing = !!trip
  const [mId, setMId] = useState(mountainId)
  const m = getMountain(mId)
  const [route, setRoute] = useState(() => (trip ? Math.max(0, getMountain(trip.mountainId).routes.findIndex((r) => r.name === trip.routeName)) : 0))
  const [date, setDate] = useState(trip?.dateISO ?? DAYS[2])
  // when editing, keep the trip's own date selectable even if it's outside the next 14 days
  const days = trip && !DAYS.includes(trip.dateISO) ? [trip.dateISO, ...DAYS].sort() : DAYS
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [mode, setMode] = useState<'personal' | 'group'>(group ? 'group' : 'personal')
  const [size, setSize] = useState(8)
  const [meet, setMeet] = useState('Бишкек, Филармония, 06:00')
  const [price, setPrice] = useState('')
  const [contactName, setContactName] = useState(trip?.contactName ?? '')
  const [contactPhone, setContactPhone] = useState(trip?.contactPhone ?? '')
  const [returnTime, setReturnTime] = useState(trip?.returnTime || '18:00')
  const [pickMountain, setPickMountain] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const isGroup = mode === 'group'
  const valid = contactName.trim() && contactPhone.replace(/\D/g, '').length >= 9 && (!isGroup || meet.trim())

  const save = async () => {
    const routeName = m.routes[route].name
    setError('')
    if (isGroup) {
      // "Бишкек, Филармония, 06:00" → place + time
      const tm = meet.trim().match(/^(.*?)[,\s]*(\d{1,2})[:.](\d{2})$/)
      if (!tm || Number(tm[2]) > 23 || Number(tm[3]) > 59 || tm[1].trim().length < 2) {
        setError('Укажите место и время сбора, например «Бишкек, Филармония, 06:00».')
        return
      }
      setSaving(true)
      const r = await createGroup(
        {
          mountainId: m.id,
          title: `${m.name} — сборная группа`,
          dateISO: date,
          meetingPoint: tm[1].trim().slice(0, 120),
          meetingTime: `${tm[2].padStart(2, '0')}:${tm[3]}`,
          seatsTotal: size,
          price: Number(price) || 0,
        },
        { routeName, contactName, contactPhone, returnTime },
      )
      setSaving(false)
      if (!r.ok) return setError(r.error)
      setTab('groups')
      if (r.id) push({ name: 'group', id: r.id })
    } else if (trip) {
      setSaving(true)
      const r = await updateTrip(trip.id, { mountainId: m.id, routeName, dateISO: date, contactName, contactPhone, returnTime })
      setSaving(false)
      if (!r.ok) return setError(r.error)
      back()
    } else {
      setSaving(true)
      const r = await addTrip({ mountainId: m.id, routeName, dateISO: date, contactName, contactPhone, returnTime })
      setSaving(false)
      if (!r.ok) return setError(r.error)
      setTab('home')
    }
  }

  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto px-5 pt-[calc(var(--top-inset)_+_5px)] pb-[calc(var(--bottom-inset)_+_96px)]">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <h1 className="mt-3 px-1 text-title text-ink">{editing ? 'Мой поход' : group ? 'Создать группу' : 'Создать поход'}</h1>

        <Field title="Гора">
          <button onClick={() => setPickMountain(true)} className="flex w-full items-center gap-3.5 rounded-card border border-hair bg-surface p-3 text-left active:bg-fill">
            <img src={m.photo} alt="" className="size-14 rounded-[14px] object-cover" />
            <div className="min-w-0 flex-1">
              <div className="text-[16px] font-semibold text-ink">{m.name}</div>
              <div className="text-[13px] text-ink-2">
                {m.height} м · {m.region} обл.
              </div>
            </div>
            <span className="text-[14px] text-ink-2">Изменить</span>
            <ChevronRight size={18} className="text-ink-2" />
          </button>
        </Field>

        <Field title="Маршрут">
          <div className="overflow-hidden rounded-card border border-hair bg-surface">
            {m.routes.map((r, i) => (
              <button key={r.name} onClick={() => setRoute(i)} className={cx('flex w-full items-center gap-3 px-4 py-3.5 text-left', i > 0 && 'border-t border-hair')}>
                <span className={cx('grid size-[22px] shrink-0 place-items-center rounded-full', route === i ? 'bg-primary text-white' : 'border-[1.5px] border-hair')}>
                  {route === i && <Check size={13} style={{ strokeWidth: 3 }} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-ink">{r.name}</span>
                  <span className="block text-[13px] text-ink-2">
                    {r.distanceKm} км · {r.time} · +{r.gain} м
                  </span>
                </span>
              </button>
            ))}
          </div>
        </Field>

        <div className="pt-7">
          <GearSection key={m.id} m={m} />
        </div>
        <Field title="Дата" hint={weatherFor(date) ? `Прогноз: ${weatherFor(date).baseT > 0 ? '+' : ''}${weatherFor(date).baseT}° у подножия, ветер ${weatherFor(date).wind} м/с` : 'Прогноз появится за 7 дней до выхода'}>
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5">
            {days.map((iso) => {
              const d = new Date(iso + 'T00:00')
              const w = weatherFor(iso)
              const on = iso === date
              return (
                <button
                  key={iso}
                  onClick={() => setDate(iso)}
                  className={cx('flex w-[52px] shrink-0 flex-col items-center gap-1 rounded-[16px] py-2.5 transition-colors', on ? 'bg-primary text-white' : 'border border-hair bg-surface text-ink')}
                >
                  <span className={cx('text-[12px]', on ? 'text-white/75' : 'text-ink-2')}>{weekday(d)}</span>
                  <span className="text-[16px] font-semibold">{d.getDate()}</span>
                  <span className="size-1.5 rounded-full" style={{ background: w ? riskColor[w.risk] : 'transparent' }} />
                </button>
              )
            })}
          </div>
        </Field>

        {!editing && (
        <Field title="Формат" hint={isGroup ? 'Другие смогут найти поход во вкладке «Группы», присоединиться и общаться в общем чате.' : 'Личный поход видите только вы. Чтобы был чат с участниками, выберите «Групповой».'}>
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { id: 'personal', label: <><UserRound size={15} /> Личный</> },
              { id: 'group', label: <><Users size={15} /> Групповой</> },
            ]}
          />
        </Field>
        )}

        {isGroup && (
          <Field title="Группа">
            <div className="overflow-hidden rounded-card border border-hair bg-surface">
              <div className="flex items-center gap-3.5 px-4 py-2">
                <Users size={20} className="shrink-0 text-ink-2" />
                <span className="flex-1 text-[16px] text-ink">Количество участников</span>
                <div className="flex items-center gap-1">
                  <IconButton icon={Minus} label="Меньше" size={36} onClick={() => setSize((n) => Math.max(2, n - 1))} />
                  <span className="w-8 text-center text-[17px] font-semibold text-ink">{size}</span>
                  <IconButton icon={Plus} label="Больше" size={36} onClick={() => setSize((n) => Math.min(16, n + 1))} />
                </div>
              </div>
              <label className="flex items-center gap-3.5 border-t border-hair px-4">
                <MapPin size={20} className="shrink-0 text-ink-2" />
                <input value={meet} onChange={(e) => setMeet(e.target.value)} placeholder="Место и время встречи" aria-label="Место встречи" className={inputCls} style={{ outline: 'none' }} />
              </label>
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
        )}

        <Field title="Экстренный контакт" hint="Сохраняется в плане похода. Расскажите этому человеку о маршруте заранее.">
          <div className="overflow-hidden rounded-card border border-hair bg-surface">
            <label className="flex items-center gap-3.5 px-4">
              <UserRound size={20} className="shrink-0 text-ink-2" />
              <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Имя" aria-label="Имя контакта" className={inputCls} style={{ outline: 'none' }} />
            </label>
            <label className="flex items-center gap-3.5 border-t border-hair px-4">
              <Phone size={20} className="shrink-0 text-ink-2" />
              <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} inputMode="tel" placeholder="+996" aria-label="Телефон контакта" className={inputCls} style={{ outline: 'none' }} />
            </label>
          </div>
        </Field>

        <Field title="Время возвращения" hint="В этот день на Главной появится кнопка «Я вернулся». Автоматических уведомлений контакту пока нет — договоритесь, что он позвонит, если вы не выйдете на связь.">
          <div className="flex flex-wrap gap-2">
            {RETURN_TIMES.map((tm) => (
              <button
                key={tm}
                onClick={() => setReturnTime(tm)}
                className={cx('flex h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium transition-colors', returnTime === tm ? 'bg-primary text-white' : 'bg-fill text-ink')}
              >
                <Clock size={14} /> {tm}
              </button>
            ))}
          </div>
        </Field>

        <div className="mt-7 flex items-start gap-3 rounded-[16px] bg-mist p-4">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-primary" />
          <p className="text-[14px] leading-[20px] text-ink">
            {m.permit ? 'Для этого маршрута нужен пропуск в погранзону — оформите его заранее.' : 'Пропуск в погранзону не нужен.'} Связь: {m.signal.toLowerCase()}.
          </p>
        </div>

        {editing && (
          <div className="pt-6 text-center">
            <button onClick={() => setConfirmCancel(true)} className="inline-flex items-center gap-1.5 text-[14px] font-medium text-sos">
              <Trash2 size={15} /> Отменить поход
            </button>
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-hair bg-surface px-5 pt-3 pb-[var(--bottom-inset)]">
        {error && <p className="pb-2 text-[13px] leading-[18px] text-sos">{error}</p>}
        <Button size="md" full disabled={!valid || saving} onClick={() => void save()}>
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </div>

      {trip && (
        <BottomSheet open={confirmCancel} title="Отменить поход?" onClose={() => !saving && setConfirmCancel(false)}>
          <div className="pb-4">
            <p className="text-[15px] leading-[22px] text-ink-2">
              {m.name}, {fmtDate(trip.dateISO).toLowerCase()} — поход исчезнет из списка «Мои походы».
            </p>
            {error && <p className="pt-3 text-[13px] text-sos">{error}</p>}
            <div className="mt-5 flex gap-3">
              <Button size="md" variant="secondary" className="flex-1" disabled={saving} onClick={() => setConfirmCancel(false)}>
                Оставить
              </Button>
              <Button
                size="md"
                className="flex-1 bg-sos!"
                disabled={saving}
                onClick={async () => {
                  setSaving(true)
                  setError('')
                  const r = await cancelTrip(trip.id)
                  setSaving(false)
                  if (!r.ok) return setError(r.error)
                  setConfirmCancel(false)
                  back()
                }}
              >
                {saving ? 'Отменяем…' : 'Отменить поход'}
              </Button>
            </div>
          </div>
        </BottomSheet>
      )}

      <BottomSheet open={pickMountain} title="Выберите гору" onClose={() => setPickMountain(false)}>
        <div className="no-scrollbar flex max-h-[420px] flex-col overflow-y-auto pb-2">
          {mountains.map((x) => (
            <button
              key={x.id}
              onClick={() => {
                setMId(x.id)
                setRoute(0)
                setPickMountain(false)
              }}
              className="flex items-center gap-3 py-2.5 text-left"
            >
              <img src={x.photo} alt="" className="size-12 rounded-[12px] object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-medium text-ink">{x.name}</span>
                <span className="block text-[13px] text-ink-2">
                  {x.height} м · {x.region} обл.
                </span>
              </span>
              {x.id === mId && <Check size={20} className="text-primary" />}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  )
}

