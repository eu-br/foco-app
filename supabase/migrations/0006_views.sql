-- =====================================================================
-- Migration 0006 — Views e funções de progresso (v2)
-- =====================================================================
-- v2: mastery agora é calculado por curriculum_topic_id, não por
-- (subject, topic) string. Isso permite agregação até a raiz da árvore.
-- =====================================================================

-- ---------------------------------------------------------------------
-- VIEW: user_mastery_by_topic
-- ---------------------------------------------------------------------
-- Mastery por (user, curriculum_topic). Refresh diário ou após
-- sessões grandes via refresh_user_mastery().

CREATE MATERIALIZED VIEW public.user_mastery_by_topic AS
SELECT
  a.user_id,
  q.curriculum_topic_id,
  q.discipline,
  q.subject,
  q.topic,

  COUNT(*) AS attempts_count,

  AVG(CASE WHEN a.correct THEN 1.0 ELSE 0.0 END) AS accuracy,

  AVG(
    1.0 - ABS(COALESCE(a.confidence, 50)::numeric / 100.0
              - CASE WHEN a.correct THEN 1.0 ELSE 0.0 END)
  ) AS calibration,

  AVG(
    (CASE WHEN a.correct THEN 1.0 ELSE 0.0 END) *
    (CASE
      WHEN a.created_at > NOW() - INTERVAL '14 days' THEN 1.0
      WHEN a.created_at > NOW() - INTERVAL '30 days' THEN 0.7
      ELSE 0.4
    END)
  ) AS mastery_score,

  MAX(a.created_at) AS last_attempt_at

FROM public.attempts a
JOIN public.questions q ON q.id = a.question_id
GROUP BY a.user_id, q.curriculum_topic_id, q.discipline, q.subject, q.topic;

CREATE UNIQUE INDEX user_mastery_by_topic_pk_idx
  ON public.user_mastery_by_topic (user_id, curriculum_topic_id);

CREATE INDEX user_mastery_by_topic_discipline_idx
  ON public.user_mastery_by_topic (user_id, discipline);

-- ---------------------------------------------------------------------
-- VIEW: user_mastery_by_subject (agregada — alimenta dashboard)
-- ---------------------------------------------------------------------

CREATE MATERIALIZED VIEW public.user_mastery_by_subject AS
SELECT
  user_id,
  subject,
  COUNT(*) AS topics_count,
  SUM(attempts_count) AS total_attempts,
  AVG(accuracy) AS accuracy,
  AVG(mastery_score) AS mastery_score,
  MAX(last_attempt_at) AS last_attempt_at
FROM public.user_mastery_by_topic
GROUP BY user_id, subject;

CREATE UNIQUE INDEX user_mastery_by_subject_pk_idx
  ON public.user_mastery_by_subject (user_id, subject);

-- ---------------------------------------------------------------------
-- FUNÇÕES utilitárias
-- ---------------------------------------------------------------------

-- Refresh das views de mastery
CREATE OR REPLACE FUNCTION public.refresh_user_mastery()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.user_mastery_by_topic;
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.user_mastery_by_subject;
END;
$$ LANGUAGE plpgsql;

-- Caminho da raiz até um tópico (breadcrumb)
CREATE OR REPLACE FUNCTION public.get_topic_path(topic_id uuid)
RETURNS TABLE (
  id uuid,
  name text,
  slug text,
  depth int
) AS $$
WITH RECURSIVE path AS (
  SELECT t.id, t.parent_id, t.name, t.slug, t.depth, 0 AS level
  FROM public.curriculum_topics t WHERE t.id = topic_id
  UNION ALL
  SELECT t.id, t.parent_id, t.name, t.slug, t.depth, p.level + 1
  FROM public.curriculum_topics t
  JOIN path p ON p.parent_id = t.id
)
SELECT id, name, slug, depth FROM path ORDER BY level DESC;
$$ LANGUAGE sql STABLE;

-- Filhos diretos de um tópico
CREATE OR REPLACE FUNCTION public.get_topic_children(parent uuid)
RETURNS SETOF public.curriculum_topics AS $$
  SELECT * FROM public.curriculum_topics
  WHERE parent_id = parent AND status = 'published'
  ORDER BY sort_order, name;
$$ LANGUAGE sql STABLE;

-- Subárvore inteira a partir de um nó (todos os descendentes)
CREATE OR REPLACE FUNCTION public.get_topic_subtree(root uuid)
RETURNS TABLE (
  id uuid,
  parent_id uuid,
  name text,
  slug text,
  depth int,
  level_in_subtree int
) AS $$
WITH RECURSIVE subtree AS (
  SELECT t.id, t.parent_id, t.name, t.slug, t.depth, 0 AS level_in_subtree
  FROM public.curriculum_topics t WHERE t.id = root
  UNION ALL
  SELECT t.id, t.parent_id, t.name, t.slug, t.depth, s.level_in_subtree + 1
  FROM public.curriculum_topics t
  JOIN subtree s ON t.parent_id = s.id
  WHERE t.status = 'published'
)
SELECT id, parent_id, name, slug, depth, level_in_subtree
FROM subtree
ORDER BY depth, name;
$$ LANGUAGE sql STABLE;

COMMENT ON MATERIALIZED VIEW public.user_mastery_by_topic IS
  'Mastery do usuário por tópico curricular. Refresh diário.';
COMMENT ON FUNCTION public.get_topic_path IS
  'Retorna breadcrumb da raiz até o tópico (Matemática > Álgebra > Funções > Função afim)';
COMMENT ON FUNCTION public.get_topic_subtree IS
  'Retorna subárvore inteira (útil para listar tudo dentro de uma disciplina)';
