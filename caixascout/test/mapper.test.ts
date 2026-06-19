import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  mapCaixaCsv,
  classifyModalidade,
  classifyOcupacao,
  detectaFinanciamento,
  detectaFgts,
  extractTipo,
} from "../src/ingestion/mapper";
import { Modalidade, SituacaoOcupacao } from "../src/domain/types";

const here = dirname(fileURLToPath(import.meta.url));
const csv = readFileSync(join(here, "fixtures", "lista_amostra_SP.csv"), "utf-8");

describe("classificadores", () => {
  it("classifica modalidade", () => {
    expect(classifyModalidade("2º Leilão SFI - Edital Único")).toBe(Modalidade.LeilaoSFI);
    expect(classifyModalidade("Licitação Aberta")).toBe(Modalidade.LicitacaoAberta);
    expect(classifyModalidade("Venda Direta Online")).toBe(Modalidade.VendaDiretaOnline);
    expect(classifyModalidade("Venda Online")).toBe(Modalidade.VendaOnline);
    expect(classifyModalidade("")).toBe(Modalidade.Desconhecida);
  });
  it("classifica ocupacao", () => {
    expect(classifyOcupacao("Imóvel desocupado.")).toBe(SituacaoOcupacao.Desocupado);
    expect(classifyOcupacao("Imóvel ocupado.")).toBe(SituacaoOcupacao.Ocupado);
    expect(classifyOcupacao("não informada")).toBe(SituacaoOcupacao.Desconhecida);
  });
  it("detecta financiamento e fgts, respeitando negacao", () => {
    expect(detectaFinanciamento("Permite financiamento habitacional.")).toBe(true);
    expect(detectaFinanciamento("Não permite financiamento.")).toBe(false);
    expect(detectaFgts("Permite FGTS.")).toBe(true);
    expect(detectaFgts("Terreno simples.")).toBe(false);
  });
  it("extrai tipo", () => {
    expect(extractTipo("Apartamento, 58.40 de área")).toBe("apartamento");
    expect(extractTipo("Terreno, 250.00")).toBe("terreno");
  });
});

describe("mapCaixaCsv", () => {
  const { properties, skipped } = mapCaixaCsv(csv);

  it("encontra o cabecalho apos o preambulo e mapeia todas as linhas validas", () => {
    expect(properties.length).toBe(6);
    expect(skipped).toBe(0);
  });

  it("mapeia o apartamento desocupado de SP corretamente", () => {
    const p = properties.find((x) => x.codigoCaixa === "8444401234567")!;
    expect(p.uf).toBe("SP");
    expect(p.cidade).toBe("São Paulo");
    expect(p.modalidade).toBe(Modalidade.LeilaoSFI);
    expect(p.valorMinimo).toBe(180000);
    expect(p.valorAvaliacao).toBe(300000);
    expect(p.areaM2).toBeCloseTo(58.4, 2);
    expect(p.situacaoOcupacao).toBe(SituacaoOcupacao.Desocupado);
    expect(p.aceitaFinanciamento).toBe(true);
    expect(p.aceitaFgts).toBe(true);
    expect(p.tipo).toBe("apartamento");
  });

  it("respeita negacao de financiamento na casa ocupada", () => {
    const p = properties.find((x) => x.codigoCaixa === "8444401234568")!;
    expect(p.situacaoOcupacao).toBe(SituacaoOcupacao.Ocupado);
    expect(p.aceitaFinanciamento).toBe(false);
  });

  it("preserva o payload bruto para auditoria", () => {
    const p = properties[0];
    expect(p.rawPayload["codigo"]).toBe("8444401234567");
    expect(p.rawPayload["modalidade"]).toContain("Leilão SFI");
  });
});
