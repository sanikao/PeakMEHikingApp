import { useEffect, useState, type ReactNode } from 'react'
import { AtSign, Camera, ChevronLeft, Pencil, Search, UserCheck, UserPlus, X } from 'lucide-react'
import { CalendarDays, Check, ChevronRight, Lock, Mail, MapPin, Mountain as MountainIcon, Plus, Settings as SettingsIcon } from 'lucide-react'
import { countdown, fmtDate, getMountain, mountains, plural } from '../data'
import { supabase } from '../../lib/supabase'
import { hasSocialColumns, useAuth, type Profile as ProfileRow } from '../auth'
import { LEVELS, LEVEL_KEYS, NICK_RE, cleanNick, getProfile, getProfileStats, levelIndex, searchProfiles, useFollowing, type ProfileStats } from '../social'
import { useLang } from '../i18n'
import { useNav } from '../nav'
import { useTrips } from '../trips'
import { TAB_SCREEN_PADDING, bottomOffset } from '../components/TabBar'
import { Avatar, Button, IconButton, Segmented, Stat, cx } from '../ui'

export const initialsFrom = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?'

type PastHike = { id: string; mountainId: string; startDate: string; km: number | null; duration: string | null }
type PastState = { status: 'loading' | 'ready' | 'error'; hikes: PastHike[] }

/** Completed hikes of the signed-in user. RLS returns only the user's own plans. */
function usePastHikes(userId: string | undefined) {
  const [state, setState] = useState<PastState>({ status: 'loading', hikes: [] })
  useEffect(() => {
    if (!userId) return
    let alive = true
    setState({ status: 'loading', hikes: [] })
    supabase
      .from('hiking_plans')
      .select('id, mountain_id, start_date, mountain_routes(distance_km, duration_label)')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('start_date', { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return
        if (error) {
          console.error('[PeakME] past hikes load failed', error)
          setState({ status: 'error', hikes: [] })
          return
        }
        type Row = { id: string; mountain_id: string; start_date: string; mountain_routes: { distance_km: number | string; duration_label: string } | null }
        const rows = (data ?? []) as unknown as Row[]
        setState({
          status: 'ready',
          hikes: rows.map((r) => ({
            id: r.id,
            mountainId: r.mountain_id,
            startDate: r.start_date,
            km: r.mountain_routes ? Number(r.mountain_routes.distance_km) : null,
            duration: r.mountain_routes?.duration_label ?? null,
          })),
        })
      })
    return () => {
      alive = false
    }
  }, [userId])
  return state
}

function EmptyRow({ text }: { text: string }) {
  return <p className="px-4 py-5 text-center text-[14px] text-ink-2">{text}</p>
}

function HikeRow({ photo, title, meta, right, onClick, first }: { photo: string; title: string; meta: string; right?: ReactNode; onClick?: () => void; first?: boolean }) {
  return (
    <button onClick={onClick} className={cx('flex w-full items-center gap-3.5 px-4 py-3 text-left active:bg-fill', !first && 'border-t border-hair')}>
      <img src={photo} alt="" className="size-14 shrink-0 rounded-[14px] object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-medium text-ink">{title}</span>
        <span className="block truncate text-[13px] text-ink-2">{meta}</span>
      </span>
      {right}
      <ChevronRight size={18} className="shrink-0 text-ink-2/70" />
    </button>
  )
}

