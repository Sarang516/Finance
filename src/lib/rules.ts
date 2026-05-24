import type { ParsedTransaction } from "@/lib/types";

export interface CategoryRule {
  id: string;
  priority: number;
  matchType: "contains" | "regex";
  matchValue: string;
  targetCategoryId: string;
  enabled: boolean;
}

export function applyRules(
  txn: ParsedTransaction,
  rules: CategoryRule[],
): string | null {
  const haystack = `${txn.rawDescription} ${txn.merchant ?? ""}`.toLowerCase();
  const sorted = [...rules]
    .filter((r) => r.enabled)
    .sort((a, b) => a.priority - b.priority);

  for (const rule of sorted) {
    if (rule.matchType === "contains") {
      if (haystack.includes(rule.matchValue.toLowerCase())) return rule.targetCategoryId;
    } else {
      try {
        if (new RegExp(rule.matchValue, "i").test(haystack)) return rule.targetCategoryId;
      } catch {
        // skip invalid regex
      }
    }
  }
  return null;
}
