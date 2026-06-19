/** Helpers de formatacao pt-BR para a UI. */

export function brl(v: number | null | undefined): string {
  if (v == null) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export function pct(frac: number | null | undefined): string {
  if (frac == null) return "—";
  return `${(frac * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

export function num(v: number | null | undefined, suffix = ""): string {
  if (v == null) return "—";
  return `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}${suffix}`;
}

export const MODALIDADE_LABEL: Record<string, string> = {
  leilao_sfi: "Leilão SFI",
  licitacao_aberta: "Licitação Aberta",
  venda_online: "Venda Online",
  venda_direta_online: "Venda Direta",
  desconhecida: "—",
};

export const OCUPACAO_LABEL: Record<string, string> = {
  desocupado: "Desocupado",
  ocupado: "Ocupado",
  desconhecida: "n/d",
};
