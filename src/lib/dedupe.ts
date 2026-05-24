import type { ParsedTransaction } from "@/lib/types";

export async function dedupeHash(
  accountId: string,
  txn: ParsedTransaction,
): Promise<string> {
  const key = `${accountId}|${txn.txnDate}|${txn.amount}|${txn.direction}|${txn.rawDescription}`;
  const data = new TextEncoder().encode(key);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
