import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { ME, TODAY, addDays, fmtRange, getMountain, parseISO, photos, toISO, type Group, type GroupPerson } from './data'

export type Trip = {
  id: string
  mountainId: string
  routeName: string
  dateISO: string
  mode: 'personal' | 'group'
  contactName: string
  contactPhone: string
  /** "18:00" in Bishkek time, or '' when not set. */
  returnTime: string
  /** ISO date of the expected return (last day of the hike), or null. */
  returnDateISO: string | null
  groupId?: string
}

/** What the trip form sends. */
export type NewTrip = {
  mountainId: string
  routeName: string
  dateISO: string
  contactName: string
  contactPhone: string
  returnTime: string
}

export type NewGroup = {
  mountainId: string
  title: string
  description?: string
  dateISO: string
  meetingPoint: string
  meetingTime: string
  seatsTotal: number
  /** Price per participant in som; 0 = free. */
  price: number
}

/** Fields the organizer can change. */
export type GroupEdit = Omit<NewGroup, 'mountainId'>

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string }
export type LoadStatus = 'loading' | 'ready' | 'error'

type Ctx = {
  status: LoadStatus
  reload: () => Promise<void>
  trips: Trip[]
  /** Upcoming trips (today and later), soonest first. */
  upcoming: Trip[]
  addTrip: (t: NewTrip) => Promise<ActionResult>
  /** Changes a personal trip (mountain, route, date, contact, return time). */
  updateTrip: (id: string, t: NewTrip) => Promise<ActionResult>
  /** Removes a personal trip from the list (kept in the database as cancelled). Group trips: use leave(). */
  cancelTrip: (id: string) => Promise<ActionResult>
  /** Groups that haven't started yet, soonest first. */
  allGroups: Group[]
  /** Any loaded group, including past ones; undefined while loading or if it doesn't exist. */
  getGroup: (id: string) => Group | undefined
  /** Creates the group; the organizer joins it and gets a trip with this contact. */
  createGroup: (g: NewGroup, plan: Omit<NewTrip, 'mountainId' | 'dateISO'>) => Promise<ActionResult>
  isJoined: (id: string) => boolean
  join: (id: string) => Promise<ActionResult>
  leave: (id: string) => Promise<ActionResult>
  /** Organizer only. */
  updateGroup: (id: string, g: GroupEdit) => Promise<ActionResult>
  /** Organizer only: cancels members' trips and removes the group with its chat. */
  deleteGroup: (id: string) => Promise<ActionResult>
  seatsLeft: (g: Group) => number
  members: (g: Group) => string[]
  /** Earliest trip whose return day has come and that isn't marked as finished. */
  returnTrip: Trip | null
  confirmReturn: (tripId: string) => Promise<ActionResult>
}

const TripsContext = createContext<Ctx | null>(null)

const initialsOf = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?'

/** Bishkek is UTC+6 all year (no daylight saving). */
const KG_OFFSET = '+06:00'
const kgTime = (iso: string) => new Date(iso).toLocaleTimeString('ru-RU', { timeZone: 'Asia/Bishkek', hour: '2-digit', minute: '2-digit' })
const kgDate = (iso: string) => new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'Asia/Bishkek' })

const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/

/** Turns database/network errors into a short message for the user. */
function message(e: { message?: string; code?: string } | null | undefined): string {
  const m = e?.message ?? ''
  if (/group_full/.test(m)) return 'В группе больше нет свободных мест.'
  if (/group_started/.test(m)) return 'Этот поход уже начался.'
  if (/organizer_cannot_leave/.test(m)) return 'Организатор не может выйти из своей группы.'
  if (/not_organizer/.test(m)) return 'Изменять поход может только организатор.'
  if (/seats_below_members/.test(m)) return 'Мест не может быть меньше, чем уже записалось участников.'
  if (/group_not_found/.test(m)) return 'Поход не найден — возможно, его уже удалили.'
  if (e?.code === 'PGRST202') return 'Эта функция станет доступна после обновления базы данных.'
  if (/date_in_past/.test(m)) return 'Дата похода уже прошла. Выберите другую.'
  if (/profile_name_required/.test(m)) return 'Укажите имя в профиле, чтобы создать группу.'
  if (/not_authenticated|JWT/i.test(m)) return 'Сессия истекла. Войдите заново.'
  if (/fetch|network/i.test(m)) return 'Нет соединения. Проверьте интернет и попробуйте ещё раз.'
  if (e?.code === '23514') return 'Проверьте введённые данные.'
  return 'Не удалось сохранить. Попробуйте ещё раз.'
}

