/**
 * Camada de acesso a dados do scanner. Regra do projeto: componentes NUNCA
 * falam direto com o Supabase -- passam por aqui. Isso permite trocar o backend
 * sem mexer na UI, e habilita o modo demo (dataset de amostra) quando nao ha
 * Supabase configurado.
 */

import { supabase, isDemoMode } from "../lib/supabase.ts";
import { mapCaixaCsv } from "../ingestion/mapper.ts";
import { computeTriagem, type TriagemIndicators } from "../indicators/triagem.ts";
import type { Property } from "../domain/types.ts";
// Vite: importa o conteudo do CSV de amostra como string crua.
import sampleCsv from "../../test/fixtures/lista_amostra_SP.csv?raw";

/** Linha exibida no scanner: imovel + indicadores da Etapa 1 ja calculados. */
export interface ScannerRow {
  property: Property;
  indicators: TriagemIndicators;
}

/** Constroi as linhas do scanner a partir de imoveis do dominio. */
function toRows(props: Property[]): ScannerRow[] {
  return props.map((property) => ({ property, indicators: computeTriagem(property) }));
}

/** Dataset de amostra (modo demo) derivado da fixture, via a MESMA logica de ingestao. */
export function sampleRows(): ScannerRow[] {
  const { properties } = mapCaixaCsv(sampleCsv);
  return toRows(properties);
}

/**
 * Busca os imoveis ativos. Em producao le a view `property_scanner`; em modo
 * demo (sem Supabase) usa o dataset de amostra.
 */
export async function fetchScannerRows(): Promise<ScannerRow[]> {
  if (isDemoMode || !supabase) return sampleRows();

  const { data, error } = await supabase
    .from("property_scanner")
    .select("*")
    .order("desconto_sobre_avaliacao", { ascending: false, nullsFirst: false })
    .limit(1000);

  if (error) throw new Error(error.message);

  const props: Property[] = (data ?? []).map((r: Record<string, unknown>) => ({
    codigoCaixa: String(r.codigo_caixa),
    modalidade: r.modalidade as Property["modalidade"],
    tipo: (r.tipo as string) ?? null,
    endereco: (r.endereco as string) ?? null,
    bairro: (r.bairro as string) ?? null,
    cidade: (r.cidade as string) ?? null,
    uf: String(r.uf),
    areaM2: r.area_m2 != null ? Number(r.area_m2) : null,
    valorAvaliacao: r.valor_avaliacao != null ? Number(r.valor_avaliacao) : null,
    valorMinimo: r.valor_minimo != null ? Number(r.valor_minimo) : null,
    descontoCaixa: r.desconto_caixa != null ? Number(r.desconto_caixa) : null,
    aceitaFinanciamento: Boolean(r.aceita_financiamento),
    aceitaFgts: Boolean(r.aceita_fgts),
    situacaoOcupacao: r.situacao_ocupacao as Property["situacaoOcupacao"],
    linkEdital: (r.link_edital as string) ?? null,
    dataLeilao1: (r.data_leilao_1 as string) ?? null,
    dataLeilao2: (r.data_leilao_2 as string) ?? null,
    rawPayload: {},
  }));

  return toRows(props);
}
