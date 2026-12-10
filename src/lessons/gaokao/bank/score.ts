import { checkNum, objPoints, scoreMulti, type Paper, type Question } from "./types";

/* Scoring shared by the mock exam and the 错题本. */

export type Answer = number[] | string | string[];
export type ExamState = {
  start: number | null;
  end: number | null;
  a: Record<string, Answer>;
  ticks: Record<string, boolean[][]>;
  flag: string[];
};
export const EMPTY: ExamState = { start: null, end: null, a: {}, ticks: {}, flag: [] };

export function answered(q: Question, a: Answer | undefined) {
  if (a === undefined) return false;
  if (q.type === "解答") return (a as string[]).some((x) => x.trim());
  return Array.isArray(a) ? a.length > 0 : a.trim() !== "";
}

/** Auto score of a choice / fill-in question. */
export function autoScore(q: Question, a: Answer | undefined, paper: Paper) {
  const full = objPoints(q, paper.scheme);
  if (a === undefined) return 0;
  if (q.type === "单选") return (a as number[])[0] === q.answer?.[0] ? full : 0;
  if (q.type === "多选") return scoreMulti(a as number[], q.answer ?? [], full);
  if (q.type === "填空") return checkNum(a as string, q.ans ?? NaN, q.tol, q.ansText) ? full : 0;
  return 0;
}

/** Score of a 解答题 from the marking points the student ticked. */
export function selfScore(q: Question, ticks: boolean[][] | undefined) {
  return (q.parts ?? []).reduce((s, p, i) => s + p.steps.reduce((t, st, j) => t + (ticks?.[i]?.[j] ? st.pts : 0), 0), 0);
}

export const bankKey = (id: string) => `gk-bank-${id}`;
export const examKey = (id: string) => `gk-exam-${id}`;
export const REVIEW_KEY = "gk-review";
export const historyKey = (id: string) => `gk-history-${id}`;
/** One finished attempt of a paper: when it was handed in and the final score. */
export type Attempt = { at: number; got: number; full: number };