type GroupRow = {
  id: string
  mountain_id: string
  title: string
  description: string | null
  start_date: string
  end_date: string | null
  meeting_point: string
  meeting_time: string
  organizer_id: string | null
  organizer_name: string
  has_guide: boolean
  price_som: number
  seats_total: number
  seats_left: number
  external_members: string[] | null
  photo_key: string | null
  is_member: boolean
  is_organizer: boolean
}
type MemberRow = { group_id: string; user_id: string; profiles: { full_name: string } | null }
type PlanRow = {
  id: string
  mountain_id: string
  group_id: string | null
  start_date: string
  expected_return_at: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  mountain_routes: { name: string } | null
}

function toGroup(r: GroupRow, rows: MemberRow[], userId: string | null): Group {
  const m = getMountain(r.mountain_id)
  const real: GroupPerson[] = rows
    .filter((x) => x.group_id === r.id)
    .map((x) => {
      const name = x.profiles?.full_name?.trim() || 'Участник'
      return { key: x.user_id, name, initials: initialsOf(name), self: x.user_id === userId, organizer: x.user_id === r.organizer_id }
    })
  // People who signed up outside the app (demo groups); the organizer is listed by name
  const external: GroupPerson[] = (r.external_members ?? []).map((name, i) => ({
    key: `ext-${i}`,
    name,
    initials: initialsOf(name),
    organizer: !r.organizer_id && name === r.organizer_name,
  }))
  const people = [...real, ...external].sort((a, b) => Number(!!b.organizer) - Number(!!a.organizer))
  return {
    id: r.id,
    title: r.title,
    mountainId: r.mountain_id,
    date: fmtRange(r.start_date, r.end_date),
    dateISO: r.start_date,
    organizer: r.organizer_name,
    guide: r.has_guide,
    seatsLeft: Math.max(0, r.seats_left),
    seatsTotal: r.seats_total,
    price: r.price_som,
    members: people.map((p) => (p.self ? ME : p.initials)),
    people,
    photo: (r.photo_key && photos[r.photo_key as keyof typeof photos]) || m.photo,
    meet: `${r.meeting_point}, ${r.meeting_time.slice(0, 5)}`,
    meetPlace: r.meeting_point,
    meetTime: r.meeting_time.slice(0, 5),
    description: r.description ?? undefined,
    mine: r.is_organizer,
    joined: r.is_member,
  }
}

function toTrip(r: PlanRow): Trip {
  return {
    id: r.id,
    mountainId: r.mountain_id,
    routeName: r.mountain_routes?.name ?? getMountain(r.mountain_id).routes[0]?.name ?? '',
    dateISO: r.start_date,
    mode: r.group_id ? 'group' : 'personal',
    contactName: r.emergency_contact_name ?? '',
    contactPhone: r.emergency_contact_phone ?? '',
    returnTime: r.expected_return_at ? kgTime(r.expected_return_at) : '',
    returnDateISO: r.expected_return_at ? kgDate(r.expected_return_at) : null,
    groupId: r.group_id ?? undefined,
  }
}

/** Expected return: last day of the hike at the chosen time, Bishkek time. */
function returnAt(mountainId: string, dateISO: string, time: string) {
  if (!/^\d{2}:\d{2}$/.test(time)) return null
  const days = Math.max(1, getMountain(mountainId).durationDays || 1)
  const last = toISO(addDays(parseISO(dateISO), days - 1))
  return `${last}T${time}:00${KG_OFFSET}`
}

