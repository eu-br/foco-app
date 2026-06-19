/**
 * Tipos de dominio do CaixaScout.
 *
 * Modela as modalidades de venda da Caixa e os atributos de um imovel que
 * impactam a viabilidade da operacao. As regras/percentuais variam por edital
 * e nao sao fixadas aqui -- tudo que e' parametro fica em `config`.
 */

/** Modalidades de venda da Caixa. A economia da operacao muda conforme a modalidade. */
export enum Modalidade {
  /** Leilao SFI (alienacao fiduciaria). 1a/2a praca. */
  LeilaoSFI = "leilao_sfi",
  /** Licitacao aberta: lances crescentes, concorrencia aberta. */
  LicitacaoAberta = "licitacao_aberta",
  /** Venda online: proposta de maior valor. */
  VendaOnline = "venda_online",
  /** Venda direta online: preco fixo, primeiro a comprar leva. */
  VendaDiretaOnline = "venda_direta_online",
  /** Modalidade nao reconhecida no parsing. */
  Desconhecida = "desconhecida",
}

/** Situacao de ocupacao do imovel. Impacta risco e custo de desocupacao. */
export enum SituacaoOcupacao {
  Desocupado = "desocupado",
  Ocupado = "ocupado",
  Desconhecida = "desconhecida",
}

/** Imovel normalizado a partir da lista oficial + edital. */
export interface Property {
  /** Codigo unico do imovel na Caixa (chave de upsert). */
  codigoCaixa: string;
  modalidade: Modalidade;
  /** Tipo livre (apartamento, casa, terreno, comercial...). */
  tipo: string | null;
  endereco: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string;
  /** Area em m2. Null quando o edital nao informa. */
  areaM2: number | null;
  /** Valor de avaliacao (R$). */
  valorAvaliacao: number | null;
  /** Lance minimo / preco de venda (R$). */
  valorMinimo: number | null;
  /** Desconto informado pela propria Caixa (fracao 0..1), quando presente. */
  descontoCaixa: number | null;
  aceitaFinanciamento: boolean;
  aceitaFgts: boolean;
  situacaoOcupacao: SituacaoOcupacao;
  linkEdital: string | null;
  /** Data da 1a praca/leilao (ISO yyyy-mm-dd), quando aplicavel. */
  dataLeilao1: string | null;
  /** Data da 2a praca/leilao (ISO yyyy-mm-dd), quando aplicavel. */
  dataLeilao2: string | null;
  /** Payload bruto da linha original (auditoria). */
  rawPayload: Record<string, string>;
}

/**
 * Estimativa de valor de mercado. Fonte plugavel; sempre acompanha confianca.
 * Em Fase 1 normalmente vem ausente (null) -- indicadores derivados ficam nulos.
 */
export interface MarketEstimate {
  valorMercadoEstimado: number | null;
  precoM2Regiao: number | null;
  metodo: string | null;
  confianca: number | null; // 0..1
}
