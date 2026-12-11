import { BIO_BANK } from "./bio";
import { BIO_PAPER_1 } from "./bio-paper-1";
import { BIO_PAPER_2 } from "./bio-paper-2";
import { BIO_PAPER_3 } from "./bio-paper-3";
import { BIO_PAPER_4 } from "./bio-paper-4";
import { BIO_PAPER_5 } from "./bio-paper-5";
import { BIO_PAPER_6 } from "./bio-paper-6";
import { CHEM_BANK } from "./chem";
import { CHEM_PAPER_1 } from "./chem-paper-1";
import { CHEM_PAPER_2 } from "./chem-paper-2";
import { CHEM_PAPER_3 } from "./chem-paper-3";
import { CHEM_PAPER_4 } from "./chem-paper-4";
import { CHEM_PAPER_5 } from "./chem-paper-5";
import { CHEM_PAPER_6 } from "./chem-paper-6";
import { GEO_BANK } from "./geography";
import { GEO_PAPER_1 } from "./geo-paper-1";
import { GEO_PAPER_2 } from "./geo-paper-2";
import { GEO_PAPER_3 } from "./geo-paper-3";
import { GEO_PAPER_4 } from "./geo-paper-4";
import { GEO_PAPER_5 } from "./geo-paper-5";
import { GEO_PAPER_6 } from "./geo-paper-6";
import { MATH_BANK } from "./math";
import { MATH_PAPER_1 } from "./math-paper-1";
import { MATH_PAPER_2 } from "./math-paper-2";
import { MATH_PAPER_3 } from "./math-paper-3";
import { MATH_PAPER_4 } from "./math-paper-4";
import { MATH_PAPER_5 } from "./math-paper-5";
import { MATH_PAPER_6 } from "./math-paper-6";
import { PHYSICS_BANK } from "./physics";
import { PHYSICS_PAPER_1 } from "./physics-paper-1";
import { PHYSICS_PAPER_2 } from "./physics-paper-2";
import { PHYSICS_PAPER_3 } from "./physics-paper-3";
import { PHYSICS_PAPER_4 } from "./physics-paper-4";
import { PHYSICS_PAPER_5 } from "./physics-paper-5";
import { PHYSICS_PAPER_6 } from "./physics-paper-6";
import type { Paper, Question, Subject } from "./types";

const ORDER = { 单选: 0, 多选: 1, 填空: 2, 解答: 3 } as const;
/** Show a bank grouped by question type, keeping the written order inside each type. */
const byType = (qs: Question[]) => qs.map((q, i) => [q, i] as const).sort((a, b) => ORDER[a[0].type] - ORDER[b[0].type] || a[1] - b[1]).map(([q]) => q);

export type Bank = { id: string; subject: Subject; title: string; lede: string; qs: Question[] };

export const BANKS: Record<string, Bank> = {
  math: {
    id: "math",
    subject: "数学",
    title: "数学题库",
    lede: "按新高考数学卷的题型编写的原创题：单选、多选、填空、解答。选择填空自动判分，解答题给出分步评分标准；每道题都有讲解，并链接回对应的课和高考专题。",
    qs: byType(MATH_BANK),
  },
  chem: {
    id: "chem",
    subject: "化学",
    title: "化学题库",
    lede: "按新高考化学卷的常考角度编写的原创题：选择题逐项讲清对错理由，非选择题（反应原理、工艺流程、实验、有机）给出分步评分标准；每道题都链接回对应的课和高考专题。",
    qs: byType(CHEM_BANK),
  },
  physics: {
    id: "physics",
    subject: "物理",
    title: "物理题库",
    lede: "按新高考物理卷和理综全国卷的常考角度编写的原创题：选择题逐项讲清对错理由，填空当场判分，实验题和计算题给出分步评分标准；每道题都链接回对应的课或高考专题。g 一般取 10 m/s²，个别实验题按题中给的值。",
    qs: byType(PHYSICS_BANK),
  },
  bio: {
    id: "bio",
    subject: "生物",
    title: "生物题库",
    lede: "按新高考生物卷的常考角度编写的原创题：选择题逐项讲清对错理由（含几道不定项选择），填空题当场判分，非选择题（光合、遗传、调节、生态、技术）给出分步评分标准；每道题都链接回对应的课或高考专题。",
    qs: byType(BIO_BANK),
  },
  geo: {
    id: "geo",
    subject: "地理",
    title: "地理题库",
    lede: "按新高考地理卷的常考角度编写的原创题：选择题多为“一段材料或一幅图带两三问”的题组，讲解写出背后的原理和容易混的地方；填空题当场判分；综合题给出分步评分要点，可以自己对照打分。题中的图都是示意图，部分材料为虚构；每道题都链接回对应的课。",
    qs: byType(GEO_BANK),
  },
};

