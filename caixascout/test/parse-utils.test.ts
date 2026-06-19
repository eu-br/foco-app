import { describe, it, expect } from "vitest";
import {
  parseMoneyBR,
  parsePercentBR,
  parseAreaM2,
  parseDateBR,
  parseCsv,
} from "../src/ingestion/parse-utils";

describe("parseMoneyBR", () => {
  it("converte formato BR com milhar e decimal", () => {
    expect(parseMoneyBR("180.000,00")).toBe(180000);
    expect(parseMoneyBR("R$ 1.234,50")).toBe(1234.5);
    expect(parseMoneyBR("60,00")).toBe(60);
  });
  it("retorna null para vazio/invalido", () => {
    expect(parseMoneyBR("")).toBeNull();
    expect(parseMoneyBR(null)).toBeNull();
    expect(parseMoneyBR("-")).toBeNull();
  });
});

describe("parsePercentBR", () => {
  it("converte percentual em fracao", () => {
    expect(parsePercentBR("40,00")).toBeCloseTo(0.4, 6);
    expect(parsePercentBR("3,85%")).toBeCloseTo(0.0385, 6);
    expect(parsePercentBR("0,00")).toBe(0);
  });
  it("retorna null para vazio", () => {
    expect(parsePercentBR("")).toBeNull();
    expect(parsePercentBR(undefined)).toBeNull();
  });
});

describe("parseAreaM2", () => {
  it("extrai area de descricao livre", () => {
    expect(parseAreaM2("Apartamento, 58.40 de área privativa")).toBeCloseTo(58.4, 2);
    expect(parseAreaM2("Casa, 120,00 de área total")).toBeCloseTo(120, 2);
  });
  it("retorna null quando nao ha area", () => {
    expect(parseAreaM2("Imóvel sem metragem")).toBeNull();
    expect(parseAreaM2(null)).toBeNull();
  });
});

describe("parseDateBR", () => {
  it("converte data BR para ISO", () => {
    expect(parseDateBR("19/06/2026")).toBe("2026-06-19");
    expect(parseDateBR("01-12-2025")).toBe("2025-12-01");
  });
  it("rejeita datas invalidas", () => {
    expect(parseDateBR("32/13/2026")).toBeNull();
    expect(parseDateBR("")).toBeNull();
  });
});

describe("parseCsv", () => {
  it("respeita o delimitador ; e aspas", () => {
    const rows = parseCsv('a;b;c\n"x;y";z;"w""q"', ";");
    expect(rows[0]).toEqual(["a", "b", "c"]);
    expect(rows[1]).toEqual(["x;y", "z", 'w"q']);
  });
});
