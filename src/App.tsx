import { useCallback, useEffect, useRef, useState } from 'react'
import { LangProvider } from './app/i18n'
import { ThemeProvider, usePersisted, useTheme } from './app/theme'
import Launch from './app/screens/Launch'
import Settings from './app/screens/Settings'
import MapScreen from './app/screens/MapScreen'
import Weather from './app/screens/Weather'
import Assistant from './app/screens/Assistant'
import PlanTrip from './app/screens/PlanTrip'
import Groups from './app/screens/Groups'
import GroupDetail from './app/screens/GroupDetail'
import GroupChat from './app/screens/GroupChat'
import { TripsProvider } from './app/trips'
import Profile from './app/screens/Profile'
import Sos from './app/screens/Sos'
import { NavContext, type Route, type StatusTone, type Tab } from './app/nav'
import { HomeIndicator, StatusBar, cx } from './app/ui'
import Splash from './app/screens/Splash'
import Onboarding from './app/screens/Onboarding'
import PhoneSignIn from './app/screens/PhoneSignIn'
import SmsCode from './app/screens/SmsCode'
import Home from './app/screens/Home'
import Catalog from './app/screens/Catalog'
import MountainDetail from './app/screens/MountainDetail'
import { PlaceholderScreen } from './app/screens/Placeholder'
import TabBar from './app/components/TabBar'

type Phase = 'splash' | 'onboarding' | 'phone' | 'code' | 'main'

const W = 390
const H = 844
const BEZEL = 12

