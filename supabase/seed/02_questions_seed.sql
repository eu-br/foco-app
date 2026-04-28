-- =====================================================================
-- Seed 2 — 20 questões iniciais (v2)
-- =====================================================================
-- Cada questão referencia curriculum_topic_id (slug) e o trigger
-- sync_question_curriculum preenche discipline/subject/topic/codes
-- automaticamente.
-- =====================================================================

-- Helper macro: pegar UUID do tópico pelo slug
-- Uso: (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.geometria.espacial')

-- ---------------------------------------------------------------------
-- MATEMÁTICA (5 questões)
-- ---------------------------------------------------------------------

INSERT INTO public.questions (
  external_id, question_type, source, curriculum_topic_id,
  exam_styles, difficulty, school_years,
  statement, alternatives, explanation, distractor_notes, status
) VALUES
(
  'foco-mat-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.geometria.espacial'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_2','em_3']::school_year_enum[],
  'Uma caixa em forma de paralelepípedo retangular tem dimensões internas de 4 cm de comprimento, 3 cm de largura e 3 cm de altura. Qual é o volume máximo, em cm³, de líquido que essa caixa pode conter?',
  '[
    {"l":"A","t":"12 cm³","correct":false},
    {"l":"B","t":"24 cm³","correct":false},
    {"l":"C","t":"36 cm³","correct":true},
    {"l":"D","t":"48 cm³","correct":false},
    {"l":"E","t":"72 cm³","correct":false}
  ]'::jsonb,
  'O volume de um paralelepípedo retangular é V = c × l × h. Aplicando: V = 4 × 3 × 3 = 36 cm³.',
  '{"A":"Confundiu volume com perímetro.","B":"Calculou área de uma face.","D":"Erro de leitura nas dimensões.","E":"Dobrou o resultado."}'::jsonb,
  'published'
),
(
  'foco-mat-002', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.algebra.funcoes.afim'),
  ARRAY['enem','prova_escolar']::exam_type_enum[], 'facil', ARRAY['em_1']::school_year_enum[],
  'Uma corrida de aplicativo cobra uma taxa fixa de R$ 5,00 mais R$ 2,50 por quilômetro rodado. Qual é o valor pago por uma corrida de 8 km?',
  '[{"l":"A","t":"R$ 20,00","correct":false},{"l":"B","t":"R$ 22,50","correct":false},{"l":"C","t":"R$ 25,00","correct":true},{"l":"D","t":"R$ 27,50","correct":false},{"l":"E","t":"R$ 30,00","correct":false}]'::jsonb,
  'A função é f(x) = 5 + 2,50x. Para x = 8: f(8) = 5 + 20 = R$ 25,00.',
  '{"A":"Esqueceu a taxa fixa.","B":"Erro de soma.","D":"Adicionou taxa duas vezes.","E":"Usou taxa de R$ 3,00/km."}'::jsonb,
  'published'
),
(
  'foco-mat-003', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.estatistica.descritiva'),
  ARRAY['enem','prova_escolar']::exam_type_enum[], 'facil', ARRAY['em_2']::school_year_enum[],
  'Um aluno tirou as seguintes notas em quatro provas: 6, 7, 8 e 9. Qual é a média aritmética dessas notas?',
  '[{"l":"A","t":"6,5","correct":false},{"l":"B","t":"7,0","correct":false},{"l":"C","t":"7,5","correct":true},{"l":"D","t":"8,0","correct":false},{"l":"E","t":"8,5","correct":false}]'::jsonb,
  'Média = (6 + 7 + 8 + 9) / 4 = 30 / 4 = 7,5.',
  '{"A":"Dividiu por 5.","B":"Considerou só 3 notas.","D":"Confundiu mediana com média.","E":"Soma errada."}'::jsonb,
  'published'
),
(
  'foco-mat-004', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.financeira'),
  ARRAY['enem','fuvest']::exam_type_enum[], 'medio', ARRAY['em_2','em_3']::school_year_enum[],
  'O preço de um produto sofreu dois aumentos consecutivos: 10% e depois 20%. Qual foi o aumento percentual total?',
  '[{"l":"A","t":"15%","correct":false},{"l":"B","t":"30%","correct":false},{"l":"C","t":"32%","correct":true},{"l":"D","t":"35%","correct":false},{"l":"E","t":"200%","correct":false}]'::jsonb,
  'Aumentos não somam. Fatores: 1,10 × 1,20 = 1,32 → 32%.',
  '{"A":"Média aritmética.","B":"Somou aumentos.","D":"Aproximação errada.","E":"Multiplicou percentuais ignorando base."}'::jsonb,
  'published'
),
(
  'foco-mat-005', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'matematica.estatistica.probabilidade'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_2','em_3']::school_year_enum[],
  'Em uma urna há 3 bolas vermelhas, 5 azuis e 2 verdes. Retirando-se uma bola ao acaso, qual a probabilidade de ela ser azul?',
  '[{"l":"A","t":"1/10","correct":false},{"l":"B","t":"1/5","correct":false},{"l":"C","t":"3/10","correct":false},{"l":"D","t":"1/2","correct":true},{"l":"E","t":"5/8","correct":false}]'::jsonb,
  'Total: 3+5+2=10. Azuis: 5. P = 5/10 = 1/2.',
  '{"A":"Usou número de cores no denominador.","B":"Inverteu numerador/denominador.","C":"Contou bolas vermelhas.","E":"Excluiu verdes do total."}'::jsonb,
  'published'
);

