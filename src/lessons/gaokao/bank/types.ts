export type Subject = "数学" | "化学" | "物理" | "生物" | "地理";
export type QType = "单选" | "多选" | "填空" | "解答";

/** One scoring point of a worked solution. */
export type Step = { pts: number; text: string };
/** A sub-question of a 解答题; `ans` (if given) is auto-checked, the steps are the marking scheme. */
export type Part = { q: string; pts: number; ans?: number; tol?: number; ansText?: string; ansLabel?: string; steps: Step[] };

export type Question = {
  id: string;
  /** 原创: written here; 改编: our own rewrite of a known 题型 with new numbers and setting */
  kind: "原创" | "改编";
  subject: Subject;
  type: QType;
  /** 考点, used for filtering and the score report */
  topic: string;
  /** 1 基础 · 2 中档 · 3 较难 */
  level: 1 | 2 | 3;
  /** Always says it is 原创/改编 and, where honest, which real question's 题型 it follows. */
  ref: string;
  stem: string;
  /** key into FIGS (figures.tsx) */
  fig?: string;
  /** 单选/多选 */
  options?: string[];
  answer?: number[];
  /** 填空: numeric value (checked with an expression parser) and how to print it */
  ans?: number;
  tol?: number;
  ansText?: string;
  /** 解答 */
  parts?: Part[];
  /** 讲解: the reasoning, step by step */
  explain: string[];
  lesson?: { href: string; title: string };
};

export type Section = { title: string; note: string; qs: Question[] };
export type Paper = {
  id: string;
  subject: Subject;
  title: string;
  minutes: number;
  /** what this paper imitates and how it is scored */
  format: string;
  scheme: { single: number; multi: number; blank: number };
  sections: Section[];
};

export const LEVEL = { 1: "基础", 2: "中档", 3: "较难" } as const;

/** Points of an objective question in a paper. */
export function objPoints(q: Question, scheme: { single: number; multi: number; blank: number }) {
  return q.type === "单选" ? scheme.single : q.type === "多选" ? scheme.multi : q.type === "填空" ? scheme.blank : (q.parts ?? []).reduce((s, p) => s + p.pts, 0);
}

/** 新高考 multiple choice: all right → full marks; a correct subset → share per correct option; any wrong → 0. */
export function scoreMulti(chosen: number[], answer: number[], full: number) {
  if (!chosen.length || chosen.some((c) => !answer.includes(c))) return 0;
  if (chosen.length === answer.length) return full;
  return (full / answer.length) * chosen.length;
}

/**
 * Parse what a student types into a number: 1/2, −3, √3/3, 2√5, π/3, 2^10, sqrt(2), (1+√5)/2 …
 * A tiny recursive-descent parser, no eval.
 */
const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

export function parseExpr(raw: string): number {
  const s = raw
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^(${[...m].map((c) => SUP[c]).join("")})`)
    .replace(/(\d)[eE]([-+]?\d)/g, "$1*10^$2")
    .replace(/\s+/g, "")
    .replace(/[−–—]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/（/g, "(")
    .replace(/）/g, ")")
    .replace(/sqrt/gi, "√")
    .replace(/pi/gi, "π")
    .replace(/%$/, "/100");
  let i = 0;
  const peek = () => s[i];
  const num = (): number => {
    const m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));
    if (!m) throw new Error("num");
    i += m[0].length;
    return parseFloat(m[0]);
  };
  const atom = (): number => {
    const c = peek();
    if (c === "(") {
      i++;
      const v = expr();
      if (peek() !== ")") throw new Error(")");
      i++;
      return v;
    }
    if (c === "√") {
      i++;
      return Math.sqrt(atom());
    }
    if (c === "π") {
      i++;
      return Math.PI;
    }
    if (c === "e") {
      i++;
      return Math.E;
    }
    return num();
  };
  const power = (): number => {
    const b = atom();
    if (peek() === "^") {
      i++;
      return b ** unary();
    }
    return b;
  };
  const unary = (): number => {
    if (peek() === "-") {
      i++;
      return -unary();
    }
    if (peek() === "+") {
      i++;
      return unary();
    }
    return power();
  };
  // implicit multiplication: 2√3, 3π, 2(1+x)
  const term = (): number => {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === "*") {
        i++;
        v *= unary();
      } else if (c === "/") {
        i++;
        v /= unary();
      } else if (c === "√" || c === "π" || c === "e" || c === "(" || (c !== undefined && /\d/.test(c))) v *= power();
      else return v;
    }
  };
  const expr = (): number => {
    let v = term();
    for (;;) {
      if (peek() === "+") {
        i++;
        v += term();
      } else if (peek() === "-") {
        i++;
        v -= term();
      } else return v;
    }
  };
  try {
    const v = expr();
    return i === s.length ? v : NaN;
  } catch {
    return NaN;
  }
}

export const close = (a: number, b: number, tol?: number) => Number.isFinite(a) && Math.abs(a - b) <= (tol ?? Math.max(1e-3, Math.abs(b) * 5e-3));

/** Check a typed answer. Percent answers (ansText has “%”) accept 90, 90% and 0.9 alike. */
export function checkNum(raw: string, ans: number, tol?: number, ansText?: string) {
  const v = parseExpr(raw);
  if (close(v, ans, tol)) return true;
  return !!ansText?.includes("%") && (close(v * 100, ans, tol) || close(v / 100, ans, tol));
}
