import { supabase } from '@/lib/supabase'
import { mapRedacaoTheme, mapRedacao, mapMastery, mapUser, countWordsAndLines } from './mappers'
import { gradeRedacaoMock } from '@/lib/grader-mock'

// ==================== REDACAO THEMES ====================

export const redacaoThemesAPI = {
  async list() {
    const { data, error } = await supabase
      .from('redacao_themes')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map(mapRedacaoTheme)
  },

  async getToday() {
    const { data, error } = await supabase
      .from('redacao_themes')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw error
    return data ? mapRedacaoTheme(data) : null
  },
}

// ==================== REDACOES ====================

export const redacoesAPI = {
  /**
   * Cria a redação com status 'submitted', dispara o grader IA mockado
   * em background e atualiza o registro com a nota.
   *
   * Retorna a redação inicial (sem nota); o cliente faz polling por
   * getById() até status virar 'graded'.
   */
  async submit(themeId, text) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { words, lines } = countWordsAndLines(text)

    // 1. Insere com status 'submitted'
    const { data, error } = await supabase
      .from('redacoes')
      .insert({
        user_id: user.id,
        theme_id: themeId,
        text,
        word_count: words,
        line_count: lines,
        status: 'submitted',
        submitted_at: new Date().toISOString(),
      })
      .select('*')
      .single()
    if (error) throw error

    const redacao = mapRedacao(data)

    // 2. Dispara grading em background — não bloqueia o retorno
    gradeInBackground(redacao.id, text, themeId).catch(err => {
      console.error('Falha no grading:', err)
    })

    return redacao
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('redacoes')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return mapRedacao(data)
  },

  async listMine(limit = 20) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data, error } = await supabase
      .from('redacoes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return (data ?? []).map(mapRedacao)
  },
}

/**
 * Worker mockado: busca o tema, chama o grader e atualiza o registro.
 * Em produção (Sprint 4) isso vira uma edge function que chama Anthropic.
 */
async function gradeInBackground(redacaoId, text, themeId) {
  const { data: themeRow } = await supabase
    .from('redacao_themes')
    .select('*')
    .eq('id', themeId)
    .single()

  if (!themeRow) {
    await supabase
      .from('redacoes')
      .update({ status: 'failed' })
      .eq('id', redacaoId)
    return
  }

  const theme = mapRedacaoTheme(themeRow)

  try {
    const { grade, feedback } = await gradeRedacaoMock(text, theme)

    await supabase
      .from('redacoes')
      .update({
        ai_grade: grade,
        ai_feedback: feedback,
        status: 'graded',
        graded_at: new Date().toISOString(),
      })
      .eq('id', redacaoId)
  } catch (err) {
    console.error('Erro no grader mock:', err)
    await supabase
      .from('redacoes')
      .update({ status: 'failed' })
      .eq('id', redacaoId)
  }
}

// ==================== PROGRESS ====================

export const progressAPI = {
  async getMastery() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data, error } = await supabase
      .from('user_mastery_by_topic')
      .select('*')
      .eq('user_id', user.id)
    if (error) {
      console.warn('Mastery view error:', error.message)
      return []
    }
    return (data ?? []).map(mapMastery)
  },

  async getWeakTopics(limit = 5) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data, error } = await supabase
      .from('user_mastery_by_topic')
      .select('*')
      .eq('user_id', user.id)
      .lt('mastery_score', 0.6)
      .order('mastery_score', { ascending: true })
      .limit(limit)
    if (error) {
      console.warn('Weak topics error:', error.message)
      return []
    }
    return (data ?? []).map(mapMastery)
  },
}

// ==================== USER ====================

export const userAPI = {
  async me() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
    if (error) throw error
    return mapUser(data)
  },

  async createProfile(input) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data, error } = await supabase
      .from('users')
      .insert({
        id: user.id,
        display_name: input.displayName,
        enem_date: input.enemDate ? new Date(input.enemDate).toISOString().slice(0, 10) : null,
        target_course: input.targetCourse ?? null,
        target_score: input.targetScore ?? 750,
        current_year: input.currentYear ?? null,
        onboarding_done: true,
      })
      .select('*')
      .single()
    if (error) throw error
    return mapUser(data)
  },

  async update(patch) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const update = {}
    if (patch.displayName !== undefined) update.display_name = patch.displayName
    if (patch.enemDate !== undefined) {
      update.enem_date = patch.enemDate ? new Date(patch.enemDate).toISOString().slice(0, 10) : null
    }
    if (patch.targetCourse !== undefined) update.target_course = patch.targetCourse
    if (patch.targetScore !== undefined) update.target_score = patch.targetScore
    if (patch.currentYear !== undefined) update.current_year = patch.currentYear
    if (patch.accessibility !== undefined) update.accessibility = patch.accessibility

    const { data, error } = await supabase
      .from('users')
      .update(update)
      .eq('id', user.id)
      .select('*')
      .single()
    if (error) throw error
    return mapUser(data)
  },
}

// ==================== AUTH ====================

export const authAPI = {
  async signInWithEmail(email) {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    })
    if (error) throw error
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data: { session } } = await supabase.auth.getSession()
    return session
  },

  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((_event, session) => callback(session))
  },
}

// ==================== Re-exports ====================

export { questionsAPI } from './questions'
export { attemptsAPI } from './attempts'
export { flashcardsAPI, computeNextSrsState } from './flashcards'