-- ---------------------------------------------------------------------
-- LINGUAGENS (5 questões)
-- ---------------------------------------------------------------------

INSERT INTO public.questions (
  external_id, question_type, source, curriculum_topic_id,
  exam_styles, difficulty, school_years,
  statement, alternatives, explanation, distractor_notes, status
) VALUES
(
  'foco-ling-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'lingua_portuguesa.funcoes'),
  ARRAY['enem']::exam_type_enum[], 'facil', ARRAY['em_1']::school_year_enum[],
  'No verso "O amor é fogo que arde sem se ver", de Camões, predomina qual função da linguagem?',
  '[{"l":"A","t":"Referencial","correct":false},{"l":"B","t":"Emotiva","correct":false},{"l":"C","t":"Conativa","correct":false},{"l":"D","t":"Poética","correct":true},{"l":"E","t":"Metalinguística","correct":false}]'::jsonb,
  'A função poética se manifesta quando há ênfase na própria mensagem — uso de metáforas, paradoxos e elaboração estética.',
  '{"A":"Referencial trata de fatos objetivos.","B":"Emotiva expressa sentimentos do emissor.","C":"Conativa busca persuadir o receptor.","E":"Metalinguagem é a língua falando sobre si mesma."}'::jsonb,
  'published'
),
(
  'foco-ling-002', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'lingua_portuguesa.interpretacao'),
  ARRAY['enem','fuvest']::exam_type_enum[], 'medio', ARRAY['em_2','em_3']::school_year_enum[],
  'Na frase "A leitura amplia o horizonte e forma cidadãos críticos", a oração principal expressa:',
  '[{"l":"A","t":"Uma narração de evento.","correct":false},{"l":"B","t":"Uma descrição de cenário.","correct":false},{"l":"C","t":"Uma tese argumentativa.","correct":true},{"l":"D","t":"Uma instrução prescritiva.","correct":false},{"l":"E","t":"Uma exposição neutra.","correct":false}]'::jsonb,
  'A frase apresenta afirmação valorativa — característica de tese argumentativa.',
  '{"A":"Não há sequência temporal.","B":"Não descreve cenário.","D":"Não há imperativo.","E":"A frase é claramente valorativa."}'::jsonb,
  'published'
),
(
  'foco-ling-003', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'lingua_portuguesa.variacao'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_1']::school_year_enum[],
  'Considere a frase: "Nóis vai chegar atrasado mais a gente avisa." Qual variante linguística predomina?',
  '[{"l":"A","t":"Norma culta escrita.","correct":false},{"l":"B","t":"Linguagem técnica.","correct":false},{"l":"C","t":"Coloquial popular.","correct":true},{"l":"D","t":"Variante regional formal.","correct":false},{"l":"E","t":"Linguagem literária.","correct":false}]'::jsonb,
  'Marcas de variante coloquial popular: concordância simplificada e ortografia da fala.',
  '{"A":"Norma culta exigiria \"nós vamos\" e \"mas\".","B":"Não há termos técnicos.","D":"Não há marcadores regionais.","E":"Não há elaboração estética."}'::jsonb,
  'published'
),
(
  'foco-ling-004', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'literatura.modernismo'),
  ARRAY['enem','fuvest']::exam_type_enum[], 'dificil', ARRAY['em_3']::school_year_enum[],
  'A Semana de Arte Moderna de 1922 marcou o início do Modernismo no Brasil. Uma das principais propostas do movimento foi:',
  '[{"l":"A","t":"Resgatar a métrica do Parnasianismo.","correct":false},{"l":"B","t":"Imitar modelos europeus românticos.","correct":false},{"l":"C","t":"Romper com tradições formais e valorizar a cultura brasileira.","correct":true},{"l":"D","t":"Defender o regionalismo nordestino exclusivamente.","correct":false},{"l":"E","t":"Adotar realismo descritivo do século XIX.","correct":false}]'::jsonb,
  'Modernismo de 22 propôs ruptura com tradições anteriores e valorização da cultura brasileira.',
  '{"A":"Oposto: rompeu com métrica rígida.","B":"Absorveu vanguardas com viés crítico (antropofagia).","D":"Regionalismo é da 2ª fase (1930+).","E":"Realismo é do século anterior."}'::jsonb,
  'published'
),
(
  'foco-ling-005', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'ingles.compreensao'),
  ARRAY['enem']::exam_type_enum[], 'facil', ARRAY['em_2','em_3']::school_year_enum[],
  'Read the sentence: "Despite the rain, the event was a great success." What does the connector "Despite" express?',
  '[{"l":"A","t":"Cause.","correct":false},{"l":"B","t":"Consequence.","correct":false},{"l":"C","t":"Concession.","correct":true},{"l":"D","t":"Time.","correct":false},{"l":"E","t":"Comparison.","correct":false}]'::jsonb,
  '"Despite" introduz concessão — admite circunstância contrária ao resultado esperado. Equivale a "apesar de".',
  '{"A":"Causa = \"because of\".","B":"Consequência = \"therefore\".","D":"Tempo = \"during\".","E":"Comparação = \"like\"."}'::jsonb,
  'published'
);

