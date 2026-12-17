import { useEffect, useState } from 'react'
import { Check, Clock } from 'lucide-react'
import { TODAY, getMountain, toISO } from '../data'
import { useTrips } from '../trips'
import { Button, cx } from '../ui'

/** Главная card: the user's hike whose return day has come, with a one-tap check-in. */
export default function ReturnCheck() {
  const { returnTrip, confirmReturn } = useTrips()
  const [done, setDone] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!done) return
    const id = setTimeout(() => setDone(null), 2600)
    return () => clearTimeout(id)
  }, [done])

  if (!returnTrip && !done) return null

  const m = returnTrip ? getMountain(returnTrip.mountainId) : null
  const overdue = !!returnTrip && (returnTrip.returnDateISO ?? returnTrip.dateISO) < toISO(TODAY)
  const title = !returnTrip
    ? ''
    : overdue
      ? 'Вы вернулись из похода?'
      : returnTrip.returnTime
        ? `Ожидаем вашего возвращения до ${returnTrip.returnTime}`
        : 'Отметьтесь, когда вернётесь'

  const onConfirm = async () => {
    if (!returnTrip) return
    setBusy(true)
    setError('')
    const r = await confirmReturn(returnTrip.id)
    setBusy(false)
    if (r.ok) setDone(m?.name ?? '')
    else setError(r.error)
  }

  return (
    <section className="px-5 pt-6">
      <div className={cx('rounded-card border p-5 transition-colors duration-300', done ? 'border-transparent bg-mist' : 'border-hair bg-surface')}>
        {!done && returnTrip && m ? (
          <>
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-primary">
                <Clock size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[16px] leading-[22px] font-semibold text-ink">{title}</div>
                <p className="mt-1 text-[14px] leading-[20px] text-ink-2">
                  {m.name}
                  {returnTrip.contactName && ` · экстренный контакт: ${returnTrip.contactName}`}
                </p>
              </div>
            </div>
            {error && <p className="mt-3 text-[13px] text-sos">{error}</p>}
            <Button size="md" full className="mt-4" disabled={busy} onClick={() => void onConfirm()}>
              {busy ? 'Сохраняем…' : 'Я вернулся'}
            </Button>
          </>
        ) : (
          <div className="flex animate-[fadeIn_.3s_ease-out] items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white">
              <Check size={22} style={{ strokeWidth: 2.5 }} />
            </span>
            <div>
              <div className="text-[16px] font-semibold text-ink">С возвращением!</div>
              <p className="text-[14px] text-ink-2">Поход{done ? ` «${done}»` : ''} добавлен в ваш профиль.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
