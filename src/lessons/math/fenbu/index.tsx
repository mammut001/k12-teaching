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
import { C } from "../jishu/sim";
import { FenbuSim, type FbHandle } from "./sim";

/** n free throws, each made with probability p independently. */
type Ex = { n: number; p: number; k: number };
const EX: Ex[] = [
  { n: 3, p: 0.6, k: 2 },
  { n: 4, p: 0.5, k: 2 },
  { n: 5, p: 0.2, k: 1 },
  { n: 4, p: 0.7, k: 3 },
];
const pk = (e: Ex) => C(e.n, e.k) * e.p ** e.k * (1 - e.p) ** (e.n - e.k);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "pk",
    label: (e) => <>恰好投中 {e.k} 次的概率</>,
    unit: "",
    answer: pk,
    hints: (e) => ["每次投篮相互独立、概率相同：X ~ B(n, p)。", <>P(X = {e.k}) = C({e.n}, {e.k}) × {e.p}<sup>{e.k}</sup> × {fmt(1 - e.p, 2)}<sup>{e.n - e.k}</sup>。</>],
    solution: (e) => <>{C(e.n, e.k)} × {fmt(e.p ** e.k, 4)} × {fmt((1 - e.p) ** (e.n - e.k), 4)} ≈ {fmt(pk(e), 4)}。</>,
    diagnose: (a, e) => (Math.abs(a - e.p ** e.k * (1 - e.p) ** (e.n - e.k)) < 0.001 ? "还要乘组合数：投中的是哪几次有多种可能。" : null),
  },
  {
    key: "E",
    label: () => "投中次数的期望 E(X)",
    unit: "",
    answer: (e) => e.n * e.p,
    hints: () => ["二项分布：E(X) = np。"],
    solution: (e) => <>{e.n} × {e.p} = {fmt(e.n * e.p, 3)}。</>,
  },
  {
    key: "D",
    label: () => "方差 D(X)",
    unit: "",
    answer: (e) => e.n * e.p * (1 - e.p),
    hints: () => ["D(X) = np(1 − p)。"],
    solution: (e) => <>{e.n} × {e.p} × {fmt(1 - e.p, 2)} = {fmt(e.n * e.p * (1 - e.p), 3)}。</>,
  },
  {
    key: "ge1",
    label: () => "至少投中 1 次的概率",
    unit: "",
    answer: (e) => 1 - (1 - e.p) ** e.n,
    hints: () => ["对立事件是“一次都没投中”。"],
    solution: (e) => <>1 − {fmt(1 - e.p, 2)}<sup>{e.n}</sup> ≈ {fmt(1 - (1 - e.p) ** e.n, 4)}。</>,
  },
];

export default function FenbuLesson() {
  const sim = React.useRef<FbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="随机变量及其分布"
        where={
          <>
            人教 A 版 选择性必修第三册 · 第七章
            <br />条件概率与全概率公式 · 离散型随机变量的数字特征 · 二项分布与超几何分布 · 正态分布
          </>
        }
        lede="调 n 和 p，看二项分布的柱状图怎样移动和变形；换成不放回抽样，看超几何分布；再看正态曲线下 μ ± σ、μ ± 2σ、μ ± 3σ 的面积。"
      />
      <Band className="pt-0">
        <FenbuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三个常见分布" sub="分布列告诉我们每个取值的概率。" />
        <ConceptCards
          items={[
            { title: "期望与方差", body: (<><Fx>E(X) = Σ xᵢpᵢ，D(X) = Σ (xᵢ − E(X))² pᵢ</Fx><p>E(aX + b) = aE(X) + b，D(aX + b) = a²D(X)。</p></>) },
            { title: "二项分布", body: (<><p>n 次独立重复试验中成功的次数。</p><Fx>E(X) = np，D(X) = np(1 − p)</Fx></>) },
            { title: "超几何分布", body: (<><p>不放回抽样中次品的件数。E(X) = nM/N。</p><p>N 很大时，与二项分布很接近。</p></>) },
            { title: "正态分布", body: (<><p>曲线关于 x = μ 对称，σ 越小越集中。</p><p>P(μ ± σ) ≈ 0.6827，P(μ ± 2σ) ≈ 0.9545，P(μ ± 3σ) ≈ 0.9973。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看分布" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "X ~ B(10, 0.5)，X 取哪个值的概率最大？",
              options: ["0", "4", "5", "10"],
              answer: 2,
              explain: "p = 0.5 时分布关于 5 对称，k = 5 的概率最大，C(10, 5)/2¹⁰ ≈ 0.246。",
              verify: () => sim.current?.set({ mode: "bin", n: 10, p: 0.5 }),
            },
            {
              q: "正态曲线关于哪条直线对称？",
              options: ["x = 0", "x = μ", "x = σ", "y 轴"],
              answer: 1,
              explain: "正态密度曲线关于 x = μ 对称，在 x = μ 处最高。只有 μ = 0 时才关于 y 轴对称。",
              verify: () => sim.current?.set({ mode: "nor", mu: 1, sg: 1, band: 1 }),
            },
            {
              q: "X ~ N(μ, σ²)，P(μ − 2σ ≤ X ≤ μ + 2σ) 约等于？",
              options: ["0.6827", "0.9545", "0.9973", "0.5"],
              answer: 1,
              explain: "记住三个数：0.6827、0.9545、0.9973。",
              verify: () => sim.current?.set({ mode: "nor", mu: 0, sg: 1, band: 2 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：二项分布</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某同学投篮的命中率为 {e.p}，每次投篮是否命中相互独立。他投篮 {e.n} 次，记投中次数为 X。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先判断是不是二项分布：独立、重复、只有两种结果。</li>
              <li>结果保留四位小数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="fenbu" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