export const PAPERS: Record<string, Paper> = {
  [MATH_PAPER_1.id]: MATH_PAPER_1,
  [MATH_PAPER_2.id]: MATH_PAPER_2,
  [MATH_PAPER_3.id]: MATH_PAPER_3,
  [MATH_PAPER_4.id]: MATH_PAPER_4,
  [MATH_PAPER_5.id]: MATH_PAPER_5,
  [MATH_PAPER_6.id]: MATH_PAPER_6,
  [CHEM_PAPER_1.id]: CHEM_PAPER_1,
  [CHEM_PAPER_2.id]: CHEM_PAPER_2,
  [CHEM_PAPER_3.id]: CHEM_PAPER_3,
  [CHEM_PAPER_4.id]: CHEM_PAPER_4,
  [CHEM_PAPER_5.id]: CHEM_PAPER_5,
  [CHEM_PAPER_6.id]: CHEM_PAPER_6,
  [PHYSICS_PAPER_1.id]: PHYSICS_PAPER_1,
  [PHYSICS_PAPER_2.id]: PHYSICS_PAPER_2,
  [PHYSICS_PAPER_3.id]: PHYSICS_PAPER_3,
  [PHYSICS_PAPER_4.id]: PHYSICS_PAPER_4,
  [PHYSICS_PAPER_5.id]: PHYSICS_PAPER_5,
  [PHYSICS_PAPER_6.id]: PHYSICS_PAPER_6,
  [BIO_PAPER_1.id]: BIO_PAPER_1,
  [BIO_PAPER_2.id]: BIO_PAPER_2,
  [BIO_PAPER_3.id]: BIO_PAPER_3,
  [BIO_PAPER_4.id]: BIO_PAPER_4,
  [BIO_PAPER_5.id]: BIO_PAPER_5,
  [BIO_PAPER_6.id]: BIO_PAPER_6,
  [GEO_PAPER_1.id]: GEO_PAPER_1,
  [GEO_PAPER_2.id]: GEO_PAPER_2,
  [GEO_PAPER_3.id]: GEO_PAPER_3,
  [GEO_PAPER_4.id]: GEO_PAPER_4,
  [GEO_PAPER_5.id]: GEO_PAPER_5,
  [GEO_PAPER_6.id]: GEO_PAPER_6,
};

export const typeCount = (qs: Question[]) => {
  const c: Record<string, number> = {};
  for (const q of qs) c[q.type] = (c[q.type] ?? 0) + 1;
  return (["单选", "多选", "填空", "解答"] as const).filter((t) => c[t]).map((t) => `${t} ${c[t]}`).join(" · ");
};

export type Rel = { href: string; label: string };

/** For each question, up to `max` mock-paper questions on the same topic (one per paper first),
 *  linking to that paper's 讲评 page. Computed on the server so the client bundle stays small. */
export function relatedInPapers(qs: Question[], max = 3): Record<string, Rel[]> {
  const out: Record<string, Rel[]> = {};
  const papers = Object.values(PAPERS);
  for (const q of qs) {
    const hits: Rel[][] = papers.map((p) => {
      const all = p.sections.flatMap((x) => x.qs);
      return all
        .filter((pq) => pq.subject === q.subject && pq.topic === q.topic && pq.id !== q.id)
        .map((pq) => ({ href: `/gaokao/moni/${p.id}/jiangping#r-${pq.id}`, label: `${p.title}第 ${all.indexOf(pq) + 1} 题` }));
    });
    const picked: Rel[] = [];
    for (let round = 0; picked.length < max && hits.some((h) => h.length > round); round++)
      for (const h of hits) if (h[round] && picked.length < max) picked.push(h[round]);
    if (picked.length) out[q.id] = picked;
  }
  return out;
}
