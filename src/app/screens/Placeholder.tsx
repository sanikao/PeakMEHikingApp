import { Bell, CalendarDays, ChevronLeft, Download, Map, Plus, ShieldCheck, Sparkles, UserRound, Users, type LucideIcon } from 'lucide-react'
import { LANGS, useLang } from '../i18n'
import { useNav, type Route, type Tab } from '../nav'
import { Avatar, Button, IconButton, cx } from '../ui'

const icons: Record<NonNullable<Extract<Route, { name: 'placeholder' }>['icon']>, LucideIcon> = {
  sparkles: Sparkles,
  bell: Bell,
  plus: Plus,
  download: Download,
  shield: ShieldCheck,
  users: Users,
  calendar: CalendarDays,
}

function Empty({ icon: Icon, title }: { icon: LucideIcon; title?: string }) {
  const { t } = useLang()
  return (
    <div className="flex flex-col items-center px-10 text-center">
      <span className="grid size-20 place-items-center rounded-[28px] bg-tint text-primary">
        <Icon size={34} strokeWidth={1.8} />
      </span>
      {title && <div className="mt-5 text-[13px] font-bold tracking-[0.08em] text-primary uppercase">{title}</div>}
      <h2 className="mt-2 text-h2 text-ink">{t('ph.soon')}</h2>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">{t('ph.text')}</p>
    </div>
  )
}

/** Pushed screen for flows that will be designed in later steps. */
export function PlaceholderScreen({ title, icon = 'sparkles' }: { title: string; icon?: keyof typeof icons }) {
  const { back } = useNav()
  const { t } = useLang()
  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <div className="flex h-[99px] items-end gap-2 border-b border-line bg-surface px-3 pb-1.5">
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant="plain" onClick={back} />
        <div className="min-w-0 flex-1 truncate pr-12 text-center text-[17px] font-bold text-ink">{title}</div>
      </div>
      <div className="flex flex-1 flex-col justify-center pb-24">
        <Empty icon={icons[icon]} />
        <div className="mt-8 px-10">
          <Button full variant="secondary" onClick={back}>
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
  const map = { map: [Map, 'nav.map'], groups: [Users, 'nav.groups'], profile: [UserRound, 'nav.profile'] } as const
  const [Icon, key] = map[tab]
  return (
    <div className="absolute inset-0 flex flex-col px-4 pt-[59px] pb-[110px]">
      <h1 className="text-h1 text-ink">{t(key)}</h1>
      {tab === 'profile' && (
        <>
          <div className="mt-4 flex items-center gap-3 rounded-card bg-surface p-4 shadow-card">
            <Avatar initials="АТ" size={56} color="#14402B" />
            <div>
              <div className="text-[18px] font-bold text-ink">Айбек Турдубаев</div>
              <div className="text-caption text-ink-2">Бишкек · 12 восхождений</div>
            </div>
          </div>
          <div className="mt-3 rounded-card bg-surface p-4 shadow-card">
            <div className="text-caption font-bold text-ink-2">{t('ob.lang')}</div>
            <div className="mt-2 flex rounded-full bg-bg p-1">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id)}
                  className={cx('h-10 flex-1 rounded-full text-[14px] font-bold', lang === l.id ? 'bg-primary-dark text-white' : 'text-ink-2')}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <div className="flex flex-1 flex-col justify-center">
        <Empty icon={Icon} />
      </div>
    </div>
  )
}
