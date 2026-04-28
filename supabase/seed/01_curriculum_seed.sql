-- =====================================================================
-- Seed 1 — Árvore curricular BNCC do ensino médio
-- =====================================================================
-- Curadoria: Profª. Helena
-- Estrutura: 3 níveis principais
--   Nível 0: Disciplina (raiz, ex: "Matemática")
--   Nível 1: Grande área (ex: "Álgebra", "Geometria")
--   Nível 2: Tópico (ex: "Funções", "Geometria espacial")
--   Nível 3: Subtópico (ex: "Função afim", "Volumes")
--
-- Códigos BNCC seguem padrão oficial: EM13[disciplina][número]
-- Detalhes: http://basenacionalcomum.mec.gov.br/abase/
--
-- Esta primeira versão cobre as disciplinas principais do ENEM com
-- a hierarquia mais usada. Subtópicos (nível 3) ficam para Sprint 2.
-- =====================================================================

-- Helper: vamos usar slugs como identificadores estáveis durante o seed
-- e referenciar parents via slug. Em produção, geramos UUIDs nos triggers.

-- ---------------------------------------------------------------------
-- MATEMÁTICA
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics
(slug, name, short_name, discipline, subject, school_years, depth, sort_order, status)
VALUES
('matematica', 'Matemática', 'Matemática', 'matematica', 'matematica',
 ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 1, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica'),
  v.name, 'matematica'::discipline_enum, 'matematica'::subject_enum,
  v.years::school_year_enum[], 1, v.ord, 'published'::content_status_enum,
  v.bncc::text[]
FROM (VALUES
  ('matematica.aritmetica',   'Aritmética e Conjuntos Numéricos',   ARRAY['em_1'],         1, ARRAY['EM13MAT103']),
  ('matematica.algebra',      'Álgebra',                            ARRAY['em_1','em_2'],  2, ARRAY['EM13MAT302','EM13MAT401']),
  ('matematica.geometria',    'Geometria',                          ARRAY['em_1','em_2','em_3'], 3, ARRAY['EM13MAT201','EM13MAT202']),
  ('matematica.estatistica',  'Estatística e Probabilidade',        ARRAY['em_2','em_3'],  4, ARRAY['EM13MAT102','EM13MAT311']),
  ('matematica.financeira',   'Matemática Financeira',              ARRAY['em_2','em_3'],  5, ARRAY['EM13MAT203'])
) v(slug, name, years, ord, bncc);

-- Subtópicos de Álgebra
INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.algebra'),
  v.name, 'matematica', 'matematica',
  v.years::school_year_enum[], 2, v.ord, 'published',
  v.bncc::text[]
FROM (VALUES
  ('matematica.algebra.funcoes',     'Funções',                ARRAY['em_1','em_2'], 1, ARRAY['EM13MAT302']),
  ('matematica.algebra.equacoes',    'Equações e Inequações',  ARRAY['em_1'],         2, ARRAY['EM13MAT302']),
  ('matematica.algebra.matrizes',    'Matrizes e Determinantes', ARRAY['em_2'],       3, ARRAY['EM13MAT403']),
  ('matematica.algebra.progressoes', 'Sequências e Progressões', ARRAY['em_2'],       4, ARRAY['EM13MAT401'])
) v(slug, name, years, ord, bncc);

-- Subtópicos de Funções (3º nível)
INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status,
 bncc_codes, prerequisite_ids)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.algebra.funcoes'),
  v.name, 'matematica', 'matematica',
  v.years::school_year_enum[], 3, v.ord, 'published',
  v.bncc::text[],
  v.prereqs
FROM (VALUES
  ('matematica.algebra.funcoes.afim',        'Função afim',        ARRAY['em_1'], 1, ARRAY['EM13MAT302'], ARRAY[]::uuid[]),
  ('matematica.algebra.funcoes.quadratica',  'Função quadrática',  ARRAY['em_1'], 2, ARRAY['EM13MAT302'], ARRAY[]::uuid[]),
  ('matematica.algebra.funcoes.exponencial', 'Função exponencial', ARRAY['em_2'], 3, ARRAY['EM13MAT304'], ARRAY[]::uuid[]),
  ('matematica.algebra.funcoes.logaritmica', 'Função logarítmica', ARRAY['em_2'], 4, ARRAY['EM13MAT304'], ARRAY[]::uuid[]),
  ('matematica.algebra.funcoes.trigonometrica', 'Funções trigonométricas', ARRAY['em_2'], 5, ARRAY['EM13MAT306'], ARRAY[]::uuid[])
) v(slug, name, years, ord, bncc, prereqs);

