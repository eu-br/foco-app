import { describe, it, expect } from "vitest";
import {
  descontoSobreAvaliacao,
  descontoSobreMercado,
  precoM2,
  precoM2VsRegiao,
  prazoAteLeilaoDias,
  detectTriagemFlags,
  computeTriagem,
} from "../src/indicators/triagem";
import { Modalidade, SituacaoOcupacao, type Property } from "../src/domain/types";

function makeProp(over: Partial<Property> = {}): Property {
  return {
    codigoCaixa: "X1",
    modalidade: Modalidade.LeilaoSFI,
    tipo: "apartamento",
    endereco: null,
    bairro: null,
    cidade: "São Paulo",
    uf: "SP",
    areaM2: 50,
    valorAvaliacao: 300000,
    valorMinimo: 180000,
    descontoCaixa: 0.4,
    aceitaFinanciamento: true,
    aceitaFgts: true,
    situacaoOcupacao: SituacaoOcupacao.Desocupado,
    linkEdital: null,
    dataLeilao1: null,
    dataLeilao2: null,
    rawPayload: {},
    ...over,
  };
}

describe("descontoSobreAvaliacao", () => {
  it("calcula a fracao corretamente", () => {
    expect(descontoSobreAvaliacao(300000, 180000)).toBeCloseTo(0.4, 6);
  });
  it("retorna null com insumo ausente ou avaliacao <= 0", () => {
    expect(descontoSobreAvaliacao(null, 180000)).toBeNull();
    expect(descontoSobreAvaliacao(0, 180000)).toBeNull();
  });
});

describe("descontoSobreMercado", () => {
  it("calcula quando ha estimativa de mercado", () => {
    expect(descontoSobreMercado(400000, 180000)).toBeCloseTo(0.55, 6);
  });
  it("retorna null sem estimativa (caso Fase 1)", () => {
    expect(descontoSobreMercado(null, 180000)).toBeNull();
  });
});

describe("precoM2 e precoM2VsRegiao", () => {
  it("calcula preco por m2", () => {
    expect(precoM2(180000, 50)).toBe(3600);
    expect(precoM2(180000, null)).toBeNull();
  });
  it("razao vs regiao: <1 quando abaixo da media", () => {
    expect(precoM2VsRegiao(3600, 4000)).toBeCloseTo(0.9, 6);
    expect(precoM2VsRegiao(3600, null)).toBeNull();
  });
});

describe("prazoAteLeilaoDias", () => {
  const hoje = new Date("2026-06-19T12:00:00Z");
  it("usa a 1a praca futura", () => {
    expect(prazoAteLeilaoDias("2026-06-29", "2026-07-10", hoje)).toBe(10);
  });
  it("usa a 2a praca quando a 1a ja passou", () => {
    expect(prazoAteLeilaoDias("2026-06-01", "2026-06-24", hoje)).toBe(5);
  });
  it("retorna negativo quando todas passaram", () => {
    expect(prazoAteLeilaoDias("2026-06-01", "2026-06-10", hoje)).toBe(-9);
  });
  it("retorna null sem datas", () => {
    expect(prazoAteLeilaoDias(null, null, hoje)).toBeNull();
  });
});

describe("detectTriagemFlags", () => {
  it("desocupado + financiamento + desconto relevante => oportunidadeForte", () => {
    const flags = detectTriagemFlags(makeProp());
    expect(flags.desocupado).toBe(true);
    expect(flags.descontoRelevante).toBe(true); // 40% sobre avaliacao > 20%
    expect(flags.oportunidadeForte).toBe(true);
  });

  it("ocupado nao gera oportunidadeForte mesmo com desconto", () => {
    const flags = detectTriagemFlags(
      makeProp({ situacaoOcupacao: SituacaoOcupacao.Ocupado }),
    );
    expect(flags.desocupado).toBe(false);
    expect(flags.oportunidadeForte).toBe(false);
  });

  it("desconto baixo nao e' relevante", () => {
    const flags = detectTriagemFlags(makeProp({ valorMinimo: 290000 })); // ~3% desc
    expect(flags.descontoRelevante).toBe(false);
    expect(flags.oportunidadeForte).toBe(false);
  });

  it("prioriza desconto sobre mercado quando ha estimativa", () => {
    // mercado 200k, minimo 180k => 10% sobre mercado < 25% => nao relevante
    const flags = detectTriagemFlags(makeProp(), {
      valorMercadoEstimado: 200000,
      precoM2Regiao: null,
      metodo: "comparaveis",
      confianca: 0.5,
    });
    expect(flags.descontoRelevante).toBe(false);
  });
});

describe("computeTriagem", () => {
  it("compoe todos os indicadores da etapa 1", () => {
    const ind = computeTriagem(makeProp());
    expect(ind.descontoSobreAvaliacao).toBeCloseTo(0.4, 6);
    expect(ind.descontoSobreMercado).toBeNull(); // sem fonte de mercado
    expect(ind.precoM2).toBe(3600);
    expect(ind.flags.oportunidadeForte).toBe(true);
  });
});
