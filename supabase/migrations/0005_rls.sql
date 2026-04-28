-- =====================================================================
-- Migration 0005 — Row-Level Security (v2)
-- =====================================================================
-- Política: usuário só acessa seus próprios dados; conteúdo público é
-- leitura-livre para autenticados; curadoria via service_role.
-- =====================================================================

-- Habilitar RLS
ALTER TABLE public.users                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_topics    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redacao_themes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_state      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redacoes             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_topic_progress  ENABLE ROW LEVEL SECURITY;

-- USERS ------------------------------------------------------------------

CREATE POLICY users_select_own ON public.users
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY users_update_own ON public.users
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY users_insert_self ON public.users
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- CONTEÚDO PÚBLICO (leitura para autenticados, escrita só service_role) --

CREATE POLICY curriculum_topics_select_published ON public.curriculum_topics
  FOR SELECT TO authenticated USING (status = 'published');

CREATE POLICY exams_select_all ON public.exams
  FOR SELECT TO authenticated USING (true);

CREATE POLICY questions_select_published ON public.questions
  FOR SELECT TO authenticated USING (status = 'published');

CREATE POLICY flashcards_select_published ON public.flashcards
  FOR SELECT TO authenticated USING (status = 'published');

CREATE POLICY redacao_themes_select_published ON public.redacao_themes
  FOR SELECT TO authenticated USING (status = 'published');

-- ATTEMPTS ---------------------------------------------------------------

CREATE POLICY attempts_select_own ON public.attempts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY attempts_insert_own ON public.attempts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- FLASHCARD_STATE --------------------------------------------------------

CREATE POLICY flashcard_state_select_own ON public.flashcard_state
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY flashcard_state_insert_own ON public.flashcard_state
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY flashcard_state_update_own ON public.flashcard_state
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY flashcard_state_delete_own ON public.flashcard_state
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- REDACOES ---------------------------------------------------------------

CREATE POLICY redacoes_select_own ON public.redacoes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY redacoes_insert_own ON public.redacoes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY redacoes_update_own ON public.redacoes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- USER_TOPIC_PROGRESS ----------------------------------------------------

CREATE POLICY user_topic_progress_select_own ON public.user_topic_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- UPSERT/UPDATE feito pelo job (service_role bypassa RLS naturalmente).
-- Cliente não escreve aqui.