export default function Profile() {
  const { t } = useLang()
  const { push, reportScroll } = useNav()
  const { upcoming } = useTrips()
  const { user, profile, displayName, initials } = useAuth()
  const [list, setList] = useState<'next' | 'past'>('next')
  const past = usePastHikes(user?.id)

  const level = levelIndex(profile?.experience_level)
  const climbed = [...new Set(past.hikes.map((h) => h.mountainId))]
  const totalKm = Math.round(past.hikes.reduce((sum, h) => sum + (h.km ?? 0), 0) * 10) / 10
  const maxHeight = past.hikes.reduce((mx, h) => Math.max(mx, getMountain(h.mountainId).height), 0)
  const loading = past.status === 'loading'
  const statValue = (v: number) => (loading ? '–' : v)

  const next = upcoming.map((tr) => {
        const m = getMountain(tr.mountainId)
        return {
          id: tr.id,
          photo: m.photo,
          title: m.name,
          meta: `${fmtDate(tr.dateISO)} · ${tr.mode === 'group' ? 'в группе' : 'личный'}`,
          when: countdown(tr.dateISO),
          open: () => push(tr.groupId ? { name: 'group', id: tr.groupId } : { name: 'mountain', id: m.id }),
        }
      })

  return (
    <div className="no-scrollbar absolute inset-0 overflow-y-auto bg-bg px-5 pt-[calc(var(--top-inset)_+_12px)]" style={{ paddingBottom: bottomOffset(TAB_SCREEN_PADDING - 60) }} onScroll={(e) => reportScroll(e.currentTarget.scrollTop)}>
      <div className="flex items-center justify-between">
        <h1 className="text-title text-ink">{t('nav.profile')}</h1>
        <div className="flex gap-2">
          <IconButton icon={Search} label="Поиск людей" variant="outline" onClick={() => push({ name: 'people' })} />
          <IconButton icon={SettingsIcon} label={t('settings.title')} variant="outline" onClick={() => push({ name: 'settings' })} />
        </div>
      </div>

      {/* identity */}
      <div className="mt-6 flex items-center gap-4">
        <Avatar initials={initials} size={76} color="#2F6B4F" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">{displayName}</div>
          {profile?.nick || profile?.city ? (
            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[14px] text-ink-2">
              {profile.nick && <span className="truncate">@{profile.nick}</span>}
              {profile.nick && profile.city && ' · '}
              {profile.city && (
                <>
                  <MapPin size={14} className="shrink-0" /> <span className="truncate">{profile.city}</span>
                </>
              )}
            </div>
          ) : user?.email && (
            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[14px] text-ink-2">
              <Mail size={14} className="shrink-0" /> <span className="truncate">{user.email}</span>
            </div>
          )}
          <span className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-full bg-mist px-3 text-[13px] font-semibold text-primary">
            <MountainIcon size={14} /> {LEVELS[level]}
          </span>
        </div>
      </div>
      {profile?.bio && <p className="mt-4 text-[15px] leading-[22px] text-ink">{profile.bio}</p>}
      <Button size="sm" variant="secondary" icon={Pencil} full className="mt-4" onClick={() => push({ name: 'editProfile' })}>
        Редактировать профиль
      </Button>

      {/* level scale */}
      <div className="mt-5">
        <div className="grid grid-cols-4 gap-1">
          {LEVELS.map((l, i) => (
            <div key={l}>
              <div className={cx('h-1 rounded-full', i <= level ? 'bg-primary' : 'bg-fill')} />
              <div className={cx('mt-1.5 text-[11px]', i === level ? 'font-semibold text-ink' : 'text-ink-2')}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* stats */}
      <div className="mt-6 grid grid-cols-4 border-y border-hair py-4">
        <Stat value={statValue(past.hikes.length)} label="походов" size={22} />
        <Stat value={statValue(climbed.length)} label="вершин" size={22} />
        <Stat value={statValue(totalKm)} unit="км" label="пройдено" size={22} />
        <Stat value={statValue(maxHeight)} unit="м" label="макс. высота" size={22} />
      </div>
      {past.status === 'error' && <p className="mt-2 text-[13px] text-sos">Не удалось загрузить статистику. Проверьте интернет.</p>}

      {/* summit badges */}
      <section className="pt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-section text-ink">Мои вершины</h2>
          <span className="text-[14px] text-ink-2">
            {climbed.length} из {mountains.length}
          </span>
        </div>
        <div className="no-scrollbar -mx-5 mt-4 flex gap-4 overflow-x-auto px-5">
          {[...mountains].sort((a, b) => Number(climbed.includes(b.id)) - Number(climbed.includes(a.id))).map((m) => {
            const got = climbed.includes(m.id)
            return (
              <button key={m.id} onClick={() => push({ name: 'mountain', id: m.id })} className="press flex w-[76px] shrink-0 flex-col items-center text-center">
                <span className={cx('relative size-[72px] rounded-full p-[3px]', got ? 'bg-primary' : 'bg-hair')}>
                  <img src={m.photo} alt="" className={cx('size-full rounded-full border-2 border-surface object-cover', !got && 'opacity-50 grayscale')} />
                  <span className={cx('absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full border-2 border-bg', got ? 'bg-primary text-white' : 'bg-fill text-ink-2')}>
                    {got ? <Check size={12} style={{ strokeWidth: 3 }} /> : <Lock size={11} />}
                  </span>
                </span>
                <span className={cx('mt-2 line-clamp-2 text-[12px] leading-[15px] font-medium', got ? 'text-ink' : 'text-ink-2')}>{m.name.replace('Пик ', '')}</span>
                <span className="text-[11px] text-ink-2">{m.height} м</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* hikes */}
      <section className="pt-8">
        <h2 className="text-section text-ink">Мои походы</h2>
        <div className="mt-3">
          <Segmented
            value={list}
            onChange={setList}
            options={[
              { id: 'next', label: `Предстоящие · ${next.length}` },
              { id: 'past', label: `Прошедшие · ${past.hikes.length}` },
            ]}
          />
        </div>
        <div key={list} className="mt-3 animate-[fadeIn_.25s_ease-out] overflow-hidden rounded-card border border-hair bg-surface">
          {list === 'next' ? (
            next.length ? (
              next.map((h, i) => (
                <HikeRow key={h.id} first={i === 0} photo={h.photo} title={h.title} meta={h.meta} onClick={h.open} right={<span className="shrink-0 text-[12px] font-medium text-primary">{h.when}</span>} />
              ))
            ) : (
              <EmptyRow text="Пока нет запланированных походов" />
            )
          ) : past.status === 'loading' ? (
            <EmptyRow text="Загрузка…" />
          ) : past.status === 'error' ? (
            <EmptyRow text="Не удалось загрузить походы" />
          ) : past.hikes.length ? (
            past.hikes.map((h, i) => {
              const m = getMountain(h.mountainId)
              return (
                <HikeRow
                  key={h.id}
                  first={i === 0}
                  photo={m.photo}
                  title={m.name}
                  meta={[fmtDate(h.startDate), h.km != null ? `${h.km} км` : null, h.duration].filter(Boolean).join(' · ')}
                  onClick={() => push({ name: 'mountain', id: m.id })}
                  right={
                    <span className="flex shrink-0 items-center gap-1 text-[12px] font-medium text-primary">
                      <Check size={13} style={{ strokeWidth: 2.5 }} /> Пройден
                    </span>
                  }
                />
              )
            })
          ) : (
            <EmptyRow text="Прошедших походов пока нет" />
          )}
        </div>
        {list === 'next' && (
          <Button size="md" variant="secondary" full icon={Plus} className="mt-3" onClick={() => push({ name: 'plan' })}>
            Запланировать поход
          </Button>
        )}
        {list === 'past' && past.hikes.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 px-1 text-[13px] text-ink-2">
            <CalendarDays size={14} /> Всего · {past.hikes.length} {plural(past.hikes.length, 'поход', 'похода', 'походов')}, {totalKm} км
          </p>
        )}
      </section>
    </div>
  )
}

/* ---------- Общие элементы ---------- */

function ScreenHeader({ title }: { title: string }) {
  const { back } = useNav()
  return (
    <div className="flex items-center gap-2 px-4 pt-[calc(var(--top-inset)_+_5px)] pb-2">
      <IconButton icon={ChevronLeft} label="Назад" variant="plain" onClick={back} />
      <h1 className="truncate text-[17px] font-semibold text-ink">{title}</h1>
    </div>
  )
}

function LevelChip({ level }: { level: number }) {
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-mist px-3 text-[13px] font-semibold text-primary">
      <MountainIcon size={14} /> {LEVELS[level]}
    </span>
  )
}

const subline = (p: Pick<ProfileRow, 'nick' | 'city'>) => [p.nick && `@${p.nick}`, p.city].filter(Boolean).join(' · ')

/* ---------- Поиск людей ---------- */

type SearchState = { status: 'loading' | 'ready' | 'error'; people: ProfileRow[] }

export function PeopleSearch() {
  const { push } = useNav()
  const { user } = useAuth()
  const { isFollowing, toggle, busy, available } = useFollowing(user?.id)
  const [q, setQ] = useState('')
  const [res, setRes] = useState<SearchState>({ status: 'loading', people: [] })
  const [failed, setFailed] = useState(false)
  const query = q.trim()

  useEffect(() => {
    let alive = true
    setRes((r) => ({ ...r, status: 'loading' }))
    // Small delay so we don't query on every keystroke
    const id = setTimeout(() => {
      searchProfiles(query, user?.id)
        .then((people) => alive && setRes({ status: 'ready', people }))
        .catch((e) => {
          console.error('[PeakME] people search failed', e)
          if (alive) setRes({ status: 'error', people: [] })
        })
    }, query ? 300 : 0)
    return () => {
      alive = false
      clearTimeout(id)
    }
  }, [query, user?.id])

  const onToggle = async (id: string) => {
    const ok = await toggle(id)
    setFailed(!ok)
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-bg">
      <ScreenHeader title="Поиск людей" />
      <div className="px-5 pb-3">
        <label className="flex h-12 items-center gap-2.5 rounded-full bg-fill px-4">
          <Search size={18} className="shrink-0 text-ink-2" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ник или имя"
            autoCapitalize="none"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-2"
            style={{ outline: 'none' }}
          />
          {q && (
            <button onClick={() => setQ('')} aria-label="Очистить" className="grid size-6 shrink-0 place-items-center rounded-full bg-hair text-ink">
              <X size={13} />
            </button>
          )}
        </label>
      </div>

      <div className="no-scrollbar flex-1 overflow-y-auto px-5" style={{ paddingBottom: 'calc(var(--bottom-inset) + 24px)' }}>
        <h2 className="px-1 pt-2 pb-2 text-[13px] font-medium text-ink-2">
          {res.status === 'loading' ? 'Поиск…' : query ? `Найдено: ${res.people.length}` : 'Новые в PeakME'}
        </h2>
        {failed && <p className="px-1 pb-2 text-[13px] text-sos">Не удалось сохранить подписку. Проверьте интернет.</p>}
        {res.status === 'error' ? (
          <p className="px-1 pt-6 text-center text-[14px] text-ink-2">Не удалось загрузить людей. Проверьте интернет.</p>
        ) : res.people.length ? (
          <div className="animate-[fadeIn_.25s_ease-out] overflow-hidden rounded-card border border-hair bg-surface">
            {res.people.map((u, i) => {
              const on = isFollowing(u.id)
              const sub = subline(u)
              return (
                <div
                  key={u.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => push({ name: 'user', id: u.id })}
                  className={cx('flex cursor-pointer items-center gap-3 px-4 py-3 active:bg-fill', i > 0 && 'border-t border-hair')}
                >
                  <Avatar initials={initialsFrom(u.full_name)} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold text-ink">{u.full_name}</div>
                    <div className="truncate text-[13px] text-ink-2">{sub || LEVELS[levelIndex(u.experience_level)]}</div>
                  </div>
                  {available && (
                    <button
                      aria-label={on ? 'Отписаться' : 'Подписаться'}
                      disabled={busy === u.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        void onToggle(u.id)
                      }}
                      className={cx('press grid size-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-60', on ? 'bg-mist text-primary' : 'bg-primary text-white')}
                    >
                      {on ? <UserCheck size={18} /> : <UserPlus size={18} />}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        ) : res.status === 'ready' ? (
          <div className="flex flex-col items-center px-6 pt-12 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-fill text-ink-2">
              <AtSign size={24} />
            </span>
            <p className="mt-4 text-[16px] font-semibold text-ink">Никого не нашли</p>
            <p className="mt-1 text-[14px] leading-[20px] text-ink-2">{query ? 'Ник пишется латиницей, например @gulzhana' : 'Пока здесь никого нет'}</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

/* ---------- Профиль другого человека ---------- */

export function UserProfile({ id }: { id: string }) {
  const { push } = useNav()
  const { user } = useAuth()
  const { isFollowing, toggle, busy, available } = useFollowing(user?.id)
  const [u, setU] = useState<ProfileRow | null | 'loading' | 'error'>('loading')
  const [stats, setStats] = useState<ProfileStats | null>(null)
  const [failed, setFailed] = useState(false)
  const on = isFollowing(id)
  const self = id === user?.id

  useEffect(() => {
    let alive = true
    getProfile(id)
      .then((p) => alive && setU(p))
      .catch((e) => {
        console.error('[PeakME] profile load failed', e)
        if (alive) setU('error')
      })
    getProfileStats(id)
      .then((s) => alive && setStats(s))
      .catch((e) => console.error('[PeakME] profile stats failed', e))
    return () => {
      alive = false
    }
  }, [id])

  const onToggle = async () => {
    const was = on
    const ok = await toggle(id)
    setFailed(!ok)
    if (ok) setStats((s) => (s ? { ...s, followers: s.followers + (was ? -1 : 1) } : s))
  }

  if (u === 'loading' || u === 'error' || u === null)
    return (
      <div className="absolute inset-0 bg-bg">
        <ScreenHeader title="Профиль" />
        <p className="px-5 pt-10 text-center text-[14px] text-ink-2">{u === 'loading' ? 'Загрузка…' : u === 'error' ? 'Не удалось загрузить профиль. Проверьте интернет.' : 'Профиль не найден'}</p>
      </div>
    )

  const sub = subline(u)
  const stat = (v: number | undefined) => (v === undefined ? '–' : v)
  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto" style={{ paddingBottom: 'calc(var(--bottom-inset) + 100px)' }}>
        <ScreenHeader title={u.nick ? `@${u.nick}` : u.full_name} />
        <div className="flex flex-col items-center px-5 pt-4 text-center">
          <Avatar initials={initialsFrom(u.full_name)} size={96} />
          <div className="mt-4 text-[22px] leading-[28px] font-semibold tracking-[-0.01em] text-ink">{u.full_name}</div>
          {sub && <div className="mt-0.5 text-[15px] text-ink-2">{sub}</div>}
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <LevelChip level={levelIndex(u.experience_level)} />
          </div>
          {u.bio && <p className="mt-4 text-[15px] leading-[22px] text-ink">{u.bio}</p>}
        </div>
        <div className="mx-5 mt-6 grid grid-cols-3 border-y border-hair py-4">
          <Stat value={stat(stats?.peaks)} label="вершин" size={22} />
          <Stat value={stat(stats?.hikes)} label="походов" size={22} />
          <Stat value={stat(stats?.followers)} label="подписчиков" size={22} />
        </div>
        {failed && <p className="mx-5 mt-3 text-[13px] text-sos">Не удалось сохранить подписку. Проверьте интернет.</p>}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-30 flex gap-3 border-t border-hair bg-surface px-5 pt-3" style={{ paddingBottom: 'max(var(--bottom-inset), 12px)' }}>
        {self ? (
          <Button size="md" variant="secondary" icon={Pencil} className="flex-1" onClick={() => push({ name: 'editProfile' })}>
            Редактировать профиль
          </Button>
        ) : (
          available && (
            <Button size="md" variant={on ? 'secondary' : 'primary'} icon={on ? UserCheck : UserPlus} className="flex-1" disabled={busy === id} onClick={() => void onToggle()}>
              {on ? 'Вы подписаны' : 'Подписаться'}
            </Button>
          )
        )}
        <Button size="md" variant="secondary" icon={Plus} className="flex-1" onClick={() => push({ name: 'plan', group: true })}>
          В поход
        </Button>
      </div>
    </div>
  )
}

/* ---------- Редактирование профиля ---------- */

const editInput = 'h-12 w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-2'

function EditField({ label, hint, error, children }: { label: string; hint?: string; error?: boolean; children: ReactNode }) {
  return (
    <section className="pt-6">
      <h2 className="px-1 pb-2 text-[13px] font-medium text-ink-2">{label}</h2>
      <label className={cx('flex items-center gap-1 rounded-card border bg-surface px-4 transition-colors', error ? 'border-risk-danger' : 'border-hair')}>{children}</label>
      {hint && <p className={cx('px-1 pt-2 text-[12px] leading-[17px]', error ? 'text-risk-danger' : 'text-ink-2')}>{hint}</p>}
    </section>
  )
}

export function EditProfile() {
  const { back } = useNav()
  const { profile, displayName, updateProfile } = useAuth()
  const social = hasSocialColumns()
  const init = {
    name: profile?.full_name || displayName,
    nick: profile?.nick ?? '',
    city: profile?.city ?? '',
    bio: profile?.bio ?? '',
    level: levelIndex(profile?.experience_level),
  }
  const [name, setName] = useState(init.name)
  const [nick, setNick] = useState(init.nick)
  const [city, setCity] = useState(init.city)
  const [bio, setBio] = useState(init.bio)
  const [level, setLevel] = useState(init.level)
  const [taken, setTaken] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const n = cleanNick(nick)
  // Nickname is optional until it's set once; after that it can be changed but not removed
  const nickError = !social
    ? ''
    : !n
      ? init.nick
        ? 'Придумайте ник'
        : ''
      : !NICK_RE.test(n)
        ? 'От 3 до 20 символов: латиница, цифры, точка и _'
        : taken === n
          ? 'Этот ник уже занят'
          : ''
  const valid = name.trim().length >= 2 && !nickError && city.trim().length <= 60
  const changed = name.trim() !== init.name || n !== init.nick || city.trim() !== init.city || bio.trim() !== init.bio || level !== init.level

  const save = async () => {
    setSaving(true)
    setError('')
    const r = await updateProfile({
      full_name: name.trim(),
      bio: bio.trim() || null,
      experience_level: LEVEL_KEYS[level],
      ...(social ? { nick: n || null, city: city.trim() || null } : {}),
    })
    setSaving(false)
    if (r.ok) return back()
    if (r.error === 'nick_taken') setTaken(n)
    else setError(r.error === 'network' ? 'Нет соединения. Проверьте интернет и попробуйте ещё раз.' : 'Не удалось сохранить профиль. Попробуйте ещё раз.')
  }

  return (
    <div className="absolute inset-0 bg-bg">
      <div className="no-scrollbar absolute inset-0 overflow-y-auto" style={{ paddingBottom: 'calc(var(--bottom-inset) + 100px)' }}>
        <ScreenHeader title="Редактировать профиль" />
        <div className="px-5">
          <div className="flex flex-col items-center pt-4">
            <div className="relative">
              <Avatar initials={initialsFrom(name)} size={96} color="#2F6B4F" />
              <span className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full border-[3px] border-bg bg-fill text-ink-2">
                <Camera size={16} />
              </span>
            </div>
            <span className="mt-3 text-[13px] text-ink-2">Загрузка фото появится позже</span>
          </div>

          <EditField label="Имя и фамилия" hint={name.trim().length < 2 ? 'Минимум 2 символа' : undefined} error={name.trim().length < 2}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Как вас зовут" maxLength={80} className={editInput} style={{ outline: 'none' }} />
          </EditField>

          {social && (
            <>
              <EditField label="Ник" hint={nickError || 'По нику вас смогут найти и позвать в группу'} error={!!nickError}>
                <span className="text-[16px] text-ink-2">@</span>
                <input
                  value={nick}
                  onChange={(e) => setNick(e.target.value.replace(/\s/g, ''))}
                  autoCapitalize="none"
                  placeholder="your_nick"
                  maxLength={21}
                  className={editInput}
                  style={{ outline: 'none' }}
                />
                {n && !nickError && <Check size={18} className="shrink-0 text-primary" />}
              </EditField>

              <EditField label="Город">
                <MapPin size={18} className="mr-1.5 shrink-0 text-ink-2" />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Например, Бишкек" maxLength={60} className={editInput} style={{ outline: 'none' }} />
              </EditField>
            </>
          )}

          <EditField label="О себе" hint={`${bio.length} / 150`}>
            <textarea
              value={bio}
              maxLength={150}
              rows={3}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Пара слов о вашем горном опыте"
              className="w-full resize-none bg-transparent py-3 text-[16px] leading-[22px] text-ink outline-none placeholder:text-ink-2"
              style={{ outline: 'none' }}
            />
          </EditField>

          <section className="pt-6">
            <h2 className="px-1 pb-2 text-[13px] font-medium text-ink-2">Уровень опыта</h2>
            <div className="grid grid-cols-2 gap-2">
              {LEVELS.map((l, i) => (
                <button
                  key={l}
                  onClick={() => setLevel(i)}
                  className={cx('flex h-12 items-center justify-center gap-1.5 rounded-[14px] text-[14px] font-semibold transition-colors', level === i ? 'bg-primary text-white' : 'border border-hair bg-surface text-ink')}
                >
                  {level === i && <Check size={15} style={{ strokeWidth: 3 }} />}
                  {l}
                </button>
              ))}
            </div>
          </section>
          {error && <p className="pt-4 text-[13px] text-sos">{error}</p>}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-30 border-t border-hair bg-surface px-5 pt-3" style={{ paddingBottom: 'max(var(--bottom-inset), 12px)' }}>
        <Button size="md" full disabled={!valid || !changed || saving} onClick={() => void save()}>
          {saving ? 'Сохраняем…' : 'Сохранить'}
        </Button>
      </div>
    </div>
  )
}