-- Subtópicos de Geometria
INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.geometria'),
  v.name, 'matematica', 'matematica',
  v.years::school_year_enum[], 2, v.ord, 'published',
  v.bncc::text[]
FROM (VALUES
  ('matematica.geometria.plana',    'Geometria plana',     ARRAY['em_1','em_2'], 1, ARRAY['EM13MAT201']),
  ('matematica.geometria.espacial', 'Geometria espacial',  ARRAY['em_2','em_3'], 2, ARRAY['EM13MAT202']),
  ('matematica.geometria.analitica','Geometria analítica', ARRAY['em_3'],         3, ARRAY['EM13MAT505']),
  ('matematica.geometria.trigonometria','Trigonometria',   ARRAY['em_2'],         4, ARRAY['EM13MAT306'])
) v(slug, name, years, ord, bncc);

-- Subtópicos de Estatística
INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.estatistica'),
  v.name, 'matematica', 'matematica',
  v.years::school_year_enum[], 2, v.ord, 'published',
  v.bncc::text[]
FROM (VALUES
  ('matematica.estatistica.descritiva',  'Estatística descritiva',  ARRAY['em_2'],         1, ARRAY['EM13MAT102']),
  ('matematica.estatistica.probabilidade','Probabilidade',          ARRAY['em_2','em_3'],  2, ARRAY['EM13MAT311']),
  ('matematica.estatistica.combinatoria', 'Análise combinatória',   ARRAY['em_2','em_3'],  3, ARRAY['EM13MAT310'])
) v(slug, name, years, ord, bncc);

-- ---------------------------------------------------------------------
-- FÍSICA
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES ('fisica', 'Física', 'fisica', 'natureza',
        ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 2, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica'),
  v.name, 'fisica', 'natureza',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('fisica.mecanica',       'Mecânica',                ARRAY['em_1'],        1, ARRAY['EM13CNT102','EM13CNT202']),
  ('fisica.termologia',     'Termologia',              ARRAY['em_2'],        2, ARRAY['EM13CNT104']),
  ('fisica.optica',         'Óptica',                  ARRAY['em_2'],        3, ARRAY['EM13CNT203']),
  ('fisica.ondulatoria',    'Ondulatória',             ARRAY['em_2'],        4, ARRAY['EM13CNT203']),
  ('fisica.eletromagnetismo','Eletromagnetismo',       ARRAY['em_3'],        5, ARRAY['EM13CNT303']),
  ('fisica.moderna',        'Física moderna',          ARRAY['em_3'],        6, ARRAY['EM13CNT302'])
) v(slug, name, years, ord, bncc);

-- Subtópicos de Mecânica
INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica.mecanica'),
  v.name, 'fisica', 'natureza',
  v.years::school_year_enum[], 2, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('fisica.mecanica.cinematica',  'Cinemática',           ARRAY['em_1'], 1, ARRAY['EM13CNT102']),
  ('fisica.mecanica.dinamica',    'Dinâmica',             ARRAY['em_1'], 2, ARRAY['EM13CNT102']),
  ('fisica.mecanica.energia',     'Trabalho e energia',   ARRAY['em_1'], 3, ARRAY['EM13CNT102']),
  ('fisica.mecanica.estatica',    'Estática',             ARRAY['em_1'], 4, ARRAY['EM13CNT202']),
  ('fisica.mecanica.hidrostatica','Hidrostática',         ARRAY['em_1'], 5, ARRAY['EM13CNT202'])
) v(slug, name, years, ord, bncc);

-- ---------------------------------------------------------------------
-- QUÍMICA
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES ('quimica', 'Química', 'quimica', 'natureza',
        ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 3, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'quimica'),
  v.name, 'quimica', 'natureza',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('quimica.atomistica',      'Atomística e tabela periódica', ARRAY['em_1'], 1, ARRAY['EM13CNT207']),
  ('quimica.ligacoes',        'Ligações químicas',             ARRAY['em_1'], 2, ARRAY['EM13CNT207']),
  ('quimica.estequiometria',  'Estequiometria',                ARRAY['em_1','em_2'], 3, ARRAY['EM13CNT104']),
  ('quimica.solucoes',        'Soluções',                      ARRAY['em_2'], 4, ARRAY['EM13CNT104']),
  ('quimica.termoquimica',    'Termoquímica',                  ARRAY['em_2'], 5, ARRAY['EM13CNT104']),
  ('quimica.cinetica',        'Cinética química e equilíbrio', ARRAY['em_2'], 6, ARRAY['EM13CNT104']),
  ('quimica.eletroquimica',   'Eletroquímica',                 ARRAY['em_3'], 7, ARRAY['EM13CNT303']),
  ('quimica.organica',        'Química orgânica',              ARRAY['em_3'], 8, ARRAY['EM13CNT207'])
) v(slug, name, years, ord, bncc);

