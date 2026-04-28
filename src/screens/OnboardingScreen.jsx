import { useState } from 'react'
import { ArrowRight, ChevronLeft, Loader2 } from 'lucide-react'
import { useCreateProfile } from '@/hooks'

export default function OnboardingScreen() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState({
    displayName: '',
    currentYear: '',
    enemDate: '2026-11-08',
    targetCourse: '',
  })
  const createProfile = useCreateProfile()

  const next = () => setStep(s => s + 1)
  const back = () => setStep(s => Math.max(0, s - 1))

  const finish = async () => {
    await createProfile.mutateAsync({
      displayName: data.displayName,
      currentYear: data.currentYear || null,
      enemDate: data.enemDate,
      targetCourse: data.targetCourse,
      targetScore: 750,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-amber-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <Header step={step} total={4} onBack={step > 0 ? back : null} />

        {step === 0 && (
          <Step
            title="Bem-vinda ao Foco."
            subtitle="Vamos personalizar seu estudo em 1 minuto."
          >
            <div className="text-center py-4">
              <div className="font-display text-4xl font-semibold text-slate-900 mb-3">
                Foco<span className="text-amber-600">.</span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                Um app de estudos para o ENEM com método científico:
                repetição espaçada, prática deliberada e correção por IA.
              </p>
            </div>
            <button
              onClick={next}
              className="w-full bg-slate-900 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              Começar <ArrowRight size={16} />
            </button>
          </Step>
        )}

        {step === 1 && (
          <Step title="Como podemos te chamar?" subtitle="">
            <input
              type="text"
              value={data.displayName}
              onChange={e => setData({ ...data, displayName: e.target.value })}
              placeholder="Seu nome ou apelido"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-900 mb-4"
              autoFocus
            />
            <button
              onClick={next}
              disabled={!data.displayName.trim()}
              className="w-full bg-slate-900 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              Continuar <ArrowRight size={16} />
            </button>
          </Step>
        )}

        {step === 2 && (
          <Step title="Em que ano você está?" subtitle="Vamos focar no conteúdo certo.">
            <div className="space-y-2 mb-4">
              {[
                { v: 'em_1', l: '1º ano do ensino médio' },
                { v: 'em_2', l: '2º ano' },
                { v: 'em_3', l: '3º ano (ano do ENEM)' },
                { v: '', l: 'Já terminei o ensino médio' },
              ].map(opt => (
                <button
                  key={opt.v || 'none'}
                  onClick={() => setData({ ...data, currentYear: opt.v })}
                  className={`w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
                    data.currentYear === opt.v
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  {opt.l}
                </button>
              ))}
            </div>
            <button
              onClick={next}
              className="w-full bg-slate-900 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              Continuar <ArrowRight size={16} />
            </button>
          </Step>
        )}

        {step === 3 && (
          <Step
            title="Quando é o seu ENEM?"
            subtitle="Para calcular seu plano de estudos."
          >
            <input
              type="date"
              value={data.enemDate}
              onChange={e => setData({ ...data, enemDate: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-display text-lg font-semibold text-slate-900 focus:outline-none focus:border-slate-900 mb-3"
            />
            <input
              type="text"
              value={data.targetCourse}
              onChange={e => setData({ ...data, targetCourse: e.target.value })}
              placeholder="Curso/universidade alvo (opcional)"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-slate-900 mb-4"
            />
            {createProfile.error && (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5 mb-3">
                {createProfile.error.message}
              </div>
            )}
            <button
              onClick={finish}
              disabled={createProfile.isPending}
              className="w-full bg-slate-900 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              {createProfile.isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Criando perfil...
                </>
              ) : (
                <>
                  Finalizar <ArrowRight size={16} />
                </>
              )}
            </button>
          </Step>
        )}
      </div>
    </div>
  )
}

function Header({ step, total, onBack }) {
  return (
    <div className="flex items-center justify-between mb-5">
      {onBack ? (
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700"
        >
          <ChevronLeft size={16} />
        </button>
      ) : (
        <div className="w-9" />
      )}
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-1 w-6 rounded-full ${i <= step ? 'bg-slate-900' : 'bg-slate-200'}`}
          />
        ))}
      </div>
      <div className="w-9" />
    </div>
  )
}

function Step({ title, subtitle, children }) {
  return (
    <div className="animate-fadeUp">
      <div className="font-display text-2xl font-semibold text-slate-900 mb-1">
        {title}
      </div>
      {subtitle && <p className="text-sm text-slate-500 mb-5">{subtitle}</p>}
      {children}
    </div>
  )
}
