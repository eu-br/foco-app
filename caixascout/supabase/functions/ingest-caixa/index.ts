// CaixaScout :: Edge Function `ingest-caixa`
//
// Baixa a lista oficial de imoveis da Caixa (CSV por UF), mapeia para o dominio
// usando a MESMA logica testada em src/ingestion/, faz upsert no Postgres
// (Supabase) e marca como inativos os imoveis que sumiram da lista.
//
// Roda diariamente via pg_cron (ver migration 0007_schedule.sql).
//
// Conformidade: respeitamos um intervalo entre requisicoes (rate-limit) e um
// User-Agent identificavel. Nao persistimos dados pessoais de ocupantes.
//
// Execucao local (requer Supabase CLI):
//   supabase functions serve ingest-caixa --no-verify-jwt
// Deploy:
//   supabase functions deploy ingest-caixa

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { mapCaixaCsv } from "../../../src/ingestion/mapper.ts";

const TODAS_UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG",
  "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

const BASE_URL = Deno.env.get("CAIXA_BASE_URL") ?? "https://venda-imoveis.caixa.gov.br/listaweb";
const USER_AGENT = "CaixaScout/0.1 (+ingestao diaria; contato no repositorio)";
const RATE_LIMIT_MS = Number(Deno.env.get("CAIXA_RATE_LIMIT_MS") ?? "1500");

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Baixa e decodifica (latin1 -> UTF-8) o CSV de uma UF. */
async function fetchUfCsv(uf: string): Promise<string> {
  const url = `${BASE_URL}/Lista_imoveis_${uf}.csv`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ao baixar ${url}`);
  const buf = await res.arrayBuffer();
  // A Caixa publica em latin1 (ISO-8859-1).
  return new TextDecoder("iso-8859-1").decode(buf);
}

/** Mapeia uma Property do dominio para a linha do Postgres. */
function toRow(p: ReturnType<typeof mapCaixaCsv>["properties"][number], nowIso: string) {
  return {
    codigo_caixa: p.codigoCaixa,
    modalidade: p.modalidade,
    tipo: p.tipo,
    endereco: p.endereco,
    bairro: p.bairro,
    cidade: p.cidade,
    uf: p.uf,
    area_m2: p.areaM2,
    valor_avaliacao: p.valorAvaliacao,
    valor_minimo: p.valorMinimo,
    desconto_caixa: p.descontoCaixa,
    aceita_financiamento: p.aceitaFinanciamento,
    aceita_fgts: p.aceitaFgts,
    situacao_ocupacao: p.situacaoOcupacao,
    link_edital: p.linkEdital,
    data_leilao_1: p.dataLeilao1,
    data_leilao_2: p.dataLeilao2,
    raw_payload: p.rawPayload,
    active: true,
    last_seen_at: nowIso,
  };
}

async function ingestUf(
  supabase: ReturnType<typeof createClient>,
  uf: string,
): Promise<{ uf: string; upserted: number; skipped: number; error?: string }> {
  const startedAt = new Date().toISOString();
  const sourceUrl = `${BASE_URL}/Lista_imoveis_${uf}.csv`;

  const { data: runRow } = await supabase
    .from("ingestion_run")
    .insert({ uf, source_url: sourceUrl, status: "running", started_at: startedAt })
    .select("id")
    .single();
  const runId = runRow?.id;

  try {
    const csv = await fetchUfCsv(uf);
    const { properties, skipped } = mapCaixaCsv(csv, uf);
    const nowIso = new Date().toISOString();
    const rows = properties.map((p) => toRow(p, nowIso));

    // Upsert em lotes (evita payloads gigantes).
    const BATCH = 500;
    for (let i = 0; i < rows.length; i += BATCH) {
      const { error } = await supabase
        .from("property")
        .upsert(rows.slice(i, i + BATCH), { onConflict: "codigo_caixa" });
      if (error) throw new Error(error.message);
    }

    // Imoveis dessa UF nao revistos nesta execucao saem da lista -> inativos.
    await supabase
      .from("property")
      .update({ active: false })
      .eq("uf", uf)
      .lt("last_seen_at", startedAt);

    await supabase
      .from("ingestion_run")
      .update({
        status: "success",
        finished_at: new Date().toISOString(),
        rows_seen: properties.length + skipped,
        rows_upserted: rows.length,
        rows_skipped: skipped,
      })
      .eq("id", runId);

    return { uf, upserted: rows.length, skipped };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await supabase
      .from("ingestion_run")
      .update({ status: "error", finished_at: new Date().toISOString(), error: msg })
      .eq("id", runId);
    return { uf, upserted: 0, skipped: 0, error: msg };
  }
}

Deno.serve(async (req: Request) => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "SUPABASE_URL/SERVICE_ROLE_KEY ausentes" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

  // UFs alvo: corpo {"ufs":[...]} ou env CAIXA_UFS, senao todas.
  let ufs = TODAS_UFS;
  const envUfs = Deno.env.get("CAIXA_UFS");
  if (envUfs) ufs = envUfs.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
  try {
    const body = await req.json();
    if (Array.isArray(body?.ufs) && body.ufs.length) {
      ufs = body.ufs.map((s: string) => s.toUpperCase());
    }
  } catch {
    // sem corpo JSON -> usa default
  }

  const results = [];
  for (const uf of ufs) {
    results.push(await ingestUf(supabase, uf));
    await sleep(RATE_LIMIT_MS); // respeita o portal da Caixa
  }

  const totalUpserted = results.reduce((a, r) => a + r.upserted, 0);
  return new Response(JSON.stringify({ ok: true, total_upserted: totalUpserted, results }), {
    headers: { "Content-Type": "application/json" },
  });
});
