/**
 * Parametros configuraveis do dominio. NAO fixe "verdades" no codigo: as regras
 * da Caixa mudam por edital e ao longo do tempo. Estes defaults sao apenas
 * pontos de partida e devem ser revisados/sobrescritos por config/UI.
 */

export interface TriagemConfig {
  /** Desconto sobre mercado (fracao) a partir do qual destacamos a oportunidade. */
  limiarDescontoMercado: number;
  /** Desconto sobre avaliacao (fracao) a partir do qual destacamos a oportunidade. */
  limiarDescontoAvaliacao: number;
  /** Janela (dias) para considerar o leilao "proximo" e priorizar triagem. */
  janelaLeilaoProximoDias: number;
}

export const DEFAULT_TRIAGEM_CONFIG: TriagemConfig = {
  limiarDescontoMercado: 0.25,
  limiarDescontoAvaliacao: 0.2,
  janelaLeilaoProximoDias: 30,
};
