import { useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpDown, ExternalLink, Flame } from "lucide-react";
import { fetchScannerRows, type ScannerRow } from "../api/properties.ts";
import { brl, pct, num, MODALIDADE_LABEL, OCUPACAO_LABEL } from "../lib/format.ts";
import { SituacaoOcupacao } from "../domain/types.ts";

type SortKey = "desconto" | "preco_m2" | "valor_minimo" | "prazo" | "cidade";

const DESCONTO_BUCKETS = [
  { label: "Qualquer", min: 0 },
  { label: "≥ 20%", min: 0.2 },
  { label: "≥ 35%", min: 0.35 },
  { label: "≥ 50%", min: 0.5 },
];

/** Cor semantica do desconto: verde (alto) -> vermelho (baixo). */
function descontoColor(frac: number | null): string {
  if (frac == null) return "text-scan-muted";
  if (frac >= 0.4) return "text-scan-green";
  if (frac >= 0.2) return "text-scan-yellow";
  return "text-scan-red";
}

export default function ScannerScreen() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["scanner-rows"],
    queryFn: fetchScannerRows,
  });

  const [uf, setUf] = useState("");
  const [cidade, setCidade] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [descontoMin, setDescontoMin] = useState(0);
  const [soFinanciamento, setSoFinanciamento] = useState(false);
  const [soDesocupado, setSoDesocupado] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("desconto");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const rows = data ?? [];

  const ufs = useMemo(
    () => [...new Set(rows.map((r) => r.property.uf))].sort(),
    [rows],
  );
  const modalidades = useMemo(
    () => [...new Set(rows.map((r) => r.property.modalidade))].sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const out = rows.filter((r) => {
      const p = r.property;
      if (uf && p.uf !== uf) return false;
      if (modalidade && p.modalidade !== modalidade) return false;
      if (cidade && !(p.cidade ?? "").toLowerCase().includes(cidade.toLowerCase())) return false;
      if (soFinanciamento && !p.aceitaFinanciamento) return false;
      if (soDesocupado && p.situacaoOcupacao !== SituacaoOcupacao.Desocupado) return false;
      const d = r.indicators.descontoSobreAvaliacao ?? 0;
      if (d < descontoMin) return false;
      return true;
    });
    out.sort((a, b) => cmp(a, b, sortKey) * (sortDir === "asc" ? 1 : -1));
    return out;
  }, [rows, uf, cidade, modalidade, descontoMin, soFinanciamento, soDesocupado, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir(key === "cidade" ? "asc" : "desc");
    }
  }

  if (isLoading) return <div className="p-6 text-scan-muted font-mono">Carregando imóveis…</div>;
  if (error) return <div className="p-6 text-scan-red font-mono">Erro: {(error as Error).message}</div>;

  return (
    <div className="p-4">
      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-4 items-center text-sm">
        <select value={uf} onChange={(e) => setUf(e.target.value)} className="filtro">
          <option value="">UF (todas)</option>
          {ufs.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <input
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
          placeholder="Cidade…"
          className="filtro"
        />
        <select value={modalidade} onChange={(e) => setModalidade(e.target.value)} className="filtro">
          <option value="">Modalidade (todas)</option>
          {modalidades.map((m) => <option key={m} value={m}>{MODALIDADE_LABEL[m] ?? m}</option>)}
        </select>
        <select
          value={descontoMin}
          onChange={(e) => setDescontoMin(Number(e.target.value))}
          className="filtro"
        >
          {DESCONTO_BUCKETS.map((b) => <option key={b.label} value={b.min}>Desconto {b.label}</option>)}
        </select>
        <label className="flex items-center gap-1 text-scan-muted">
          <input type="checkbox" checked={soFinanciamento} onChange={(e) => setSoFinanciamento(e.target.checked)} />
          aceita financiamento
        </label>
        <label className="flex items-center gap-1 text-scan-muted">
          <input type="checkbox" checked={soDesocupado} onChange={(e) => setSoDesocupado(e.target.checked)} />
          desocupado
        </label>
        <span className="text-scan-muted ml-auto font-mono text-xs">
          {filtered.length} / {rows.length} imóveis
        </span>
      </div>

      {/* Tabela / scanner */}
      <div className="overflow-x-auto border border-scan-border rounded">
        <table className="w-full text-sm font-mono">
          <thead className="bg-scan-panel text-scan-muted text-xs">
            <tr>
              <Th label="Imóvel" />
              <Th label="Cidade/UF" sortable onClick={() => toggleSort("cidade")} active={sortKey === "cidade"} />
              <Th label="Modalidade" />
              <Th label="Mínimo" sortable onClick={() => toggleSort("valor_minimo")} active={sortKey === "valor_minimo"} />
              <Th label="Avaliação" />
              <Th label="Desconto" sortable onClick={() => toggleSort("desconto")} active={sortKey === "desconto"} />
              <Th label="R$/m²" sortable onClick={() => toggleSort("preco_m2")} active={sortKey === "preco_m2"} />
              <Th label="Ocupação" />
              <Th label="Sinais" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => <Row key={r.property.codigoCaixa} row={r} />)}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="p-6 text-center text-scan-muted">Nenhum imóvel com esses filtros.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ label, sortable, onClick, active }: {
  label: string; sortable?: boolean; onClick?: () => void; active?: boolean;
}) {
  return (
    <th
      className={`text-left px-3 py-2 font-medium whitespace-nowrap ${sortable ? "cursor-pointer select-none hover:text-scan-text" : ""} ${active ? "text-scan-accent" : ""}`}
      onClick={onClick}
    >
      <span className="inline-flex items-center gap-1">{label}{sortable && <ArrowUpDown size={11} />}</span>
    </th>
  );
}

