import { useState } from 'react'
import { Locate, Minus, Plus } from 'lucide-react'
import type { Mountain } from '../data'
import { useNav } from '../nav'
import { DifficultyBadge, RiskBadge, cx, riskColor } from '../ui'

/** Stylized topographic map of Kyrgyzstan with peak pins. */
export default function PeakMap({ items }: { items: Mountain[] }) {
  const { push } = useNav()
  const [sel, setSel] = useState<string | null>(items[0]?.id ?? null)
  const selected = items.find((m) => m.id === sel)

  return (
    <div className="relative h-full overflow-hidden rounded-card bg-[#E4ECE5]">
      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {/* ridges */}
        {[18, 30, 42, 56, 70, 84].map((y, i) => (
          <path
            key={y}
            d={`M0 ${y} C 15 ${y - 6}, 30 ${y + 5}, 50 ${y - 3} S 80 ${y + 6}, 100 ${y - 4}`}
            stroke="#C9D8CC"
            strokeWidth="0.35"
            fill="none"
            opacity={0.6 + i * 0.05}
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx="86" cy="48" rx={6 + i * 4} ry={4 + i * 3} stroke="#BCCFC0" strokeWidth="0.35" fill="none" />
        ))}
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx="40" cy="50" rx={4 + i * 3.5} ry={3 + i * 2.6} stroke="#BCCFC0" strokeWidth="0.35" fill="none" />
        ))}
        {/* Issyk-Kul */}
        <path d="M56 38 C 60 33, 74 32, 80 35 C 84 37, 82 42, 76 43 C 68 44, 58 44, 56 41 Z" fill="#A9CFE0" />
        {/* Song-Kul */}
        <ellipse cx="54" cy="58" rx="3" ry="1.6" fill="#A9CFE0" />
        {/* roads */}
        <path d="M12 36 L38 38 L56 40 M38 38 L40 50 M76 43 L84 46 M38 38 L34 64 L22 80" stroke="#FFFFFF" strokeWidth="0.6" fill="none" strokeDasharray="1.2 0.8" />
      </svg>
      {[
        ['Бишкек', 38, 35],
        ['Каракол', 84, 49],
        ['Иссык-Куль', 69, 38],
        ['Нарын', 58, 64],
        ['Ош', 20, 77],
        ['Талас', 14, 46],
      ].map(([n, x, y]) => (
        <span
          key={n as string}
          className={cx('absolute -translate-x-1/2 text-[11px] font-bold', n === 'Иссык-Куль' ? 'italic text-[#3B7896]' : 'text-ink-2')}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          {n}
        </span>
      ))}

      {items.map((m) => {
        const active = m.id === sel
        return (
          <button
            key={m.id}
            aria-label={m.name}
            onClick={() => setSel(m.id)}
            className="absolute grid size-11 -translate-x-1/2 -translate-y-full place-items-center"
            style={{ left: `${m.coords[0]}%`, top: `${m.coords[1]}%`, zIndex: active ? 10 : 1 }}
          >
            <span
              className={cx('grid place-items-center rounded-full border-[3px] border-white shadow-float transition-all', active ? 'size-10 bg-primary-dark' : 'size-7 bg-primary')}
            >
              <span className="size-2.5 rounded-full" style={{ background: riskColor[m.risk] }} />
            </span>
          </button>
        )
      })}

      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-control bg-surface shadow-card">
        <button aria-label="Приблизить" className="grid size-11 place-items-center border-b border-line"><Plus size={18} /></button>
        <button aria-label="Отдалить" className="grid size-11 place-items-center"><Minus size={18} /></button>
      </div>
      <button aria-label="Моё местоположение" className="absolute right-3 top-[108px] grid size-11 place-items-center rounded-control bg-surface text-primary shadow-card">
        <Locate size={18} />
      </button>

      {selected && (
        <button
          onClick={() => push({ name: 'mountain', id: selected.id })}
          className="absolute inset-x-3 bottom-3 flex gap-3 rounded-card bg-surface p-2.5 text-left shadow-float"
        >
          <img src={selected.photo} alt="" className="size-[84px] rounded-control object-cover" />
          <div className="min-w-0 flex-1 py-0.5">
            <div className="text-[16px] font-bold text-ink">{selected.name}</div>
            <div className="text-caption text-ink-2">
              {selected.height.toLocaleString('ru-RU')} м · {selected.region} · {selected.duration}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <RiskBadge risk={selected.risk} size="sm" prefix={false} />
              <DifficultyBadge difficulty={selected.difficulty} />
            </div>
          </div>
        </button>
      )}
    </div>
  )
}