-- ---------------------------------------------------------------------
-- CIÊNCIAS DA NATUREZA (5 questões)
-- ---------------------------------------------------------------------

INSERT INTO public.questions (
  external_id, question_type, source, curriculum_topic_id,
  exam_styles, difficulty, school_years,
  statement, alternatives, explanation, distractor_notes, status
) VALUES
(
  'foco-bio-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'biologia.ecologia'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_3']::school_year_enum[],
  'Em um ecossistema, organismos que decompõem matéria orgânica e devolvem nutrientes ao solo são classificados como:',
  '[{"l":"A","t":"Produtores.","correct":false},{"l":"B","t":"Consumidores primários.","correct":false},{"l":"C","t":"Consumidores secundários.","correct":false},{"l":"D","t":"Decompositores.","correct":true},{"l":"E","t":"Predadores de topo.","correct":false}]'::jsonb,
  'Decompositores (fungos e bactérias) degradam matéria orgânica morta e a transformam em compostos inorgânicos absorvíveis pelos produtores.',
  '{"A":"Produtores fazem fotossíntese.","B":"Primários se alimentam de produtores.","C":"Secundários se alimentam de outros consumidores.","E":"Predadores de topo não decompõem."}'::jsonb,
  'published'
),
(
  'foco-bio-002', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'biologia.genetica'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_2']::school_year_enum[],
  'Um indivíduo que apresenta dois alelos diferentes para um mesmo gene (ex: Aa) é chamado de:',
  '[{"l":"A","t":"Homozigoto dominante.","correct":false},{"l":"B","t":"Homozigoto recessivo.","correct":false},{"l":"C","t":"Heterozigoto.","correct":true},{"l":"D","t":"Hemizigoto.","correct":false},{"l":"E","t":"Monozigoto.","correct":false}]'::jsonb,
  'Heterozigoto: indivíduo com alelos distintos. O dominante (A) se expressa, o recessivo (a) é transmitido.',
  '{"A":"Homozigoto dominante = AA.","B":"Homozigoto recessivo = aa.","D":"Hemizigoto = gene em apenas um cromossomo.","E":"Monozigoto = gêmeos idênticos, não classificação genotípica."}'::jsonb,
  'published'
),
(
  'foco-fis-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica.mecanica.cinematica'),
  ARRAY['enem','prova_escolar']::exam_type_enum[], 'medio', ARRAY['em_1']::school_year_enum[],
  'Um carro parte do repouso com aceleração constante de 2 m/s². Qual a velocidade após 5 segundos?',
  '[{"l":"A","t":"2 m/s","correct":false},{"l":"B","t":"5 m/s","correct":false},{"l":"C","t":"7 m/s","correct":false},{"l":"D","t":"10 m/s","correct":true},{"l":"E","t":"25 m/s","correct":false}]'::jsonb,
  'v = v₀ + at. Como parte do repouso, v₀ = 0. Logo: v = 2 × 5 = 10 m/s.',
  '{"A":"Confundiu com aceleração.","B":"Confundiu com tempo.","C":"Somou aceleração e tempo.","E":"Multiplicou por t² ao invés de t."}'::jsonb,
  'published'
),
(
  'foco-qui-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'quimica.estequiometria'),
  ARRAY['enem','fuvest']::exam_type_enum[], 'dificil', ARRAY['em_1','em_2']::school_year_enum[],
  'Quantos mols de água são produzidos quando 2 mols de gás hidrogênio (H₂) reagem completamente com gás oxigênio (O₂)? Reação: 2H₂ + O₂ → 2H₂O',
  '[{"l":"A","t":"0,5 mol","correct":false},{"l":"B","t":"1 mol","correct":false},{"l":"C","t":"2 mols","correct":true},{"l":"D","t":"3 mols","correct":false},{"l":"E","t":"4 mols","correct":false}]'::jsonb,
  'Pela proporção da reação balanceada: 2 mols de H₂ produzem 2 mols de H₂O. Relação 1:1.',
  '{"A":"Confundiu com proporção do oxigênio.","B":"Aplicou proporção 2:1 errada.","D":"Somou os mols dos reagentes.","E":"Dobrou a proporção."}'::jsonb,
  'published'
),
(
  'foco-fis-002', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'fisica.termologia'),
  ARRAY['enem']::exam_type_enum[], 'dificil', ARRAY['em_2']::school_year_enum[],
  'Qual a quantidade de calor necessária para elevar a temperatura de 200 g de água de 20 °C para 50 °C? (calor específico da água = 1 cal/g·°C)',
  '[{"l":"A","t":"3.000 cal","correct":false},{"l":"B","t":"4.000 cal","correct":false},{"l":"C","t":"6.000 cal","correct":true},{"l":"D","t":"10.000 cal","correct":false},{"l":"E","t":"30.000 cal","correct":false}]'::jsonb,
  'Q = m × c × ΔT. Q = 200 × 1 × (50 - 20) = 200 × 30 = 6.000 cal.',
  '{"A":"Usou ΔT = 15.","B":"Usou ΔT = 20 (inicial, não variação).","D":"Usou ΔT = 50 (final, não variação).","E":"Multiplicou massa por temperatura final."}'::jsonb,
  'published'
);

