import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { LangProvider, type TKey } from './app/i18n'
import { ThemeProvider, useTheme } from './app/theme'
import { AuthProvider, useAuth } from './app/auth'
import { hasStoredSession } from './lib/supabase'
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
import Profile, { EditProfile, PeopleSearch, UserProfile } from './app/screens/Profile'
import GroupEdit from './app/screens/GroupEdit'
import Sos from './app/screens/Sos'
import { NavContext, type Route, type StatusTone, type Tab } from './app/nav'
import { HomeIndicator, StatusBar, cx } from './app/ui'
import Splash from './app/screens/Splash'
import Onboarding from './app/screens/Onboarding'
import EmailAuth, { type AuthMode } from './app/screens/EmailAuth'
import CheckEmail from './app/screens/CheckEmail'
import ForgotPassword from './app/screens/ForgotPassword'
import NewPassword from './app/screens/NewPassword'
import EmailLink, { takeAuthLinkFromUrl } from './app/screens/EmailLink'
import Home from './app/screens/Home'
import Catalog from './app/screens/Catalog'
import MountainDetail from './app/screens/MountainDetail'
import { PlaceholderScreen } from './app/screens/Placeholder'
import TabBar from './app/components/TabBar'

type Phase = 'splash' | 'onboarding' | 'auth' | 'check' | 'forgot' | 'link' | 'newpw' | 'main'

const W = 390
const H = 844
const BEZEL = 12

/**
 * Real phones get the app full screen; larger screens keep the presentation phone frame.
 * `?frame=1` forces the frame and `?frame=0` forces full screen (handy for demos and testing).
 */
const MOBILE_QUERY = '(max-width: 500px), (pointer: coarse) and (max-height: 500px)'

