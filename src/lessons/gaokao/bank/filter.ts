import type { Question } from "./types";

/**
 * The question-bank filter that a link can preselect through the address hash, e.g.
 * `/gaokao/tiku/math#topic=导数&level=2` (used by the mock-exam report and the 摸底 report).
 * Pure, so `scripts/diagnostic-check.ts` runs exactly the filter the page runs.
 */
export type BankFilter = { topic: string; level: 0 | 1 | 2 | 3 };

export function parseBankHash(hash: string): BankFilter {
  const get = (k: string) => {
    const m = new RegExp(`(?:^|[#&])${k}=([^&]+)`).exec(hash);
    if (!m) return "";
    try {
      return decodeURIComponent(m[1]);
    } catch {
      return "";
    }
  };
  const lv = Number(get("level"));
  return { topic: get("topic"), level: lv === 1 || lv === 2 || lv === 3 ? lv : 0 };
}

export function bankHash(f: { topic: string; level?: number }) {
  return `#topic=${encodeURIComponent(f.topic)}${f.level ? `&level=${f.level}` : ""}`;
}

/** Questions a hash filter shows (an empty topic or level 0 means “全部”). */
export function inBankFilter(q: Question, f: BankFilter) {
  return (!f.topic || q.topic === f.topic) && (!f.level || q.level === f.level);
}
