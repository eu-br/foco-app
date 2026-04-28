import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import {
  questionsAPI,
  attemptsAPI,
  flashcardsAPI,
  redacaoThemesAPI,
  redacoesAPI,
  progressAPI,
  userAPI,
  authAPI,
} from '@/api'

// ==================== AUTH ====================

export function useSession() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authAPI.getSession().then(s => {
      setSession(s)
      setLoading(false)
    })
    const { data: { subscription } } = authAPI.onAuthStateChange(s => {
      setSession(s)
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  return { session, loading, user: session?.user ?? null }
}

// ==================== USER PROFILE ====================

export function useMe() {
  const { user } = useSession()
  return useQuery({
    queryKey: ['user', 'me', user?.id],
    queryFn: () => userAPI.me(),
    enabled: !!user,
  })
}

export function useCreateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: input => userAPI.createProfile(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user'] }),
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: patch => userAPI.update(patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user'] }),
  })
}

// ==================== QUESTIONS ====================

export function useStudySession(count = 5) {
  return useQuery({
    queryKey: ['study', 'session', count],
    queryFn: () => questionsAPI.sessionInterleaved(count),
    staleTime: 0,
  })
}

export function useQuestionCount() {
  return useQuery({
    queryKey: ['questions', 'count'],
    queryFn: () => questionsAPI.countPublished(),
  })
}

// ==================== ATTEMPTS ====================

export function useCreateAttempt() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: attempt => attemptsAPI.create(attempt),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['progress'] })
      qc.invalidateQueries({ queryKey: ['attempts'] })
    },
  })
}

// ==================== FLASHCARDS ====================

export function useFlashcardQueue(limit = 30) {
  return useQuery({
    queryKey: ['flashcards', 'queue', limit],
    queryFn: () => flashcardsAPI.queueForToday(limit),
    staleTime: 1000 * 60,
  })
}

export function useRateFlashcard() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ cardId, rating }) => flashcardsAPI.rate(cardId, rating),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['flashcards'] })
    },
  })
}

// ==================== REDACAO ====================

export function useTodayTheme() {
  return useQuery({
    queryKey: ['redacao', 'theme', 'today'],
    queryFn: () => redacaoThemesAPI.getToday(),
    staleTime: 1000 * 60 * 60,
  })
}

export function useRedacao(id, options = {}) {
  return useQuery({
    queryKey: ['redacao', id],
    queryFn: () => redacoesAPI.getById(id),
    enabled: !!id,
    refetchInterval: options.poll ? 1500 : false,
  })
}

export function useMyRedacoes() {
  const { user } = useSession()
  return useQuery({
    queryKey: ['redacoes', 'mine', user?.id],
    queryFn: () => redacoesAPI.listMine(20),
    enabled: !!user,
  })
}

export function useSubmitRedacao() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ themeId, text }) => redacoesAPI.submit(themeId, text),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['redacoes'] }),
  })
}

// ==================== PROGRESS ====================

export function useMastery() {
  const { user } = useSession()
  return useQuery({
    queryKey: ['progress', 'mastery', user?.id],
    queryFn: () => progressAPI.getMastery(),
    enabled: !!user,
  })
}

export function useWeakTopics(limit = 5) {
  const { user } = useSession()
  return useQuery({
    queryKey: ['progress', 'weak', user?.id, limit],
    queryFn: () => progressAPI.getWeakTopics(limit),
    enabled: !!user,
  })
}
