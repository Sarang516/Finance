import type { Bank, StatementParser } from "@/lib/types";
import { iciciParser } from "./icici";
import { kotakParser } from "./kotak";

export const parsers: Record<Exclude<Bank, "dbs">, StatementParser> = {
  icici: iciciParser,
  kotak: kotakParser,
};

export function getParser(bank: Bank): StatementParser {
  if (bank === "dbs") {
    throw new Error("DBS parser not implemented in v1");
  }
  return parsers[bank];
}
