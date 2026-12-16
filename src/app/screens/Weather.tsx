import type { ReactNode } from 'react'
import { AlertTriangle, ArrowUp, ChevronLeft, Droplets, Eye, Mountain as MountainIcon, Thermometer, Wind } from 'lucide-react'
import { getMountain, weekWeather, type DayWeather } from '../data'
import { useNav } from '../nav'
import { IconButton, RiskBadge, WeatherIcon, cx, riskColor } from '../ui'

type Hour = { h: string; icon: DayWeather['icon']; t: number; wind: number; precip: number }

// Summit forecast for the selected day; wind builds after 14:00
const HOURS: Hour[] = [
  { h: 'Сейчас', icon: 'sun', t: 12, wind: 5, precip: 0 },
  { h: '10', icon: 'sun', t: 14, wind: 6, precip: 0 },
  { h: '11', icon: 'sun', t: 15, wind: 7, precip: 5 },
  { h: '12', icon: 'cloud-sun', t: 16, wind: 8, precip: 5 },
  { h: '13', icon: 'cloud-sun', t: 16, wind: 10, precip: 10 },
  { h: '14', icon: 'cloud', t: 15, wind: 13, precip: 20 },
  { h: '15', icon: 'cloud', t: 14, wind: 16, precip: 30 },
  { h: '16', icon: 'rain', t: 12, wind: 18, precip: 45 },
  { h: '17', icon: 'rain', t: 11, wind: 17, precip: 50 },
  { h: '18', icon: 'cloud', t: 9, wind: 14, precip: 30 },
  { h: '19', icon: 'cloud', t: 8, wind: 11, precip: 15 },
  { h: '20', icon: 'cloud', t: 6, wind: 9, precip: 10 },
]
const SUMMIT_WIND = [6, 7, 8, 9, 11, 14, 17, 18, 17, 15, 12, 10]
const windRisk = (w: number) => (w >= 15 ? riskColor.high : w >= 11 ? riskColor.moderate : 'var(--color-hair)')

function Card({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cx('rounded-card border border-hair bg-surface p-5', className)}>
      {title && <h2 className="mb-4 text-section text-ink">{title}</h2>}
      {children}
    </section>
  )
}

