import { Bell, CalendarDays, ChevronLeft, Download, Map, Plus, ShieldCheck, Sparkles, UserRound, Users, type LucideIcon } from 'lucide-react'
import { LANGS, useLang } from '../i18n'
import { useNav, type Route, type Tab } from '../nav'
import { photos } from '../data'
import { Avatar, Button, IconButton, Photo, Segmented, Stat } from '../ui'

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
      <span className="grid size-[88px] place-items-center rounded-full bg-mist text-night">
        <Icon size={36} />
      </span>
      <h2 className="mt-6 text-h2 text-ink">{t('ph.soon')}</h2>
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
      <div className="px-4 pt-[52px]">
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant="mist" onClick={back} />
        <h1 className="mt-5 px-1 text-h1 text-ink">{title}</h1>
      </div>
      <div className="flex flex-1 flex-col justify-center pb-28">
        <Empty icon={icons[icon]} />
        <div className="mt-8 px-12">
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

  if (tab === 'profile') {
    return (
      <div className="no-scrollbar absolute inset-0 overflow-y-auto bg-bg pb-[130px]">
        <Photo src={photos.pobeda} className="h-[300px]" strength="lg">
          <div className="absolute inset-x-5 bottom-12 flex items-end gap-4 text-white">
            <Avatar initials="АТ" size={72} color="rgba(255,255,255,0.2)" />
            <div>
              <h1 className="text-[28px] leading-8 font-bold tracking-[-0.03em]">Айбек Турдубаев</h1>
              <div className="mt-1 text-[14px] font-medium text-white/75">Бишкек · {t('nav.profile')}</div>
            </div>
          </div>
        </Photo>
        <div className="relative -mt-7 rounded-t-[28px] bg-bg px-5 pt-7">
          <div className="flex justify-between">
            <Stat value={12} label="восхождений" size={32} />
            <Stat value={4740} unit="м" label="высшая точка" size={32} />
            <Stat value={186} unit="км" label="пройдено" size={32} />
          </div>
          <div className="mt-10 text-[13px] font-semibold text-ink-2">{t('ob.lang')}</div>
          <div className="mt-3">
            <Segmented value={lang} onChange={setLang} options={LANGS.map((l) => ({ id: l.id, label: l.label }))} />
          </div>
          <div className="mt-14">
            <Empty icon={Icon} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-bg px-5 pt-[63px] pb-[130px]">
      <h1 className="text-display text-ink">{t(key)}</h1>
      <div className="flex flex-1 flex-col justify-center">
        <Empty icon={Icon} />
      </div>
    </div>
  )
}
