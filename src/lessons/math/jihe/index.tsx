"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { JiheSim, type JiheHandle } from "./sim";

/** A class of n students: a join the maths group, b the physics group, c join both. */
type Ex = { n: number; a: number; b: number; c: number };
const EX: Ex[] = [
  { n: 50, a: 28, b: 21, c: 9 },
  { n: 45, a: 20, b: 25, c: 8 },
  { n: 40, a: 18, b: 15, c: 6 },
  { n: 60, a: 35, b: 30, c: 12 },
];
const int = (x: number, w: number) => x === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "only",
    label: () => "只参加数学组的人数",
    unit: "人",
    answer: (p) => p.a - p.c,
    check: int,
    hints: () => ["画韦恩图：A 是数学组，B 是物理组，两圆重叠部分是两组都参加的人。", "只参加数学组 = A 中去掉重叠部分。"],
    solution: (p) => <>{p.a} − {p.c} = {p.a - p.c} 人。</>,
  },
  {
    key: "or",
    label: () => "至少参加一个组的人数",
    unit: "人",
    answer: (p) => p.a + p.b - p.c,
    check: int,
    hints: () => ["至少参加一个组，就是 A ∪ B。", "card(A ∪ B) = card(A) + card(B) − card(A ∩ B)：重叠部分被数了两次，要减去一次。"],
    solution: (p) => <>{p.a} + {p.b} − {p.c} = {p.a + p.b - p.c} 人。</>,
    diagnose: (x, p) => (x === p.a + p.b ? "两组都参加的人被算了两次。" : null),
  },
  {
    key: "none",
    label: () => "两个组都没参加的人数",
    unit: "人",
    answer: (p) => p.n - (p.a + p.b - p.c),
    check: int,
    hints: () => ["都没参加，就是 ∁U(A ∪ B)。", "全班人数减去上一问的结果。"],
    solution: (p) => <>{p.n} − {p.a + p.b - p.c} = {p.n - (p.a + p.b - p.c)} 人。</>,
  },
];

export default function JiheLesson() {
  const sim = React.useRef<JiheHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="集合与常用逻辑用语"
        where={
          <>
            人教 A 版 必修第一册 · 第一章
            <br />集合的概念与运算 · 充分条件与必要条件 · 全称量词与存在量词
          </>
        }
        lede="在全集 U = {1, 2, …, 12} 里选两个集合，看交集、并集、补集在韦恩图上是哪一块。再到数轴上拖动区间端点：哪个集合更小，就是哪个条件更“充分”。"
      />
      <Band className="pt-0">
        <JiheSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="集合与逻辑" sub="把命题看成集合，充分必要条件就是包含关系。" />
        <ConceptCards
          items={[
            { title: "集合的运算", body: (<><p>A ∩ B：既属于 A 又属于 B。A ∪ B：属于 A 或属于 B。∁U A：属于 U 但不属于 A。</p><Fx>card(A ∪ B) = card(A) + card(B) − card(A ∩ B)</Fx></>) },
            { title: "子集的个数", body: (<><p>含 n 个元素的集合有 2ⁿ 个子集，2ⁿ − 1 个真子集。空集是任何集合的子集。</p></>) },
            { title: "充分与必要", body: (<><p>若 p ⇒ q，则 p 是 q 的充分条件，q 是 p 的必要条件。</p><p>p 对应集合 A，q 对应集合 B：A ⫋ B 时 p 是 q 的充分不必要条件。</p></>) },
            { title: "量词与否定", body: (<><p>“∀x ∈ M，p(x)”的否定是“∃x ∈ M，¬p(x)”；反过来也一样。</p><p>否定量词命题：量词改一改，结论否一否。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看图" sub="先选一个答案，再按“看图”。" />
        <PredictQuiz
          verifyLabel="看图"
          items={[
            {
              q: "U = {1, 2, …, 12}，A 是 2 的倍数，B 是 3 的倍数。A ∩ B 是？",
              options: ["{2, 3}", "{6}", "{6, 12}", "{2, 3, 4, 6, 8, 9, 10, 12}"],
              answer: 2,
              explain: "既是 2 的倍数又是 3 的倍数，就是 6 的倍数：6 和 12。",
              verify: () => sim.current?.venn("m2", "m3", "and"),
            },
            {
              q: "∁U(A ∪ B) 和下面哪个集合相等？",
              options: ["∁U A ∪ ∁U B", "∁U A ∩ ∁U B", "A ∩ B", "∁U (A ∩ B)"],
              answer: 1,
              explain: "既不在 A 里也不在 B 里，就是同时属于 ∁U A 和 ∁U B。这是德摩根律。",
              verify: () => sim.current?.venn("m2", "m3", "nor"),
            },
            {
              q: "“x ∈ [0, 2]”是“x ∈ (−1, 3)”的什么条件？",
              options: ["充分不必要", "必要不充分", "充要", "既不充分也不必要"],
              answer: 0,
              explain: "[0, 2] ⫋ (−1, 3)：前者成立后者一定成立，反之不一定。",
              verify: () => sim.current?.line({ a1: 0, a2: 2, b1: -1, b2: 3 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：用韦恩图计数</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某班有 {p.n} 名学生，参加数学兴趣小组的有 {p.a} 人，参加物理兴趣小组的有 {p.b} 人，两个小组都参加的有 {p.c} 人。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先填重叠部分，再填只属于一个集合的部分，最后填圆外。</li>
              <li>四块的人数加起来应等于全班人数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="jihe" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
