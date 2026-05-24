import Papa from "papaparse";
import type { ParseResult, ParsedTransaction, StatementParser } from "@/lib/types";

const HEADER_HINTS = ["transaction date", "value date", "withdrawal", "deposit"];

function parseDate(input: string): string | null {
  const s = input.trim();
  const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    const yyyy = y.length === 2 ? `20${y}` : y;
    return `${yyyy}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  const iso = s.match(/^\d{4}-\d{2}-\d{2}$/);
  if (iso) return s;
  return null;
}

function toNumber(v: string): number {
  const cleaned = v.replace(/[,\s]/g, "");
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export const iciciParser: StatementParser = {
  bank: "icici",
  async parse(file) {
    const text =
      file instanceof ArrayBuffer ? new TextDecoder().decode(file) : await file.text();

    const warnings: string[] = [];
    const lines = text.split(/\r?\n/);

    let headerIdx = -1;
    for (let i = 0; i < Math.min(lines.length, 30); i++) {
      const lower = lines[i].toLowerCase();
      if (HEADER_HINTS.filter((h) => lower.includes(h)).length >= 2) {
        headerIdx = i;
        break;
      }
    }
    if (headerIdx === -1) {
      warnings.push("Could not locate header row; assuming row 0");
      headerIdx = 0;
    }

    const csvBody = lines.slice(headerIdx).join("\n");
    const parsed = Papa.parse<Record<string, string>>(csvBody, {
      header: true,
      skipEmptyLines: true,
    });

    const txns: ParsedTransaction[] = [];
    for (const row of parsed.data) {
      const keys = Object.fromEntries(
        Object.entries(row).map(([k, v]) => [k.toLowerCase().trim(), v]),
      );
      const dateRaw =
        keys["transaction date"] ?? keys["txn date"] ?? keys["value date"] ?? "";
      const desc =
        keys["transaction remarks"] ??
        keys["description"] ??
        keys["narration"] ??
        keys["particulars"] ??
        "";
      const withdrawal = toNumber(keys["withdrawal amount (inr )"] ?? keys["withdrawal amount"] ?? keys["debit"] ?? "0");
      const deposit = toNumber(keys["deposit amount (inr )"] ?? keys["deposit amount"] ?? keys["credit"] ?? "0");
      const balance = toNumber(keys["balance (inr )"] ?? keys["balance"] ?? "0");

      const date = parseDate(dateRaw);
      if (!date || (!withdrawal && !deposit)) continue;

      const direction = withdrawal > 0 ? "debit" : "credit";
      const amount = withdrawal > 0 ? withdrawal : deposit;

      txns.push({
        txnDate: date,
        amount,
        direction,
        rawDescription: desc.trim(),
        balance: balance || undefined,
      });
    }

    if (txns.length === 0) {
      warnings.push("No transactions parsed — check CSV format");
    }

    return { bank: "icici", transactions: txns, warnings };
  },
};
