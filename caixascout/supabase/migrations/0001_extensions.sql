-- CaixaScout :: extensoes necessarias
-- Rode no SQL Editor da Supabase (ou via supabase db push), na ordem dos arquivos.

create extension if not exists pgcrypto;      -- gen_random_uuid()
-- Para o agendamento diario da ingestao (Etapa 1):
create extension if not exists pg_cron;       -- agendador no Postgres
create extension if not exists pg_net;        -- chamadas HTTP a partir do banco (chama a Edge Function)
