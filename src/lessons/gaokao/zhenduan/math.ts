import { BANKS } from "../bank";
import { bankHash } from "../bank/filter";
import type { Answer } from "../bank/score";
import { LEVEL, type Paper, type Question } from "../bank/types";

import { DIAG_ID, type Advice, type Drill, type Suggestion } from "./rank";

/**
 * 数学摸底（/gaokao/zhenduan/math）: a 25-minute, 15-question paper drawn from the maths bank, one
 * section per 板块. After hand-in the report ranks the 板块 by score rate and, for each weak one,
 * links the lessons, a pre-filtered bank view and three questions to do first.
 *
 * Server-only data (it reads the whole bank); the scoring and ranking are in `rank.ts`.
 * `scripts/diagnostic-check.ts` checks the very data the page uses.
 */

export const DIAG_MINUTES = 25;

export type BlockId = "jichu" | "hanshu" | "sanjiao" | "shulie" | "liti" | "yuanzhui" | "gailv";

export type Block = {
  id: BlockId;
  name: string;
  /** bank topics that belong to this 板块 (used for the suggested questions) */
  topics: string[];
  /** bank topic the “题库里练” link filters on */
  drill: string;
  /** questions of the 摸底 (ids in the maths bank) */
  qs: string[];
  /**
   * Where to go back to learn it.
   * TODO(阶段 2): when the 数学题型精讲 pages are in curriculum.ts, put those /math/<题型 slug> pages
   * first here. This is the only place the 摸底 report takes lesson links from.
   */
  lessons: { href: string; title: string }[];
};

/** Six core 板块 of the 新高考 maths paper, plus the 基础题 that open every paper. */
export const BLOCKS: Block[] = [
  {
    id: "jichu",
    name: "基础题",
    topics: ["集合与不等式", "复数", "平面向量"],
    drill: "集合与不等式",
    qs: ["m01", "m02"],
    lessons: [
      { href: "/math/jihe", title: "集合与常用逻辑用语" },
      { href: "/math/fushu", title: "复数" },
      { href: "/math/xiangliang", title: "平面向量" },
    ],
  },
  {
    id: "hanshu",
    name: "函数与导数",
    topics: ["导数", "函数性质", "函数与方程", "指数与对数"],
    drill: "导数",
    qs: ["m60", "m10", "m38"],
    lessons: [
      { href: "/math/daoshu", title: "导数及其应用" },
      { href: "/math/hanshu", title: "函数的概念与性质" },
      { href: "/math/gk-daoshu", title: "高考专题：函数与导数" },
    ],
  },
  {
    id: "sanjiao",
    name: "三角函数与解三角形",
    topics: ["三角函数", "三角恒等变换", "解三角形"],
    drill: "三角函数",
    qs: ["m14", "m23"],
    lessons: [
      { href: "/math/sanjiao", title: "三角函数" },
      { href: "/math/gk-jiesanjiao", title: "高考专题：解三角形" },
    ],
  },
  {
    id: "shulie",
    name: "数列",
    topics: ["数列"],
    drill: "数列",
    qs: ["m05", "m22"],
    lessons: [
      { href: "/math/shulie", title: "数列" },
      { href: "/math/gk-shulie", title: "高考专题：数列" },
    ],
  },
  {
    id: "liti",
    name: "立体几何",
    topics: ["立体几何"],
    drill: "立体几何",
    qs: ["m26", "m07"],
    lessons: [
      { href: "/math/liti", title: "立体几何初步" },
      { href: "/math/kongjian", title: "空间向量与立体几何" },
      { href: "/math/gk-liti", title: "高考专题：立体几何" },
    ],
  },
  {
    id: "yuanzhui",
    name: "圆锥曲线",
    topics: ["圆锥曲线", "直线与圆"],
    drill: "圆锥曲线",
    qs: ["m40", "m08"],
    lessons: [
      { href: "/math/yuanzhui", title: "圆锥曲线的方程" },
      { href: "/math/zhixianyuan", title: "直线和圆的方程" },
      { href: "/math/gk-yuanzhui", title: "高考专题：圆锥曲线" },
    ],
  },
  {
    id: "gailv",
    name: "概率统计",
    topics: ["概率", "统计", "概率统计", "计数原理"],
    drill: "概率",
    qs: ["m12", "m13"],
    lessons: [
      { href: "/math/gailv", title: "概率" },
      { href: "/math/fenbu", title: "随机变量及其分布" },
      { href: "/math/gk-gailv", title: "高考专题：概率统计" },
    ],
  },
];

