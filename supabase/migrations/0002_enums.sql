-- =====================================================================
-- Migration 0002 — Enums (versão expandida v2)
-- =====================================================================
-- v2: adiciona discipline_enum, school_year_enum, question_type_enum,
-- exam_type_enum. Mantém subject_enum como agregador ENEM.
-- =====================================================================

-- Áreas agregadas do ENEM (relatórios e telas que olham por área)
CREATE TYPE subject_enum AS ENUM (
  'matematica',
  'linguagens',
  'natureza',
  'humanas'
);

-- Disciplinas reais do ensino médio (granularidade que o aluno reconhece)
CREATE TYPE discipline_enum AS ENUM (
  'matematica',
  'fisica',
  'quimica',
  'biologia',
  'historia',
  'geografia',
  'filosofia',
  'sociologia',
  'lingua_portuguesa',
  'literatura',
  'redacao',
  'ingles',
  'espanhol',
  'arte',
  'educacao_fisica'
);

-- Série/ano
CREATE TYPE school_year_enum AS ENUM (
  'em_1',
  'em_2',
  'em_3',
  'em_transversal',
  'fund_2'
);

-- Formato da questão
CREATE TYPE question_type_enum AS ENUM (
  'multipla_escolha',
  'verdadeiro_falso',
  'discursiva_curta',
  'numerica',
  'essay',
  'somatoria'
);

-- Taxonomia de exames
CREATE TYPE exam_type_enum AS ENUM (
  'enem',
  'fuvest',
  'unicamp',
  'uerj',
  'ita',
  'ime',
  'puc',
  'unesp',
  'uem_uel',
  'enem_ppl',
  'simulado_foco',
  'prova_escolar',
  'olimpiada'
);

CREATE TYPE question_source_enum AS ENUM (
  'enem',
  'vestibular',
  'foco_original',
  'parceiro',
  'gerado_ia'
);

CREATE TYPE difficulty_enum AS ENUM (
  'facil',
  'medio',
  'dificil'
);

CREATE TYPE content_status_enum AS ENUM (
  'draft',
  'review',
  'published',
  'archived'
);

CREATE TYPE attempt_context_enum AS ENUM (
  'estudo',
  'simulado',
  'diagnostico',
  'revisao',
  'lista_dirigida'
);

CREATE TYPE srs_rating_enum AS ENUM (
  'errei',
  'dificil',
  'bom',
  'facil'
);

CREATE TYPE user_plan_enum AS ENUM (
  'free',
  'premium',
  'scholarship'
);

CREATE TYPE redacao_status_enum AS ENUM (
  'draft',
  'submitted',
  'graded',
  'failed'
);

CREATE TYPE flashcard_source_enum AS ENUM (
  'curado',
  'gerado_ia',
  'usuario'
);
