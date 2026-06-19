-- CaixaScout :: Row Level Security
-- Dados da lista da Caixa sao publicos -> leitura liberada (anon + authenticated).
-- Escrita acontece SOMENTE pela ingestao, que usa a service_role key (bypassa RLS).

alter table public.property        enable row level security;
alter table public.ingestion_run   enable row level security;
alter table public.market_estimate enable row level security;

-- Leitura publica dos imoveis ativos.
drop policy if exists property_read on public.property;
create policy property_read on public.property
  for select using (true);

-- Leitura das estimativas de mercado.
drop policy if exists market_estimate_read on public.market_estimate;
create policy market_estimate_read on public.market_estimate
  for select using (true);

-- Logs de ingestao: leitura liberada (sem dados sensiveis); util para o painel.
drop policy if exists ingestion_run_read on public.ingestion_run;
create policy ingestion_run_read on public.ingestion_run
  for select using (true);

-- Observacao: nao criamos policies de insert/update/delete de proposito.
-- Sem elas, anon/authenticated nao escrevem; apenas a service_role (ingestao) escreve.