function useFullScreen() {
  const forced = (() => {
    try {
      const f = new URLSearchParams(window.location.search).get('frame')
      return f === '1' ? false : f === '0' ? true : null
    } catch {
      return null
    }
  })()
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const on = () => setMobile(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const full = forced ?? mobile
  // Lock page scrolling and bounce on the document while the app fills the screen
  useEffect(() => {
    document.documentElement.classList.toggle('device-mode', full)
    return () => document.documentElement.classList.remove('device-mode')
  }, [full])
  return full
}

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

function Prototype({ framed }: { framed: boolean }) {
  const { ready, user, signOut, recovery } = useAuth()
  // Opened from an email link: confirm it first (read once, then removed from the address bar)
  const [authLink] = useState(takeAuthLinkFromUrl)
  const linkIsRecovery = !!authLink && 'type' in authLink && authLink.type === 'recovery'
  // Returning users (saved Supabase session) get the animated launch instead of splash + onboarding
  const [phase, setPhase] = useState<Phase>(() => (authLink ? 'link' : hasStoredSession() ? 'main' : 'splash'))
  const [launching, setLaunching] = useState(() => !authLink && hasStoredSession())
  const { dark } = useTheme()
  const [authMode, setAuthMode] = useState<AuthMode>('signup')
  // Sign-up details for the "check your email" screen; kept in memory only, never stored
  const [pending, setPending] = useState<{ email: string; password: string; notice?: TKey } | null>(null)
  const [forgotEmail, setForgotEmail] = useState('')
  const [tab, setTabState] = useState<Tab>('home')
  const [stack, setStack] = useState<Route[]>([])
  const [detailTone, setDetailTone] = useState<StatusTone>('light')
  const [homeTone, setHomeTone] = useState<StatusTone>('dark')
  const [barHidden, setBarHidden] = useState(false)
  const lastY = useRef(0)
  const [saved, setSaved] = useState<Set<string>>(() => new Set())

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
  const onLaunchDone = useCallback(() => setLaunching(false), [])
  const openAuth = (m: AuthMode) => {
    setAuthMode(m)
    setPhase('auth')
  }
  // The Supabase session decides what is shown: signing in opens the app, signing out returns to onboarding.
  useEffect(() => {
    if (!ready) return
    // A password recovery link signs the user in only to set a new password
    if (recovery) {
      if (user && phase !== 'newpw') setPhase('newpw')
      return
    }
    if (phase === 'link' && linkIsRecovery) return
    if (!user && phase === 'newpw') {
      setPhase('onboarding')
      return
    }
    if (user && phase !== 'main') {
      setPending(null)
      setStack([])
      setTabState('home')
      setSaved(new Set())
      setPhase('main')
    } else if (!user && phase === 'main') {
      setStack([])
      setTabState('home')
      setSaved(new Set())
      setLaunching(false)
      setPhase('onboarding')
    }
  }, [ready, user, phase, recovery, linkIsRecovery])
  const logout = useCallback(() => {
    void signOut()
  }, [signOut])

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
      {/* Drawn status bar and home indicator belong to the desktop frame; real phones have their own */}
      {framed && <StatusBar tone={tone} />}
      {phase === 'splash' && <Splash onDone={onSplashDone} />}
      {phase === 'onboarding' && <Onboarding onStart={() => openAuth('signup')} onSignIn={() => openAuth('signin')} />}
      {phase === 'auth' && (
        <EmailAuth
          mode={authMode}
          onModeChange={setAuthMode}
          onBack={() => setPhase('onboarding')}
          onNeedConfirm={(email, password, notice) => {
            setPending({ email, password, notice })
            setPhase('check')
          }}
          onForgot={(email) => {
            setForgotEmail(email)
            setPhase('forgot')
          }}
        />
      )}
      {phase === 'check' && pending && (
        <CheckEmail
          key={pending.email}
          email={pending.email}
          password={pending.password}
          notice={pending.notice}
          onBack={() => {
            setPending(null)
            setPhase('auth')
          }}
        />
      )}
      {phase === 'forgot' && (
        <ForgotPassword
          initialEmail={forgotEmail}
          onBack={() => {
            setAuthMode('signin')
            setPhase('auth')
          }}
        />
      )}
      {phase === 'link' && authLink && (
        <EmailLink
          link={authLink}
          onSignIn={() => {
            setAuthMode('signin')
            setPhase('auth')
          }}
        />
      )}
      {phase === 'newpw' && (
        <NewPassword
          onBack={() => {
            // Leaving without a new password ends the recovery session (signOut also clears recovery)
            void signOut()
          }}
        />
      )}
      {phase === 'main' && user && (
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
              ) : r.name === 'trip' ? (
                <PlanTrip tripId={r.id} />
              ) : r.name === 'editGroup' ? (
                <GroupEdit id={r.id} />
              ) : r.name === 'editProfile' ? (
                <EditProfile />
              ) : r.name === 'people' ? (
                <PeopleSearch />
              ) : r.name === 'user' ? (
                <UserProfile id={r.id} />
              ) : (
                <PlaceholderScreen title={r.title} icon={r.icon} />
              )}
            </div>
          ))}
        </div>
      )}
      {phase === 'main' && launching && <Launch onDone={onLaunchDone} />}
      {framed && <HomeIndicator tone={phase === 'splash' || launching || (phase === 'main' && dark) ? 'light' : 'dark'} />}
    </NavContext.Provider>
  )
}

/** Trips and groups saved on this device are kept per signed-in user. */
function UserTrips({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  return (
    <TripsProvider key={user?.id ?? 'guest'} userId={user?.id ?? null}>
      {children}
    </TripsProvider>
  )
}

export default function App() {
  const full = useFullScreen()
  const scale = useFitScale()
  return (
    <ThemeProvider>
    <AuthProvider>
    <LangProvider>
    <UserTrips>
      {full ? (
        <div className="device-full fixed inset-0 overflow-hidden bg-bg font-sans text-ink" style={{ height: '100dvh' }}>
          <Prototype framed={false} />
        </div>
      ) : (
      <div className="grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#EEF3EF,#D3DDD6)]">
        <div style={{ width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale }}>
          <div
            className="origin-top-left rounded-[64px] bg-[#0F1F18] shadow-[0_40px_80px_rgba(15,31,24,0.35)]"
            style={{ width: W + BEZEL * 2, height: H + BEZEL * 2, padding: BEZEL, transform: `scale(${scale})` }}
          >
            <div className="relative overflow-hidden rounded-[52px] bg-bg font-sans text-ink" style={{ width: W, height: H }}>
              <div className="pointer-events-none absolute left-1/2 top-[11px] z-[70] h-[35px] w-[124px] -translate-x-1/2 rounded-full bg-black" />
              <Prototype framed />
            </div>
          </div>
        </div>
      </div>
      )}
    </UserTrips>
    </LangProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}
