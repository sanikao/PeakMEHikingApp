import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { ME, getMountain, groups as baseGroups, parseISO, type Group } from './data'
import { usePersisted } from './theme'

export type Trip = {
  id: string
  mountainId: string
  routeName: string
  dateISO: string
  mode: 'personal' | 'group'
  contactName: string
  contactPhone: string
  returnTime: string
  groupId?: string
}

type Ctx = {
  trips: Trip[]
  /** Upcoming trips, soonest first. */
  upcoming: Trip[]
  addTrip: (t: Omit<Trip, 'id'>) => Trip
  allGroups: Group[]
  getGroup: (id: string) => Group
  createGroup: (g: Omit<Group, 'id' | 'members' | 'mine'>) => Group
  isJoined: (id: string) => boolean
  /** Joining also saves the group hike as a trip so it appears on Главная. */
  join: (id: string) => void
  /** Seats left after accounting for the user joining. */
  seatsLeft: (g: Group) => number
  members: (g: Group) => string[]
  /** Return check-in for today's hike; resets on reload so it can be demoed again. */
  awaitingReturn: boolean
  confirmReturn: () => void
}

const TripsContext = createContext<Ctx | null>(null)
const uid = () => Math.random().toString(36).slice(2, 9)

/**
 * Trips and groups the user creates or joins. Stored on this device per user until the
 * trips/groups stage moves them to Supabase; mount with `key={userId}` so data never mixes.
 */
export function TripsProvider({ userId, children }: { userId: string | null; children: ReactNode }) {
  const ns = userId ?? 'guest'
  const [trips, setTrips] = usePersisted<Trip[]>(`peakme.trips.${ns}`, [])
  const [created, setCreated] = usePersisted<Group[]>(`peakme.groups.${ns}`, [])
  const [joined, setJoined] = usePersisted<string[]>(`peakme.joined.${ns}`, [])
  // No real return check-in exists yet, so nothing is awaiting confirmation
  const [awaitingReturn, setAwaitingReturn] = useState(false)
  const confirmReturn = useCallback(() => setAwaitingReturn(false), [])

  const allGroups = [...created, ...baseGroups]
  const getGroup = (id: string) => allGroups.find((g) => g.id === id) ?? baseGroups[0]
  const isJoined = (id: string) => joined.includes(id) || created.some((g) => g.id === id)

  const addTrip = useCallback(
    (t: Omit<Trip, 'id'>) => {
      const trip = { ...t, id: uid() }
      setTrips((s) => [...s, trip])
      return trip
    },
    [setTrips],
  )

  const createGroup = (g: Omit<Group, 'id' | 'members' | 'mine'>) => {
    const group: Group = { ...g, id: `my-${uid()}`, members: [ME], mine: true }
    setCreated((s) => [group, ...s])
    return group
  }

  const join = (id: string) => {
    if (isJoined(id)) return
    const g = getGroup(id)
    setJoined((s) => [...s, id])
    addTrip({
      mountainId: g.mountainId,
      routeName: getMountain(g.mountainId).routes[0].name,
      dateISO: g.dateISO,
      mode: 'group',
      contactName: '',
      contactPhone: '',
      returnTime: '',
      groupId: id,
    })
  }

  const upcoming = [...trips].sort((a, b) => parseISO(a.dateISO).getTime() - parseISO(b.dateISO).getTime())
  const seatsLeft = (g: Group) => Math.max(0, g.seatsLeft - (joined.includes(g.id) ? 1 : 0))
  const members = (g: Group) => (joined.includes(g.id) && !g.members.includes(ME) ? [...g.members, ME] : g.members)

  return (
    <TripsContext.Provider value={{ trips, upcoming, addTrip, allGroups, getGroup, createGroup, isJoined, join, seatsLeft, members, awaitingReturn, confirmReturn }}>
      {children}
    </TripsContext.Provider>
  )
}

export function useTrips() {
  const c = useContext(TripsContext)
  if (!c) throw new Error('useTrips outside TripsProvider')
  return c
}
