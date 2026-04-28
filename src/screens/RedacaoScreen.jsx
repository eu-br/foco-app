import { useState } from 'react'
import {
  PenLine, Sparkles, Loader2, ChevronDown, ChevronLeft, Clock,
  CheckCircle2, AlertCircle, BookOpen,
} from 'lucide-react'
import {
  useTodayTheme,
  useMyRedacoes,
  useSubmitRedacao,
  useRedacao,
} from '@/hooks'

export default function RedacaoScreen() {
  const [view, setView] = useState('overview') // overview | writing | grading | result
  const [activeRedacaoId, setActiveRedacaoId] = useState(null)

  if (view === 'writing') {
    return (
      <RedacaoWriting
        onCancel={() => setView('overview')}
        onSubmitted={(id) => {
          setActiveRedacaoId(id)
          setView('grading')
        }}
      />
    )
  }

  if (view === 'grading' && activeRedacaoId) {
    return (
      <RedacaoGrading
        redacaoId={activeRedacaoId}
        onDone={() => setView('result')}
        onBack={() => setView('overview')}
      />
    )
  }

  if (view === 'result' && activeRedacaoId) {
    return (
      <RedacaoResult
        redacaoId={activeRedacaoId}
        onBack={() => {
          setActiveRedacaoId(null)
          setView('overview')
        }}
      />
    )
  }

  return (
    <RedacaoOverview
      onStart={() => setView('writing')}
      onViewResult={(id) => {
        setActiveRedacaoId(id)
        setView('result')
      }}
    />
  )
}

// ==================== OVERVIEW ====================

