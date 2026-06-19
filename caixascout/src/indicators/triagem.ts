/**
 * Indicadores da Etapa 1 -- Pesquisa & Triagem.
 *
 * Todas as funcoes sao PURAS e testaveis. Quando um insumo necessario esta
 * ausente (ex.: valor de mercado ainda sem fonte), a funcao retorna `null`
 * em vez de inventar um numero. Unidades estao documentadas em cada funcao.
 */

import { Modalidade, SituacaoOcupacao, type Property, type MarketEstimate } from "../domain/types.ts";
import { DEFAULT_TRIAGEM_CONFIG, type TriagemConfig } from "../domain/config.ts";

/**
 * Desconto sobre o valor de avaliacao.
 * formula: (avaliacao - minimo) / avaliacao
 *
 * @returns fracao 0..1 (0.30 = 30% de desconto) ou null se faltar insumo
 */
export function descontoSobreAvaliacao(
  valorAvaliacao: number | null,
  valorMinimo: number | null,
): number | null {
  if (valorAvaliacao == null || valorMinimo == null || valorAvaliacao <= 0) return null;
  return (valorAvaliacao - valorMinimo) / valorAvaliacao;
}

/**
 * Desconto sobre o valor de mercado estimado.
 * formula: (mercado - minimo) / mercado
 *
 * @returns fracao 0..1 ou null (tipicamente null em Fase 1, sem fonte de mercado)
 */
export function descontoSobreMercado(
  valorMercadoEstimado: number | null,
  valorMinimo: number | null,
): number | null {
  if (valorMercadoEstimado == null || valorMinimo == null || valorMercadoEstimado <= 0) return null;
  return (valorMercadoEstimado - valorMinimo) / valorMercadoEstimado;
}

/**
 * Preco por m2 do imovel.
 * formula: valor / area
 *
 * @returns R$/m2 ou null
 */
export function precoM2(valor: number | null, areaM2: number | null): number | null {
  if (valor == null || areaM2 == null || areaM2 <= 0) return null;
  return valor / areaM2;
}

/**
 * Preco/m2 do imovel relativo a' media da regiao. Quanto MENOR, melhor.
 * formula: precoM2Imovel / precoM2Regiao
 *
 * @returns razao adimensional (<1 = abaixo da media regional) ou null
 */
export function precoM2VsRegiao(
  precoM2Imovel: number | null,
  precoM2Regiao: number | null,
): number | null {
  if (precoM2Imovel == null || precoM2Regiao == null || precoM2Regiao <= 0) return null;
  return precoM2Imovel / precoM2Regiao;
}

/**
 * Prazo (em dias) ate a proxima data de leilao relevante a partir de `hoje`.
 * Usa a 1a praca; se ela ja passou, usa a 2a. Datas em ISO yyyy-mm-dd.
 *
 * @returns dias (>=0 no futuro, <0 se ja passou), ou null se sem data
 */
export function prazoAteLeilaoDias(
  dataLeilao1: string | null,
  dataLeilao2: string | null,
  hoje: Date = new Date(),
): number | null {
  const base = Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth(), hoje.getUTCDate());
  const candidatos = [dataLeilao1, dataLeilao2]
    .map((d) => (d ? Date.parse(`${d}T00:00:00Z`) : NaN))
    .filter((t) => Number.isFinite(t)) as number[];
  if (candidatos.length === 0) return null;
  const futuros = candidatos.filter((t) => t >= base);
  const alvo = futuros.length > 0 ? Math.min(...futuros) : Math.max(...candidatos);
  return Math.round((alvo - base) / 86_400_000);
}

/** Flags booleanas usadas para filtro/destaque no scanner. */
export interface TriagemFlags {
  aceitaFinanciamento: boolean;
  aceitaFgts: boolean;
  desocupado: boolean;
  modalidade: Modalidade;
  leilaoProximo: boolean;
  /** Oportunidade: desconto relevante (sobre mercado se houver, senao sobre avaliacao). */
  descontoRelevante: boolean;
  /** Oportunidade combinada: desocupado + aceita financiamento/FGTS + desconto relevante. */
  oportunidadeForte: boolean;
}

/**
 * Detecta as flags de oportunidade da Etapa 1 para um imovel.
 *
 * @param prop imovel normalizado
 * @param market estimativa de mercado (pode vir vazia em Fase 1)
 * @param config limiares configuraveis
 * @param hoje data de referencia (injetavel para testes)
 */
export function detectTriagemFlags(
  prop: Property,
  market: MarketEstimate | null = null,
  config: TriagemConfig = DEFAULT_TRIAGEM_CONFIG,
  hoje: Date = new Date(),
): TriagemFlags {
  const dMercado = descontoSobreMercado(market?.valorMercadoEstimado ?? null, prop.valorMinimo);
  const dAvaliacao = descontoSobreAvaliacao(prop.valorAvaliacao, prop.valorMinimo);

  const descontoRelevante =
    (dMercado != null && dMercado >= config.limiarDescontoMercado) ||
    (dMercado == null && dAvaliacao != null && dAvaliacao >= config.limiarDescontoAvaliacao);

  const prazo = prazoAteLeilaoDias(prop.dataLeilao1, prop.dataLeilao2, hoje);
  const leilaoProximo = prazo != null && prazo >= 0 && prazo <= config.janelaLeilaoProximoDias;

  const desocupado = prop.situacaoOcupacao === SituacaoOcupacao.Desocupado;
  const oportunidadeForte =
    desocupado && (prop.aceitaFinanciamento || prop.aceitaFgts) && descontoRelevante;

  return {
    aceitaFinanciamento: prop.aceitaFinanciamento,
    aceitaFgts: prop.aceitaFgts,
    desocupado,
    modalidade: prop.modalidade,
    leilaoProximo,
    descontoRelevante,
    oportunidadeForte,
  };
}

/** Conjunto consolidado de indicadores da Etapa 1 para um imovel. */
export interface TriagemIndicators {
  descontoSobreAvaliacao: number | null;
  descontoSobreMercado: number | null;
  precoM2: number | null;
  precoM2VsRegiao: number | null;
  prazoAteLeilaoDias: number | null;
  flags: TriagemFlags;
}

/**
 * Calcula todos os indicadores da Etapa 1 para um imovel.
 * Funcao de orquestracao pura -- apenas compoe as funcoes acima.
 */
export function computeTriagem(
  prop: Property,
  market: MarketEstimate | null = null,
  config: TriagemConfig = DEFAULT_TRIAGEM_CONFIG,
  hoje: Date = new Date(),
): TriagemIndicators {
  return {
    descontoSobreAvaliacao: descontoSobreAvaliacao(prop.valorAvaliacao, prop.valorMinimo),
    descontoSobreMercado: descontoSobreMercado(market?.valorMercadoEstimado ?? null, prop.valorMinimo),
    precoM2: precoM2(prop.valorMinimo, prop.areaM2),
    precoM2VsRegiao: precoM2VsRegiao(
      precoM2(prop.valorMinimo, prop.areaM2),
      market?.precoM2Regiao ?? null,
    ),
    prazoAteLeilaoDias: prazoAteLeilaoDias(prop.dataLeilao1, prop.dataLeilao2, hoje),
    flags: detectTriagemFlags(prop, market, config, hoje),
  };
}
