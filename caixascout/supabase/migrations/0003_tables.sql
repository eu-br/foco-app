-- CaixaScout :: tabelas (Fase 1)
-- LGPD: NAO armazenar dados pessoais de ocupantes. Apenas o status de ocupacao.

-- Imovel normalizado a partir da lista oficial da Caixa (CSV por UF).
create table if not exists public.property (
  id                        uuid primary key default gen_random_uuid(),
  codigo_caixa              text not null unique,
  modalidade                modalidade_enum not null default 'desconhecida',
  tipo                      text,
  endereco                  text,
  bairro                    text,
  cidade                    text,
  uf                        text not null,
  area_m2                   numeric(12,2),
  valor_avaliacao           numeric(14,2),
  valor_minimo              numeric(14,2),
  desconto_caixa            numeric(6,4),   -- fracao 0..1 informada pela Caixa
  aceita_financiamento      boolean not null default false,
  aceita_fgts               boolean not null default false,
  situacao_ocupacao         ocupacao_enum not null default 'desconhecida',
  link_edital               text,
  data_leilao_1             date,
  data_leilao_2             date,
  -- Indicador da Etapa 1 calculado no banco para ordenacao/filtro eficientes.
  -- A fonte canonica das formulas e' src/indicators/ (funcoes puras testadas);
  -- esta coluna espelha desconto_sobre_avaliacao para uso server-side.
  desconto_sobre_avaliacao  numeric(6,4) generated always as (
    case
      when valor_avaliacao is not null and valor_avaliacao > 0 and valor_minimo is not null
      then round((valor_avaliacao - valor_minimo) / valor_avaliacao, 4)
      else null
    end
  ) stored,
  raw_payload               jsonb,
  active                    boolean not null default true,
  first_seen_at             timestamptz not null default now(),
  last_seen_at              timestamptz not null default now()
);

-- Log de cada execucao de ingestao (auditoria e observabilidade).
create table if not exists public.ingestion_run (
  id            uuid primary key default gen_random_uuid(),
  uf            text,
  source_url    text,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz,
  rows_seen     integer not null default 0,
  rows_upserted integer not null default 0,
  rows_skipped  integer not null default 0,
  status        ingestion_status not null default 'running',
  error         text
);

-- Estimativa de valor de mercado (fonte plugavel; populada a partir da Fase 4).
-- Criada ja' agora como slot do schema; em Fase 1 normalmente fica vazia.
create table if not exists public.market_estimate (
  id                      uuid primary key default gen_random_uuid(),
  property_id             uuid not null references public.property(id) on delete cascade,
  valor_mercado_estimado  numeric(14,2),
  preco_m2_regiao         numeric(12,2),
  metodo                  text,
  fonte                   text,
  confianca               numeric(4,3),   -- 0..1
  calculado_em            timestamptz not null default now()
);
