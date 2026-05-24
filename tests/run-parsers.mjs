// Runs both parsers against the fixture files and prints results.
// Run: node tests/run-parsers.mjs
//
// Uses tsx to load TypeScript source directly. If tsx isn't available,
// fallback to a tiny inline import via the built JS (after `npm run build`)
// is not used here — we keep it simple and require tsx via npx.

import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const mod = (rel) => pathToFileURL(resolve(root, rel)).href;

// Polyfill File for Node (Node 20+ has it natively, but be safe).
if (typeof File === "undefined") {
  const { File: NodeFile } = await import("node:buffer");
  globalThis.File = NodeFile;
}

const { iciciParser } = await import(mod("src/lib/parsers/icici.ts"));
const { kotakParser } = await import(mod("src/lib/parsers/kotak.ts"));
const { applyRules } = await import(mod("src/lib/rules.ts"));
const { dedupeHash } = await import(mod("src/lib/dedupe.ts"));

// Tiny in-memory rules mirror of supabase/seed.sql so we can demonstrate
// categorization without a database.
const SAMPLE_RULES = [
  { id: "salary", priority: 5, matchType: "contains", matchValue: "salary", targetCategoryId: "Salary", enabled: true },
  { id: "salary2", priority: 5, matchType: "contains", matchValue: "neft cr-accenture", targetCategoryId: "Salary", enabled: true },
  { id: "zerodha", priority: 8, matchType: "contains", matchValue: "zerodha", targetCategoryId: "Investments", enabled: true },
  { id: "groww", priority: 8, matchType: "contains", matchValue: "groww", targetCategoryId: "Investments", enabled: true },
  { id: "swiggy", priority: 10, matchType: "contains", matchValue: "swiggy", targetCategoryId: "Food & Dining", enabled: true },
  { id: "zomato", priority: 10, matchType: "contains", matchValue: "zomato", targetCategoryId: "Food & Dining", enabled: true },
  { id: "starbucks", priority: 15, matchType: "contains", matchValue: "starbucks", targetCategoryId: "Food & Dining", enabled: true },
  { id: "bigbasket", priority: 20, matchType: "contains", matchValue: "bigbasket", targetCategoryId: "Groceries", enabled: true },
  { id: "blinkit", priority: 20, matchType: "contains", matchValue: "blinkit", targetCategoryId: "Groceries", enabled: true },
  { id: "zepto", priority: 20, matchType: "contains", matchValue: "zepto", targetCategoryId: "Groceries", enabled: true },
  { id: "dmart", priority: 20, matchType: "contains", matchValue: "dmart", targetCategoryId: "Groceries", enabled: true },
  { id: "uber", priority: 30, matchType: "contains", matchValue: "uber", targetCategoryId: "Transport", enabled: true },
  { id: "ola", priority: 30, matchType: "contains", matchValue: "olacabs", targetCategoryId: "Transport", enabled: true },
  { id: "rapido", priority: 30, matchType: "contains", matchValue: "rapido", targetCategoryId: "Transport", enabled: true },
  { id: "amazon", priority: 40, matchType: "contains", matchValue: "amazon", targetCategoryId: "Shopping", enabled: true },
  { id: "myntra", priority: 40, matchType: "contains", matchValue: "myntra", targetCategoryId: "Shopping", enabled: true },
  { id: "airtel", priority: 50, matchType: "contains", matchValue: "airtel", targetCategoryId: "Bills & Utilities", enabled: true },
  { id: "netflix", priority: 60, matchType: "contains", matchValue: "netflix", targetCategoryId: "Entertainment", enabled: true },
  { id: "spotify", priority: 60, matchType: "contains", matchValue: "spotify", targetCategoryId: "Entertainment", enabled: true },
  { id: "pharmeasy", priority: 70, matchType: "contains", matchValue: "pharmeasy", targetCategoryId: "Health", enabled: true },
  { id: "imps", priority: 90, matchType: "contains", matchValue: "imps", targetCategoryId: "Transfers", enabled: true },
  { id: "atm", priority: 95, matchType: "contains", matchValue: "atm wdl", targetCategoryId: "Cash & ATM", enabled: true },
];

const RUPEE = (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

async function runIcici() {
  console.log("\n=== ICICI CSV ===");
  const path = resolve(root, "tests/fixtures/icici-sample.csv");
  const buf = await readFile(path);
  const result = await iciciParser.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  console.log(`parsed ${result.transactions.length} transactions`);
  if (result.warnings.length) console.log(`warnings: ${result.warnings.join("; ")}`);

  let totalDebit = 0, totalCredit = 0, categorized = 0;
  for (const t of result.transactions) {
    const cat = applyRules(t, SAMPLE_RULES);
    if (cat) categorized++;
    if (t.direction === "debit") totalDebit += t.amount; else totalCredit += t.amount;
    const hash = (await dedupeHash("acc-icici-1", t)).slice(0, 10);
    console.log(`  ${t.txnDate}  ${t.direction === "debit" ? "-" : "+"}${RUPEE(t.amount).padStart(12)}  ${(cat ?? "—").padEnd(20)}  ${hash}  ${t.rawDescription.slice(0, 50)}`);
  }
  console.log(`debits ${RUPEE(totalDebit)}  credits ${RUPEE(totalCredit)}  categorized ${categorized}/${result.transactions.length}`);
}

async function runKotak() {
  console.log("\n=== Kotak XLS ===");
  const path = resolve(root, "tests/fixtures/kotak-sample.xlsx");
  const buf = await readFile(path);
  const result = await kotakParser.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  console.log(`parsed ${result.transactions.length} transactions`);
  if (result.warnings.length) console.log(`warnings: ${result.warnings.join("; ")}`);

  let totalDebit = 0, totalCredit = 0, categorized = 0;
  for (const t of result.transactions) {
    const cat = applyRules(t, SAMPLE_RULES);
    if (cat) categorized++;
    if (t.direction === "debit") totalDebit += t.amount; else totalCredit += t.amount;
    const hash = (await dedupeHash("acc-kotak-1", t)).slice(0, 10);
    console.log(`  ${t.txnDate}  ${t.direction === "debit" ? "-" : "+"}${RUPEE(t.amount).padStart(12)}  ${(cat ?? "—").padEnd(20)}  ${hash}  ${t.rawDescription.slice(0, 50)}`);
  }
  console.log(`debits ${RUPEE(totalDebit)}  credits ${RUPEE(totalCredit)}  categorized ${categorized}/${result.transactions.length}`);
}

async function testDedupe() {
  console.log("\n=== Dedupe sanity ===");
  const t = { txnDate: "2026-04-02", amount: 485, direction: "debit", rawDescription: "Swiggy" };
  const a = await dedupeHash("acc1", t);
  const b = await dedupeHash("acc1", t);
  const c = await dedupeHash("acc2", t);
  console.log(`same input    -> match:    ${a === b ? "OK" : "FAIL"}`);
  console.log(`diff account  -> different: ${a !== c ? "OK" : "FAIL"}`);
}

await runIcici();
await runKotak();
await testDedupe();
console.log("\nall done.");
