/**
 * Mapeia a lista oficial de imoveis da Caixa (CSV por UF) para o dominio.
 *
 * O CSV da Caixa e' `;`-delimitado, codificado em latin1, e traz um cabecalho
 * com nomes em portugues. Varios atributos (ocupacao, financiamento, FGTS, area,
 * tipo) nao tem coluna propria: vem embutidos no texto livre de "Descricao".
 * Aqui extraimos o que da' por heuristica e marcamos como desconhecido o resto,
 * sem inventar. Confirme contra o edital antes de qualquer decisao.
 *
 * IMPORTANTE (LGPD): nao persistimos dados pessoais de ocupantes. Apenas o
 * status de ocupacao (ocupado/desocupado) e' relevante e nao identifica pessoas.
 */

import { Modalidade, SituacaoOcupacao, type Property } from "../domain/types.ts";
import { parseMoneyBR, parsePercentBR, parseAreaM2, parseCsv } from "./parse-utils.ts";

/** Remove acentos e baixa caixa, para casar nomes de coluna de forma robusta. */
function normalizeKey(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/** Mapeia o cabecalho da Caixa para chaves canonicas conhecidas. */
const HEADER_ALIASES: Record<string, string> = {
  n_do_imovel: "codigo",
  numero_do_imovel: "codigo",
  uf: "uf",
  cidade: "cidade",
  bairro: "bairro",
  endereco: "endereco",
  preco: "preco",
  valor_de_avaliacao: "avaliacao",
  desconto: "desconto",
  descricao: "descricao",
  modalidade_de_venda: "modalidade",
  link_de_acesso: "link",
};

/**
 * Classifica a modalidade a partir do texto da coluna "Modalidade de venda".
 * Aceita variacoes ("1o Leilao SFI", "Leilao SFI - Edital Unico", etc.).
 */
export function classifyModalidade(texto: string | null | undefined): Modalidade {
  const t = (texto ?? "").toLowerCase();
  if (t.includes("leil") && t.includes("sfi")) return Modalidade.LeilaoSFI;
  if (t.includes("licita")) return Modalidade.LicitacaoAberta;
  if (t.includes("venda direta")) return Modalidade.VendaDiretaOnline;
  if (t.includes("venda online") || t.includes("online")) return Modalidade.VendaOnline;
  if (t.includes("leil")) return Modalidade.LeilaoSFI;
  return Modalidade.Desconhecida;
}

/** Detecta situacao de ocupacao a partir do texto de descricao. */
export function classifyOcupacao(descricao: string | null | undefined): SituacaoOcupacao {
  const t = (descricao ?? "").toLowerCase();
  if (/\bdesocupad/.test(t)) return SituacaoOcupacao.Desocupado;
  if (/\bocupad/.test(t)) return SituacaoOcupacao.Ocupado;
  return SituacaoOcupacao.Desconhecida;
}

/** Heuristica: a descricao menciona possibilidade de financiamento habitacional? */
export function detectaFinanciamento(descricao: string | null | undefined): boolean {
  const t = (descricao ?? "").toLowerCase();
  if (/n[ãa]o.{0,20}financ/.test(t)) return false;
  return /financ/.test(t);
}

/** Heuristica: a descricao menciona uso de FGTS? */
export function detectaFgts(descricao: string | null | undefined): boolean {
  const t = (descricao ?? "").toLowerCase();
  if (/n[ãa]o.{0,20}fgts/.test(t)) return false;
  return /fgts/.test(t);
}

/** Extrai o tipo do imovel (primeira palavra significativa da descricao). */
export function extractTipo(descricao: string | null | undefined): string | null {
  if (!descricao) return null;
  const m = descricao.match(/\b(apartamento|casa|terreno|loja|sala|comercial|gleba|imovel|prédio|predio|sobrado|kitnet)\b/i);
  return m ? m[1].toLowerCase() : null;
}

/**
 * Encontra o indice da linha de cabecalho num CSV ja' tokenizado.
 * A Caixa antecede o cabecalho com 1-2 linhas de titulo/avisos.
 *
 * @returns indice da linha de cabecalho, ou -1 se nao encontrada
 */
export function findHeaderRow(rows: string[][]): number {
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const keys = rows[i].map(normalizeKey);
    if (keys.some((k) => HEADER_ALIASES[k] === "codigo") && keys.includes("uf")) {
      return i;
    }
  }
  return -1;
}

export interface MapResult {
  properties: Property[];
  /** Linhas que nao puderam ser mapeadas (sem codigo/UF). */
  skipped: number;
}

/**
 * Converte o conteudo bruto de um CSV da Caixa (ja decodificado para UTF-8)
 * em uma lista de `Property`. Pula linhas sem codigo ou UF.
 *
 * @param csvText conteudo do arquivo, em UTF-8
 * @param ufFallback UF a usar quando a coluna estiver ausente (ex.: derivada do nome do arquivo)
 */
export function mapCaixaCsv(csvText: string, ufFallback = ""): MapResult {
  const rows = parseCsv(csvText, ";");
  const headerIdx = findHeaderRow(rows);
  if (headerIdx < 0) return { properties: [], skipped: rows.length };

  const header = rows[headerIdx].map((h) => HEADER_ALIASES[normalizeKey(h)] ?? normalizeKey(h));
  const properties: Property[] = [];
  let skipped = 0;

  for (let i = headerIdx + 1; i < rows.length; i++) {
    const cells = rows[i];
    if (cells.every((c) => c.trim() === "")) continue; // linha em branco
    const raw: Record<string, string> = {};
    header.forEach((key, j) => {
      raw[key] = (cells[j] ?? "").trim();
    });

    const codigo = raw["codigo"]?.trim();
    const uf = (raw["uf"] || ufFallback).trim().toUpperCase();
    if (!codigo || !uf) {
      skipped++;
      continue;
    }

    const descricao = raw["descricao"] ?? null;
    properties.push({
      codigoCaixa: codigo,
      modalidade: classifyModalidade(raw["modalidade"]),
      tipo: extractTipo(descricao),
      endereco: raw["endereco"] || null,
      bairro: raw["bairro"] || null,
      cidade: raw["cidade"] || null,
      uf,
      areaM2: parseAreaM2(descricao),
      valorAvaliacao: parseMoneyBR(raw["avaliacao"]),
      valorMinimo: parseMoneyBR(raw["preco"]),
      descontoCaixa: parsePercentBR(raw["desconto"]),
      aceitaFinanciamento: detectaFinanciamento(descricao),
      aceitaFgts: detectaFgts(descricao),
      situacaoOcupacao: classifyOcupacao(descricao),
      linkEdital: raw["link"] || null,
      dataLeilao1: null, // datas vem do edital (Fase 2), nao da lista CSV
      dataLeilao2: null,
      rawPayload: raw,
    });
  }

  return { properties, skipped };
}
