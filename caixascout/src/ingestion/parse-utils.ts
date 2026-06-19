/**
 * Utilitarios puros de parsing para o formato brasileiro usado pela Caixa.
 * Sem efeitos colaterais; cobertos por testes unitarios.
 */

/**
 * Converte um valor monetario em formato BR ("55.000,00", "R$ 1.234,50")
 * para number. Retorna null quando vazio ou nao numerico.
 *
 * @param raw texto bruto da celula
 * @returns valor em reais (number) ou null
 */
export function parseMoneyBR(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const cleaned = raw
    .replace(/r\$/i, "")
    .replace(/\s/g, "")
    .replace(/\./g, "") // separador de milhar
    .replace(",", "."); // separador decimal
  if (cleaned === "" || cleaned === "-") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/**
 * Converte um percentual BR ("13,50", "13,50%", "13.5") para fracao 0..1.
 * "13,50" -> 0.135. Retorna null quando vazio/invalido.
 *
 * @param raw texto bruto
 * @returns fracao (0..1) ou null
 */
export function parsePercentBR(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const cleaned = raw.replace(/%/g, "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  if (cleaned === "" || cleaned === "-") return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return null;
  return n / 100;
}

/**
 * Extrai a area privativa em m2 de um texto livre de descricao da Caixa,
 * por ex. "Apartamento, 63.39 de area privativa, 2 quarto(s)".
 *
 * @param descricao texto livre
 * @returns area em m2 ou null
 */
export function parseAreaM2(descricao: string | null | undefined): number | null {
  if (!descricao) return null;
  const flat = descricao.normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const m = flat.match(/(\d+(?:[.,]\d+)?)\s*(?:de\s+)?(?:area|m2|m)/i);
  if (!m) return null;
  // Em descricoes de area, "." e "," sao separador DECIMAL (sem milhar):
  // "58.40" -> 58.4, "120,00" -> 120. Se houver ambos, assume formato BR.
  const num = m[1];
  const normalized = num.includes(",")
    ? num.replace(/\./g, "").replace(",", ".")
    : num;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/**
 * Converte data BR ("19/06/2026" ou "19-06-2026") em ISO "yyyy-mm-dd".
 * Retorna null quando vazio/invalido.
 */
export function parseDateBR(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const m = raw.trim().match(/(\d{2})[/\-.](\d{2})[/\-.](\d{4})/);
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const day = Number(dd);
  const month = Number(mm);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Parser de CSV minimalista resiliente a aspas e ao delimitador da Caixa (`;`).
 * Suporta campos entre aspas com delimitador/aspas escapadas internamente.
 *
 * @param text conteudo completo do CSV (ja decodificado para UTF-8)
 * @param delimiter delimitador de campo (default ";")
 * @returns matriz de linhas, cada uma um array de celulas (string)
 */
export function parseCsv(text: string, delimiter = ";"): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  // ultima celula/linha (se houver conteudo pendente)
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
