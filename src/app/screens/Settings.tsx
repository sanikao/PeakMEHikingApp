import { useState, type ReactNode } from 'react'
import { Bell, Check, ChevronLeft, ChevronRight, Download, Globe, Info, Lock, MessageCircle, Moon, PhoneCall, Ruler, Users, CloudSun, CalendarClock, type LucideIcon } from 'lucide-react'
import { LANGS, useLang } from '../i18n'
import { useNav } from '../nav'
import { useAuth } from '../auth'
import { useTheme, type ThemePref, type Units } from '../theme'
import { BottomSheet, Button, IconButton, Segmented, Toggle, cx } from '../ui'

function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="pt-7">
      {title && <h2 className="px-1 pb-2 text-[13px] font-medium text-ink-2">{title}</h2>}
      <div className="overflow-hidden rounded-card border border-hair bg-surface">{children}</div>
    </section>
  )
}

function Row({
  icon: Icon,
  label,
  value,
  onClick,
  right,
  first,
}: {
  icon: LucideIcon
  label: string
  value?: string
  onClick?: () => void
  right?: ReactNode
  first?: boolean
}) {
  const content = (
    <>
      <Icon size={20} className="shrink-0 text-ink-2" />
      <span className={cx('flex h-full min-w-0 flex-1 items-center justify-between gap-3', !first && 'border-t border-hair')}>
        <span className="truncate text-[16px] text-ink">{label}</span>
        <span className="flex shrink-0 items-center gap-1 text-[15px] text-ink-2">
          {value}
          {right ?? (onClick && <ChevronRight size={18} className="text-ink-2/70" />)}
        </span>
      </span>
    </>
  )
  const cls = 'flex h-[52px] w-full items-center gap-3.5 pl-4 pr-4 text-left'
  return onClick ? (
    <button onClick={onClick} className={cx(cls, 'active:bg-fill')}>
      {content}
    </button>
  ) : (
    <div className={cls}>{content}</div>
  )
}

export default function Settings() {
  const { t, lang, setLang } = useLang()
  const { back, push, logout } = useNav()
  const { user, displayName } = useAuth()
  const { pref, setPref, units, setUnits } = useTheme()
  const [langOpen, setLangOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [notif, setNotif] = useState({ weather: true, groups: true, messages: true, reminders: false })

  const notifRows: { key: keyof typeof notif; label: string; icon: LucideIcon }[] = [
    { key: 'weather', label: 'Погода и штормовые предупреждения', icon: CloudSun },
    { key: 'groups', label: 'Группы', icon: Users },
    { key: 'messages', label: 'Сообщения', icon: MessageCircle },
    { key: 'reminders', label: 'Напоминания о походах', icon: CalendarClock },
  ]

  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto px-5 pt-[calc(var(--top-inset)_+_5px)] pb-16">
        <IconButton icon={ChevronLeft} label={t('btn.back')} variant="plain" onClick={back} />
        <h1 className="mt-3 px-1 text-title text-ink">{t('settings.title')}</h1>

        <Group title="Внешний вид">
          <div className="p-4">
            <div className="flex items-center gap-3.5 pb-3">
              <Moon size={20} className="text-ink-2" />
              <span className="text-[16px] text-ink">Тема</span>
            </div>
            <Segmented<ThemePref>
              value={pref}
              onChange={setPref}
              options={[
                { id: 'light', label: 'Светлая' },
                { id: 'dark', label: 'Тёмная' },
                { id: 'system', label: 'Как в системе' },
              ]}
            />
          </div>
        </Group>

        <Group title="Язык">
          <Row first icon={Globe} label="Язык приложения" value={LANGS.find((l) => l.id === lang)?.label} onClick={() => setLangOpen(true)} />
        </Group>

        <Group title="Единицы измерения">
          <div className="p-4">
            <div className="flex items-center gap-3.5 pb-3">
              <Ruler size={20} className="text-ink-2" />
              <span className="text-[16px] text-ink">Расстояние и высота</span>
            </div>
            <Segmented<Units>
              value={units}
              onChange={setUnits}
              options={[
                { id: 'metric', label: 'Метры, км' },
                { id: 'imperial', label: 'Футы, мили' },
              ]}
            />
          </div>
        </Group>

        <Group title="Уведомления">
          {notifRows.map((r, i) => (
            <Row
              key={r.key}
              first={i === 0}
              icon={r.icon}
              label={r.label}
              right={<Toggle label={r.label} on={notif[r.key]} onChange={(v) => setNotif((n) => ({ ...n, [r.key]: v }))} />}
            />
          ))}
        </Group>

        <Group>
          <Row first icon={Download} label="Офлайн-карты" onClick={() => push({ name: 'placeholder', title: 'Офлайн-карты', icon: 'download' })} />
          <Row icon={PhoneCall} label="Экстренные контакты" onClick={() => push({ name: 'placeholder', title: 'Экстренные контакты', icon: 'shield' })} />
          <Row icon={Lock} label="Конфиденциальность" onClick={() => push({ name: 'placeholder', title: 'Конфиденциальность', icon: 'shield' })} />
          <Row icon={Info} label="О приложении" value="Версия 1.0" onClick={() => push({ name: 'placeholder', title: 'О приложении', icon: 'bell' })} />
        </Group>

        <section className="pt-7">
          <button onClick={() => setLogoutOpen(true)} className="h-[52px] w-full rounded-card border border-hair bg-surface text-[16px] font-medium text-sos active:bg-fill">
            Выйти
          </button>
          <p className="mt-3 truncate text-center text-[12px] text-ink-2">
            {displayName}
            {user?.email ? ` · ${user.email}` : ''}
          </p>
        </section>
      </div>

      <BottomSheet open={langOpen} title="Язык приложения" onClose={() => setLangOpen(false)}>
        <div className="flex flex-col pb-2">
          {LANGS.map((l) => (
            <button
              key={l.id}
              onClick={() => {
                setLang(l.id)
                setLangOpen(false)
              }}
              className="flex h-14 items-center justify-between text-left"
            >
              <span className={cx('text-[16px] text-ink', lang === l.id ? 'font-semibold' : 'font-normal')}>{l.label}</span>
              {lang === l.id && <Check size={20} className="text-primary" />}
            </button>
          ))}
        </div>
      </BottomSheet>

      <BottomSheet
        open={logoutOpen}
        title="Выйти из аккаунта?"
        onClose={() => setLogoutOpen(false)}
        footer={
          <div className="flex flex-col gap-2">
            <Button size="md" full className="bg-sos! active:opacity-90" onClick={logout}>
              Выйти
            </Button>
            <Button size="md" full variant="secondary" onClick={() => setLogoutOpen(false)}>
              Отмена
            </Button>
          </div>
        }
      >
        <p className="text-[15px] leading-[22px] text-ink-2">Ваши данные сохранены в аккаунте. Чтобы вернуться, войдите по email и паролю.</p>
      </BottomSheet>
    </div>
  )
}
