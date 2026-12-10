import { MATH_BANK } from "./math";
import { MATH_PAPER_1 } from "./math-paper-1";
import type { Paper, Question } from "./types";

export type Bank = { id: string; subject: "数学" | "化学"; title: string; lede: string; qs: Question[] };

export const BANKS: Record<string, Bank> = {
  math: {
    id: "math",
    subject: "数学",
    title: "数学题库",
    lede: "按新高考数学卷的题型编写的原创题：单选、多选、填空、解答。选择填空自动判分，解答题给出分步评分标准；每道题都有讲解，并链接回对应的课和高考专题。",
    qs: MATH_BANK,
  },
};

export const PAPERS: Record<string, Paper> = {
  [MATH_PAPER_1.id]: MATH_PAPER_1,
};

export const typeCount = (qs: Question[]) => {
  const c: Record<string, number> = {};
  for (const q of qs) c[q.type] = (c[q.type] ?? 0) + 1;
  return (["单选", "多选", "填空", "解答"] as const).filter((t) => c[t]).map((t) => `${t} ${c[t]}`).join(" · ");
};
