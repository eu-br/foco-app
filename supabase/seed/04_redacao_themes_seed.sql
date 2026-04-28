-- =====================================================================
-- Seed 4 — 5 temas de redação (Sprint 2)
-- =====================================================================
-- Curadoria: Profª. Helena
-- Cada tema com descrição completa + repertório sugerido (filosofia,
-- dados, leis, conceitos) + rubric das 5 competências do ENEM.
-- =====================================================================

INSERT INTO public.redacao_themes (title, description, exam_type, repertorio, rubric, status)
VALUES
(
  'Desafios da educação digital no Brasil',
  E'A pandemia de COVID-19 escancarou as desigualdades de acesso à educação digital no país. Enquanto algumas escolas migraram rapidamente para o ensino remoto, milhões de estudantes brasileiros ficaram sem aulas por meses devido à falta de internet, dispositivos e formação tecnológica.\n\nA partir desse cenário, redija um texto dissertativo-argumentativo discutindo os obstáculos para a universalização do ensino digital no Brasil e proponha soluções concretas, respeitando os direitos humanos.',
  'enem',
  '[
    {"tipo":"Filosofia","ref":"Zygmunt Bauman — \"Modernidade líquida\": fragilidade dos vínculos sociais e da inclusão digital"},
    {"tipo":"Dado","ref":"CGI.br: cerca de 20% dos lares brasileiros não têm acesso à internet (2023)"},
    {"tipo":"Lei","ref":"LDB (Lei de Diretrizes e Bases) — Art. 32: ensino fundamental como direito de todos"},
    {"tipo":"Conceito","ref":"\"Letramento digital\" — Paulo Freire ampliado para o contexto contemporâneo"},
    {"tipo":"Histórico","ref":"PNAD Educação 2021: 4 milhões de estudantes sem acesso a aulas remotas"}
  ]'::jsonb,
  '[
    {"comp":1,"max":200,"label":"Domínio da norma culta"},
    {"comp":2,"max":200,"label":"Compreender o tema"},
    {"comp":3,"max":200,"label":"Argumentação consistente"},
    {"comp":4,"max":200,"label":"Coesão textual"},
    {"comp":5,"max":200,"label":"Proposta de intervenção"}
  ]'::jsonb,
  'published'
),
(
  'Os caminhos para combater o racismo estrutural no Brasil',
  E'O racismo estrutural permeia diversas esferas da sociedade brasileira — do mercado de trabalho à segurança pública, passando pela educação e pelas representações culturais. Apesar da abolição em 1888, o Brasil não construiu políticas robustas de inclusão da população negra.\n\nRedija um texto dissertativo-argumentativo analisando como o racismo estrutural se manifesta no cotidiano brasileiro e proponha intervenções concretas para enfrentá-lo, respeitando os direitos humanos.',
  'enem',
  '[
    {"tipo":"Sociologia","ref":"Silvio Almeida — \"Racismo estrutural\": o racismo é regra, não exceção"},
    {"tipo":"Dado","ref":"IBGE 2023: pessoas negras têm renda média 30% menor que brancos"},
    {"tipo":"Dado","ref":"Atlas da Violência: 75% das vítimas de homicídio no Brasil são negras"},
    {"tipo":"História","ref":"Lei Áurea (1888) sem políticas de inclusão posteriores — abolição inacabada"},
    {"tipo":"Lei","ref":"Lei de Cotas (12.711/2012) e Estatuto da Igualdade Racial (12.288/2010)"}
  ]'::jsonb,
  '[
    {"comp":1,"max":200,"label":"Domínio da norma culta"},
    {"comp":2,"max":200,"label":"Compreender o tema"},
    {"comp":3,"max":200,"label":"Argumentação consistente"},
    {"comp":4,"max":200,"label":"Coesão textual"},
    {"comp":5,"max":200,"label":"Proposta de intervenção"}
  ]'::jsonb,
  'published'
),
(
  'Saúde mental dos jovens na era das redes sociais',
  E'Pesquisas recentes têm demonstrado um aumento alarmante de casos de ansiedade, depressão e baixa autoestima entre adolescentes e jovens adultos, fenômeno que coincide com a popularização das redes sociais. Algoritmos de engajamento, comparação social constante e cultura do desempenho impactam profundamente o bem-estar psicológico dessa geração.\n\nRedija um texto dissertativo-argumentativo discutindo o impacto das redes sociais na saúde mental dos jovens brasileiros e proponha medidas para mitigar seus efeitos negativos, respeitando os direitos humanos.',
  'enem',
  '[
    {"tipo":"Filosofia","ref":"Byung-Chul Han — \"Sociedade do cansaço\": o sujeito de desempenho se autoexplora"},
    {"tipo":"Dado","ref":"OMS (2022): ansiedade e depressão entre jovens cresceram 25% pós-pandemia"},
    {"tipo":"Conceito","ref":"\"Economia da atenção\" e algoritmos de engajamento (Tristan Harris)"},
    {"tipo":"Lei","ref":"ECA (Estatuto da Criança e do Adolescente) — direito à saúde mental"},
    {"tipo":"Cultura","ref":"Documentário \"O Dilema das Redes\" (2020): ex-engenheiros do Vale do Silício"}
  ]'::jsonb,
  '[
    {"comp":1,"max":200,"label":"Domínio da norma culta"},
    {"comp":2,"max":200,"label":"Compreender o tema"},
    {"comp":3,"max":200,"label":"Argumentação consistente"},
    {"comp":4,"max":200,"label":"Coesão textual"},
    {"comp":5,"max":200,"label":"Proposta de intervenção"}
  ]'::jsonb,
  'published'
),
(
  'O futuro do trabalho diante da inteligência artificial',
  E'Os avanços recentes em inteligência artificial — sobretudo modelos generativos — prometem transformar profundamente o mercado de trabalho. Profissões que pareciam imunes à automação, como design, programação e jornalismo, agora também enfrentam mudanças. No Brasil, onde a desigualdade educacional já é estrutural, esse cenário pode ampliar abismos.\n\nRedija um texto dissertativo-argumentativo discutindo os impactos da IA no futuro do trabalho no Brasil e proponha medidas para preparar a força de trabalho brasileira, respeitando os direitos humanos.',
  'enem',
  '[
    {"tipo":"Filosofia","ref":"Domenico De Masi — \"Ócio criativo\": redefinir trabalho e tempo livre"},
    {"tipo":"Dado","ref":"McKinsey 2023: até 30% das horas trabalhadas podem ser automatizadas até 2030"},
    {"tipo":"Conceito","ref":"\"Reskilling\" e \"upskilling\" — requalificação profissional contínua"},
    {"tipo":"História","ref":"Revolução Industrial: medos e adaptações análogas no século XIX"},
    {"tipo":"Lei","ref":"CLT e necessidade de modernização para novas formas de trabalho"}
  ]'::jsonb,
  '[
    {"comp":1,"max":200,"label":"Domínio da norma culta"},
    {"comp":2,"max":200,"label":"Compreender o tema"},
    {"comp":3,"max":200,"label":"Argumentação consistente"},
    {"comp":4,"max":200,"label":"Coesão textual"},
    {"comp":5,"max":200,"label":"Proposta de intervenção"}
  ]'::jsonb,
  'published'
),
(
  'A valorização das culturas indígenas no Brasil contemporâneo',
  E'O Brasil abriga mais de 300 povos indígenas e cerca de 270 línguas originárias, conforme o Censo 2022. No entanto, essas culturas ainda enfrentam invisibilização, preconceitos e ameaças constantes — desde a demarcação de terras à representação midiática estereotipada. Valorizar essas culturas é desafio social, ético e político.\n\nRedija um texto dissertativo-argumentativo discutindo os desafios para a valorização das culturas indígenas no Brasil contemporâneo e proponha soluções concretas, respeitando os direitos humanos.',
  'enem',
  '[
    {"tipo":"Antropologia","ref":"Davi Kopenawa Yanomami — \"A queda do céu\": cosmovisão indígena"},
    {"tipo":"Filosofia","ref":"Ailton Krenak — \"Ideias para adiar o fim do mundo\""},
    {"tipo":"Dado","ref":"Censo 2022: 1,7 milhão de indígenas no Brasil, em 305 etnias"},
    {"tipo":"Lei","ref":"Constituição de 1988, Art. 231: reconhece organização social, costumes e línguas"},
    {"tipo":"Cultura","ref":"Filme \"A última floresta\" (2021) e literatura de Eliane Potiguara"}
  ]'::jsonb,
  '[
    {"comp":1,"max":200,"label":"Domínio da norma culta"},
    {"comp":2,"max":200,"label":"Compreender o tema"},
    {"comp":3,"max":200,"label":"Argumentação consistente"},
    {"comp":4,"max":200,"label":"Coesão textual"},
    {"comp":5,"max":200,"label":"Proposta de intervenção"}
  ]'::jsonb,
  'published'
);

-- =====================================================================
-- Verificação
-- =====================================================================
-- SELECT title FROM public.redacao_themes WHERE status = 'published';