async function routeId(mountainId: string, routeName: string) {
  const { data } = await supabase.from('mountain_routes').select('id').eq('mountain_id', mountainId).eq('name', routeName).maybeSingle()
  return (data as { id: string } | null)?.id ?? null
}

function contactFields(t: { contactName: string; contactPhone: string }) {
  const phone = t.contactPhone.trim()
  if (!PHONE_RE.test(phone)) return { error: 'Проверьте номер телефона контакта: только цифры, пробелы, «+», «-» и скобки.' }
  return { emergency_contact_name: t.contactName.trim().slice(0, 80), emergency_contact_phone: phone }
}

/**
 * Trips and groups of the signed-in user, stored in Supabase (hiking_plans, hiking_groups,
 * group_members). Mount with `key={userId}` so data of different accounts never mixes.
 */
export function TripsProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [groups, setGroups] = useState<Group[]>([])
  const [trips, setTrips] = useState<Trip[]>([])

  const reload = useCallback(async () => {
    const [g, mem, plans] = await Promise.all([
      supabase.from('groups_with_seats').select('*').order('start_date'),
      supabase.from('group_members').select('group_id, user_id, profiles(full_name)'),
      userId
        ? supabase
            .from('hiking_plans')
            .select('id, mountain_id, group_id, start_date, expected_return_at, emergency_contact_name, emergency_contact_phone, mountain_routes(name)')
            .eq('user_id', userId)
            .in('status', ['planned', 'active'])
            .order('start_date')
        : Promise.resolve({ data: [], error: null }),
    ])
    const err = g.error ?? mem.error ?? plans.error
    if (err) {
      console.error('[PeakME] trips/groups load failed', err)
      setStatus('error')
      return
    }
    const memberRows = (mem.data ?? []) as unknown as MemberRow[]
    setGroups(((g.data ?? []) as unknown as GroupRow[]).map((r) => toGroup(r, memberRows, userId)))
    setTrips(((plans.data ?? []) as unknown as PlanRow[]).map(toTrip))
    setStatus('ready')
  }, [userId])

  useEffect(() => {
    void reload()
  }, [reload])

  const todayISO = toISO(TODAY)
  const allGroups = groups.filter((g) => g.dateISO >= todayISO)
  const getGroup = (id: string) => groups.find((g) => g.id === id)
  const isJoined = (id: string) => !!getGroup(id)?.joined
  const seatsLeft = (g: Group) => g.seatsLeft
  const members = (g: Group) => g.members

  const addTrip: Ctx['addTrip'] = async (t) => {
    if (!userId) return { ok: false, error: message({ message: 'not_authenticated' }) }
    const contact = contactFields(t)
    if ('error' in contact) return { ok: false, error: contact.error as string }
    const { data, error } = await supabase
      .from('hiking_plans')
      .insert({
        user_id: userId,
        mountain_id: t.mountainId,
        route_id: await routeId(t.mountainId, t.routeName),
        start_date: t.dateISO,
        expected_return_at: returnAt(t.mountainId, t.dateISO, t.returnTime),
        ...contact,
      })
      .select('id')
      .single()
    if (error) {
      console.error('[PeakME] trip save failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true, id: (data as { id: string }).id }
  }

  const updateTrip: Ctx['updateTrip'] = async (id, t) => {
    const contact = contactFields(t)
    if ('error' in contact) return { ok: false, error: contact.error as string }
    const { error } = await supabase
      .from('hiking_plans')
      .update({
        mountain_id: t.mountainId,
        route_id: await routeId(t.mountainId, t.routeName),
        start_date: t.dateISO,
        expected_return_at: returnAt(t.mountainId, t.dateISO, t.returnTime),
        ...contact,
      })
      .eq('id', id)
      .is('group_id', null)
    if (error) {
      console.error('[PeakME] trip update failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true, id }
  }

  const cancelTrip: Ctx['cancelTrip'] = async (id) => {
    const { error } = await supabase.from('hiking_plans').update({ status: 'cancelled' }).eq('id', id).is('group_id', null)
    if (error) {
      console.error('[PeakME] trip cancel failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true }
  }

  const createGroup: Ctx['createGroup'] = async (g, plan) => {
    if (!userId) return { ok: false, error: message({ message: 'not_authenticated' }) }
    const contact = contactFields(plan)
    if ('error' in contact) return { ok: false, error: contact.error as string }
    const { data, error } = await supabase.rpc('create_group', {
      p_mountain_id: g.mountainId,
      p_title: g.title,
      p_start_date: g.dateISO,
      p_meeting_point: g.meetingPoint,
      p_meeting_time: g.meetingTime,
      p_seats_total: g.seatsTotal,
      p_price_som: Math.max(0, Math.round(g.price || 0)),
      p_description: g.description?.trim() || null,
    })
    if (error) {
      console.error('[PeakME] group create failed', error)
      return { ok: false, error: message(error) }
    }
    const groupId = data as unknown as string
    // create_group already made the organizer's plan; add route, return time and contact to it
    const { error: planError } = await supabase
      .from('hiking_plans')
      .update({
        route_id: await routeId(g.mountainId, plan.routeName),
        expected_return_at: returnAt(g.mountainId, g.dateISO, plan.returnTime),
        ...contact,
      })
      .eq('user_id', userId)
      .eq('group_id', groupId)
      .neq('status', 'cancelled')
    if (planError) console.error('[PeakME] organizer plan update failed', planError)
    await reload()
    return { ok: true, id: groupId }
  }

  const join: Ctx['join'] = async (id) => {
    const { error } = await supabase.rpc('join_group', { p_group_id: id })
    if (error && !/already_member/.test(error.message)) {
      console.error('[PeakME] join failed', error)
      await reload()
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true }
  }

  const leave: Ctx['leave'] = async (id) => {
    const { error } = await supabase.rpc('leave_group', { p_group_id: id })
    if (error && !/not_member/.test(error.message)) {
      console.error('[PeakME] leave failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true }
  }

  const updateGroup: Ctx['updateGroup'] = async (id, g) => {
    const { error } = await supabase.rpc('update_group', {
      p_group_id: id,
      p_title: g.title,
      p_description: g.description?.trim() || null,
      p_start_date: g.dateISO,
      p_meeting_point: g.meetingPoint,
      p_meeting_time: g.meetingTime,
      p_seats_total: g.seatsTotal,
      p_price_som: Math.max(0, Math.round(g.price || 0)),
    })
    if (error) {
      console.error('[PeakME] group update failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true }
  }

  const deleteGroup: Ctx['deleteGroup'] = async (id) => {
    const { error } = await supabase.rpc('delete_group', { p_group_id: id })
    if (error) {
      console.error('[PeakME] group delete failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true }
  }

  const confirmReturn: Ctx['confirmReturn'] = async (tripId) => {
    const { error } = await supabase.from('hiking_plans').update({ status: 'completed' }).eq('id', tripId)
    if (error) {
      console.error('[PeakME] return check-in failed', error)
      return { ok: false, error: message(error) }
    }
    await reload()
    return { ok: true }
  }

  const upcoming = trips.filter((t) => t.dateISO >= todayISO)
  const returnTrip = trips.find((t) => (t.returnDateISO ?? t.dateISO) <= todayISO) ?? null

  return (
    <TripsContext.Provider
      value={{ status, reload, trips, upcoming, addTrip, updateTrip, cancelTrip, allGroups, getGroup, createGroup, isJoined, join, leave, updateGroup, deleteGroup, seatsLeft, members, returnTrip, confirmReturn }}
    >
      {children}
    </TripsContext.Provider>
  )
}

export function useTrips() {
  const c = useContext(TripsContext)
  if (!c) throw new Error('useTrips outside TripsProvider')
  return c
}
