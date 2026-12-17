import { createContext, useContext } from 'react'

export type Tab = 'home' | 'peaks' | 'map' | 'groups' | 'profile'

/** Screens pushed on top of the tab layout. Add new routes here as screens are built. */
export type Route =
  | { name: 'mountain'; id: string }
  | { name: 'settings' }
  | { name: 'weather'; id: string }
  /** Trip form; `group` opens it in group-creation mode. */
  | { name: 'plan'; mountainId?: string; group?: boolean }
  | { name: 'group'; id: string }
  | { name: 'chat'; id: string }
  | { name: 'sos' }
  /** `intent: 'assess'` opens the chat with a ready risk assessment. */
  | { name: 'ai'; mountainId?: string; day?: number; intent?: 'assess' }
  /** Edit or cancel the user's personal trip. */
  | { name: 'trip'; id: string }
  /** Organizer's form for changing a group hike. */
  | { name: 'editGroup'; id: string }
  | { name: 'editProfile' }
  | { name: 'people' }
  /** Another user's public profile, by profile id. */
  | { name: 'user'; id: string }
  | { name: 'placeholder'; title: string; icon?: 'sparkles' | 'bell' | 'plus' | 'download' | 'shield' | 'users' | 'calendar' }

export type StatusTone = 'light' | 'dark'

type NavCtx = {
  tab: Tab
  setTab: (t: Tab) => void
  push: (r: Route) => void
  back: () => void
  setStatusTone: (t: StatusTone) => void
  setHomeTone: (t: StatusTone) => void
  /** Screens report scroll position so the floating tab bar can hide on scroll down. */
  reportScroll: (y: number) => void
  barHidden: boolean
  saved: Set<string>
  toggleSaved: (id: string) => void
  /** Ends the session and returns to onboarding. */
  logout: () => void
}

export const NavContext = createContext<NavCtx | null>(null)

export function useNav() {
  const c = useContext(NavContext)
  if (!c) throw new Error('useNav outside NavContext')
  return c
}
