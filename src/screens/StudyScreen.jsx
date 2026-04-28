import { useState, useEffect } from 'react'
import {
  Clock, Check, X, ArrowRight, Lightbulb, Loader2, Trophy, AlertCircle,
} from 'lucide-react'
import { useStudySession, useCreateAttempt } from '@/hooks'

export default function StudyScreen({ goTo }) {
  const { data: questions, isLoading, error, refetch } = useStudySession(5)
  const [qIdx, setQIdx] = useState(0)
  const [confidence, setConfidence] = useState(50)
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [history, setHistory] = useState([])
  const [done, setDone] = useState(false)
  const [timer, setTimer] = useState(0)
  const [questionStartedAt, setQuestionStartedAt] = useState(Date.now())
  const [sessionId] = useState(() => crypto.randomUUID())

  const createAttempt = useCreateAttempt()

  useEffect(() => {
    if (done || isLoading) return
    const id = setInterval(() => setTimer(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [done, isLoading])

  if (isLoading) {
    return (
      <div className="px-6 pt-20 text-center">
        <Loader2 size={28} className="text-slate-400 animate-spin mx-auto mb-3" />
        <div className="text-sm text-slate-500">Preparando suas questões...</div>
      </div>
    )
  }

  if (error || !questions || questions.length === 0) {
    return (
      <div className="px-6 pt-20 text-center">
        <AlertCircle size={28} className="text-rose-500 mx-auto mb-3" />
        <div className="font-semibold text-slate-900 mb-1">
          Não conseguimos carregar as questões
        </div>
        <p className="text-xs text-slate-500 mb-4">
          {error?.message ?? 'Verifique sua conexão e tente novamente.'}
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

  if (done) {
    return (
      <SessionSummary
        history={history}
        timer={timer}
        onRestart={() => {
          setQIdx(0)
          setHistory([])
          setDone(false)
          setTimer(0)
          setSelected(null)
          setRevealed(false)
          setConfidence(50)
          setQuestionStartedAt(Date.now())
          refetch()
        }}
        onHome={() => goTo('home')}
      />
    )
  }

  const q = questions[qIdx]
  const correctAlt = q.alternatives.find(a => a.correct)?.l

  const submit = () => {
    if (!selected) return
    setRevealed(true)

    const correct = selected === correctAlt
    const timeSpentMs = Date.now() - questionStartedAt

    // fire-and-forget: não bloqueia UI
    createAttempt.mutate({
      questionId: q.id,
      selected,
      correct,
      confidence,
      timeSpentMs,
      context: 'estudo',
      sessionId,
    })
  }

  const next = () => {
    const correct = selected === correctAlt
    setHistory([...history, { q, selected, confidence, correct }])

    if (qIdx === questions.length - 1) {
      setDone(true)
    } else {
      setQIdx(qIdx + 1)
      setSelected(null)
      setRevealed(false)
      setConfidence(50)
      setQuestionStartedAt(Date.now())
    }
  }

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="px-6 pb-6 pt-2">
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-600">
            Questão {qIdx + 1} de {questions.length}
          </span>
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Clock size={12} /> {fmt(timer)}
          </span>
        </div>
        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-slate-900 rounded-full transition-all"
            style={{
              width: `${((qIdx + (revealed ? 1 : 0)) / questions.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="text-xs font-semibold bg-slate-900 text-white px-2.5 py-1 rounded-md capitalize">
          {q.discipline?.replace('_', ' ')}
        </span>
        <span className="text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
          {q.topic}
        </span>
        <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md capitalize">
          {q.difficulty}
        </span>
      </div>

      <p className="text-[15px] leading-relaxed text-slate-800 mb-5">{q.statement}</p>

      {!revealed && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-700">
              Quão confiante você está?
            </span>
            <span className="text-sm font-bold text-slate-900">{confidence}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={confidence}
            onChange={e => setConfidence(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer accent-slate-900"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1.5">
            <span>Chutei</span>
            <span>Tenho certeza</span>
          </div>
        </div>
      )}

      <div className="space-y-2 mb-5">
        {q.alternatives.map(alt => {
          const isSel = selected === alt.l
          const isCor = alt.l === correctAlt
          let cls = 'border-slate-200 bg-white hover:border-slate-400'
          if (revealed) {
            if (isCor) cls = 'border-emerald-500 bg-emerald-50'
            else if (isSel) cls = 'border-rose-500 bg-rose-50'
            else cls = 'border-slate-200 bg-white opacity-60'
          } else if (isSel) cls = 'border-slate-900 bg-slate-50'

          return (
            <button
              key={alt.l}
              onClick={() => !revealed && setSelected(alt.l)}
              disabled={revealed}
              className={`w-full flex items-center gap-3 p-3.5 border-2 rounded-xl text-left transition-all ${cls}`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm flex-shrink-0 ${
                  revealed && isCor
                    ? 'bg-emerald-500 text-white'
                    : revealed && isSel
                    ? 'bg-rose-500 text-white'
                    : isSel
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {revealed && isCor ? (
                  <Check size={16} />
                ) : revealed && isSel && !isCor ? (
                  <X size={16} />
                ) : (
                  alt.l
                )}
              </div>
              <span className="text-sm text-slate-800">{alt.t}</span>
            </button>
          )
        })}
      </div>

      {!revealed ? (
        <button
          onClick={submit}
          disabled={!selected}
          className="w-full bg-slate-900 disabled:bg-slate-300 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2"
        >
          Confirmar resposta <ArrowRight size={16} />
        </button>
      ) : (
        <div className="space-y-3 animate-fadeUp">
          <div
            className={`rounded-2xl p-4 ${
              selected === correctAlt
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-rose-50 border border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              {selected === correctAlt ? (
                <Check size={18} className="text-emerald-600" />
              ) : (
                <X size={18} className="text-rose-600" />
              )}
              <span
                className={`font-semibold text-sm ${
                  selected === correctAlt ? 'text-emerald-900' : 'text-rose-900'
                }`}
              >
                {selected === correctAlt ? 'Correto!' : 'Resposta incorreta'}
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              <strong>Resolução:</strong> {q.explanation}
            </p>
          </div>

          {selected !== correctAlt && q.distractorNotes?.[selected] && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <Lightbulb size={16} className="text-amber-700" />
                <span className="font-semibold text-sm text-amber-900">
                  Por que errei?
                </span>
              </div>
              <p className="text-xs text-slate-700">{q.distractorNotes[selected]}</p>
            </div>
          )}

          <button
            onClick={next}
            className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2"
          >
            {qIdx === questions.length - 1 ? 'Ver resultados' : 'Próxima questão'}{' '}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

function SessionSummary({ history, timer, onRestart, onHome }) {
  const correct = history.filter(h => h.correct).length
  const total = history.length
  const acertos = total > 0 ? Math.round((correct / total) * 100) : 0
  const calibration =
    total > 0
      ? Math.round(
          100 -
            history.reduce(
              (acc, h) => acc + Math.abs((h.correct ? 100 : 0) - h.confidence),
              0
            ) /
              total
        )
      : 0

  const fmt = s => `${Math.floor(s / 60)}min ${s % 60}s`

  return (
    <div className="px-6 pb-6 pt-2 animate-fadeUp">
      <div className="text-center mb-6 pt-4">
        <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center mb-3">
          <Trophy size={28} className="text-emerald-600" />
        </div>
        <div className="font-display text-2xl font-semibold text-slate-900">
          Sessão concluída!
        </div>
        <div className="text-sm text-slate-500 mt-1">Em {fmt(timer)}</div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="text-xs text-slate-500 mb-1">Acertos</div>
          <div className="font-display text-3xl font-semibold text-slate-900">
            {correct}
            <span className="text-base text-slate-500">/{total}</span>
          </div>
          <div className="text-xs text-emerald-600 font-medium mt-0.5">{acertos}%</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="text-xs text-slate-500 mb-1">Calibração</div>
          <div className="font-display text-3xl font-semibold text-slate-900">
            {calibration}%
          </div>
          <div className="text-xs text-slate-500 mt-0.5">confiança × acerto</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={onRestart}
          className="bg-white border border-slate-200 text-slate-900 font-semibold py-3 rounded-xl text-sm"
        >
          Nova sessão
        </button>
        <button
          onClick={onHome}
          className="bg-slate-900 text-white font-semibold py-3 rounded-xl text-sm"
        >
          Voltar ao início
        </button>
      </div>
    </div>
  )
}
