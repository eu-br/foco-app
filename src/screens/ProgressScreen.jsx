import { BarChart3, TrendingUp } from 'lucide-react'
import { useMastery } from '@/hooks'

export default function ProgressScreen() {
  const { data: mastery = [], isLoading } = useMastery()

  const bySubject = mastery.reduce((acc, m) => {
    if (!acc[m.subject]) acc[m.subject] = { sum: 0, count: 0 }
    acc[m.subject].sum += m.masteryScore
    acc[m.subject].count += 1
    return acc
  }, {})

  const subjectAverages = Object.entries(bySubject).map(([s, { sum, count }]) => ({
    subject: s,
    score: count > 0 ? sum / count : 0,
  }))

  return (
    <div className="px-6 pb-6 pt-2">
      <div className="font-display text-2xl font-semibold text-slate-900 mb-1">
        Seu progresso
      </div>
      <div className="text-xs text-slate-500 mb-5">
        {mastery.length === 0 && !isLoading
          ? 'Comece estudando para ver seu progresso'
          : `${mastery.length} tópicos com dados`}
      </div>

      {mastery.length === 0 && !isLoading ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
          <TrendingUp size={20} className="text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-emerald-900 text-sm mb-1">
              Aguardando suas primeiras tentativas
            </div>
            <p className="text-xs text-emerald-800">
              Após responder algumas questões, você verá aqui seu domínio por área,
              tópicos para revisar e evolução ao longo do tempo.
            </p>
            <p className="text-[10px] text-emerald-700 mt-2">
              Importante: o cálculo de progresso é atualizado periodicamente. Pode
              levar alguns minutos para refletir suas tentativas mais recentes.
            </p>
          </div>
        </div>
      ) : (
        <>
          <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
            Domínio por área
          </h2>
          <div className="space-y-2.5 mb-5">
            {subjectAverages.map(s => (
              <div key={s.subject}>
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-sm font-medium text-slate-800 capitalize">
                    {s.subject}
                  </span>
                  <span className="text-xs font-semibold text-slate-900">
                    {Math.round(s.score * 100)}%
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all bg-slate-900"
                    style={{ width: `${s.score * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
            Tópicos
          </h2>
          <div className="space-y-2">
            {mastery
              .slice()
              .sort((a, b) => a.masteryScore - b.masteryScore)
              .slice(0, 8)
              .map(t => (
                <div
                  key={t.curriculumTopicId}
                  className="bg-white border border-slate-200 rounded-xl p-3"
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-slate-500 capitalize">
                        {t.discipline}
                      </div>
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {t.topic}
                      </div>
                    </div>
                    <span className="text-xs text-slate-700 ml-2">
                      {t.attemptsCount} tentativas
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        t.masteryScore >= 0.75
                          ? 'bg-emerald-500'
                          : t.masteryScore >= 0.5
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${t.masteryScore * 100}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  )
}
