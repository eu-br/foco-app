-- CaixaScout :: enums de dominio
-- Mantidos em sincronia com src/domain/types.ts (Modalidade, SituacaoOcupacao).

do $$ begin
  create type modalidade_enum as enum (
    'leilao_sfi', 'licitacao_aberta', 'venda_online', 'venda_direta_online', 'desconhecida'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type ocupacao_enum as enum ('desocupado', 'ocupado', 'desconhecida');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ingestion_status as enum ('running', 'success', 'error');
exception when duplicate_object then null; end $$;
