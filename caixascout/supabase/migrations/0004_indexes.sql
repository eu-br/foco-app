-- CaixaScout :: indices para os filtros do scanner

create index if not exists idx_property_uf            on public.property (uf);
create index if not exists idx_property_cidade        on public.property (cidade);
create index if not exists idx_property_modalidade    on public.property (modalidade);
create index if not exists idx_property_active        on public.property (active);
create index if not exists idx_property_desconto      on public.property (desconto_sobre_avaliacao desc nulls last);
create index if not exists idx_property_ocupacao      on public.property (situacao_ocupacao);
create index if not exists idx_market_estimate_prop   on public.market_estimate (property_id);
create index if not exists idx_ingestion_run_started  on public.ingestion_run (started_at desc);
