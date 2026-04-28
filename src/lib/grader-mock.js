/**
 * Mock realista do grader IA de redação.
 *
 * Substitui chamadas reais ao Anthropic enquanto a integração não está
 * pronta. Gera notas e feedback baseados em heurísticas simples sobre
 * o texto, suficientes pra demonstrar o produto end-to-end.
 *
 * Quando o Sprint 4 plugar Claude API, basta substituir essa função
 * por uma chamada real — o contrato de retorno é o mesmo.
 */

/**
 * Heurísticas simples por competência:
 * - Comp 1 (norma culta): tamanho médio das palavras, presença de pontuação, sem "nóis", "mais" no lugar de "mas"
 * - Comp 2 (compreensão do tema): contém palavras-chave do tema?
 * - Comp 3 (argumentação): conectivos argumentativos? número de parágrafos?
 * - Comp 4 (coesão): conectivos de coesão? variedade?
 * - Comp 5 (proposta): contém agente, ação, meio, finalidade?
 */

const ARGUMENT_CONNECTORS = [
  'portanto', 'logo', 'assim', 'além disso', 'ademais', 'em primeiro lugar',
  'por outro lado', 'contudo', 'entretanto', 'nesse sentido', 'dessa forma',
  'por conseguinte', 'sobretudo', 'cabe ressaltar', 'vale destacar',
]

const COHESION_CONNECTORS = [
  'no entanto', 'todavia', 'porém', 'mas', 'contudo', 'dessa', 'essa',
  'esses', 'estas', 'isso', 'tal', 'embora', 'apesar', 'visto que',
  'já que', 'porque', 'pois', 'enquanto', 'para que', 'a fim de',
]

const INTERVENTION_AGENTS = [
  'governo', 'ministério', 'estado', 'mec', 'congresso', 'sociedade civil',
  'escolas', 'mídia', 'famílias', 'ong', 'instituições', 'poder público',
  'setor privado', 'unesco', 'unicef',
]

const INFORMAL_ERRORS = [
  /\bnóis\b/gi, /\bvc\b/gi, /\bpra\b/gi, /\btb\b/gi, /\btmb\b/gi,
  /\bq\b\s/gi, /\bn\b\s/gi,
]

function countMatches(text, patterns) {
  const lower = text.toLowerCase()
  let count = 0
  for (const p of patterns) {
    if (typeof p === 'string') {
      const re = new RegExp(`\\b${p.replace(/\s+/g, '\\s+')}\\b`, 'gi')
      const matches = text.match(re)
      if (matches) count += matches.length
    } else {
      const matches = text.match(p)
      if (matches) count += matches.length
    }
  }
  return count
}

function gradeComp1(text) {
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length
  const informalErrors = countMatches(text, INFORMAL_ERRORS)
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)

  let score = 200
  if (wordCount < 100) score -= 40
  if (sentences.length < 5) score -= 20
  score -= Math.min(80, informalErrors * 20)

  // Variação realista
  score = Math.max(80, Math.min(200, score))
  // Arredonda para múltiplo de 40
  score = Math.round(score / 40) * 40

  let feedback
  if (score >= 180) {
    feedback = 'Boa adequação à norma culta. Mantém o registro formal ao longo do texto e demonstra domínio dos mecanismos da escrita.'
  } else if (score >= 120) {
    feedback = 'Adequação razoável à norma culta, mas há desvios pontuais que comprometem a fluência. Atenção a concordância e pontuação.'
  } else {
    feedback = 'O texto apresenta desvios significativos da norma culta. Revise concordância verbal/nominal, pontuação e evite registros informais.'
  }
  return { score, max: 200, feedback }
}

function gradeComp2(text, theme) {
  const themeWords = (theme.title + ' ' + theme.description)
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 5)
    .filter(w => !['sobre', 'desse', 'esse', 'sendo', 'pode', 'deve', 'fazer'].includes(w))

  const lower = text.toLowerCase()
  const matches = themeWords.filter(w => lower.includes(w)).length
  const ratio = matches / Math.max(themeWords.length, 1)

  let score = Math.round(ratio * 200)
  // Penaliza textos muito curtos
  const wordCount = text.trim().split(/\s+/).length
  if (wordCount < 100) score = Math.min(score, 80)
  // Garante mínimo de 80 e arredondamento
  score = Math.max(40, Math.min(200, score))
  score = Math.round(score / 40) * 40

  let feedback
  if (score >= 160) {
    feedback = 'O texto demonstra compreensão clara do tema, articulando informações de forma pertinente e aplicando conceitos relevantes.'
  } else if (score >= 120) {
    feedback = 'Há compreensão geral do tema, mas o texto poderia explorar com mais profundidade as dimensões propostas no enunciado.'
  } else {
    feedback = 'O texto se afasta parcialmente do tema ou trata-o de modo superficial. Releia o enunciado e identifique o recorte exato pedido.'
  }
  return { score, max: 200, feedback }
}

