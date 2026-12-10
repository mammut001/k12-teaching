"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { fmt } from "../_kit";
import { GailvSim, type GlHandle } from "./sim";

/** Two shooters hit independently with probabilities p and q. */
type Ex = { p: number; q: number };
const EX: Ex[] = [
  { p: 0.8, q: 0.7 },
  { p: 0.6, q: 0.5 },
  { p: 0.9, q: 0.8 },
  { p: 0.7, q: 0.4 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "both",
    label: () => "两人都击中的概率",
    unit: "",
    answer: (p) => p.p * p.q,
    hints: () => ["两人射击互不影响：A、B 相互独立。", "P(AB) = P(A)P(B)。"],
    solution: (p) => <>{p.p} × {p.q} = {fmt(p.p * p.q, 3)}。</>,
  },
  {
    key: "one",
    label: () => "恰有一人击中的概率",
    unit: "",
    answer: (p) => p.p * (1 - p.q) + (1 - p.p) * p.q,
    hints: () => ["“恰有一人”分两种互斥情况：甲中乙不中，甲不中乙中。", "P(A B̄) + P(Ā B)。"],
    solution: (p) => <>{p.p}×{fmt(1 - p.q, 2)} + {fmt(1 - p.p, 2)}×{p.q} = {fmt(p.p * (1 - p.q) + (1 - p.p) * p.q, 3)}。</>,
  },
  {
    key: "any",
    label: () => "至少一人击中的概率",
    unit: "",
    answer: (p) => 1 - (1 - p.p) * (1 - p.q),
    hints: () => ["“至少一人”的对立事件是“两人都没击中”。", "P = 1 − P(Ā)P(B̄)。"],
    solution: (p) => <>1 − {fmt(1 - p.p, 2)} × {fmt(1 - p.q, 2)} = {fmt(1 - (1 - p.p) * (1 - p.q), 3)}。</>,
    diagnose: (x, p) => (Math.abs(x - (p.p + p.q)) < 0.005 ? "A、B 不互斥，不能直接相加。" : null),
  },
];

export default function GailvLesson() {
  const sim = React.useRef<GlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="概率"
        where={
          <>
            人教 A 版 必修第二册 · 第十章
            <br />随机事件与概率 · 事件的相互独立性 · 频率与概率
          </>
        }
        lede="掷两枚骰子，一次、十次、一千次。看点数和的频率怎样一点点靠近古典概型算出来的概率，以及哪个点数和最常出现。"
      />
      <Band className="pt-0">
        <GailvSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="随机事件与概率" sub="频率是试验的结果，概率是频率稳定的值。" />
        <ConceptCards
          items={[
            { title: "古典概型", body: (<><p>样本空间有限、每个样本点等可能。</p><Fx>P(A) = k / n</Fx><p>两枚骰子要看成有区别的：(1, 2) 和 (2, 1) 是两个样本点。</p></>) },
            { title: "互斥与对立", body: (<><p>A、B 互斥：P(A ∪ B) = P(A) + P(B)。</p><p>对立事件：P(Ā) = 1 − P(A)。“至少”问题常用对立事件。</p></>) },
            { title: "相互独立", body: (<><Fx>P(AB) = P(A)P(B)</Fx><p>A、B 独立，则 A 与 B̄、Ā 与 B、Ā 与 B̄ 也独立。</p></>) },
            { title: "频率与概率", body: (<><p>试验次数增大时，频率在概率附近摆动且越来越稳定，可以用频率估计概率。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再掷骰子" sub="先选一个答案，再按“掷 1000 次”。" />
        <PredictQuiz
          verifyLabel="掷 1000 次"
          items={[
            {
              q: "掷两枚骰子，哪个点数和出现的可能性最大？",
              options: ["2", "6", "7", "12"],
              answer: 2,
              explain: "和为 7 有 (1,6)(2,5)(3,4)(4,3)(5,2)(6,1) 共 6 种，最多。",
              verify: () => sim.current?.show("sum7", 1000),
            },
            {
              q: "掷两枚骰子，至少出现一个 6 点的概率是？",
              options: ["1/6", "1/3", "11/36", "1/2"],
              answer: 2,
              explain: "对立事件“两个都不是 6”有 25 种，所以概率 1 − 25/36 = 11/36。",
              verify: () => sim.current?.show("six", 1000),
            },
            {
              q: "两个点数相同的概率是？",
              options: ["1/36", "1/6", "1/12", "1/3"],
              answer: 1,
              explain: "(1,1) 到 (6,6) 共 6 种，6/36 = 1/6。",
              verify: () => sim.current?.show("double", 1000),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：相互独立事件</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：甲、乙两人各射击一次，击中目标的概率分别为 {p.p} 和 {p.q}，两人是否击中互不影响。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>三问的答案加起来不等于 1：“都没击中”没算进去。</li>
              <li>检查：恰有一人 + 两人都中 = 至少一人。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="gailv" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
