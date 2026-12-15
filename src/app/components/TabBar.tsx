import { Home, Map, Mountain, UserRound, Users, type LucideIcon } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useNav, type Tab } from '../nav'
import { cx } from '../ui'

const TABS: { id: Tab; icon: LucideIcon; key: TKey }[] = [
  { id: 'home', icon: Home, key: 'nav.home' },
  { id: 'peaks', icon: Mountain, key: 'nav.peaks' },
  { id: 'map', icon: Map, key: 'nav.map' },
  { id: 'groups', icon: Users, key: 'nav.groups' },
  { id: 'profile', icon: UserRound, key: 'nav.profile' },
]

export default function TabBar() {
  const { tab, setTab } = useNav()
  const { t } = useLang()
  return (
    <nav className="absolute inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface/95 px-1 pt-1.5 pb-[30px] backdrop-blur-lg">
      {TABS.map(({ id, icon: Icon, key }) => {
        const on = tab === id
        return (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-current={on ? 'page' : undefined}
            className={cx('flex h-[54px] flex-1 flex-col items-center justify-center gap-1', on ? 'text-primary-dark' : 'text-ink-2')}
          >
            <span className={cx('grid h-7 w-14 place-items-center rounded-full transition-colors', on && 'bg-tint')}>
              <Icon size={22} strokeWidth={on ? 2.4 : 2} />
            </span>
            <span className={cx('text-[11px] leading-[13px]', on ? 'font-extrabold' : 'font-semibold')}>{t(key)}</span>
          </button>
        )
      })}
    </nav>
  )
}
