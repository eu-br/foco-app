-- CaixaScout :: views de leitura para o scanner

-- View do scanner: imoveis ativos + ultima estimativa de mercado (se houver) +
-- indicadores derivados calculaveis em SQL. Flags ricas (oportunidadeForte etc.)
-- sao calculadas no cliente pelas funcoes puras de src/indicators/.
create or replace view public.property_scanner as
select
  p.id,
  p.codigo_caixa,
  p.modalidade,
  p.tipo,
  p.endereco,
  p.bairro,
  p.cidade,
  p.uf,
  p.area_m2,
  p.valor_avaliacao,
  p.valor_minimo,
  p.desconto_caixa,
  p.desconto_sobre_avaliacao,
  p.aceita_financiamento,
  p.aceita_fgts,
  p.situacao_ocupacao,
  p.link_edital,
  p.data_leilao_1,
  p.data_leilao_2,
  p.active,
  p.last_seen_at,
  m.valor_mercado_estimado,
  m.preco_m2_regiao,
  m.confianca as confianca_mercado,
  -- preco/m2 do imovel (R$/m2)
  case when p.area_m2 is not null and p.area_m2 > 0
       then round(p.valor_minimo / p.area_m2, 2) else null end as preco_m2,
  -- desconto sobre mercado (fracao 0..1), quando ha estimativa
  case when m.valor_mercado_estimado is not null and m.valor_mercado_estimado > 0
       then round((m.valor_mercado_estimado - p.valor_minimo) / m.valor_mercado_estimado, 4)
       else null end as desconto_sobre_mercado
from public.property p
left join lateral (
  select me.* from public.market_estimate me
  where me.property_id = p.id
  order by me.calculado_em desc
  limit 1
) m on true
where p.active = true;

-- Resumo da ultima ingestao por UF (para o painel de status).
create or replace view public.ingestion_status_by_uf as
select distinct on (uf)
  uf, status, rows_upserted, rows_seen, rows_skipped, started_at, finished_at, error
from public.ingestion_run
where uf is not null
order by uf, started_at desc;
