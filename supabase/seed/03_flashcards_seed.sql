-- =====================================================================
-- Seed 3 — 20 flashcards iniciais (Sprint 2)
-- =====================================================================
-- Curadoria: Profª. Helena
-- Cada card vinculado a um curriculum_topic_id (trigger preenche
-- discipline/subject/topic automaticamente).
-- =====================================================================

INSERT INTO public.flashcards (curriculum_topic_id, front, back, source, status)
VALUES

-- MATEMÁTICA -----------------------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.algebra.funcoes.afim'),
  'Qual é a forma geral da função afim?',
  'f(x) = ax + b, onde **a** é o coeficiente angular (inclinação) e **b** é o coeficiente linear (intercepto no eixo y).',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.algebra.funcoes.quadratica'),
  'Fórmula de Bhaskara',
  'x = (-b ± √Δ) / 2a, onde Δ = b² - 4ac.\n\nSe Δ > 0: duas raízes reais distintas.\nSe Δ = 0: uma raiz real (dupla).\nSe Δ < 0: nenhuma raiz real.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.geometria.espacial'),
  'Volume do cilindro',
  'V = π × r² × h\n\nÁrea da base (círculo) multiplicada pela altura.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.estatistica.probabilidade'),
  'Probabilidade de um evento',
  'P(A) = (casos favoráveis) / (casos possíveis)\n\nO resultado é sempre entre 0 e 1 (ou 0% e 100%).',
  'curado', 'published'
),

-- FÍSICA ---------------------------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica.mecanica.cinematica'),
  'Equação de Torricelli',
  'v² = v₀² + 2·a·Δs\n\nRelaciona velocidades sem depender do tempo.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica.mecanica.dinamica'),
  'Segunda Lei de Newton',
  'F = m × a\n\nA força resultante sobre um corpo é o produto da sua massa pela aceleração que ele adquire.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica.termologia'),
  'Equação fundamental da calorimetria',
  'Q = m × c × ΔT\n\nQ = quantidade de calor\nm = massa\nc = calor específico\nΔT = variação de temperatura',
  'curado', 'published'
),

-- QUÍMICA --------------------------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'quimica.atomistica'),
  'O que é número atômico (Z)?',
  'É o número de **prótons** no núcleo de um átomo. Identifica o elemento químico — todo átomo de carbono tem Z=6, todo oxigênio tem Z=8, e assim por diante.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'quimica.estequiometria'),
  'O que é mol?',
  'Unidade de quantidade de matéria. 1 mol = 6,022 × 10²³ partículas (Constante de Avogadro). Equivale, em gramas, à massa atômica/molecular da substância.',
  'curado', 'published'
),

-- BIOLOGIA -------------------------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'biologia.genetica'),
  'O que é um indivíduo heterozigoto?',
  'Indivíduo com **dois alelos diferentes** para um mesmo gene (ex.: Aa). O alelo dominante (A) se expressa fenotipicamente; o recessivo (a) é transmitido aos descendentes.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'biologia.ecologia'),
  'Diferença entre cadeia e teia alimentar',
  '**Cadeia alimentar:** sequência linear de "quem come quem" (produtor → herbívoro → carnívoro).\n\n**Teia alimentar:** rede de várias cadeias interligadas — mais realista, pois um organismo costuma se alimentar de várias espécies.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'biologia.citologia'),
  'O que é a fotossíntese (equação simplificada)?',
  '6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ + 6 O₂\n\nPlantas usam CO₂, água e luz solar para produzir glicose e liberar oxigênio.',
  'curado', 'published'
),

-- HISTÓRIA -------------------------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'historia.brasil_republica.vargas'),
  'Em que ano foi outorgada a Constituição do Estado Novo?',
  '**1937** — instaurando o regime ditatorial de Getúlio Vargas, que vigorou até 1945. Conhecida como "Polaca" por inspiração na constituição autoritária polonesa.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'historia.brasil_republica.militar'),
  'Que documento marcou o auge da repressão durante o regime militar brasileiro?',
  'O **AI-5** (Ato Institucional nº 5), decretado em 13 de dezembro de 1968. Suspendeu garantias constitucionais, fechou o Congresso e instaurou a censura. Vigorou até 1978.',
  'curado', 'published'
),

-- GEOGRAFIA ------------------------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'geografia.brasil'),
  'Quais são as cinco regiões do Brasil definidas pelo IBGE?',
  'Norte, Nordeste, Centro-Oeste, Sudeste e Sul.\n\nDivisão oficial desde 1969, baseada em critérios físicos, sociais e econômicos.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'geografia.fisica'),
  'O que diferencia clima de tempo?',
  '**Tempo:** condições atmosféricas momentâneas (chuva, sol, temperatura agora).\n\n**Clima:** padrão médio dessas condições ao longo de pelo menos 30 anos numa região.',
  'curado', 'published'
),

-- LÍNGUA PORTUGUESA / LITERATURA --------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'lingua_portuguesa.funcoes'),
  'O que caracteriza a função poética da linguagem?',
  'Ênfase na **própria mensagem**, em sua forma. Manifesta-se via metáforas, paradoxos, ritmo, rima e elaboração estética. Não se restringe à poesia — aparece em propagandas, slogans, etc.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'literatura.modernismo'),
  'Quais foram as três fases do Modernismo brasileiro?',
  '**1ª fase (1922-1930):** ruptura, vanguardas, antropofagia. Oswald e Mário de Andrade.\n\n**2ª fase (1930-1945):** romance regionalista. Graciliano Ramos, Jorge Amado.\n\n**3ª fase (1945-1980):** geração de 45 e pós. Clarice Lispector, Guimarães Rosa, João Cabral.',
  'curado', 'published'
),

-- FILOSOFIA / SOCIOLOGIA -----------------------------------------------
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'filosofia.iluminismo'),
  'O que é o "Sapere aude" de Kant?',
  '"Ouse saber!" — frase que sintetiza o Iluminismo no texto "Resposta à pergunta: O que é o Esclarecimento?" (1784). Convite ao uso autônomo da razão, sem tutela religiosa ou tradicional.',
  'curado', 'published'
),
(
  (SELECT id FROM public.curriculum_topics WHERE slug = 'sociologia.classicos'),
  'Quais são as três dimensões da estratificação social segundo Max Weber?',
  '**Classe** (econômica), **Status** (prestígio social) e **Poder** (capacidade política). Diferente de Marx, que enfatiza apenas a dimensão econômica/de classe.',
  'curado', 'published'
);

-- =====================================================================
-- Verificação
-- =====================================================================
-- SELECT discipline, COUNT(*) FROM public.flashcards
-- WHERE status = 'published' GROUP BY discipline ORDER BY discipline;
