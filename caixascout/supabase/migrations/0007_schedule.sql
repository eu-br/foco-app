-- CaixaScout :: agendamento diario da ingestao (Etapa 1)
--
-- Este arquivo e' um TEMPLATE: substitua <PROJECT_REF> e <SERVICE_ROLE_KEY>
-- (ou, preferencialmente, leia-os de Vault/secret) antes de rodar.
-- O cron chama a Edge Function `ingest-caixa` uma vez por dia.
--
-- ATENCAO: nao versione a service_role key em texto puro num repo publico.
-- Em producao, use o Supabase Vault:  select vault.create_secret(...);

-- Remove agendamento anterior (idempotente).
select cron.unschedule('caixascout-ingest-daily')
where exists (select 1 from cron.job where jobname = 'caixascout-ingest-daily');

-- Agenda para 06:10 UTC (03:10 BRT) diariamente.
select cron.schedule(
  'caixascout-ingest-daily',
  '10 6 * * *',
  $$
  select net.http_post(
    url     := 'https://<PROJECT_REF>.functions.supabase.co/ingest-caixa',
    headers := jsonb_build_object(
      'Content-Type',  'application/json',
      'Authorization', 'Bearer <SERVICE_ROLE_KEY>'
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 600000
  );
  $$
);

-- Para conferir: select * from cron.job;
