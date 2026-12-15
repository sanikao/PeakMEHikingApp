import { createContext, useContext } from 'react'

export type Tab = 'home' | 'peaks' | 'map' | 'groups' | 'profile'

/** Screens pushed on top of the tab layout. Add new routes here as screens are built. */
export type Route =
  | { name: 'mountain'; id: string }
  | { name: 'placeholder'; title: string; icon?: 'sparkles' | 'bell' | 'plus' | 'download' | 'shield' | 'users' | 'calendar' }

export type StatusTone = 'light' | 'dark'

type NavCtx = {
  tab: Tab
  setTab: (t: Tab) => void
  push: (r: Route) => void
  back: () => void
  setStatusTone: (t: StatusTone) => void
  saved: Set<string>
  toggleSaved: (id: string) => void
}

export const NavContext = createContext<NavCtx | null>(null)

export function useNav() {
  const c = useContext(NavContext)
  if (!c) throw new Error('useNav outside NavContext')
  return c
}