export default function Weather({ id }: { id: string }) {
  const m = getMountain(id)
  const { back } = useNav()
  const foot = m.routes[0].profile[0]

  const compare = [
    { label: 'Температура', icon: Thermometer, foot: '+12°', top: '−6°' },
    { label: 'Ощущается', icon: Thermometer, foot: '+10°', top: '−15°' },
    { label: 'Ветер', icon: Wind, foot: '5 м/с', top: '16 м/с', warn: true },
    { label: 'Осадки', icon: Droplets, foot: '10%', top: '30% снег' },
  ]

  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto px-5 pt-[calc(var(--top-inset)_+_5px)] pb-14">
        <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
        <h1 className="mt-3 px-1 text-title text-ink">Погода</h1>
        <p className="mt-0.5 px-1 text-[15px] text-ink-2">
          {m.name} · {m.area}
        </p>

        {/* the single warning banner */}
        <div className="mt-6 flex gap-3 rounded-[16px] p-4" style={{ background: `${riskColor.high}1F` }}>
          <AlertTriangle size={20} className="mt-0.5 shrink-0" style={{ color: riskColor.high }} />
          <div>
            <div className="text-[15px] font-semibold text-ink">Сильный ветер на вершине после 14:00</div>
            <p className="mt-0.5 text-[14px] leading-[20px] text-ink-2">Порывы до 18 м/с. Планируйте спуск с вершины не позже 13:00.</p>
          </div>
        </div>

        {/* current conditions */}
        <section className="pt-8 pb-2">
          <div className="text-[14px] text-ink-2">Сейчас · у подножия, {foot} м</div>
          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[64px] leading-[68px] font-extralight tracking-[-0.05em] text-ink">+12°</span>
              <WeatherIcon icon="sun" size={34} />
            </div>
            <RiskBadge risk="moderate" size="sm" />
          </div>
          <div className="text-[16px] text-ink">Солнечно, к вечеру облака</div>
          <div className="mt-0.5 text-[14px] text-ink-2">Макс. +16° · мин. +4° · ощущается как +10°</div>
          <div className="mt-5 grid grid-cols-3 border-y border-hair py-4">
            {[
              { icon: Wind, label: 'Ветер', value: '5', unit: 'м/с' },
              { icon: Droplets, label: 'Влажность', value: '45', unit: '%' },
              { icon: Eye, label: 'Видимость', value: '20', unit: 'км' },
            ].map((d) => (
              <div key={d.label}>
                <div className="flex items-center gap-1.5 text-[12px] text-ink-2">
                  <d.icon size={14} /> {d.label}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1 text-[20px] font-semibold text-ink">
                  {d.value}
                  <span className="text-[12px] font-normal text-ink-2">{d.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* hourly */}
        <section className="pt-6">
          <h2 className="px-1 text-section text-ink">По часам</h2>
          <div className="no-scrollbar -mx-5 mt-3 flex gap-1 overflow-x-auto px-5">
            {HOURS.map((h, i) => (
              <div key={h.h} className={cx('flex w-[56px] shrink-0 flex-col items-center gap-2 rounded-[16px] py-3', i === 0 && 'bg-fill')}>
                <span className={cx('text-[12px]', i === 0 ? 'font-semibold text-ink' : 'text-ink-2')}>{h.h}</span>
                <WeatherIcon icon={h.icon} size={22} className="text-ink-2" />
                <span className="text-[16px] font-semibold text-ink">+{h.t}°</span>
                <span className="text-[11px] font-medium" style={{ color: h.wind >= 13 ? (h.wind >= 15 ? '#B8612A' : '#9C8128') : 'var(--color-ink-2)' }}>
                  {h.wind} м/с
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* foot vs summit */}
        <Card title="У подножия и на вершине" className="mt-8">
          <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-6 gap-y-3.5">
            <span />
            <span className="text-right">
              <span className="block text-[13px] font-semibold text-ink">У подножия</span>
              <span className="block text-[12px] text-ink-2">{foot} м</span>
            </span>
            <span className="text-right">
              <span className="flex items-center justify-end gap-1 text-[13px] font-semibold text-ink">
                <MountainIcon size={13} /> На вершине
              </span>
              <span className="block text-[12px] text-ink-2">{m.height} м</span>
            </span>
            {compare.map((r) => (
              <div key={r.label} className="contents">
                <span className="flex items-center gap-2 border-t border-hair pt-3.5 text-[14px] text-ink-2">
                  <r.icon size={16} /> {r.label}
                </span>
                <span className="border-t border-hair pt-3.5 text-right text-[16px] font-medium text-ink">{r.foot}</span>
                <span className={cx('border-t border-hair pt-3.5 text-right text-[16px] font-semibold', r.warn ? 'text-[#B8612A] dark:text-[#F0A46B]' : 'text-ink')}>{r.top}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* wind */}
        <Card title="Ветер на вершине" className="mt-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-[36px] leading-[40px] font-semibold tracking-[-0.03em] text-ink">16</span>
                <span className="text-[14px] text-ink-2">м/с</span>
              </div>
              <div className="text-[14px] text-ink-2">Порывы до 18 м/с · северо-западный</div>
            </div>
            <span className="grid size-12 place-items-center rounded-full bg-fill text-ink" aria-label="Направление: северо-запад">
              <ArrowUp size={22} className="-rotate-45" />
            </span>
          </div>
          <div className="mt-5 flex h-[72px] items-end gap-1.5">
            {SUMMIT_WIND.map((w, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-[4px]" style={{ height: (w / 18) * 56, background: windRisk(w) }} />
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-ink-2">
            <span>09</span>
            <span>12</span>
            <span className="font-semibold text-ink">14</span>
            <span>17</span>
            <span>20</span>
          </div>
        </Card>

        {/* precipitation */}
        <Card title="Осадки" className="mt-4">
          <div className="flex h-[64px] items-end gap-1.5">
            {HOURS.map((h) => (
              <div key={h.h} className="flex-1 rounded-[4px] bg-[#7FB2CC] dark:bg-[#4E88A6]" style={{ height: Math.max(3, (h.precip / 60) * 56), opacity: h.precip ? 1 : 0.35 }} />
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-ink-2">
            <span>Сейчас</span>
            <span>13</span>
            <span>16</span>
            <span>20</span>
          </div>
          <p className="mt-4 text-[14px] leading-[20px] text-ink">Дождь у подножия с 16:00, на вершине — снег 2–4 см ночью.</p>
        </Card>

        {/* 7 days */}
        <Card title="Прогноз на 7 дней" className="mt-4 pb-2">
          {weekWeather.map((d, i) => (
            <div key={d.date} className={cx('flex h-[52px] items-center gap-3', i > 0 && 'border-t border-hair')}>
              <span className={cx('w-14 text-[15px]', i === 0 ? 'font-semibold text-ink' : 'text-ink')}>{i === 0 ? 'Сегодня' : `${d.day} ${d.date}`}</span>
              <WeatherIcon icon={d.icon} size={20} className="text-ink-2" />
              <span className="w-9 text-right text-[14px] text-ink-2">{d.summitT}°</span>
              <span className="relative h-1 flex-1 rounded-full bg-fill">
                <span className="absolute inset-y-0 rounded-full bg-ink/25" style={{ left: `${((d.summitT + 14) / 34) * 100}%`, right: `${100 - ((d.baseT + 14) / 34) * 100}%` }} />
              </span>
              <span className="w-9 text-[14px] font-medium text-ink">+{d.baseT}°</span>
              <span className="size-2 rounded-full" style={{ background: riskColor[d.risk] }} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
