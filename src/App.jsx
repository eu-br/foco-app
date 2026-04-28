import { useState } from 'react'
import { Home, BookOpen, Layers, PenLine, BarChart3 } from 'lucide-react'
import { useSession, useMe } from '@/hooks'
import LoginScreen from '@/screens/LoginScreen'
import OnboardingScreen from '@/screens/OnboardingScreen'
import HomeScreen from '@/screens/HomeScreen'
import StudyScreen from '@/screens/StudyScreen'
import FlashcardsScreen from '@/screens/FlashcardsScreen'
import RedacaoScreen from '@/screens/RedacaoScreen'
import ProgressScreen from '@/screens/ProgressScreen'

export default function App() {
  const { session, loading: sessionLoading } = useSession()
  const { data: profile, isLoading: profileLoading } = useMe()
  const [screen, setScreen] = useState('home')

  if (sessionLoading) {
    return <Splash text="Carregando..." />
  }

  if (!session) {
    return <LoginScreen />
  }

  if (profileLoading) {
    return <Splash text="Buscando perfil..." />
  }

  if (!profile || !profile.onboardingDone) {
    return <OnboardingScreen />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-amber-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-7xl flex gap-8 items-start">
        {/* Side panel desktop */}
        <aside className="hidden lg:block w-64 sticky top-8">
          <div className="mb-6">
            <div className="font-display text-2xl font-semibold text-slate-900">
              Foco<span className="text-amber-600">.</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 tracking-wide">
              ENEM 2026 · v0.1.0
            </div>
          </div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-2 px-2">
            Principal
          </div>
          <nav className="space-y-1">
            {[
              { k: 'home', l: 'Início' },
              { k: 'study', l: 'Estudo' },
              { k: 'cards', l: 'Cards' },
              { k: 'redacao', l: 'Redação' },
              { k: 'progress', l: 'Progresso' },
            ].map(({ k, l }) => (
              <button
                key={k}
                onClick={() => setScreen(k)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-all ${
                  screen === k
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                {l}
              </button>
            ))}
          </nav>
        </aside>

        {/* Phone frame */}
        <div className="flex-1 flex justify-center">
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-slate-200/40 to-amber-200/30 rounded-[3rem] blur-2xl -z-10"></div>
            <div className="w-[390px] h-[844px] bg-white rounded-[2.5rem] shadow-2xl shadow-slate-900/20 border-[10px] border-slate-900 overflow-hidden relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-b-2xl z-50"></div>

              <div className="h-12 flex items-center justify-between px-7 pt-2 text-xs font-semibold text-slate-900">
                <span>9:41</span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-2 border border-slate-900 rounded-sm relative">
                    <span className="absolute inset-0.5 bg-slate-900 rounded-[1px]"></span>
                  </span>
                </span>
              </div>

              <div className="h-[calc(100%-3rem-72px)] overflow-y-auto scrollbar-hide">
                <div key={screen} className="animate-fadeIn">
                  {screen === 'home' && <HomeScreen profile={profile} goTo={setScreen} />}
                  {screen === 'study' && <StudyScreen goTo={setScreen} />}
                  {screen === 'cards' && <FlashcardsScreen />}
                  {screen === 'redacao' && <RedacaoScreen />}
                  {screen === 'progress' && <ProgressScreen />}
                </div>
              </div>

              {/* Bottom nav */}
              <div className="absolute bottom-0 left-0 right-0 h-[72px] bg-white/95 backdrop-blur border-t border-slate-200/80 flex items-center justify-around px-2">
                <NavBtn icon={<Home size={20} />} label="Início" active={screen === 'home'} onClick={() => setScreen('home')} />
                <NavBtn icon={<BookOpen size={20} />} label="Estudo" active={screen === 'study'} onClick={() => setScreen('study')} />
                <NavBtn icon={<Layers size={20} />} label="Cards" active={screen === 'cards'} onClick={() => setScreen('cards')} />
                <NavBtn icon={<PenLine size={20} />} label="Redação" active={screen === 'redacao'} onClick={() => setScreen('redacao')} />
                <NavBtn icon={<BarChart3 size={20} />} label="Progresso" active={screen === 'progress'} onClick={() => setScreen('progress')} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function NavBtn({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-3 py-1 transition-all ${
        active ? 'text-slate-900' : 'text-slate-400'
      }`}
    >
      <div className={`${active ? 'scale-110' : ''} transition-transform`}>{icon}</div>
      <span className={`text-[10px] font-medium ${active ? 'text-slate-900' : 'text-slate-500'}`}>
        {label}
      </span>
    </button>
  )
}

function Splash({ text }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-amber-50/30 flex items-center justify-center">
      <div className="text-center">
        <div className="font-display text-4xl font-semibold text-slate-900 mb-2">
          Foco<span className="text-amber-600">.</span>
        </div>
        <div className="text-sm text-slate-500">{text}</div>
      </div>
    </div>
  )
}
