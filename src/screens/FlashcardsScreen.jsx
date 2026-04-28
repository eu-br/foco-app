import { useState, useEffect } from 'react'
import {
  Layers, RotateCw, CheckCircle2, Loader2, AlertCircle, ArrowRight,
} from 'lucide-react'
import { useFlashcardQueue, useRateFlashcard } from '@/hooks'

export default function FlashcardsScreen() {
  const { data: initialCards, isLoading, error, refetch } = useFlashcardQueue(30)
  const [queue, setQueue] = useState(null)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(false)
  const [reviewedCount, setReviewedCount] = useState(0)
  const rateMutation = useRateFlashcard()

  // Inicializar fila local quando dados chegarem
  useEffect(() => {
    if (initialCards && queue === null) {
      setQueue([...initialCards])
    }
  }, [initialCards, queue])

  if (isLoading) {
    return (
      <div className="px-6 pt-20 text-center">
        <Loader2 size={28} className="text-slate-400 animate-spin mx-auto mb-3" />
        <div className="text-sm text-slate-500">Carregando seus cards...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-6 pt-20 text-center">
        <AlertCircle size={28} className="text-rose-500 mx-auto mb-3" />
        <div className="font-semibold text-slate-900 mb-1">
          Não conseguimos carregar os cards
        </div>
        <p className="text-xs text-slate-500 mb-4">
          {error?.message ?? 'Verifique sua conexão.'}
        </p>
        <button
          onClick={() => refetch()}
          className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  if (!queue || queue.length === 0 || done) {
    return (
      <EmptyState
        reviewedCount={reviewedCount}
        onRestart={() => {
          setQueue(null)
          setReviewedCount(0)
          setDone(false)
          setFlipped(false)
          refetch()
        }}
      />
    )
  }

  const card = queue[0]
  const totalToday = (initialCards?.length ?? 0)
  const pct = totalToday > 0 ? (reviewedCount / totalToday) * 100 : 0

  const handleRate = async (rating) => {
    setFlipped(false)
    // Pequeno delay pra animação de flip-back
    setTimeout(() => {
      // Otimista: tira da fila imediatamente
      const newQueue = queue.slice(1)
      // Errei: o card volta pra fila no fim
      if (rating === 'errei') newQueue.push(card)
      setQueue(newQueue)
      setReviewedCount(c => c + 1)
      if (newQueue.length === 0) setDone(true)
    }, 250)

    // Persiste no banco em background
    try {
      await rateMutation.mutateAsync({ cardId: card.id, rating })
    } catch (err) {
      console.error('Erro ao salvar rating:', err)
      // Não bloqueia UX — pode reagir aqui se quiser mostrar toast
    }
  }

  const statusLabel = card.state ? labelFromState(card.state) : 'Novo'
  const statusColors = {
    Novo: 'bg-sky-50 text-sky-700 border-sky-200',
    Aprendendo: 'bg-amber-50 text-amber-700 border-amber-200',
    Revisão: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  }

  return (
    <div className="px-6 pb-6 pt-2 h-full flex flex-col">
      {/* Header com progresso */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="font-display text-xl font-semibold text-slate-900">
            Revisão de hoje
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            {queue.length} {queue.length === 1 ? 'card restante' : 'cards restantes'}
          </div>
        </div>
        <ProgressRing percent={pct} />
      </div>

      {/* Tags do card */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="text-xs font-medium bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full">
          {card.topic}
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${statusColors[statusLabel] ?? statusColors.Novo}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* Card flip */}
      <div className="flex-1 flex items-center justify-center mb-4" style={{ minHeight: '260px' }}>
        <div className="w-full h-full relative" style={{ perspective: '1000px' }}>
          <div
            className={`card-flip relative w-full h-full ${flipped ? 'flipped' : ''}`}
            style={{ minHeight: '260px' }}
          >
            {/* Front */}
            <button
              onClick={() => !flipped && setFlipped(true)}
              className="card-face absolute inset-0 bg-white border-2 border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-3">
                Pergunta
              </div>
              <p className="font-display text-lg text-slate-900 leading-snug mb-6 whitespace-pre-line">
                {card.front}
              </p>
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <RotateCw size={12} /> Toque para revelar
              </div>
            </button>

            {/* Back */}
            <div className="card-face card-back absolute inset-0 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-center overflow-y-auto">
              <div className="text-[10px] uppercase tracking-wider text-amber-400 mb-3">
                Resposta
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-line">{card.back}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Botões SRS */}
      {flipped ? (
        <div className="grid grid-cols-4 gap-2 animate-fadeUp">
          <DiffBtn label="Errei" sub="<1min" color="bg-rose-500 hover:bg-rose-600" onClick={() => handleRate('errei')} />
          <DiffBtn label="Difícil" sub="6min" color="bg-amber-500 hover:bg-amber-600" onClick={() => handleRate('dificil')} />
          <DiffBtn label="Bom" sub="1d" color="bg-emerald-500 hover:bg-emerald-600" onClick={() => handleRate('bom')} />
          <DiffBtn label="Fácil" sub="4d" color="bg-sky-500 hover:bg-sky-600" onClick={() => handleRate('facil')} />
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-xl"
        >
          Revelar resposta
        </button>
      )}
    </div>
  )
}

function ProgressRing({ percent }) {
  const r = 24
  const c = 2 * Math.PI * r
  const offset = c - (percent / 100) * c

  return (
    <div className="relative w-14 h-14">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r={r} stroke="#E2E8F0" strokeWidth="4" fill="none" />
        <circle
          cx="28" cy="28" r={r}
          stroke="#0F172A" strokeWidth="4" fill="none" strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-900">
        {Math.round(percent)}%
      </div>
    </div>
  )
}

function DiffBtn({ label, sub, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`${color} text-white py-3 rounded-xl flex flex-col items-center transition-colors active:scale-95`}
    >
      <span className="text-xs font-semibold">{label}</span>
      <span className="text-[10px] opacity-80 mt-0.5">{sub}</span>
    </button>
  )
}

function EmptyState({ reviewedCount, onRestart }) {
  if (reviewedCount > 0) {
    return (
      <div className="px-6 pb-6 pt-2 animate-fadeUp">
        <div className="text-center pt-12">
          <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center mb-3">
            <CheckCircle2 size={28} className="text-emerald-600" />
          </div>
          <div className="font-display text-2xl font-semibold text-slate-900 mb-1">
            Tudo em dia!
          </div>
          <p className="text-sm text-slate-500 max-w-xs mx-auto mb-2">
            Você revisou {reviewedCount} {reviewedCount === 1 ? 'card' : 'cards'} hoje.
          </p>
          <p className="text-xs text-slate-400 mb-6">
            Os cards voltam pra fila conforme o algoritmo SM-2.
          </p>
          <button
            onClick={onRestart}
            className="bg-slate-900 text-white font-semibold px-5 py-2.5 rounded-xl text-sm"
          >
            Ver mais cards
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 pb-6 pt-2">
      <div className="font-display text-xl font-semibold text-slate-900 mb-1">
        Revisão de hoje
      </div>
      <div className="text-xs text-slate-500 mb-6">Nenhum card disponível</div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center">
        <div className="w-14 h-14 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-3">
          <Layers size={24} className="text-slate-400" />
        </div>
        <div className="font-semibold text-slate-900 mb-1">
          Sem cards na fila
        </div>
        <p className="text-xs text-slate-500 mb-1">
          Pode ser que ainda não existam cards publicados, ou que você já revisou
          todos os disponíveis.
        </p>
        <p className="text-[10px] text-slate-400 mt-3">
          Cards aparecem quando há tópicos para revisar — o algoritmo SM-2 decide
          o momento ideal de cada card aparecer novamente.
        </p>
      </div>
    </div>
  )
}

function labelFromState(state) {
  if (!state) return 'Novo'
  if (state.repetitions === 0) return 'Aprendendo'
  if (state.intervalDays >= 7) return 'Revisão'
  return 'Aprendendo'
}
