/**
 * Shareable 随机组卷 links: the question ids travel in the address, so a teacher can send one link
 * and everyone who opens it gets the same questions in the same order. No accounts, no server.
 *
 *   /gaokao/zujuan?bank=math&ids=m01.m17.m42&min=25
 *
 * Pure functions (no React, no window) so scripts/check-share-links.ts can test them.
 */
import type { QType } from "./types";

/** Minutes per question when the link carries no time (same estimate as the builder). */
export const PER: Record<QType, number> = { 单选: 2.5, 多选: 4, 填空: 4, 解答: 14 };
export const SHARE_MAX_QS = 60;
export const SHARE_MIN_MINUTES = 5;
export const SHARE_MAX_MINUTES = 240;
const SEP = ".";

export type ShareSel = { bank: string; ids: string[]; minutes: number };
type BankLike = { id: string; title: string; qs: { id: string; type: QType }[] };

export const estimateMinutes = (types: QType[]) => Math.max(SHARE_MIN_MINUTES, Math.round(types.reduce((s, t) => s + PER[t], 0) / 5) * 5);

/** Query string (without “?”) for a selection. */
export function shareQuery(sel: ShareSel) {
  const p = new URLSearchParams();
  p.set("bank", sel.bank);
  p.set("ids", sel.ids.join(SEP));
  p.set("min", String(sel.minutes));
  return p.toString();
}

export const sharePath = (sel: ShareSel) => `/gaokao/zujuan?${shareQuery(sel)}`;

export type ShareParse =
  | { ok: true; sel: ShareSel; dropped: number; bankTitle: string }
  | { ok: false; error: string };

/**
 * Read a share link's query string. Returns null when the address has no share parameters at all.
 * Unknown or repeated ids are dropped (and counted), the list is cut at SHARE_MAX_QS, and a missing
 * or out-of-range time falls back to the builder's estimate. The order in the link is kept.
 */
export function parseShare(search: string, banks: BankLike[]): ShareParse | null {
  const p = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  if (!p.has("bank") && !p.has("ids")) return null;
  const bank = banks.find((b) => b.id === p.get("bank"));
  if (!bank) return { ok: false, error: "链接里的学科不存在" };
  const byId = new Map(bank.qs.map((q) => [q.id, q]));
  const raw = (p.get("ids") ?? "").split(SEP).map((s) => s.trim()).filter(Boolean);
  const ids: string[] = [];
  for (const id of raw) if (byId.has(id) && !ids.includes(id)) ids.push(id);
  const kept = ids.slice(0, SHARE_MAX_QS);
  if (!kept.length) return { ok: false, error: "链接里的题目在题库里都找不到了" };
  const min = Number(p.get("min"));
  const minutes =
    Number.isInteger(min) && min >= SHARE_MIN_MINUTES && min <= SHARE_MAX_MINUTES ? min : estimateMinutes(kept.map((id) => byId.get(id)!.type));
  return { ok: true, sel: { bank: bank.id, ids: kept, minutes }, dropped: raw.length - kept.length, bankTitle: bank.title };
}

export const sameSel = (a: ShareSel | null, b: ShareSel) =>
  !!a && a.bank === b.bank && a.minutes === b.minutes && a.ids.length === b.ids.length && a.ids.every((id, i) => id === b.ids[i]);