-- ---------------------------------------------------------------------
-- BIOLOGIA
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES ('biologia', 'Biologia', 'biologia', 'natureza',
        ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 4, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'biologia'),
  v.name, 'biologia', 'natureza',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('biologia.citologia',  'Citologia',                ARRAY['em_1'], 1, ARRAY['EM13CNT201']),
  ('biologia.genetica',   'Genética',                 ARRAY['em_2'], 2, ARRAY['EM13CNT204']),
  ('biologia.evolucao',   'Evolução',                 ARRAY['em_2'], 3, ARRAY['EM13CNT201']),
  ('biologia.ecologia',   'Ecologia',                 ARRAY['em_3'], 4, ARRAY['EM13CNT206']),
  ('biologia.fisiologia', 'Fisiologia humana',        ARRAY['em_2'], 5, ARRAY['EM13CNT201']),
  ('biologia.botanica',   'Botânica',                 ARRAY['em_2'], 6, ARRAY['EM13CNT201']),
  ('biologia.zoologia',   'Zoologia',                 ARRAY['em_2'], 7, ARRAY['EM13CNT201']),
  ('biologia.microbiologia','Microbiologia e imunologia', ARRAY['em_3'], 8, ARRAY['EM13CNT205'])
) v(slug, name, years, ord, bncc);

-- ---------------------------------------------------------------------
-- HISTÓRIA
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES ('historia', 'História', 'historia', 'humanas',
        ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 5, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'historia'),
  v.name, 'historia', 'humanas',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('historia.antiga',           'História antiga',              ARRAY['em_1'], 1, ARRAY['EM13CHS101']),
  ('historia.medieval',         'História medieval',            ARRAY['em_1'], 2, ARRAY['EM13CHS101']),
  ('historia.moderna',          'Idade moderna',                ARRAY['em_1','em_2'], 3, ARRAY['EM13CHS103']),
  ('historia.contemporanea',    'Idade contemporânea',          ARRAY['em_2','em_3'], 4, ARRAY['EM13CHS104']),
  ('historia.brasil_colonia',   'Brasil colônia',               ARRAY['em_2'], 5, ARRAY['EM13CHS104']),
  ('historia.brasil_imperio',   'Brasil império',               ARRAY['em_2'], 6, ARRAY['EM13CHS104']),
  ('historia.brasil_republica', 'Brasil república',             ARRAY['em_3'], 7, ARRAY['EM13CHS104']),
  ('historia.seculo_xx',        'Século XX e mundo atual',      ARRAY['em_3'], 8, ARRAY['EM13CHS104'])
) v(slug, name, years, ord, bncc);

-- Subtópicos de Brasil República
INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'historia.brasil_republica'),
  v.name, 'historia', 'humanas',
  v.years::school_year_enum[], 2, v.ord, 'published'
FROM (VALUES
  ('historia.brasil_republica.velha',     'República Velha',           ARRAY['em_3'], 1),
  ('historia.brasil_republica.vargas',    'Era Vargas',                ARRAY['em_3'], 2),
  ('historia.brasil_republica.democratica','República Democrática (45-64)', ARRAY['em_3'], 3),
  ('historia.brasil_republica.militar',   'Regime militar (64-85)',    ARRAY['em_3'], 4),
  ('historia.brasil_republica.nova',      'Nova República',            ARRAY['em_3'], 5)
) v(slug, name, years, ord);

