-- =====================================================================
-- Migration 0003 — Tabelas principais (v2)
-- =====================================================================
-- v2 introduz:
--  - curriculum_topics: árvore curricular BNCC (fonte única de tópicos)
--  - exams: taxonomia de exames/vestibulares
--  - questions generalizada: suporta múltiplos formatos
--  - flashcards conectado à árvore curricular
-- =====================================================================

-- ---------------------------------------------------------------------
-- USERS — perfil estendido
-- ---------------------------------------------------------------------

CREATE TABLE public.users (
  id                uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name      text NOT NULL,
  enem_date         date,
  target_course     text,
  target_score      int CHECK (target_score BETWEEN 0 AND 1000),
  current_year      school_year_enum,           -- ano que o aluno está cursando
  plan              user_plan_enum NOT NULL DEFAULT 'free',
  onboarding_done   boolean NOT NULL DEFAULT false,
  accessibility     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at        timestamptz NOT NULL DEFAULT NOW(),
  last_active_at    timestamptz NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.users IS 'Perfil de domínio do usuário';
COMMENT ON COLUMN public.users.current_year IS
  'Ano atual: filtra conteúdo apropriado e ajusta pré-requisitos';

-- ---------------------------------------------------------------------
-- CURRICULUM_TOPICS — árvore curricular BNCC
-- ---------------------------------------------------------------------
-- Fonte única de "o que existe pra estudar". Estrutura em árvore via
-- self-referencing parent_id. Cada nó tem código BNCC opcional.
--
-- Exemplo de árvore:
--   Matemática (root)
--   ├── Álgebra
--   │   ├── Funções
--   │   │   ├── Função afim
--   │   │   ├── Função quadrática
--   │   │   └── Função exponencial
--   │   └── Equações
--   ├── Geometria
--   │   ├── Geometria plana
--   │   └── Geometria espacial
--   └── Estatística
--       ├── Medidas de tendência central
--       └── Probabilidade

CREATE TABLE public.curriculum_topics (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id           uuid REFERENCES public.curriculum_topics(id) ON DELETE RESTRICT,

  -- Nomeação
  slug                text UNIQUE NOT NULL,         -- 'matematica.algebra.funcoes.afim'
  name                text NOT NULL,                -- 'Função afim'
  short_name          text,                         -- 'Afim'

  -- Classificação
  discipline          discipline_enum NOT NULL,
  subject             subject_enum NOT NULL,        -- agregador ENEM (denormalizado por performance)
  school_years        school_year_enum[] NOT NULL DEFAULT ARRAY[]::school_year_enum[],

  -- Currículo BNCC
  bncc_codes          text[] NOT NULL DEFAULT ARRAY[]::text[],
                                                    -- ex: ['EM13MAT302', 'EM13MAT401']
  matriz_enem_codes   text[] NOT NULL DEFAULT ARRAY[]::text[],
                                                    -- mantido por compatibilidade

  -- Pedagogia
  description         text,
  prerequisite_ids    uuid[] NOT NULL DEFAULT ARRAY[]::uuid[],
                                                    -- IDs de tópicos pré-requisitos
  estimated_minutes   int CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
                                                    -- tempo estimado pra dominar

  -- Profundidade na árvore (calculado, mas armazenado pra queries rápidas)
  depth               int NOT NULL DEFAULT 0 CHECK (depth >= 0 AND depth <= 5),

  -- Ordenação dentro do mesmo parent
  sort_order          int NOT NULL DEFAULT 0,

  -- Curadoria
  status              content_status_enum NOT NULL DEFAULT 'draft',
  notes               text,                         -- notas internas pra equipe (Helena)

  created_at          timestamptz NOT NULL DEFAULT NOW(),
  updated_at          timestamptz NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.curriculum_topics IS
  'Árvore curricular completa do ensino médio brasileiro. Fonte única de tópicos.';
COMMENT ON COLUMN public.curriculum_topics.slug IS
  'Identificador estável para URLs e referências externas';
COMMENT ON COLUMN public.curriculum_topics.depth IS
  '0=disciplina raiz, 1=grande área, 2=tópico, 3=subtópico, 4=detalhe';
COMMENT ON COLUMN public.curriculum_topics.bncc_codes IS
  'Códigos da BNCC (Base Nacional Comum Curricular) — ex: EM13MAT302';

-- ---------------------------------------------------------------------
-- EXAMS — taxonomia de exames/provas
-- ---------------------------------------------------------------------

CREATE TABLE public.exams (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type            exam_type_enum NOT NULL,
  year            int CHECK (year IS NULL OR (year BETWEEN 1990 AND 2099)),
  phase           text,                              -- '1ª fase', '2ª fase', 'dia 1', 'dia 2'
  name            text NOT NULL,                     -- 'ENEM 2023 dia 1'
  description     text,
  source_url      text,
  metadata        jsonb NOT NULL DEFAULT '{}'::jsonb,
                                                     -- {duracao_min: 330, num_questoes: 90, ...}
  created_at      timestamptz NOT NULL DEFAULT NOW(),

  CONSTRAINT exam_type_year_phase_unique UNIQUE (type, year, phase)
);

COMMENT ON TABLE public.exams IS
  'Catálogo de provas. Permite agrupar questões por origem (ex: todas as questões da FUVEST 2022).';

-- ---------------------------------------------------------------------
-- QUESTIONS — generalizada para múltiplos formatos
-- ---------------------------------------------------------------------

CREATE TABLE public.questions (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identificação
  external_id         text UNIQUE,
  exam_id             uuid REFERENCES public.exams(id) ON DELETE SET NULL,
                                                     -- de qual prova vem (nullable para originais)

  -- Formato
  question_type       question_type_enum NOT NULL DEFAULT 'multipla_escolha',
  source              question_source_enum NOT NULL DEFAULT 'foco_original',

  -- Classificação curricular (vínculo principal com a árvore)
  curriculum_topic_id uuid NOT NULL REFERENCES public.curriculum_topics(id) ON DELETE RESTRICT,

  -- Denormalizações para queries rápidas (ficam sincronizadas via trigger)
  discipline          discipline_enum NOT NULL,
  subject             subject_enum NOT NULL,
  topic               text NOT NULL,                 -- nome do topic na árvore (snapshot)
  subtopic            text,

  -- Currículo
  bncc_codes          text[] NOT NULL DEFAULT ARRAY[]::text[],
  matriz_codes        text[] NOT NULL DEFAULT ARRAY[]::text[],
                                                     -- matriz ENEM
  exam_styles         exam_type_enum[] NOT NULL DEFAULT ARRAY[]::exam_type_enum[],
                                                     -- estilos de prova que essa questão emula

  -- Pedagogia
  difficulty          difficulty_enum NOT NULL DEFAULT 'medio',
  school_years        school_year_enum[] NOT NULL DEFAULT ARRAY[]::school_year_enum[],
  cognitive_level     text,                          -- Bloom: lembrar, aplicar, analisar, etc.

  -- TRI (calibrados a posteriori)
  tri_a               numeric CHECK (tri_a IS NULL OR tri_a > 0),
  tri_b               numeric,
  tri_c               numeric CHECK (tri_c IS NULL OR (tri_c >= 0 AND tri_c <= 1)),

  -- Conteúdo
  statement           text NOT NULL,
  context_text        text,                          -- texto-base (interpretação, química com tabela, etc.)
  image_urls          text[] NOT NULL DEFAULT ARRAY[]::text[],
                                                     -- múltiplas imagens possíveis

  -- Resposta — formato depende de question_type:
  -- multipla_escolha:  alternatives = [{l,t,correct}], expected_answer = NULL
  -- verdadeiro_falso:  alternatives = [{l,t,correct}], expected_answer = NULL
  -- discursiva_curta:  alternatives = NULL, expected_answer = "resposta esperada"
  -- numerica:          alternatives = NULL, expected_answer = "42" ou "0.5"
  -- somatoria:         alternatives = [{l:01,t,correct},{l:02,...}], expected_answer = soma
  -- essay:             alternatives = NULL, expected_answer = NULL (é avaliado por rubric)
  alternatives        jsonb,
  expected_answer     text,
  answer_tolerance    numeric,                       -- pra numérica: tolerância de aceitação
  rubric              jsonb,                         -- pra essay: rubric das competências

  -- Pedagogia
  explanation         text NOT NULL,
  explanation_video   text,
  distractor_notes    jsonb NOT NULL DEFAULT '{}'::jsonb,
  hints               text[] NOT NULL DEFAULT ARRAY[]::text[],
                                                     -- dicas progressivas (3 níveis)

  -- Curadoria
  status              content_status_enum NOT NULL DEFAULT 'draft',
  quality_score       numeric CHECK (quality_score IS NULL OR (quality_score BETWEEN 0 AND 1)),
  reviewed_by         uuid REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at         timestamptz,

  created_at          timestamptz NOT NULL DEFAULT NOW(),
  updated_at          timestamptz NOT NULL DEFAULT NOW(),

  -- Validações estruturais por tipo de questão
  CONSTRAINT mc_has_alternatives CHECK (
    question_type != 'multipla_escolha' OR (
      jsonb_typeof(alternatives) = 'array'
      AND jsonb_array_length(alternatives) BETWEEN 4 AND 5
    )
  ),
  CONSTRAINT vf_has_alternatives CHECK (
    question_type != 'verdadeiro_falso' OR jsonb_typeof(alternatives) = 'array'
  ),
  CONSTRAINT discursiva_has_answer CHECK (
    question_type != 'discursiva_curta' OR expected_answer IS NOT NULL
  ),
  CONSTRAINT numerica_has_answer CHECK (
    question_type != 'numerica' OR expected_answer IS NOT NULL
  ),
  CONSTRAINT essay_has_rubric CHECK (
    question_type != 'essay' OR rubric IS NOT NULL
  )
);

COMMENT ON TABLE public.questions IS
  'Banco de questões — fonte única. Suporta múltiplos formatos de avaliação.';
COMMENT ON COLUMN public.questions.curriculum_topic_id IS
  'Vínculo com a árvore curricular. Discipline/subject/topic são denormalizados.';
COMMENT ON COLUMN public.questions.exam_styles IS
  'Estilos de prova que a questão emula (uma original pode emular FUVEST e UNICAMP)';

-- ---------------------------------------------------------------------
-- FLASHCARDS — agora vinculadas à árvore curricular
-- ---------------------------------------------------------------------

CREATE TABLE public.flashcards (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_topic_id   uuid NOT NULL REFERENCES public.curriculum_topics(id) ON DELETE RESTRICT,

  -- Denormalizações (sincronizadas via trigger)
  discipline            discipline_enum NOT NULL,
  subject               subject_enum NOT NULL,
  topic                 text NOT NULL,

  front                 text NOT NULL,
  back                  text NOT NULL,
  image_url             text,
  related_question_ids  uuid[] NOT NULL DEFAULT ARRAY[]::uuid[],

  source                flashcard_source_enum NOT NULL DEFAULT 'curado',
  status                content_status_enum NOT NULL DEFAULT 'draft',
  created_at            timestamptz NOT NULL DEFAULT NOW(),
  updated_at            timestamptz NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- REDACAO_THEMES
-- ---------------------------------------------------------------------

CREATE TABLE public.redacao_themes (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title               text NOT NULL,
  description         text NOT NULL,
  exam_type           exam_type_enum,
  year                int,
  rubric              jsonb NOT NULL DEFAULT '[]'::jsonb,
                                                     -- competências do exame específico
  repertorio          jsonb NOT NULL DEFAULT '[]'::jsonb,
  suggested_thesis    text,
  status              content_status_enum NOT NULL DEFAULT 'draft',
  created_at          timestamptz NOT NULL DEFAULT NOW(),
  updated_at          timestamptz NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- ATTEMPTS — tentativas (suporta vários formatos de resposta)
-- ---------------------------------------------------------------------

CREATE TABLE public.attempts (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  question_id   uuid NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,

  -- Resposta dada (formato livre — depende do question_type)
  selected      char(1),                            -- letra para múltipla escolha
  answer_text   text,                               -- texto livre para discursiva
  answer_number numeric,                            -- valor para numérica

  correct       boolean NOT NULL,
  partial_score numeric CHECK (partial_score IS NULL OR (partial_score BETWEEN 0 AND 1)),
                                                    -- nota parcial para discursiva/somatória

  confidence    int CHECK (confidence IS NULL OR (confidence BETWEEN 0 AND 100)),
  time_spent_ms int CHECK (time_spent_ms IS NULL OR time_spent_ms >= 0),
  context       attempt_context_enum NOT NULL,
  session_id    uuid,
  created_at    timestamptz NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.attempts IS
  'Histórico de tentativas. Selected/answer_text/answer_number — só um é preenchido por vez.';

-- ---------------------------------------------------------------------
-- FLASHCARD_STATE — SRS por usuário/card
-- ---------------------------------------------------------------------

CREATE TABLE public.flashcard_state (
  user_id           uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  card_id           uuid NOT NULL REFERENCES public.flashcards(id) ON DELETE CASCADE,
  ease_factor       numeric NOT NULL DEFAULT 2.5 CHECK (ease_factor >= 1.3),
  interval_days     int NOT NULL DEFAULT 0 CHECK (interval_days >= 0),
  repetitions       int NOT NULL DEFAULT 0 CHECK (repetitions >= 0),
  next_review_at    timestamptz NOT NULL DEFAULT NOW(),
  last_rating       srs_rating_enum,
  last_reviewed_at  timestamptz,
  created_at        timestamptz NOT NULL DEFAULT NOW(),
  updated_at        timestamptz NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, card_id)
);

-- ---------------------------------------------------------------------
-- REDACOES
-- ---------------------------------------------------------------------

CREATE TABLE public.redacoes (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  theme_id      uuid NOT NULL REFERENCES public.redacao_themes(id) ON DELETE RESTRICT,
  text          text NOT NULL,
  word_count    int NOT NULL DEFAULT 0,
  line_count    int NOT NULL DEFAULT 0,
  ai_grade      jsonb,
  ai_feedback   jsonb,
  status        redacao_status_enum NOT NULL DEFAULT 'draft',
  submitted_at  timestamptz,
  graded_at     timestamptz,
  created_at    timestamptz NOT NULL DEFAULT NOW(),
  updated_at    timestamptz NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- USER_TOPIC_PROGRESS — progresso por tópico curricular
-- ---------------------------------------------------------------------
-- Tabela auxiliar mantida pelo job de mastery. Permite UI mais rápida
-- que querying da materialized view.

CREATE TABLE public.user_topic_progress (
  user_id             uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  curriculum_topic_id uuid NOT NULL REFERENCES public.curriculum_topics(id) ON DELETE CASCADE,
  attempts_count      int NOT NULL DEFAULT 0,
  correct_count       int NOT NULL DEFAULT 0,
  mastery_score       numeric NOT NULL DEFAULT 0 CHECK (mastery_score BETWEEN 0 AND 1),
  last_attempt_at     timestamptz,
  unlocked            boolean NOT NULL DEFAULT false,
                                                    -- true quando pré-requisitos foram dominados
  updated_at          timestamptz NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, curriculum_topic_id)
);

-- ---------------------------------------------------------------------
-- TRIGGERS — updated_at automático
-- ---------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_users           BEFORE UPDATE ON public.users           FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_curriculum      BEFORE UPDATE ON public.curriculum_topics FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_questions       BEFORE UPDATE ON public.questions       FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_flashcards      BEFORE UPDATE ON public.flashcards      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_redacao_themes  BEFORE UPDATE ON public.redacao_themes  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_flashcard_state BEFORE UPDATE ON public.flashcard_state FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_redacoes        BEFORE UPDATE ON public.redacoes        FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_topic_progress  BEFORE UPDATE ON public.user_topic_progress FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------
-- TRIGGER — denormalização: questions/flashcards a partir de curriculum_topics
-- ---------------------------------------------------------------------
-- Quando uma questão referencia um curriculum_topic_id, copia
-- discipline/subject/topic do nó. Garante consistência com queries baratas.

CREATE OR REPLACE FUNCTION public.sync_question_curriculum()
RETURNS TRIGGER AS $$
DECLARE
  topic_row public.curriculum_topics%ROWTYPE;
BEGIN
  SELECT * INTO topic_row FROM public.curriculum_topics WHERE id = NEW.curriculum_topic_id;
  IF topic_row.id IS NULL THEN
    RAISE EXCEPTION 'curriculum_topic_id % não encontrado', NEW.curriculum_topic_id;
  END IF;
  NEW.discipline := topic_row.discipline;
  NEW.subject := topic_row.subject;
  NEW.topic := topic_row.name;
  NEW.bncc_codes := topic_row.bncc_codes;
  NEW.matriz_codes := topic_row.matriz_enem_codes;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_question_curriculum_trigger
  BEFORE INSERT OR UPDATE OF curriculum_topic_id ON public.questions
  FOR EACH ROW EXECUTE FUNCTION public.sync_question_curriculum();

CREATE OR REPLACE FUNCTION public.sync_flashcard_curriculum()
RETURNS TRIGGER AS $$
DECLARE
  topic_row public.curriculum_topics%ROWTYPE;
BEGIN
  SELECT * INTO topic_row FROM public.curriculum_topics WHERE id = NEW.curriculum_topic_id;
  IF topic_row.id IS NULL THEN
    RAISE EXCEPTION 'curriculum_topic_id % não encontrado', NEW.curriculum_topic_id;
  END IF;
  NEW.discipline := topic_row.discipline;
  NEW.subject := topic_row.subject;
  NEW.topic := topic_row.name;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_flashcard_curriculum_trigger
  BEFORE INSERT OR UPDATE OF curriculum_topic_id ON public.flashcards
  FOR EACH ROW EXECUTE FUNCTION public.sync_flashcard_curriculum();
