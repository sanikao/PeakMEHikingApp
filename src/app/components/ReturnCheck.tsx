import { useEffect, useState } from 'react'
import { Check, Clock } from 'lucide-react'
import { useTrips } from '../trips'
import { Button, cx } from '../ui'

/** Главная card: return deadline for today's hike with a one-tap check-in. */
export default function ReturnCheck() {
  const { awaitingReturn, confirmReturn } = useTrips()
  const [phase, setPhase] = useState<'waiting' | 'done' | 'hidden'>(awaitingReturn ? 'waiting' : 'hidden')

  useEffect(() => {
    if (phase !== 'done') return
    const id = setTimeout(() => setPhase('hidden'), 2600)
    return () => clearTimeout(id)
  }, [phase])

  if (phase === 'hidden') return null

  return (
    <section className="px-5 pt-6">
      <div className={cx('rounded-card border p-5 transition-colors duration-300', phase === 'done' ? 'border-transparent bg-mist' : 'border-hair bg-surface')}>
        {phase === 'waiting' ? (
          <>
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-primary">
                <Clock size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[16px] leading-[22px] font-semibold text-ink">Ожидаем вашего возвращения до 19:00</div>
                <p className="mt-1 text-[14px] leading-[20px] text-ink-2">Водопад Ак-Сай · вышли в 07:30. Если не отметитесь, уведомим Айгуль Турдубаеву.</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-fill">
                <div className="h-full w-[62%] rounded-full bg-primary" />
              </div>
              <span className="text-[12px] text-ink-2">осталось 4 ч 10 мин</span>
            </div>
            <Button
              size="md"
              full
              className="mt-4"
              onClick={() => {
                confirmReturn()
                setPhase('done')
              }}
            >
              Я вернулся
            </Button>
          </>
        ) : (
          <div className="flex animate-[fadeIn_.3s_ease-out] items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white">
              <Check size={22} style={{ strokeWidth: 2.5 }} />
            </span>
            <div>
              <div className="text-[16px] font-semibold text-ink">С возвращением!</div>
              <p className="text-[14px] text-ink-2">Мы сообщили Айгуль, что вы спустились.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
