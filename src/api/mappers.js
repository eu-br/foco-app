/**
 * Mappers: Database row → Domain object.
 *
 * Convertem snake_case → camelCase e parseiam datas.
 */

export function mapQuestion(row) {
  if (!row) return null
  return {
    id: row.id,
    externalId: row.external_id,
    examId: row.exam_id,
    questionType: row.question_type,
    discipline: row.discipline,
    subject: row.subject,
    topic: row.topic,
    subtopic: row.subtopic,
    curriculumTopicId: row.curriculum_topic_id,
    matrizCodes: row.matriz_codes ?? [],
    bnccCodes: row.bncc_codes ?? [],
    examStyles: row.exam_styles ?? [],
    difficulty: row.difficulty,
    schoolYears: row.school_years ?? [],
    statement: row.statement,
    contextText: row.context_text,
    imageUrls: row.image_urls ?? [],
    alternatives: row.alternatives ?? [],
    expectedAnswer: row.expected_answer,
    explanation: row.explanation,
    explanationVideo: row.explanation_video,
    distractorNotes: row.distractor_notes ?? {},
    hints: row.hints ?? [],
  }
}

export function mapFlashcard(row) {
  if (!row) return null
  return {
    id: row.id,
    curriculumTopicId: row.curriculum_topic_id,
    discipline: row.discipline,
    subject: row.subject,
    topic: row.topic,
    front: row.front,
    back: row.back,
    imageUrl: row.image_url,
    relatedQuestionIds: row.related_question_ids ?? [],
  }
}

export function mapFlashcardState(row) {
  if (!row) return null
  return {
    easeFactor: Number(row.ease_factor),
    intervalDays: row.interval_days,
    repetitions: row.repetitions,
    nextReviewAt: new Date(row.next_review_at),
    lastRating: row.last_rating,
    lastReviewedAt: row.last_reviewed_at ? new Date(row.last_reviewed_at) : null,
  }
}

export function mapAttempt(row) {
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    questionId: row.question_id,
    selected: row.selected,
    answerText: row.answer_text,
    answerNumber: row.answer_number != null ? Number(row.answer_number) : null,
    correct: row.correct,
    partialScore: row.partial_score != null ? Number(row.partial_score) : null,
    confidence: row.confidence,
    timeSpentMs: row.time_spent_ms,
    context: row.context,
    sessionId: row.session_id,
    createdAt: new Date(row.created_at),
  }
}

export function mapRedacaoTheme(row) {
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    examType: row.exam_type,
    year: row.year,
    rubric: row.rubric ?? [],
    repertorio: row.repertorio ?? [],
  }
}

export function mapRedacao(row) {
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    themeId: row.theme_id,
    text: row.text,
    wordCount: row.word_count,
    lineCount: row.line_count,
    aiGrade: row.ai_grade,
    aiFeedback: row.ai_feedback,
    status: row.status,
    submittedAt: row.submitted_at ? new Date(row.submitted_at) : null,
    gradedAt: row.graded_at ? new Date(row.graded_at) : null,
    createdAt: new Date(row.created_at),
  }
}

export function mapUser(row) {
  if (!row) return null
  return {
    id: row.id,
    displayName: row.display_name,
    enemDate: row.enem_date ? new Date(row.enem_date) : null,
    targetCourse: row.target_course,
    targetScore: row.target_score,
    currentYear: row.current_year,
    plan: row.plan,
    onboardingDone: row.onboarding_done,
    accessibility: row.accessibility ?? {},
    lastActiveAt: new Date(row.last_active_at),
  }
}

export function mapMastery(row) {
  if (!row) return null
  return {
    curriculumTopicId: row.curriculum_topic_id,
    discipline: row.discipline,
    subject: row.subject,
    topic: row.topic,
    attemptsCount: row.attempts_count,
    accuracy: Number(row.accuracy),
    calibration: Number(row.calibration),
    masteryScore: Number(row.mastery_score),
    lastAttemptAt: new Date(row.last_attempt_at),
  }
}

export function countWordsAndLines(text) {
  const trimmed = (text || '').trim()
  if (!trimmed) return { words: 0, lines: 0 }
  const words = trimmed.split(/\s+/).filter(Boolean).length
  const lines = Math.max(1, trimmed.split('\n').filter(l => l.trim()).length)
  return { words, lines }
}
