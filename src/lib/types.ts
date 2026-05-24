export type Bank = "icici" | "kotak" | "dbs";
export type Direction = "debit" | "credit";

export interface ParsedTransaction {
  txnDate: string;
  amount: number;
  direction: Direction;
  rawDescription: string;
  merchant?: string;
  balance?: number;
  reference?: string;
}

export interface ParseResult {
  bank: Bank;
  transactions: ParsedTransaction[];
  warnings: string[];
}

export interface StatementParser {
  bank: Bank;
  parse(file: File | ArrayBuffer): Promise<ParseResult>;
}