function gradeComp3(text) {
  const argCount = countMatches(text, ARGUMENT_CONNECTORS)
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 30)

  let score = 0
  if (paragraphs.length >= 4) score += 80
  else if (paragraphs.length >= 3) score += 60
  else if (paragraphs.length >= 2) score += 40
  else score += 20

  score += Math.min(120, argCount * 30)
  score = Math.max(40, Math.min(200, score))
  score = Math.round(score / 40) * 40

  let feedback
  if (score >= 160) {
    feedback = 'A argumentação é bem encadeada e os argumentos sustentam o ponto de vista. Continua usando bem os operadores argumentativos.'
  } else if (score >= 120) {
    feedback = 'Os argumentos estão presentes, mas faltam aprofundamento e variedade de fontes (dados, citações, contexto histórico).'
  } else {
    feedback = 'A argumentação está rasa ou desorganizada. Estruture cada parágrafo com tópico frasal, desenvolvimento e fechamento.'
  }
  return { score, max: 200, feedback }
}

function gradeComp4(text) {
  const cohesionCount = countMatches(text, COHESION_CONNECTORS)
  const wordCount = text.trim().split(/\s+/).length

  // Esperado: ~1 conectivo a cada 30-40 palavras
  const ratio = cohesionCount / Math.max(wordCount / 35, 1)

  let score = 80
  if (ratio >= 1) score = 200
  else if (ratio >= 0.7) score = 160
  else if (ratio >= 0.4) score = 120

  // Variedade de conectivos (penaliza repetição)
  const usedConnectors = new Set()
  const lower = text.toLowerCase()
  for (const c of COHESION_CONNECTORS) {
    if (lower.includes(c)) usedConnectors.add(c)
  }
  if (usedConnectors.size < 3) score = Math.min(score, 120)

  score = Math.max(40, Math.min(200, score))
  score = Math.round(score / 40) * 40

  let feedback
  if (score >= 160) {
    feedback = 'Boa coesão textual com uso variado de conectivos e referenciação clara entre parágrafos.'
  } else if (score >= 120) {
    feedback = 'A coesão é razoável, mas há repetição de conectivos ou trechos com transição abrupta. Varie os recursos coesivos.'
  } else {
    feedback = 'O texto apresenta problemas de coesão — frases soltas, repetições e transições pouco claras entre as ideias.'
  }
  return { score, max: 200, feedback }
}

function gradeComp5(text) {
  const agentCount = countMatches(text, INTERVENTION_AGENTS)

  // Verifica se a proposta tem componentes ENEM: agente + ação + meio + finalidade + detalhamento
  const hasAction = /(?:criar|implementar|desenvolver|promover|incentivar|garantir|investir|fortalecer)/i.test(text)
  const hasFinality = /(?:para que|a fim de|com o objetivo|para)/i.test(text)
  const hasMeio = /(?:por meio de|através de|via|mediante)/i.test(text)
  const hasDetail = /(?:por exemplo|tais como|como|inclusive)/i.test(text)

  let components = 0
  if (agentCount > 0) components++
  if (hasAction) components++
  if (hasFinality) components++
  if (hasMeio) components++
  if (hasDetail) components++

  const score = components * 40
  const finalScore = Math.max(40, Math.min(200, score))

  let feedback
  if (finalScore >= 160) {
    feedback = 'Proposta de intervenção bem estruturada, contemplando agente, ação, meio, finalidade e detalhamento.'
  } else if (finalScore >= 120) {
    feedback = 'A proposta está presente mas incompleta. Faltam elementos como agente específico, meio de execução ou detalhamento.'
  } else {
    feedback = 'A proposta de intervenção está ausente, vaga ou desconectada do problema. Use a estrutura: AGENTE deve realizar AÇÃO por meio de MEIO para atingir FINALIDADE, como por exemplo DETALHAMENTO.'
  }
  return { score: finalScore, max: 200, feedback }
}

/**
 * Função principal — substitui a chamada real ao Claude.
 *
 * @param {string} text — texto da redação
 * @param {object} theme — tema completo (com title e description)
 * @returns {Promise<{grade, feedback, geral}>}
 */
export async function gradeRedacaoMock(text, theme) {
  // Simula latência realista de IA (1-3s)
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1500))

  const c1 = gradeComp1(text)
  const c2 = gradeComp2(text, theme)
  const c3 = gradeComp3(text)
  const c4 = gradeComp4(text)
  const c5 = gradeComp5(text)

  const total = c1.score + c2.score + c3.score + c4.score + c5.score

  const grade = {
    comp1: c1.score, comp2: c2.score, comp3: c3.score,
    comp4: c4.score, comp5: c5.score, total,
  }

  const feedback = {
    comp1: c1.feedback, comp2: c2.feedback, comp3: c3.feedback,
    comp4: c4.feedback, comp5: c5.feedback,
    geral: gerarFeedbackGeral(total),
  }

  return { grade, feedback }
}

function gerarFeedbackGeral(total) {
  if (total >= 900) return 'Redação excelente! Continue praticando para manter o nível.'
  if (total >= 700) return 'Boa redação. Foque nas competências com nota mais baixa para subir ainda mais.'
  if (total >= 500) return 'Texto razoável, com pontos a melhorar. Pratique estrutura argumentativa e proposta de intervenção.'
  return 'Há vários aspectos para trabalhar. Recomendamos revisar o método de redação ENEM e praticar com temas de complexidade crescente.'
}
