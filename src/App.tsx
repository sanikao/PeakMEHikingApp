import { useCallback, useEffect, useState } from 'react'
import { LangProvider } from './app/i18n'
import { NavContext, type Route, type StatusTone, type Tab } from './app/nav'
import { HomeIndicator, StatusBar } from './app/ui'
import Splash from './app/screens/Splash'
import Onboarding from './app/screens/Onboarding'
import PhoneSignIn from './app/screens/PhoneSignIn'
import SmsCode from './app/screens/SmsCode'
import Home from './app/screens/Home'
import Catalog from './app/screens/Catalog'
import MountainDetail from './app/screens/MountainDetail'
import { PlaceholderScreen, TabPlaceholder } from './app/screens/Placeholder'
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
  const [phase, setPhase] = useState<Phase>('splash')
  const [phone, setPhone] = useState('')
  const [tab, setTabState] = useState<Tab>('home')
  const [stack, setStack] = useState<Route[]>([])
  const [detailTone, setDetailTone] = useState<StatusTone>('light')
  const [saved, setSaved] = useState<Set<string>>(new Set(['alakul']))

  const push = useCallback((r: Route) => setStack((s) => [...s, r]), [])
  const back = useCallback(() => setStack((s) => s.slice(0, -1)), [])
  const setTab = useCallback((t: Tab) => {
    setStack([])
    setTabState(t)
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
  const onCodeDone = useCallback(() => setPhase('main'), [])

  const top = stack[stack.length - 1]
  const tone: StatusTone =
    phase === 'splash' || phase === 'onboarding' ? 'light' : phase === 'main' && top?.name === 'mountain' ? detailTone : 'dark'

  return (
    <NavContext.Provider value={{ tab, setTab, push, back, setStatusTone: setDetailTone, saved, toggleSaved }}>
      <StatusBar tone={tone} />
      {phase === 'splash' && <Splash onDone={onSplashDone} />}
      {phase === 'onboarding' && <Onboarding onStart={() => setPhase('phone')} onSignIn={() => setPhase('phone')} />}
      {phase === 'phone' && (
        <PhoneSignIn
          onBack={() => setPhase('onboarding')}
          onSubmit={(d) => {
            if (!d) return setPhase('main') // Google sign-in skips SMS
            setPhone(d)
            setPhase('code')
          }}
        />
      )}
      {phase === 'code' && <SmsCode phone={phone} onBack={() => setPhase('phone')} onDone={onCodeDone} />}
      {phase === 'main' && (
        <div className="absolute inset-0 bg-bg animate-[fadeIn_.35s_ease-out]">
          {tab === 'home' && <Home />}
          {tab === 'peaks' && <Catalog />}
          {(tab === 'map' || tab === 'groups' || tab === 'profile') && <TabPlaceholder tab={tab} />}
          <TabBar />
          {stack.map((r, i) => (
            <div key={i} className="absolute inset-0 z-50 animate-[slideIn_.32s_cubic-bezier(.2,.8,.2,1)]">
              {r.name === 'mountain' ? <MountainDetail id={r.id} /> : <PlaceholderScreen title={r.title} icon={r.icon} />}
            </div>
          ))}
        </div>
      )}
      <HomeIndicator tone={phase === 'splash' ? 'light' : 'dark'} />
    </NavContext.Provider>
  )
}

export default function App() {
  const scale = useFitScale()
  return (
    <LangProvider>
      <div className="grid min-h-screen place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#E6F2EA,#CBD8CF)]">
        <div style={{ width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale }}>
          <div
            className="origin-top-left rounded-[64px] bg-[#0E1612] shadow-[0_40px_80px_rgba(20,64,43,0.35)]"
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
  )
}
