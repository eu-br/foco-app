import { supabase } from '@/lib/supabase'
import { mapQuestion } from './mappers'

export const questionsAPI = {
  async getById(id) {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('id', id)
      .eq('status', 'published')
      .single()
    if (error) throw error
    return mapQuestion(data)
  },

  async list(filter = {}, page = { offset: 0, limit: 20 }) {
    let query = supabase
      .from('questions')
      .select('*', { count: 'exact' })
      .eq('status', 'published')

    if (filter.discipline) query = query.eq('discipline', filter.discipline)
    if (filter.subject) query = query.eq('subject', filter.subject)
    if (filter.difficulty) query = query.eq('difficulty', filter.difficulty)
    if (filter.curriculumTopicId) query = query.eq('curriculum_topic_id', filter.curriculumTopicId)
    if (filter.examStyle) query = query.contains('exam_styles', [filter.examStyle])
    if (filter.schoolYear) query = query.contains('school_years', [filter.schoolYear])
    if (filter.questionType) query = query.eq('question_type', filter.questionType)
    if (filter.excludeIds?.length) {
      query = query.not('id', 'in', `(${filter.excludeIds.join(',')})`)
    }

    query = query.range(page.offset, page.offset + page.limit - 1)

    const { data, error, count } = await query
    if (error) throw error
    return {
      items: (data ?? []).map(mapQuestion),
      total: count ?? 0,
      hasMore: (count ?? 0) > page.offset + (data?.length ?? 0),
    }
  },

  /**
   * Sessão intercalada: pega N questões garantindo variedade de subjects
   * (não duas seguidas iguais).
   */
  async sessionInterleaved(count = 5, opts = {}) {
    // Para o MVP inicial, pegamos questões aleatórias dos diferentes subjects
    const subjects = ['matematica', 'linguagens', 'natureza', 'humanas']
    const perSubject = Math.ceil(count / subjects.length) + 1

    const all = []
    for (const subject of subjects) {
      const { data } = await supabase
        .from('questions')
        .select('*')
        .eq('status', 'published')
        .eq('subject', subject)
        .limit(perSubject)
      if (data) all.push(...data.map(mapQuestion))
    }

    return interleaveBySubject(all).slice(0, count)
  },

  async countPublished() {
    const { count, error } = await supabase
      .from('questions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
    if (error) throw error
    return count ?? 0
  },
}

function interleaveBySubject(questions) {
  const bySubject = new Map()
  for (const q of questions) {
    if (!bySubject.has(q.subject)) bySubject.set(q.subject, [])
    bySubject.get(q.subject).push(q)
  }

  const result = []
  let lastSubject = null

  while (result.length < questions.length) {
    const candidates = Array.from(bySubject.entries()).filter(
      ([s, list]) => list.length > 0 && s !== lastSubject
    )
    if (candidates.length === 0) {
      const any = Array.from(bySubject.entries()).find(([, list]) => list.length > 0)
      if (!any) break
      const q = any[1].shift()
      result.push(q)
      lastSubject = q.subject
      continue
    }
    const [s, list] = candidates[Math.floor(Math.random() * candidates.length)]
    const q = list.shift()
    result.push(q)
    lastSubject = s
  }

  return result
}