function Row({ row }: { row: ScannerRow }) {
  const { property: p, indicators: ind } = row;
  const f = ind.flags;
  return (
    <tr className="border-t border-scan-border hover:bg-scan-panel/60">
      <td className="px-3 py-2">
        <div className="text-scan-text">{p.tipo ?? "Imóvel"}</div>
        <div className="text-scan-muted text-[11px]">{p.bairro ?? p.endereco ?? p.codigoCaixa}</div>
      </td>
      <td className="px-3 py-2 whitespace-nowrap">{p.cidade ?? "—"}<span className="text-scan-muted">/{p.uf}</span></td>
      <td className="px-3 py-2 whitespace-nowrap text-scan-muted">{MODALIDADE_LABEL[p.modalidade] ?? p.modalidade}</td>
      <td className="px-3 py-2 whitespace-nowrap">{brl(p.valorMinimo)}</td>
      <td className="px-3 py-2 whitespace-nowrap text-scan-muted">{brl(p.valorAvaliacao)}</td>
      <td className={`px-3 py-2 font-bold ${descontoColor(ind.descontoSobreAvaliacao)}`}>{pct(ind.descontoSobreAvaliacao)}</td>
      <td className="px-3 py-2 whitespace-nowrap text-scan-muted">{num(ind.precoM2)}</td>
      <td className="px-3 py-2 whitespace-nowrap">
        <span className={p.situacaoOcupacao === SituacaoOcupacao.Desocupado ? "text-scan-green" : "text-scan-muted"}>
          {OCUPACAO_LABEL[p.situacaoOcupacao]}
        </span>
      </td>
      <td className="px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {f.oportunidadeForte && <Badge tone="green"><Flame size={11} /> forte</Badge>}
          {f.descontoRelevante && !f.oportunidadeForte && <Badge tone="green">desconto</Badge>}
          {p.aceitaFinanciamento && <Badge tone="blue">financ</Badge>}
          {p.aceitaFgts && <Badge tone="blue">FGTS</Badge>}
          {p.linkEdital && (
            <a href={p.linkEdital} target="_blank" rel="noreferrer" className="text-scan-accent inline-flex items-center">
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </td>
    </tr>
  );
}

function Badge({ children, tone }: { children: ReactNode; tone: "green" | "blue" }) {
  const cls = tone === "green"
    ? "bg-scan-green/15 text-scan-green border-scan-green/30"
    : "bg-scan-accent/15 text-scan-accent border-scan-accent/30";
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded border ${cls}`}>
      {children}
    </span>
  );
}

function cmp(a: ScannerRow, b: ScannerRow, key: SortKey): number {
  const av = sortVal(a, key);
  const bv = sortVal(b, key);
  if (typeof av === "string" || typeof bv === "string") {
    return String(av).localeCompare(String(bv), "pt-BR");
  }
  // nulls por ultimo
  if (av == null) return 1;
  if (bv == null) return -1;
  return av - bv;
}

function sortVal(r: ScannerRow, key: SortKey): number | string | null {
  switch (key) {
    case "desconto": return r.indicators.descontoSobreAvaliacao;
    case "preco_m2": return r.indicators.precoM2;
    case "valor_minimo": return r.property.valorMinimo;
    case "prazo": return r.indicators.prazoAteLeilaoDias;
    case "cidade": return r.property.cidade ?? "";
  }
}
