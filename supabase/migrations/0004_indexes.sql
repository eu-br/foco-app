-- =====================================================================
-- Migration 0004 — Índices de performance (v2)
-- =====================================================================
-- Cobre as queries críticas do schema expandido: árvore curricular,
-- exames, questões por discipline/topic, etc.
-- =====================================================================

-- CURRICULUM_TOPICS -------------------------------------------------------

-- Navegação na árvore: filhos de um nó
CREATE INDEX curriculum_topics_parent_idx
  ON public.curriculum_topics (parent_id, sort_order)
  WHERE status = 'published';

-- Listagem por disciplina
CREATE INDEX curriculum_topics_discipline_idx
  ON public.curriculum_topics (discipline, depth, sort_order)
  WHERE status = 'published';

-- Listagem por área agregada (subject)
CREATE INDEX curriculum_topics_subject_idx
  ON public.curriculum_topics (subject, depth, sort_order)
  WHERE status = 'published';

-- Filtro por ano escolar (array)
CREATE INDEX curriculum_topics_school_years_gin_idx
  ON public.curriculum_topics USING GIN (school_years)
  WHERE status = 'published';

-- Busca por código BNCC
CREATE INDEX curriculum_topics_bncc_gin_idx
  ON public.curriculum_topics USING GIN (bncc_codes)
  WHERE status = 'published';

-- Pré-requisitos (busca: "quem precisa desse tópico antes?")
CREATE INDEX curriculum_topics_prereq_gin_idx
  ON public.curriculum_topics USING GIN (prerequisite_ids)
  WHERE status = 'published';

-- QUESTIONS ---------------------------------------------------------------

-- Vínculo principal com a árvore curricular
CREATE INDEX questions_curriculum_topic_idx
  ON public.questions (curriculum_topic_id)
  WHERE status = 'published';

-- Seleção adaptativa: questões por disciplina/dificuldade
CREATE INDEX questions_discipline_difficulty_idx
  ON public.questions (discipline, difficulty)
  WHERE status = 'published';

-- Filtro por área (relatórios e dashboard)
CREATE INDEX questions_subject_topic_idx
  ON public.questions (subject, topic, difficulty)
  WHERE status = 'published';

-- Questões de uma prova específica
CREATE INDEX questions_exam_idx
  ON public.questions (exam_id)
  WHERE exam_id IS NOT NULL AND status = 'published';

-- Estilos de prova (FUVEST, UNICAMP, etc.)
CREATE INDEX questions_exam_styles_gin_idx
  ON public.questions USING GIN (exam_styles)
  WHERE status = 'published';

-- Filtro por código BNCC
CREATE INDEX questions_bncc_codes_gin_idx
  ON public.questions USING GIN (bncc_codes)
  WHERE status = 'published';

-- Filtro por matriz ENEM
CREATE INDEX questions_matriz_codes_gin_idx
  ON public.questions USING GIN (matriz_codes)
  WHERE status = 'published';

-- Filtro por ano escolar
CREATE INDEX questions_school_years_gin_idx
  ON public.questions USING GIN (school_years)
  WHERE status = 'published';

-- Filtro por tipo de questão
CREATE INDEX questions_type_idx
  ON public.questions (question_type, status);

-- Listagem em curadoria
CREATE INDEX questions_review_queue_idx
  ON public.questions (status, created_at)
  WHERE status IN ('draft', 'review');

-- EXAMS -------------------------------------------------------------------

CREATE INDEX exams_type_year_idx
  ON public.exams (type, year DESC NULLS LAST);

-- ATTEMPTS ----------------------------------------------------------------

CREATE INDEX attempts_user_created_idx
  ON public.attempts (user_id, created_at DESC);

CREATE INDEX attempts_question_idx
  ON public.attempts (question_id);

CREATE INDEX attempts_session_idx
  ON public.attempts (session_id)
  WHERE session_id IS NOT NULL;

-- FLASHCARD_STATE ---------------------------------------------------------

CREATE INDEX flashcard_state_review_queue_idx
  ON public.flashcard_state (user_id, next_review_at);

-- FLASHCARDS --------------------------------------------------------------

CREATE INDEX flashcards_curriculum_topic_idx
  ON public.flashcards (curriculum_topic_id)
  WHERE status = 'published';

CREATE INDEX flashcards_discipline_idx
  ON public.flashcards (discipline, topic)
  WHERE status = 'published';

-- USER_TOPIC_PROGRESS -----------------------------------------------------

CREATE INDEX user_topic_progress_mastery_idx
  ON public.user_topic_progress (user_id, mastery_score);

CREATE INDEX user_topic_progress_unlocked_idx
  ON public.user_topic_progress (user_id, unlocked, mastery_score);

-- REDACOES ----------------------------------------------------------------

CREATE INDEX redacoes_user_created_idx
  ON public.redacoes (user_id, created_at DESC);

CREATE INDEX redacoes_pending_grading_idx
  ON public.redacoes (submitted_at)
  WHERE status = 'submitted';

-- REDACAO_THEMES ----------------------------------------------------------

CREATE INDEX redacao_themes_status_idx
  ON public.redacao_themes (status, created_at DESC);

CREATE INDEX redacao_themes_exam_type_idx
  ON public.redacao_themes (exam_type)
  WHERE status = 'published';

-- USERS -------------------------------------------------------------------

CREATE INDEX users_last_active_idx
  ON public.users (last_active_at DESC);

CREATE INDEX users_current_year_idx
  ON public.users (current_year)
  WHERE current_year IS NOT NULL;
