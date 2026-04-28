import { supabase } from '@/lib/supabase'
import { mapAttempt } from './mappers'

export const attemptsAPI = {
  async create(attempt) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data, error } = await supabase
      .from('attempts')
      .insert({
        user_id: user.id,
        question_id: attempt.questionId,
        selected: attempt.selected ?? null,
        answer_text: attempt.answerText ?? null,
        answer_number: attempt.answerNumber ?? null,
        correct: attempt.correct,
        partial_score: attempt.partialScore ?? null,
        confidence: attempt.confidence ?? null,
        time_spent_ms: attempt.timeSpentMs ?? null,
        context: attempt.context,
        session_id: attempt.sessionId ?? null,
      })
      .select('*')
      .single()
    if (error) throw error
    return mapAttempt(data)
  },

  async listMine(limit = 50) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data, error } = await supabase
      .from('attempts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return (data ?? []).map(mapAttempt)
  },
}
