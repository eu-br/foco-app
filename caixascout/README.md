# CaixaScout — Scanner de Imóveis da Caixa

Sistema que ingere a lista oficial de imóveis à venda da Caixa Econômica Federal,
calcula indicadores de oportunidade e os exibe num dashboard tipo *scanner*.

> **Status: Fase 1 (Fundação + Pesquisa/Triagem).** Esta fase entrega o schema,
> a ingestão diária do CSV oficial, os indicadores da Etapa 1 (funções puras
> testadas) e o scanner read-only. Due diligence, arrematação, funil e simulador
> de venda vêm nas fases seguintes.

Stack: **React + Vite + Tailwind + Supabase (Postgres + Edge Functions + pg_cron)**.
Toda fórmula de indicador vive em funções puras e testadas em `src/indicators/`.

---

## Testar em 1 comando (modo demo, sem nada externo)

```bash
npm install
npm run dev          # abre http://localhost:5173 com dados de AMOSTRA
```

Sem `VITE_SUPABASE_URL` configurado, o app entra em **MODO DEMO**: carrega o
dataset de amostra (`test/fixtures/lista_amostra_SP.csv`) processado pela mesma
lógica de ingestão da produção. Você vê o scanner funcionando com 6 imóveis.

## Rodar os testes (o coração do produto)

```bash
npm test             # vitest: indicadores, parsing e mapeamento (32 testes)
npm run typecheck    # tsc --noEmit
npm run build        # typecheck + build de produção
```

---

## Publicar online (Vercel) — URL pública em ~2 min

O CaixaScout vive numa **subpasta** deste repo, então ele precisa de um projeto
Vercel próprio (separado do Foco), apontando a *Root Directory* para `caixascout`.

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório `foco-app`.
2. Em **Root Directory**, clique **Edit** e selecione `caixascout`.
3. **Framework Preset:** Vite (detecta sozinho). Build `npm run build`, output `dist`.
4. **Environment Variables:** *nenhuma* é obrigatória — sem elas o site sobe em
   **MODO DEMO** (dados de amostra). Para dados reais, adicione
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
5. **Deploy.** Em ~90s você tem `https://caixascout-xxx.vercel.app`.

Pushes futuros nesta branch re-deployam automaticamente.

## Subir com dados reais (Supabase)

1. **Crie um projeto** em [app.supabase.com](https://app.supabase.com) (região São Paulo).
2. **Rode as migrations** no SQL Editor, na ordem:
   `0001_extensions` → `0002_enums` → `0003_tables` → `0004_indexes` →
   `0005_rls` → `0006_views`.
3. **Configure o frontend**: `cp .env.example .env.local` e preencha
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (chave *anon*, nunca a service_role).
4. **Deploy da ingestão** (Supabase CLI):
   ```bash
   supabase functions deploy ingest-caixa
   # segredos da função (NÃO no frontend):
   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...   # já existe por padrão no runtime
   # opcional: supabase secrets set CAIXA_UFS=SP,RJ,MG
   ```
5. **Dispare uma ingestão** manual para popular o banco:
   ```bash
   curl -X POST https://<PROJECT_REF>.functions.supabase.co/ingest-caixa \
     -H "Authorization: Bearer <SERVICE_ROLE_KEY>" \
     -H "Content-Type: application/json" -d '{"ufs":["SP"]}'
   ```
6. **Agende a ingestão diária**: edite `0007_schedule.sql` (substitua
   `<PROJECT_REF>` e a key) e rode no SQL Editor.

Com `.env.local` preenchido, `npm run dev` deixa o MODO DEMO e passa a ler a view
`property_scanner` do seu Supabase.

> **Rede:** este ambiente de desenvolvimento na nuvem **bloqueia** o host
> `venda-imoveis.caixa.gov.br` por padrão (allowlist de egresso). A ingestão real
> roda na infraestrutura da Supabase (Edge Function), que não sofre esse bloqueio.
> Para baixar/validar o CSV real *daqui*, adicione o host à allowlist do ambiente.

---

## Arquitetura

```
caixascout/
├── src/
│   ├── domain/          # tipos e parâmetros configuráveis (nada "hardcoded")
│   ├── indicators/      # FUNÇÕES PURAS testadas (Etapa 1: triagem)
│   ├── ingestion/       # parsing do CSV + mapeamento Caixa → domínio
│   ├── api/             # camada de dados (componentes NUNCA falam direto com Supabase)
│   ├── lib/             # cliente Supabase + formatação
│   └── screens/         # scanner (read-only)
├── supabase/
│   ├── migrations/      # 0001..0007 (schema, RLS, views, agendamento)
│   └── functions/
│       └── ingest-caixa/  # Edge Function: baixa CSV, mapeia, upsert, marca inativos
└── test/                # vitest + fixtures (CSV de amostra)
```

A lógica de ingestão é **compartilhada** entre o frontend (modo demo) e a Edge
Function: ambos importam `src/ingestion/mapper.ts`. Fonte única de verdade.

---

## Indicadores da Etapa 1 (Pesquisa & Triagem)

| Indicador | Fórmula | Unidade |
|---|---|---|
| Desconto sobre avaliação | `(avaliação − mínimo) / avaliação` | fração 0..1 |
| Desconto sobre mercado | `(mercado − mínimo) / mercado` | fração 0..1 (nulo sem fonte) |
| Preço/m² | `mínimo / área` | R$/m² |
| Preço/m² vs região | `precoM2 / precoM2Região` | razão (nulo sem fonte) |
| Prazo até leilão | dias até a próxima praça | dias |

**Flags de oportunidade**: desconto relevante; desocupado + financiamento/FGTS +
desconto (= *oportunidade forte*); leilão próximo.

> `desconto_sobre_mercado` e `liquidez_regional` dependem de uma fonte de valor de
> mercado que entra na Fase 4. Até lá ficam **nulos** — não inventamos números.

---

## Conformidade

- Respeitamos `robots.txt`/ToS da Caixa e aplicamos rate-limit na ingestão.
- **LGPD:** não persistimos dados pessoais de ocupantes — apenas o *status* de
  ocupação (ocupado/desocupado).
- Indicadores são **estimativas** e não substituem due diligence jurídica.
