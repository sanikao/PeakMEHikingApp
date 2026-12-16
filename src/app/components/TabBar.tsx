import { Compass, Home, Mountain, UserRound, Users, type LucideIcon } from 'lucide-react'
import { useLang, type TKey } from '../i18n'
import { useNav, type Tab } from '../nav'
import { cx } from '../ui'

const TABS: { id: Tab; icon: LucideIcon; key: TKey }[] = [
  { id: 'home', icon: Home, key: 'nav.home' },
  { id: 'peaks', icon: Mountain, key: 'nav.peaks' },
  { id: 'map', icon: Compass, key: 'nav.map' },
  { id: 'groups', icon: Users, key: 'nav.groups' },
  { id: 'profile', icon: UserRound, key: 'nav.profile' },
]

/** Layout constants shared with screens so content and the AI button clear the bar. */
export const TAB_BAR_BOTTOM = 24
export const TAB_BAR_HEIGHT = 64
/** Bottom offset for floating elements sitting 16px above the tab bar. */
export const ABOVE_TAB_BAR = TAB_BAR_BOTTOM + TAB_BAR_HEIGHT + 16
/** Bottom padding for scrollable tab screens (tab bar + AI button + air). */
export const TAB_SCREEN_PADDING = ABOVE_TAB_BAR + 52 + 24

/**
 * The constants above are measured in the desktop phone frame, whose bottom inset is 34px.
 * bottomOffset() turns such a value into CSS that follows the real device's bottom inset
 * (see --bottom-inset in index.css); in the frame it resolves to exactly the same pixels.
 */
export const bottomOffset = (px: number) => `calc(var(--bottom-inset) + ${px - 34}px)`

/** Floating white tab bar: 5 equal slots, map in the centre inside its own slot; hides on scroll down. */
export default function TabBar() {
  const { tab, setTab, barHidden } = useNav()
  const { t } = useLang()
  return (
    <nav
      style={{ bottom: bottomOffset(TAB_BAR_BOTTOM), height: TAB_BAR_HEIGHT }}
      className={cx(
        'absolute inset-x-4 z-40 flex items-center rounded-[24px] bg-elevated px-1.5 shadow-[0_4px_24px_rgba(15,31,24,0.10)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
        barHidden && 'translate-y-[120px]',
      )}
    >
      {TABS.map(({ id, icon: Icon, key }) => {
        const on = tab === id
        const center = id === 'map'
        return (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-current={on ? 'page' : undefined}
            aria-label={t(key)}
            className="flex h-full flex-1 items-center justify-center"
          >
            <span
              className={cx(
                'flex flex-col items-center justify-center rounded-[18px] transition-all duration-300 ease-out',
                on ? 'h-[52px] w-[64px] gap-0.5' : center ? 'size-11 rounded-full' : 'size-11',
                on && (center ? 'bg-primary text-white' : 'bg-sage text-primary-dark dark:text-[#A8D8BC]'),
                !on && (center ? 'bg-primary text-white' : 'text-ink-2'),
              )}
            >
              <Icon size={22} />
              <span
                className={cx(
                  'overflow-hidden text-[11px] leading-[13px] font-semibold whitespace-nowrap transition-all duration-300',
                  on ? 'max-h-4 opacity-100' : 'max-h-0 opacity-0',
                )}
              >
                {t(key)}
              </span>
            </span>
          </button>
        )
      })}
    </nav>
  )
}
