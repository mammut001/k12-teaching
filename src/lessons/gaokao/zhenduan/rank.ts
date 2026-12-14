import { objPoints, type Paper, type Question } from "../bank/types";

/**
 * Scoring and ranking of the 摸底 by 板块. Kept free of the question banks so the client page can
 * use it without bundling them; `math.ts` holds the data. `scripts/diagnostic-check.ts` runs these.
 */

export type BlockScore = { id: string; name: string; got: number; full: number };

/** Points per 板块: section i of the paper is 板块 i. */
export function blockScores(paper: Paper, blocks: { id: string; name: string }[], scoreOf: (q: Question) => number): BlockScore[] {
  return blocks.map((b, i) => {
    const qs = paper.sections[i].qs;
    return { id: b.id, name: b.name, got: qs.reduce((s, q) => s + scoreOf(q), 0), full: qs.reduce((s, q) => s + objPoints(q, paper.scheme), 0) };
  });
}

/** 板块 from the lowest score rate to the highest; ties keep the paper's order. */
export function rankBlocks(scores: BlockScore[]): BlockScore[] {
  return scores
    .map((s, i) => [s, i] as const)
    .sort(([a, ia], [b, ib]) => a.got / a.full - b.got / b.full || ia - ib)
    .map(([s]) => s);
}

/** A 板块 is weak when any of its points were lost. */
export const isWeak = (s: BlockScore) => s.got < s.full;

/** Which advice a weak 板块 gets: the easier drill when under half of its points were scored. */
export const adviceLevel = (s: BlockScore): "low" | "high" => (s.got / s.full < 0.5 ? "low" : "high");

export type Suggestion = { id: string; href: string; label: string };
export type Drill = { level: 1 | 2 | 3; href: string; label: string; count: number };
export type AdviceSet = { drill: Drill; suggest: Suggestion[] };
/** What the report shows for a weak 板块: `low` when its score rate is under half, `high` otherwise. */
export type Advice = { block: string; name: string; lessons: { href: string; title: string }[]; low: AdviceSet; high: AdviceSet };

/** One finished 摸底, as stored under DIAG_RESULT_KEY (newest last). */
export type DiagResult = { at: number; blocks: BlockScore[] };

export const DIAG_ID = "zhenduan-math";
/** Summary of every finished 摸底, kept in localStorage through store.ts. */
export const DIAG_RESULT_KEY = "gk-zhenduan-math";
export const DIAG_HREF = "/gaokao/zhenduan/math";