function useFitScale() {
  const calc = () => Math.min(1, (window.innerHeight - 32) / (H + BEZEL * 2), (window.innerWidth - 32) / (W + BEZEL * 2))
  const [s, setS] = useState(calc)
  useEffect(() => {
    const on = () => setS(calc())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return s
}

function Prototype() {
  // Returning (logged-in) users get the animated launch instead of splash + onboarding
  const [loggedIn, setLoggedIn] = usePersisted('peakme.loggedIn', false)
  const [phase, setPhase] = useState<Phase>(() => (loggedIn ? 'main' : 'splash'))
  const [launching, setLaunching] = useState(loggedIn)
  const { dark } = useTheme()
  const [phone, setPhone] = useState('')
  const [tab, setTabState] = useState<Tab>('home')
  const [stack, setStack] = useState<Route[]>([])
  const [detailTone, setDetailTone] = useState<StatusTone>('light')
  const [homeTone, setHomeTone] = useState<StatusTone>('dark')
  const [barHidden, setBarHidden] = useState(false)
  const lastY = useRef(0)
  const [saved, setSaved] = useState<Set<string>>(new Set(['alakul']))

  const push = useCallback((r: Route) => setStack((s) => [...s, r]), [])
  const back = useCallback(() => setStack((s) => s.slice(0, -1)), [])
  const setTab = useCallback((t: Tab) => {
    setStack([])
    setTabState(t)
    setBarHidden(false)
    lastY.current = 0
  }, [])
  // floating tab bar: hide while scrolling down, reveal on scroll up
  const reportScroll = useCallback((y: number) => {
    const dy = y - lastY.current
    if (Math.abs(dy) < 6) return
    setBarHidden(dy > 0 && y > 80)
    lastY.current = y
  }, [])
  const toggleSaved = useCallback(
    (id: string) =>
      setSaved((s) => {
        const n = new Set(s)
        n.has(id) ? n.delete(id) : n.add(id)
        return n
      }),
    [],
  )
  const onSplashDone = useCallback(() => setPhase('onboarding'), [])
  const enterApp = useCallback(() => {
    setLoggedIn(true)
    setPhase('main')
  }, [setLoggedIn])
  const onCodeDone = enterApp
  const onLaunchDone = useCallback(() => setLaunching(false), [])
  const logout = useCallback(() => {
    setLoggedIn(false)
    setStack([])
    setTabState('home')
    setPhase('onboarding')
  }, [setLoggedIn])

  const top = stack[stack.length - 1]
  const baseTone: StatusTone =
    phase === 'splash' || phase === 'onboarding' ? 'light' : phase === 'main'
        ? top
          ? top.name === 'mountain' || top.name === 'group'
            ? detailTone
            : 'dark'
          : tab === 'home'
            ? homeTone
            : 'dark'
        : 'dark'
  // In dark theme every in-app surface is dark, so dark status-bar content flips to light.
  const tone: StatusTone = launching ? 'light' : phase === 'main' && dark ? 'light' : baseTone

  return (
    <NavContext.Provider value={{ tab, setTab, push, back, setStatusTone: setDetailTone, setHomeTone, reportScroll, barHidden, saved, toggleSaved, logout }}>
      <StatusBar tone={tone} />
      {phase === 'splash' && <Splash onDone={onSplashDone} />}
      {phase === 'onboarding' && <Onboarding onStart={() => setPhase('phone')} onSignIn={() => setPhase('phone')} />}
      {phase === 'phone' && (
        <PhoneSignIn
          onBack={() => setPhase('onboarding')}
          onSubmit={(d) => {
            if (!d) return enterApp() // Google sign-in skips SMS
            setPhone(d)
            setPhase('code')
          }}
        />
      )}
      {phase === 'code' && <SmsCode phone={phone} onBack={() => setPhase('phone')} onDone={onCodeDone} />}
      {phase === 'main' && (
        <div className={cx('absolute inset-0 bg-bg text-ink transition-colors duration-300', !launching && 'animate-[fadeIn_.35s_ease-out]', dark && 'dark')}>
          <div key={tab} className="absolute inset-0 animate-[fadeIn_.4s_ease-out]">
            {tab === 'home' && <Home />}
            {tab === 'peaks' && <Catalog />}
            {tab === 'map' && <MapScreen />}
            {tab === 'groups' && <Groups />}
            {tab === 'profile' && <Profile />}
          </div>
          <TabBar />
          {stack.map((r, i) => (
            <div key={i} className="absolute inset-0 z-50 animate-[slideIn_.45s_cubic-bezier(.2,.8,.2,1)] shadow-[-20px_0_40px_rgba(15,31,24,0.12)]">
              {r.name === 'mountain' ? (
                <MountainDetail id={r.id} />
              ) : r.name === 'settings' ? (
                <Settings />
              ) : r.name === 'weather' ? (
                <Weather id={r.id} />
              ) : r.name === 'plan' ? (
                <PlanTrip mountainId={r.mountainId} group={r.group} />
              ) : r.name === 'group' ? (
                <GroupDetail id={r.id} />
              ) : r.name === 'sos' ? (
                <Sos />
              ) : r.name === 'chat' ? (
                <GroupChat id={r.id} />
              ) : r.name === 'ai' ? (
                <Assistant mountainId={r.mountainId} day={r.day} intent={r.intent} />
              ) : (
                <PlaceholderScreen title={r.title} icon={r.icon} />
              )}
            </div>
          ))}
        </div>
      )}
      {phase === 'main' && launching && <Launch onDone={onLaunchDone} />}
      <HomeIndicator tone={phase === 'splash' || launching || (phase === 'main' && dark) ? 'light' : 'dark'} />
    </NavContext.Provider>
  )
}

export default function App() {
  const scale = useFitScale()
  return (
    <ThemeProvider>
    <TripsProvider>
    <LangProvider>
      <div className="grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#EEF3EF,#D3DDD6)]">
        <div style={{ width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale }}>
          <div
            className="origin-top-left rounded-[64px] bg-[#0F1F18] shadow-[0_40px_80px_rgba(15,31,24,0.35)]"
            style={{ width: W + BEZEL * 2, height: H + BEZEL * 2, padding: BEZEL, transform: `scale(${scale})` }}
          >
            <div className="relative overflow-hidden rounded-[52px] bg-bg font-sans text-ink" style={{ width: W, height: H }}>
              <div className="pointer-events-none absolute left-1/2 top-[11px] z-[70] h-[35px] w-[124px] -translate-x-1/2 rounded-full bg-black" />
              <Prototype />
            </div>
          </div>
        </div>
      </div>
    </LangProvider>
    </TripsProvider>
    </ThemeProvider>
  )
}
