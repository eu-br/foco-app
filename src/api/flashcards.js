import { supabase } from '@/lib/supabase'
import { mapFlashcard, mapFlashcardState } from './mappers'

/**
 * Algoritmo SM-2 simplificado.
 */
export function computeNextSrsState(current, rating) {
  let { easeFactor, intervalDays, repetitions } = current

  switch (rating) {
    case 'errei':
      repetitions = 0
      intervalDays = 0
      easeFactor = Math.max(1.3, easeFactor * 0.85)
      break
    case 'dificil':
      repetitions += 1
      intervalDays = repetitions === 1 ? 1 : Math.ceil(intervalDays * 1.2)
      easeFactor = Math.max(1.3, easeFactor * 0.95)
      break
    case 'bom':
      repetitions += 1
      if (repetitions === 1) intervalDays = 1
      else if (repetitions === 2) intervalDays = 6
      else intervalDays = Math.round(intervalDays * easeFactor)
      break
    case 'facil':
      repetitions += 1
      if (repetitions === 1) intervalDays = 4
      else intervalDays = Math.round(intervalDays * easeFactor * 1.3)
      easeFactor = easeFactor + 0.15
      break
  }

  const nextReviewAt = new Date(
    Date.now() + Math.max(intervalDays, 0.001) * 24 * 60 * 60 * 1000
  )

  return { easeFactor, intervalDays, repetitions, nextReviewAt }
}

export const flashcardsAPI = {
  async list(filter = {}) {
    let query = supabase
      .from('flashcards')
      .select('*')
      .eq('status', 'published')

    if (filter.discipline) query = query.eq('discipline', filter.discipline)
    if (filter.curriculumTopicId) query = query.eq('curriculum_topic_id', filter.curriculumTopicId)

    const { data, error } = await query
    if (error) throw error
    return (data ?? []).map(mapFlashcard)
  },

  async queueForToday(limit = 30) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const now = new Date().toISOString()

    const { data: stateRows } = await supabase
      .from('flashcard_state')
      .select('*')
      .eq('user_id', user.id)
      .lte('next_review_at', now)
      .order('next_review_at', { ascending: true })
      .limit(limit)

    const cardIds = (stateRows ?? []).map(s => s.card_id)

    if (cardIds.length === 0) {
      // Sem revisões pendentes — traz cards novos
      const { data } = await supabase
        .from('flashcards')
        .select('*')
        .eq('status', 'published')
        .limit(limit)
      return (data ?? []).map(c => ({ ...mapFlashcard(c), state: null }))
    }

    const { data: cards } = await supabase
      .from('flashcards')
      .select('*')
      .in('id', cardIds)
      .eq('status', 'published')

    const stateById = new Map((stateRows ?? []).map(s => [s.card_id, s]))
    return (cards ?? []).map(c => ({
      ...mapFlashcard(c),
      state: mapFlashcardState(stateById.get(c.id)),
    }))
  },

  async rate(cardId, rating) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data: existing } = await supabase
      .from('flashcard_state')
      .select('*')
      .eq('user_id', user.id)
      .eq('card_id', cardId)
      .maybeSingle()

    const current = existing
      ? {
          easeFactor: Number(existing.ease_factor),
          intervalDays: existing.interval_days,
          repetitions: existing.repetitions,
        }
      : { easeFactor: 2.5, intervalDays: 0, repetitions: 0 }

    const next = computeNextSrsState(current, rating)
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from('flashcard_state')
      .upsert(
        {
          user_id: user.id,
          card_id: cardId,
          ease_factor: next.easeFactor,
          interval_days: next.intervalDays,
          repetitions: next.repetitions,
          next_review_at: next.nextReviewAt.toISOString(),
          last_rating: rating,
          last_reviewed_at: now,
        },
        { onConflict: 'user_id,card_id' }
      )
      .select('*')
      .single()
    if (error) throw error
    return mapFlashcardState(data)
  },
}