function RedacaoOverview({ onStart, onViewResult }) {
  const { data: theme, isLoading } = useTodayTheme()
  const { data: myRedacoes = [] } = useMyRedacoes()
  const [repExpanded, setRepExpanded] = useState(false)

  if (isLoading) {
    return (
      <div className="px-6 pt-20 text-center">
        <Loader2 size={28} className="text-slate-400 animate-spin mx-auto mb-3" />
        <div className="text-sm text-slate-500">Carregando tema...</div>
      </div>
    )
  }

  if (!theme) {
    return (
      <div className="px-6 pb-6 pt-2">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center">
          <PenLine size={28} className="text-slate-400 mx-auto mb-3" />
          <div className="font-semibold text-slate-900 mb-1">
            Sem temas disponíveis
          </div>
          <p className="text-xs text-slate-500">
            Os temas serão adicionados em breve.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 pb-6 pt-2">
      <div className="text-xs uppercase tracking-wider text-amber-700 font-semibold mb-1">
        Tema do dia
      </div>
      <h1 className="font-display text-2xl font-semibold text-slate-900 leading-tight mb-4">
        {theme.title}
      </h1>

      <div className="bg-gradient-to-br from-rose-50 to-amber-50 border border-rose-100 rounded-2xl p-4 mb-4">
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {theme.description}
        </p>
        <div className="flex items-center gap-3 text-xs text-slate-600 mt-3">
          <span className="flex items-center gap-1">
            <Clock size={12} /> 90 min sugeridos
          </span>
          <span>·</span>
          <span>~30 linhas</span>
        </div>
      </div>

      {theme.repertorio?.length > 0 && (
        <button
          onClick={() => setRepExpanded(!repExpanded)}
          className="w-full bg-white border border-slate-200 rounded-2xl p-4 mb-4 text-left"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-600" />
              <span className="font-semibold text-sm text-slate-900">
                Repertório sugerido
              </span>
            </div>
            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform ${
                repExpanded ? 'rotate-180' : ''
              }`}
            />
          </div>
          {repExpanded && (
            <div className="mt-3 space-y-2 animate-fadeUp">
              {theme.repertorio.map((r, i) => (
                <div key={i} className="bg-slate-50 rounded-lg p-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-0.5">
                    {r.tipo}
                  </div>
                  <div className="text-xs text-slate-800">{r.ref}</div>
                </div>
              ))}
            </div>
          )}
        </button>
      )}

      <CompetenciasRubric />

      <button
        onClick={onStart}
        className="w-full bg-slate-900 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 mb-5"
      >
        <PenLine size={16} /> Começar redação
      </button>

      {myRedacoes.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
            Suas redações
          </h2>
          {myRedacoes.map(r => (
            <button
              key={r.id}
              onClick={() => r.status === 'graded' && onViewResult(r.id)}
              disabled={r.status !== 'graded'}
              className="w-full bg-white border border-slate-200 hover:border-slate-900 disabled:hover:border-slate-200 rounded-xl p-3.5 flex items-center gap-3 mb-2 text-left transition-all disabled:opacity-60"
            >
              <RedacaoStatusIcon status={r.status} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {r.wordCount} palavras
                </div>
                <div className="text-xs text-slate-500">
                  {r.createdAt.toLocaleDateString('pt-BR')} ·{' '}
                  <RedacaoStatusLabel status={r.status} />
                </div>
              </div>
              {r.aiGrade && (
                <div className="text-right flex-shrink-0">
                  <div className="font-display text-xl font-semibold text-slate-900">
                    {r.aiGrade.total}
                  </div>
                  <div className="text-[10px] text-slate-500 -mt-0.5">de 1000</div>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function CompetenciasRubric() {
  const competencias = [
    { n: 1, l: 'Domínio da norma culta' },
    { n: 2, l: 'Compreender o tema' },
    { n: 3, l: 'Argumentação consistente' },
    { n: 4, l: 'Coesão textual' },
    { n: 5, l: 'Proposta de intervenção' },
  ]

  return (
    <div className="mb-5">
      <h2 className="font-display text-base font-semibold text-slate-900 mb-2">
        5 competências do ENEM
      </h2>
      <div className="grid grid-cols-5 gap-1.5">
        {competencias.map(c => (
          <div
            key={c.n}
            className="bg-white border border-slate-200 rounded-lg p-2 text-center"
            title={c.l}
          >
            <div className="font-display text-base font-semibold text-slate-900">
              C{c.n}
            </div>
            <div className="text-[9px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
              {c.l}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function RedacaoStatusIcon({ status }) {
  if (status === 'graded') return <CheckCircle2 size={16} className="text-emerald-600" />
  if (status === 'submitted') return <Loader2 size={16} className="text-amber-600 animate-spin" />
  if (status === 'failed') return <AlertCircle size={16} className="text-rose-600" />
  return <BookOpen size={16} className="text-slate-400" />
}

function RedacaoStatusLabel({ status }) {
  if (status === 'graded') return <span className="text-emerald-700 font-medium">corrigida</span>
  if (status === 'submitted') return <span className="text-amber-700 font-medium">corrigindo...</span>
  if (status === 'failed') return <span className="text-rose-700 font-medium">erro na correção</span>
  return <span>rascunho</span>
}

// ==================== WRITING ====================

function RedacaoWriting({ onCancel, onSubmitted }) {
  const { data: theme } = useTodayTheme()
  const submit = useSubmitRedacao()
  const [text, setText] = useState('')
  const [error, setError] = useState(null)

  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0
  const lineCount = text.trim() ? text.split('\n').filter(l => l.trim()).length : 0
  const targetLines = 30
  const linePct = Math.min((lineCount / targetLines) * 100, 100)

  const minWords = 100  // mínimo razoável pra envio
  const canSubmit = wordCount >= minWords && !submit.isPending

  const handleSubmit = async () => {
    if (!canSubmit || !theme) return
    setError(null)
    try {
      const r = await submit.mutateAsync({ themeId: theme.id, text })
      onSubmitted(r.id)
    } catch (err) {
      setError(err.message ?? 'Erro ao enviar redação')
    }
  }

  if (!theme) {
    return (
      <div className="px-6 pt-20 text-center">
        <Loader2 size={28} className="text-slate-400 animate-spin mx-auto mb-3" />
      </div>
    )
  }

  return (
    <div className="px-5 pb-6 pt-2">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onCancel} className="flex items-center gap-1 text-sm text-slate-600">
          <ChevronLeft size={16} /> Voltar
        </button>
        <span className="text-xs text-slate-500">Salvando automaticamente</span>
      </div>

      <div className="mb-3">
        <div className="text-[10px] uppercase tracking-wider text-amber-700 font-semibold">
          Tema
        </div>
        <div className="font-display text-base font-semibold text-slate-900 leading-tight">
          {theme.title}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <div className="text-[10px] uppercase text-slate-500">Palavras</div>
          <div className="font-semibold text-sm text-slate-900">{wordCount}</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <div className="text-[10px] uppercase text-slate-500">Linhas</div>
          <div className="font-semibold text-sm text-slate-900">{lineCount}/{targetLines}</div>
        </div>
        <div className="bg-slate-50 rounded-lg p-2 text-center">
          <div className="text-[10px] uppercase text-slate-500">Mínimo</div>
          <div className={`font-semibold text-sm ${wordCount >= minWords ? 'text-emerald-600' : 'text-slate-900'}`}>
            {minWords} pal.
          </div>
        </div>
      </div>

      <div className="h-1 bg-slate-100 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all"
          style={{ width: `${linePct}%` }}
        />
      </div>

      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Comece sua redação aqui..."
        rows={14}
        autoFocus
        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm leading-relaxed resize-none focus:outline-none focus:border-slate-900 mb-3"
        style={{ fontFamily: 'Plus Jakarta Sans' }}
      />

      {error && (
        <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5 mb-3">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full bg-slate-900 disabled:bg-slate-300 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2"
      >
        {submit.isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Enviando...
          </>
        ) : (
          <>
            Enviar para correção <Sparkles size={16} />
          </>
        )}
      </button>

      {wordCount > 0 && wordCount < minWords && (
        <p className="text-[10px] text-slate-500 text-center mt-2">
          Faltam {minWords - wordCount} palavras para o mínimo recomendado
        </p>
      )}
    </div>
  )
}

// ==================== GRADING (loading com polling) ====================

function RedacaoGrading({ redacaoId, onDone, onBack }) {
  const { data: redacao } = useRedacao(redacaoId, { poll: true })
  const [phase, setPhase] = useState(0)

  // Phases para a UX de espera
  useState(() => {
    const phases = [0, 1, 2, 3]
    let idx = 0
    const interval = setInterval(() => {
      idx = (idx + 1) % phases.length
      setPhase(idx)
    }, 1200)
    return () => clearInterval(interval)
  })

  // Quando vier 'graded', avança
  if (redacao?.status === 'graded') {
    setTimeout(onDone, 500)
  }

  // Falha na correção
  if (redacao?.status === 'failed') {
    return (
      <div className="px-6 pt-20 text-center">
        <AlertCircle size={32} className="text-rose-500 mx-auto mb-3" />
        <div className="font-semibold text-slate-900 mb-1">
          Não conseguimos corrigir sua redação
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Tente novamente ou envie outra redação.
        </p>
        <button
          onClick={onBack}
          className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold"
        >
          Voltar
        </button>
      </div>
    )
  }

  const messages = [
    'Analisando estrutura argumentativa...',
    'Verificando coesão e norma culta...',
    'Avaliando proposta de intervenção...',
    'Compilando feedback por competência...',
  ]

  return (
    <div className="px-6 pt-20 text-center">
      <div className="w-16 h-16 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-4">
        <Sparkles size={28} className="text-amber-600 animate-pulse" />
      </div>
      <div className="font-display text-xl font-semibold text-slate-900 mb-2">
        Corrigindo sua redação
      </div>
      <p className="text-sm text-slate-600 mb-6">{messages[phase]}</p>

      <div className="space-y-2 max-w-xs mx-auto text-left">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="flex items-center gap-2 text-xs">
            {i < phase ? (
              <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0" />
            ) : i === phase ? (
              <Loader2 size={14} className="text-amber-500 flex-shrink-0 animate-spin" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-200 flex-shrink-0" />
            )}
            <span className={i <= phase ? 'text-slate-700' : 'text-slate-400'}>
              {messages[i]}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-slate-400 mt-8">
        Correção por IA — método ENEM
      </p>
    </div>
  )
}

// ==================== RESULT ====================

function RedacaoResult({ redacaoId, onBack }) {
  const { data: redacao, isLoading } = useRedacao(redacaoId)

  if (isLoading || !redacao) {
    return (
      <div className="px-6 pt-20 text-center">
        <Loader2 size={28} className="text-slate-400 animate-spin mx-auto" />
      </div>
    )
  }

  if (!redacao.aiGrade) {
    return (
      <div className="px-6 pt-20 text-center">
        <AlertCircle size={28} className="text-rose-500 mx-auto mb-3" />
        <div className="text-sm text-slate-700 mb-4">
          Esta redação ainda não foi corrigida.
        </div>
        <button
          onClick={onBack}
          className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold"
        >
          Voltar
        </button>
      </div>
    )
  }

  const competencias = [
    { n: 1, l: 'Norma culta', score: redacao.aiGrade.comp1, fb: redacao.aiFeedback?.comp1 },
    { n: 2, l: 'Compreensão do tema', score: redacao.aiGrade.comp2, fb: redacao.aiFeedback?.comp2 },
    { n: 3, l: 'Argumentação', score: redacao.aiGrade.comp3, fb: redacao.aiFeedback?.comp3 },
    { n: 4, l: 'Coesão', score: redacao.aiGrade.comp4, fb: redacao.aiFeedback?.comp4 },
    { n: 5, l: 'Proposta', score: redacao.aiGrade.comp5, fb: redacao.aiFeedback?.comp5 },
  ]
  const total = redacao.aiGrade.total

  return (
    <div className="px-5 pb-6 pt-2 animate-fadeUp">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-slate-600">
          <ChevronLeft size={16} /> Voltar
        </button>
        <span className="text-xs text-slate-500">Correção IA</span>
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 mb-4">
        <div className="text-xs uppercase tracking-wider text-amber-400 mb-1">Nota total</div>
        <div className="font-display text-5xl font-semibold">
          {total}
          <span className="text-2xl text-slate-400">/1000</span>
        </div>
        <div className="text-xs text-slate-400 mt-2">
          {redacao.wordCount} palavras · {redacao.lineCount} linhas
        </div>
      </div>

      {redacao.aiFeedback?.geral && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 mb-4">
          <div className="flex items-start gap-2">
            <Sparkles size={14} className="text-amber-700 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-800 leading-relaxed">
              {redacao.aiFeedback.geral}
            </p>
          </div>
        </div>
      )}

      <h3 className="font-display text-base font-semibold text-slate-900 mb-2">
        Por competência
      </h3>
      <div className="space-y-2.5 mb-5">
        {competencias.map(c => (
          <div key={c.n} className="bg-white border border-slate-200 rounded-xl p-3.5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {c.n}
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">{c.l}</div>
              </div>
              <div className="text-right">
                <span className="font-display text-lg font-semibold text-slate-900">
                  {c.score}
                </span>
                <span className="text-xs text-slate-500">/200</span>
              </div>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all ${
                  c.score >= 160
                    ? 'bg-emerald-500'
                    : c.score >= 120
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${(c.score / 200) * 100}%` }}
              />
            </div>
            {c.fb && (
              <p className="text-xs text-slate-600 leading-relaxed">{c.fb}</p>
            )}
          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-4">
        <div className="text-xs uppercase tracking-wider text-slate-500 mb-2">
          Sua redação
        </div>
        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line max-h-40 overflow-y-auto scrollbar-hide">
          {redacao.text}
        </p>
      </div>

      <button
        onClick={onBack}
        className="w-full bg-slate-900 text-white font-semibold py-3.5 rounded-xl"
      >
        Voltar
      </button>
    </div>
  )
}
