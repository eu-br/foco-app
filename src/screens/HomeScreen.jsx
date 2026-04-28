import { Flame, Calendar, ChevronRight, BookOpen, Layers, PenLine, TrendingUp } from 'lucide-react'
import { useQuestionCount, useWeakTopics } from '@/hooks'
import { authAPI } from '@/api'

export default function HomeScreen({ profile, goTo }) {
  const { data: totalQuestions } = useQuestionCount()
  const { data: weakTopics = [] } = useWeakTopics(2)

  const enemDate = profile.enemDate ? new Date(profile.enemDate) : null
  const today = new Date()
  const daysToEnem = enemDate
    ? Math.ceil((enemDate - today) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div className="px-6 pb-6 pt-2">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-slate-500">Bom dia,</div>
          <div className="font-display text-2xl font-semibold text-slate-900">
            {profile.displayName} 👋
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-full">
            <Flame size={12} className="text-amber-600" fill="currentColor" />
            <span className="text-xs font-semibold text-amber-900">1</span>
          </div>
          <button
            onClick={() => authAPI.signOut()}
            className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-sm"
            title="Sair"
          >
            {profile.displayName?.[0]?.toUpperCase() ?? '?'}
          </button>
        </div>
      </div>

      {/* Countdown */}
      {daysToEnem !== null && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white mb-4 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs uppercase tracking-wider text-slate-400">
                Próximo ENEM
              </div>
              <div className="flex items-center gap-1 text-xs text-amber-300">
                <Calendar size={12} /> {daysToEnem > 0 ? `${daysToEnem} dias` : 'Hoje!'}
              </div>
            </div>
            <div className="font-display text-3xl font-semibold mb-2">
              {profile.targetCourse || 'Seu objetivo'}
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full w-[10%] bg-gradient-to-r from-amber-400 to-amber-300 rounded-full" />
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-2">
              <span>Início da jornada</span>
              <span className="text-amber-300">Meta: {profile.targetScore}</span>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
            Questões disponíveis
          </div>
          <div className="font-display text-2xl font-semibold text-slate-900">
            {totalQuestions ?? '...'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">
            Sequência
          </div>
          <div className="font-display text-2xl font-semibold text-slate-900">1 dia</div>
        </div>
      </div>

      {/* Today */}
      <div className="mb-5">
        <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">Hoje</h2>

        <ActivityCard
          onClick={() => goTo('study')}
          icon={<BookOpen size={18} />}
          iconBg="bg-slate-900"
          iconColor="text-white"
          title="Sessão intercalada"
          sub="5 questões de áreas variadas"
        />
        <ActivityCard
          onClick={() => goTo('cards')}
          icon={<Layers size={18} />}
          iconBg="bg-amber-100"
          iconColor="text-amber-700"
          title="Revisão espaçada"
          sub="Revisar cards do dia"
        />
        <ActivityCard
          onClick={() => goTo('redacao')}
          icon={<PenLine size={18} />}
          iconBg="bg-rose-100"
          iconColor="text-rose-700"
          title="Redação"
          sub="Pratique a dissertação"
        />
      </div>

      {/* Weak areas */}
      {weakTopics.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
            Pontos a fortalecer
          </h2>
          {weakTopics.map(t => (
            <div
              key={t.curriculumTopicId}
              className="bg-white border border-slate-200 rounded-xl p-3.5 mb-2"
            >
              <div className="flex items-baseline justify-between mb-1.5">
                <div>
                  <span className="text-xs text-slate-500">{t.discipline}</span>
                  <div className="font-semibold text-slate-900 text-sm">{t.topic}</div>
                </div>
                <span className="text-xs font-semibold text-slate-700">
                  {Math.round(t.masteryScore * 100)}%
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full"
                  style={{ width: `${t.masteryScore * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state if no weak topics yet (new user) */}
      {weakTopics.length === 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
          <TrendingUp size={20} className="text-emerald-600 flex-shrink-0" />
          <div className="flex-1 text-xs">
            <div className="font-semibold text-emerald-900 mb-0.5">
              Comece estudando
            </div>
            <div className="text-emerald-700">
              Após algumas sessões, mostraremos seus pontos fortes e fracos aqui.
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ActivityCard({ onClick, icon, iconBg, iconColor, title, sub }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white border border-slate-200 hover:border-slate-900 rounded-2xl p-4 mb-2.5 flex items-center gap-3 transition-all group text-left"
    >
      <div className={`w-11 h-11 ${iconBg} rounded-xl flex items-center justify-center ${iconColor} flex-shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-slate-900 text-sm">{title}</div>
        <div className="text-xs text-slate-500">{sub}</div>
      </div>
      <ChevronRight
        size={18}
        className="text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all"
      />
    </button>
  )
}