-- ---------------------------------------------------------------------
-- GEOGRAFIA
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES ('geografia', 'Geografia', 'geografia', 'humanas',
        ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 6, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'geografia'),
  v.name, 'geografia', 'humanas',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('geografia.cartografia',     'Cartografia',                 ARRAY['em_1'], 1, ARRAY['EM13CHS204']),
  ('geografia.fisica',          'Geografia física',            ARRAY['em_1','em_2'], 2, ARRAY['EM13CHS301']),
  ('geografia.populacao',       'População e demografia',      ARRAY['em_2'], 3, ARRAY['EM13CHS204']),
  ('geografia.urbanizacao',     'Urbanização',                 ARRAY['em_2'], 4, ARRAY['EM13CHS204']),
  ('geografia.economica',       'Geografia econômica',         ARRAY['em_3'], 5, ARRAY['EM13CHS302']),
  ('geografia.geopolitica',     'Geopolítica mundial',         ARRAY['em_3'], 6, ARRAY['EM13CHS305']),
  ('geografia.brasil',          'Geografia do Brasil',         ARRAY['em_2','em_3'], 7, ARRAY['EM13CHS304'])
) v(slug, name, years, ord, bncc);

-- ---------------------------------------------------------------------
-- LÍNGUA PORTUGUESA + LITERATURA + REDAÇÃO (agregadas em "linguagens")
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES
('lingua_portuguesa', 'Língua Portuguesa', 'lingua_portuguesa', 'linguagens',
 ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 7, 'published'),
('literatura', 'Literatura', 'literatura', 'linguagens',
 ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 8, 'published'),
('redacao', 'Redação', 'redacao', 'linguagens',
 ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 9, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'lingua_portuguesa'),
  v.name, 'lingua_portuguesa', 'linguagens',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('lingua_portuguesa.gramatica',      'Gramática',                ARRAY['em_1','em_2'], 1, ARRAY['EM13LP07']),
  ('lingua_portuguesa.interpretacao',  'Interpretação de texto',   ARRAY['em_1','em_2','em_3'], 2, ARRAY['EM13LP01']),
  ('lingua_portuguesa.funcoes',        'Funções da linguagem',     ARRAY['em_1'],         3, ARRAY['EM13LP02']),
  ('lingua_portuguesa.figuras',        'Figuras de linguagem',     ARRAY['em_2'],         4, ARRAY['EM13LP01']),
  ('lingua_portuguesa.variacao',       'Variação linguística',     ARRAY['em_1'],         5, ARRAY['EM13LP10'])
) v(slug, name, years, ord, bncc);

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'literatura'),
  v.name, 'literatura', 'linguagens',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('literatura.trovadorismo',  'Trovadorismo',          ARRAY['em_1'], 1, ARRAY['EM13LP46']),
  ('literatura.barroco',       'Barroco',               ARRAY['em_1'], 2, ARRAY['EM13LP46']),
  ('literatura.arcadismo',     'Arcadismo',             ARRAY['em_1'], 3, ARRAY['EM13LP46']),
  ('literatura.romantismo',    'Romantismo',            ARRAY['em_2'], 4, ARRAY['EM13LP46']),
  ('literatura.realismo',      'Realismo e Naturalismo',ARRAY['em_2'], 5, ARRAY['EM13LP46']),
  ('literatura.modernismo',    'Modernismo brasileiro', ARRAY['em_3'], 6, ARRAY['EM13LP46']),
  ('literatura.contemporaneo', 'Literatura contemporânea', ARRAY['em_3'], 7, ARRAY['EM13LP46'])
) v(slug, name, years, ord, bncc);

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status, bncc_codes)
SELECT
  v.slug,
  (SELECT id FROM public.curriculum_topics WHERE slug = 'redacao'),
  v.name, 'redacao', 'linguagens',
  v.years::school_year_enum[], 1, v.ord, 'published', v.bncc::text[]
FROM (VALUES
  ('redacao.dissertativo_argumentativo', 'Dissertativo-argumentativo (ENEM)', ARRAY['em_3'], 1, ARRAY['EM13LP12']),
  ('redacao.competencias_enem', 'Competências do ENEM', ARRAY['em_3'], 2, ARRAY['EM13LP12']),
  ('redacao.repertorio',        'Repertório sociocultural', ARRAY['em_3'], 3, ARRAY['EM13LP04']),
  ('redacao.estrutura',         'Estrutura argumentativa', ARRAY['em_3'], 4, ARRAY['EM13LP12']),
  ('redacao.coesao_coerencia',  'Coesão e coerência',     ARRAY['em_3'], 5, ARRAY['EM13LP07'])
) v(slug, name, years, ord, bncc);

-- ---------------------------------------------------------------------
-- FILOSOFIA + SOCIOLOGIA (humanas)
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES
('filosofia', 'Filosofia', 'filosofia', 'humanas',
 ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 10, 'published'),