-- ---------------------------------------------------------------------
-- CIÊNCIAS HUMANAS (5 questões)
-- ---------------------------------------------------------------------

INSERT INTO public.questions (
  external_id, question_type, source, curriculum_topic_id,
  exam_styles, difficulty, school_years,
  statement, alternatives, explanation, distractor_notes, status
) VALUES
(
  'foco-his-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'historia.brasil_republica.vargas'),
  ARRAY['enem','fuvest']::exam_type_enum[], 'medio', ARRAY['em_3']::school_year_enum[],
  'A Constituição de 1937, conhecida como "Polaca", inaugurou no Brasil:',
  '[{"l":"A","t":"A República Velha.","correct":false},{"l":"B","t":"O Estado Novo.","correct":true},{"l":"C","t":"A redemocratização.","correct":false},{"l":"D","t":"O regime militar.","correct":false},{"l":"E","t":"A República da Espada.","correct":false}]'::jsonb,
  'Outorgada por Vargas em 10/11/1937, a Constituição "Polaca" inaugurou o Estado Novo, ditadura que vigorou até 1945.',
  '{"A":"República Velha terminou em 1930.","C":"Redemocratização veio em 1945.","D":"Regime militar é posterior (1964).","E":"República da Espada é o início (1889-1894)."}'::jsonb,
  'published'
),
(
  'foco-geo-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'geografia.fisica'),
  ARRAY['enem']::exam_type_enum[], 'dificil', ARRAY['em_1','em_2']::school_year_enum[],
  'A friagem que ocorre no Centro-Oeste e Norte do Brasil é causada principalmente por qual massa de ar?',
  '[{"l":"A","t":"Massa Equatorial Continental.","correct":false},{"l":"B","t":"Massa Tropical Atlântica.","correct":false},{"l":"C","t":"Massa Polar Atlântica.","correct":true},{"l":"D","t":"Zona de Convergência Intertropical.","correct":false},{"l":"E","t":"Massa Equatorial Atlântica.","correct":false}]'::jsonb,
  'A mPa, originada no Atlântico Sul, avança no inverno, derruba temperaturas e provoca a friagem.',
  '{"A":"mEC gera calor e umidade na Amazônia.","B":"mTA é quente e úmida.","D":"ZCIT é faixa de baixa pressão equatorial.","E":"mEA também é quente e úmida."}'::jsonb,
  'published'
),
(
  'foco-fil-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'filosofia.iluminismo'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_2']::school_year_enum[],
  'A frase "Ouse saber!" (Sapere aude!), de Immanuel Kant, sintetiza o espírito de qual movimento intelectual?',
  '[{"l":"A","t":"Escolástica medieval.","correct":false},{"l":"B","t":"Renascimento.","correct":false},{"l":"C","t":"Iluminismo.","correct":true},{"l":"D","t":"Romantismo.","correct":false},{"l":"E","t":"Existencialismo.","correct":false}]'::jsonb,
  'Aparece em "Resposta à pergunta: O que é o Esclarecimento?" (1784). Sintetiza o ideal iluminista de uso autônomo da razão.',
  '{"A":"Escolástica subordinava razão à fé.","B":"Renascimento é anterior (XIV-XVI).","D":"Romantismo enfatiza emoção.","E":"Existencialismo é do século XX."}'::jsonb,
  'published'
),
(
  'foco-soc-001', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'sociologia.classicos'),
  ARRAY['enem','unicamp']::exam_type_enum[], 'medio', ARRAY['em_2']::school_year_enum[],
  'Para o sociólogo Max Weber, a estratificação social se dá em três dimensões. Quais são elas?',
  '[{"l":"A","t":"Religião, tradição e raça.","correct":false},{"l":"B","t":"Família, escola e estado.","correct":false},{"l":"C","t":"Classe, status e poder.","correct":true},{"l":"D","t":"Trabalho, capital e terra.","correct":false},{"l":"E","t":"Cultura, ideologia e consciência.","correct":false}]'::jsonb,
  'Em "Economia e Sociedade", Weber propõe que a posição social inclui dimensão econômica (classe), prestígio (status) e capacidade política (poder).',
  '{"A":"Influenciam status, mas não são as três dimensões.","B":"São instituições.","D":"Adam Smith, não Weber.","E":"Aproxima-se de Marx-Gramsci."}'::jsonb,
  'published'
),
(
  'foco-soc-002', 'multipla_escolha', 'foco_original',
  (SELECT id FROM public.curriculum_topics WHERE slug = 'sociologia.contemporanea'),
  ARRAY['enem']::exam_type_enum[], 'medio', ARRAY['em_3']::school_year_enum[],
  'O conceito de "modernidade líquida", de Zygmunt Bauman, refere-se a:',
  '[{"l":"A","t":"Avanço tecnológico em transporte aquaviário.","correct":false},{"l":"B","t":"Sociedade marcada por relações fluidas, instáveis e descartáveis.","correct":true},{"l":"C","t":"Globalização da indústria petrolífera.","correct":false},{"l":"D","t":"Transição econômica para mercados emergentes.","correct":false},{"l":"E","t":"Crescimento populacional em zonas costeiras.","correct":false}]'::jsonb,
  'Bauman usa "líquida" como metáfora: laços frágeis, identidades cambiantes, ausência de estruturas duradouras.',
  '{"A":"Metáfora sociológica, não literal.","C":"Confunde com hidrocarbonetos.","D":"Tema, não o conceito.","E":"Geografia humana costeira não é o foco."}'::jsonb,
  'published'
);

-- =====================================================================
-- Verificação
-- =====================================================================
-- SELECT discipline, COUNT(*) FROM public.questions GROUP BY discipline ORDER BY discipline;
-- SELECT subject, COUNT(*) FROM public.questions GROUP BY subject ORDER BY subject;
