import { Bell, CalendarDays, Settings as SettingsIcon, ChevronLeft, Download, Map, Plus, ShieldCheck, Sparkles, UserRound, Users, type LucideIcon } from 'lucide-react'
import { LANGS, useLang } from '../i18n'
import { useNav, type Route, type Tab } from '../nav'
import { useAuth } from '../auth'
import { TAB_SCREEN_PADDING, bottomOffset } from '../components/TabBar'
import { Avatar, Button, IconButton, Segmented } from '../ui'

const icons: Record<NonNullable<Extract<Route, { name: 'placeholder' }>['icon']>, LucideIcon> = {
  sparkles: Sparkles,
  bell: Bell,
  plus: Plus,
  download: Download,
  shield: ShieldCheck,
  users: Users,
  calendar: CalendarDays,
}

function Empty({ icon: Icon }: { icon: LucideIcon }) {
  const { t } = useLang()
  return (
    <div className="flex flex-col items-center px-10 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-fill text-ink-2">
        <Icon size={28} />
      </span>
      <h2 className="mt-5 text-section text-ink">{t('ph.soon')}</h2>
      <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">{t('ph.text')}</p>
    </div>
  )
}

/** Pushed screen for flows that will be designed in later steps. */
export function PlaceholderScreen({ title, icon = 'sparkles' }: { title: string; icon?: keyof typeof icons }) {
  const { back } = useNav()
  const { t } = useLang()
  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <div className="px-4 pt-[calc(var(--top-inset)_+_5px)]">
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant="plain" onClick={back} />
        <h1 className="mt-3 px-1 text-title text-ink">{title}</h1>
      </div>
      <div className="flex flex-1 flex-col justify-center pb-28">
        <Empty icon={icons[icon]} />
        <div className="mt-7 px-14">
          <Button full size="md" variant="secondary" onClick={back}>
            {t('btn.back')}
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Tabs that are not built yet. Profile already hosts the language switcher. */
export function TabPlaceholder({ tab }: { tab: Exclude<Tab, 'home' | 'peaks'> }) {
  const { t, lang, setLang } = useLang()
  const { push } = useNav()
  const { displayName, initials } = useAuth()
  const map = { map: [Map, 'nav.map'], groups: [Users, 'nav.groups'], profile: [UserRound, 'nav.profile'] } as const
  const [Icon, key] = map[tab]

  if (tab === 'profile') {
    return (
      <div className="no-scrollbar absolute inset-0 overflow-y-auto bg-bg px-5 pt-[calc(var(--top-inset)_+_12px)]" style={{ paddingBottom: bottomOffset(TAB_SCREEN_PADDING) }}>
        <div className="flex items-center justify-between">
          <h1 className="text-title text-ink">{t(key)}</h1>
          <IconButton icon={SettingsIcon} label={t('settings.title')} variant="outline" onClick={() => push({ name: 'settings' })} />
        </div>
        <div className="mt-6 flex items-center gap-4">
          <Avatar initials={initials} size={64} color="#2F6B4F" />
          <div>
            <div className="text-[18px] font-semibold text-ink">{displayName}</div>
          </div>
        </div>
        <h2 className="mt-8 text-section text-ink">{t('ob.lang')}</h2>
        <div className="mt-3">
          <Segmented value={lang} onChange={setLang} options={LANGS.map((l) => ({ id: l.id, label: l.label }))} />
        </div>
        <div className="mt-14">
          <Empty icon={Icon} />
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-bg px-5 pt-[calc(var(--top-inset)_+_16px)]" style={{ paddingBottom: bottomOffset(TAB_SCREEN_PADDING) }}>
      <h1 className="text-title text-ink">{t(key)}</h1>
      <div className="flex flex-1 flex-col justify-center">
        <Empty icon={Icon} />
      </div>
    </div>
  )
}