('sociologia', 'Sociologia', 'sociologia', 'humanas',
 ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 11, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status)
SELECT v.slug, (SELECT id FROM public.curriculum_topics WHERE slug = 'filosofia'),
       v.name, 'filosofia', 'humanas',
       v.years::school_year_enum[], 1, v.ord, 'published'
FROM (VALUES
  ('filosofia.antiga',        'Filosofia antiga',         ARRAY['em_1'], 1),
  ('filosofia.medieval',      'Filosofia medieval',       ARRAY['em_1'], 2),
  ('filosofia.moderna',       'Filosofia moderna',        ARRAY['em_2'], 3),
  ('filosofia.iluminismo',    'Iluminismo',               ARRAY['em_2'], 4),
  ('filosofia.contemporanea', 'Filosofia contemporânea',  ARRAY['em_3'], 5),
  ('filosofia.etica',         'Ética e moral',            ARRAY['em_2'], 6),
  ('filosofia.politica',      'Filosofia política',       ARRAY['em_3'], 7)
) v(slug, name, years, ord);

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status)
SELECT v.slug, (SELECT id FROM public.curriculum_topics WHERE slug = 'sociologia'),
       v.name, 'sociologia', 'humanas',
       v.years::school_year_enum[], 1, v.ord, 'published'
FROM (VALUES
  ('sociologia.classicos',         'Pensadores clássicos (Marx, Weber, Durkheim)', ARRAY['em_2'], 1),
  ('sociologia.cultura',           'Cultura e identidade',                          ARRAY['em_1'], 2),
  ('sociologia.estratificacao',    'Estratificação e desigualdade',                ARRAY['em_2','em_3'], 3),
  ('sociologia.trabalho',          'Sociologia do trabalho',                       ARRAY['em_3'], 4),
  ('sociologia.movimentos',        'Movimentos sociais',                           ARRAY['em_3'], 5),
  ('sociologia.contemporanea',     'Sociologia contemporânea',                     ARRAY['em_3'], 6)
) v(slug, name, years, ord);

-- ---------------------------------------------------------------------
-- LÍNGUAS ESTRANGEIRAS
-- ---------------------------------------------------------------------

INSERT INTO public.curriculum_topics (slug, name, discipline, subject, school_years, depth, sort_order, status)
VALUES
('ingles',   'Inglês',   'ingles',   'linguagens', ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 12, 'published'),
('espanhol', 'Espanhol', 'espanhol', 'linguagens', ARRAY['em_1','em_2','em_3']::school_year_enum[], 0, 13, 'published');

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status)
SELECT v.slug, (SELECT id FROM public.curriculum_topics WHERE slug = 'ingles'),
       v.name, 'ingles', 'linguagens',
       v.years::school_year_enum[], 1, v.ord, 'published'
FROM (VALUES
  ('ingles.compreensao',  'Compreensão de texto',    ARRAY['em_1','em_2','em_3'], 1),
  ('ingles.gramatica',    'Estruturas gramaticais',  ARRAY['em_1','em_2'],         2),
  ('ingles.vocabulario',  'Vocabulário e idioms',    ARRAY['em_1','em_2','em_3'], 3),
  ('ingles.cognatos',     'Cognatos e falsos cognatos', ARRAY['em_1'],             4)
) v(slug, name, years, ord);

INSERT INTO public.curriculum_topics
(slug, parent_id, name, discipline, subject, school_years, depth, sort_order, status)
SELECT v.slug, (SELECT id FROM public.curriculum_topics WHERE slug = 'espanhol'),
       v.name, 'espanhol', 'linguagens',
       v.years::school_year_enum[], 1, v.ord, 'published'
FROM (VALUES
  ('espanhol.compreensao',  'Comprensión lectora',     ARRAY['em_1','em_2','em_3'], 1),
  ('espanhol.gramatica',    'Estructuras gramaticales',ARRAY['em_1','em_2'],         2),
  ('espanhol.vocabulario',  'Vocabulario',             ARRAY['em_1','em_2'],         3),
  ('espanhol.heterossemantic','Heterosemánticos',      ARRAY['em_1'],                4)
) v(slug, name, years, ord);

-- =====================================================================
-- Verificação: deve retornar mais de 100 nós
-- =====================================================================
-- SELECT discipline, COUNT(*) FROM public.curriculum_topics GROUP BY discipline ORDER BY discipline;
-- SELECT depth, COUNT(*) FROM public.curriculum_topics GROUP BY depth ORDER BY depth;
