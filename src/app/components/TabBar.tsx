import { Compass, Home, Mountain, UserRound, Users, type LucideIcon } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useNav, type Tab } from '../nav'
import { cx } from '../ui'

type Item = { id: Tab; icon: LucideIcon; key: TKey }
const LEFT: Item[] = [
  { id: 'home', icon: Home, key: 'nav.home' },
  { id: 'peaks', icon: Mountain, key: 'nav.peaks' },
]
const RIGHT: Item[] = [
  { id: 'groups', icon: Users, key: 'nav.groups' },
  { id: 'profile', icon: UserRound, key: 'nav.profile' },
]

function TabItem({ item }: { item: Item }) {
  const { tab, setTab } = useNav()
  const { t } = useLang()
  const on = tab === item.id
  const Icon = item.icon
  return (
    <button
      onClick={() => setTab(item.id)}
      aria-current={on ? 'page' : undefined}
      aria-label={t(item.key)}
      className={cx(
        'flex h-12 min-w-11 items-center justify-center overflow-hidden rounded-full transition-[flex-grow,background-color,color,padding] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
        on ? 'grow bg-brand px-3.5 text-white shadow-glow' : 'grow-0 px-3 text-ink-2 active:text-ink',
      )}
    >
      <Icon size={22} className="shrink-0" />
      <span
        className={cx(
          'overflow-hidden text-[12.5px] font-bold tracking-[-0.01em] whitespace-nowrap transition-all duration-500',
          on ? 'ml-1.5 max-w-[80px] opacity-100' : 'ml-0 max-w-0 opacity-0',
        )}
      >
        {t(item.key)}
      </span>
    </button>
  )
}

/** Floating glass pill with a raised map button in the centre; hides on scroll down. */
export default function TabBar() {
  const { tab, setTab, barHidden } = useNav()
  const { t } = useLang()
  const mapOn = tab === 'map'
  return (
    <nav
      className={cx(
        'absolute inset-x-4 bottom-[26px] z-40 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
        barHidden && 'translate-y-[130px]',
      )}
    >
      <div className="glass-light flex h-16 items-center rounded-full px-2 shadow-[0_10px_40px_rgba(15,31,24,0.16)] ring-1 ring-white/60">
        <div className="flex flex-1 items-center gap-1">
          {LEFT.map((i) => (
            <TabItem key={i.id} item={i} />
          ))}
        </div>
        <div className="w-[64px] shrink-0" />
        <div className="flex flex-1 items-center gap-1">
          {RIGHT.map((i) => (
            <TabItem key={i.id} item={i} />
          ))}
        </div>
      </div>
      <button
        onClick={() => setTab('map')}
        aria-label={t('nav.map')}
        aria-current={mapOn ? 'page' : undefined}
        className="press absolute left-1/2 top-[-14px] grid size-[62px] -translate-x-1/2 place-items-center rounded-full bg-brand text-white shadow-glow ring-4 ring-bg"
      >
        <Compass size={26} className={cx('transition-transform duration-700', mapOn && 'rotate-[360deg]')} />
        {mapOn && <span className="absolute -bottom-[3px] size-1.5 rounded-full bg-accent" />}
      </button>
    </nav>
  )
}