export const CORE_BLOCKS: BlockId[] = ["hanshu", "sanjiao", "shulie", "liti", "yuanzhui", "gailv"];

const BANK = BANKS.math;
const byId = new Map(BANK.qs.map((q) => [q.id, q]));
const need = (id: string) => {
  const q = byId.get(id);
  if (!q) throw new Error(`摸底 uses ${id}, which is not in the maths bank`);
  return q;
};

const CN = ["一", "二", "三", "四", "五", "六", "七", "八"];

export const DIAG_PAPER: Paper = {
  id: DIAG_ID,
  subject: "数学",
  title: "数学摸底 · 25 分钟",
  minutes: DIAG_MINUTES,
  format:
    "15 道选择和填空，覆盖新高考数学卷的六个核心板块（函数与导数、三角函数与解三角形、数列、立体几何、圆锥曲线、概率统计，每块 2 到 3 题）和开卷的基础题。题目取自本站数学题库的基础和中档题。交卷后按板块算得分率，从低到高排好，每个薄弱板块给出该回去看的课、筛好的题库和建议先做的 3 道题。",
  scheme: { single: 5, multi: 6, blank: 5 },
  sections: BLOCKS.map((b, i) => ({
    title: `${CN[i]}、${b.name}`,
    note: `${b.qs.length} 题。`,
    qs: b.qs.map(need),
  })),
};

/* ───────── the weak-area advice, worked out on the server ───────── */

const TYPE_ORDER = { 单选: 0, 多选: 1, 填空: 2, 解答: 3 } as const;
const diagIds = new Set(BLOCKS.flatMap((b) => b.qs));

function drillFor(topic: string, pick: "low" | "high"): Drill {
  const levels = [...new Set(BANK.qs.filter((q) => q.topic === topic).map((q) => q.level))].sort((a, b) => a - b);
  if (!levels.length) throw new Error(`摸底: no bank question has topic ${topic}`);
  const level = pick === "low" ? levels[0] : (levels[1] ?? levels[0]);
  return {
    level,
    href: `/gaokao/tiku/math${bankHash({ topic, level })}`,
    label: `题库：${topic} · ${LEVEL[level]}`,
    count: BANK.qs.filter((q) => q.topic === topic && q.level === level).length,
  };
}

/** Three bank questions of the 板块 that are not in the 摸底, closest to the drill level first. */
function suggestFor(b: Block, level: number): Suggestion[] {
  const pool = BANK.qs.filter((q) => b.topics.includes(q.topic) && !diagIds.has(q.id));
  return pool
    .map((q) => [q, BANK.qs.indexOf(q)] as const)
    .sort(([a, ia], [c, ic]) => Math.abs(a.level - level) - Math.abs(c.level - level) || a.level - c.level || TYPE_ORDER[a.type] - TYPE_ORDER[c.type] || ia - ic)
    .slice(0, 3)
    .map(([q, i]) => ({ id: q.id, href: `/gaokao/tiku/math#${q.id}`, label: `题库第 ${i + 1} 题 · ${q.topic} · ${q.type} · ${LEVEL[q.level]}` }));
}

export function adviceFor(b: Block): Advice {
  const low = drillFor(b.drill, "low");
  const high = drillFor(b.drill, "high");
  return {
    block: b.id,
    name: b.name,
    lessons: b.lessons,
    low: { drill: low, suggest: suggestFor(b, low.level) },
    high: { drill: high, suggest: suggestFor(b, high.level) },
  };
}

export const ADVICE: Advice[] = BLOCKS.map(adviceFor);

/** The correct answer of an objective question, in the form the exam stores answers. */
export function correctAnswer(q: Question): Answer {
  if (q.type === "单选" || q.type === "多选") return [...(q.answer ?? [])];
  if (q.type === "填空") return q.ansText ?? String(q.ans);
  throw new Error(`摸底 has only objective questions, ${q.id} is ${q.type}`);
}
