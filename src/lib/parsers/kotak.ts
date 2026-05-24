import * as XLSX from "xlsx";
import type { ParseResult, ParsedTransaction, StatementParser } from "@/lib/types";

function parseDate(input: unknown): string | null {
  if (input instanceof Date) {
    return input.toISOString().slice(0, 10);
  }
  if (typeof input === "number") {
    const d = XLSX.SSF.parse_date_code(input);
    if (!d) return null;
    return `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
  }
  if (typeof input === "string") {
    const m = input.trim().match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
    if (m) {
      const [, d, mo, y] = m;
      const yyyy = y.length === 2 ? `20${y}` : y;
      return `${yyyy}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
    }
  }
  return null;
}

function toNumber(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.replace(/[,\s]/g, ""));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

const HEADER_KEYS = ["date", "narration", "description", "withdrawal", "deposit", "amount"];

export const kotakParser: StatementParser = {
  bank: "kotak",
  async parse(file) {
    const buffer = file instanceof ArrayBuffer ? file : await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: "array", cellDates: true });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    if (!sheet) {
      return { bank: "kotak", transactions: [], warnings: ["No sheet found in workbook"] };
    }

    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "" });

    let headerIdx = -1;
    for (let i = 0; i < Math.min(rows.length, 30); i++) {
      const joined = (rows[i] ?? []).join(" ").toLowerCase();
      if (HEADER_KEYS.filter((k) => joined.includes(k)).length >= 2) {
        headerIdx = i;
        break;
      }
    }

    const warnings: string[] = [];
    if (headerIdx === -1) {
      warnings.push("Header row not found in Kotak XLS");
      return { bank: "kotak", transactions: [], warnings };
    }

    const headers = (rows[headerIdx] as unknown[]).map((h) => String(h).toLowerCase().trim());
    const idx = (...names: string[]) =>
      headers.findIndex((h) => names.some((n) => h.includes(n)));

    const dateCol = idx("date");
    const descCol = idx("narration", "description", "particulars");
    const debitCol = idx("withdrawal", "debit");
    const creditCol = idx("deposit", "credit");
    const balanceCol = idx("balance");

    const txns: ParsedTransaction[] = [];
    for (let i = headerIdx + 1; i < rows.length; i++) {
      const row = rows[i] as unknown[];
      if (!row || row.length === 0) continue;

      const date = parseDate(row[dateCol]);
      const desc = String(row[descCol] ?? "").trim();
      const debit = toNumber(row[debitCol]);
      const credit = toNumber(row[creditCol]);
      const balance = toNumber(row[balanceCol]);

      if (!date || (!debit && !credit)) continue;

      txns.push({
        txnDate: date,
        amount: debit || credit,
        direction: debit > 0 ? "debit" : "credit",
        rawDescription: desc,
        balance: balance || undefined,
      });
    }

    if (txns.length === 0) warnings.push("No transactions parsed from Kotak XLS");

    return { bank: "kotak", transactions: txns, warnings };
  },
};
