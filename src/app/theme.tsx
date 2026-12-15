import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type ThemePref = 'light' | 'dark' | 'system'
export type Units = 'metric' | 'imperial'

type Ctx = {
  pref: ThemePref
  setPref: (p: ThemePref) => void
  /** Resolved theme after applying the system preference. */
  dark: boolean
  units: Units
  setUnits: (u: Units) => void
}

const ThemeContext = createContext<Ctx | null>(null)

/** Small localStorage-backed state for prototype preferences. */
export function usePersisted<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* storage unavailable */
    }
  }, [key, v])
  return [v, setV] as const
}

function useSystemDark() {
  const q = '(prefers-color-scheme: dark)'
  const [d, setD] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setD(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return d
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPref] = usePersisted<ThemePref>('peakme.theme', 'light')
  const [units, setUnits] = usePersisted<Units>('peakme.units', 'metric')
  const systemDark = useSystemDark()
  const dark = pref === 'dark' || (pref === 'system' && systemDark)
  return <ThemeContext.Provider value={{ pref, setPref, dark, units, setUnits }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const c = useContext(ThemeContext)
  if (!c) throw new Error('useTheme outside ThemeProvider')
  return c
}
