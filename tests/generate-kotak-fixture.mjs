// Generates tests/fixtures/kotak-sample.xlsx with a Kotak-like layout.
// Run: node tests/generate-kotak-fixture.mjs
import * as XLSX from "xlsx";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "fixtures", "kotak-sample.xlsx");

const aoa = [
  ["Kotak Mahindra Bank Ltd."],
  ["Statement of Account"],
  ["Account No: 1234567890   Branch: Mumbai"],
  ["Period: 01-Apr-2026 to 30-Apr-2026"],
  [],
  ["Date", "Narration", "Chq/Ref No.", "Withdrawal (Dr)", "Deposit (Cr)", "Balance"],
  ["01-04-2026", "OPENING BALANCE", "", 0, 0, 58200.00],
  ["03-04-2026", "UPI-ZEPTO INDIA-zepto@axis-411111", "REF411111", 678.00, 0, 57522.00],
  ["05-04-2026", "UPI-OLA CABS-olacabs@hdfc-411222", "REF411222", 312.00, 0, 57210.00],
  ["08-04-2026", "POS PURCHASE DMART HYPERMART", "POS9988", 1850.00, 0, 55360.00],
  ["10-04-2026", "NEFT-AIRTEL POSTPAID-BILL", "AXISN1234", 599.00, 0, 54761.00],
  ["12-04-2026", "UPI-GROWW INVEST-groww@icici-411333", "REF411333", 10000.00, 0, 44761.00],
  ["15-04-2026", "INTEREST CREDIT", "INTAPR26", 0, 245.50, 45006.50],
  ["18-04-2026", "UPI-RAPIDO BIKE-rapido@yesbank", "REF411444", 89.00, 0, 44917.50],
  ["22-04-2026", "POS PURCHASE STARBUCKS COFFEE", "POS9989", 425.00, 0, 44492.50],
  ["25-04-2026", "UPI-SPOTIFY INDIA-spotify@hdfc", "REF411555", 119.00, 0, 44373.50],
  ["28-04-2026", "IMPS-TRANSFER FROM SELF ICICI", "IMPS77665", 0, 20000.00, 64373.50],
  ["30-04-2026", "UPI-PHARMEASY-pharmeasy@icici", "REF411666", 540.00, 0, 63833.50],
  [],
  ["*** End of Statement ***"],
];

const ws = XLSX.utils.aoa_to_sheet(aoa);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, "Statement");
const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
writeFileSync(outPath, buf);
console.log(`wrote ${outPath} (${buf.length} bytes)`);
