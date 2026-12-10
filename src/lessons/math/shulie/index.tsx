"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ShulieSim, type SlHandle } from "./sim";

/** Arithmetic sequence with a_i = u and a_j = v given. */
type Ex = { i: number; u: number; j: number; v: number };
const EX: Ex[] = [
  { i: 3, u: 5, j: 7, v: 13 },
  { i: 2, u: 8, j: 6, v: 0 },
  { i: 4, u: 10, j: 9, v: 25 },
  { i: 3, u: -1, j: 8, v: 9 },
];
const d = (p: Ex) => (p.v - p.u) / (p.j - p.i);
const a1 = (p: Ex) => p.u - (p.i - 1) * d(p);
const S10 = (p: Ex) => 10 * a1(p) + 45 * d(p);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "d",
    label: () => "公差 d",
    unit: "",
    answer: d,
    hints: (p) => [<>a{p.j} − a{p.i} = ({p.j} − {p.i})d。</>],
    solution: (p) => <>d = ({p.v} − ({p.u})) ÷ {p.j - p.i} = {d(p)}。</>,
  },
  {
    key: "a1",
    label: () => "首项 a₁",
    unit: "",
    answer: a1,
    hints: (p) => [<>a{p.i} = a₁ + {p.i - 1}d。</>],
    solution: (p) => <>a₁ = {p.u} − {p.i - 1} × {d(p)} = {a1(p)}。</>,
  },
  {
    key: "a20",
    label: () => "a₂₀",
    unit: "",
    answer: (p) => a1(p) + 19 * d(p),
    hints: () => ["aₙ = a₁ + (n − 1)d。"],
    solution: (p) => <>a₂₀ = {a1(p)} + 19 × {d(p)} = {a1(p) + 19 * d(p)}。</>,
  },
  {
    key: "S10",
    label: () => "前 10 项和 S₁₀",
    unit: "",
    answer: S10,
    hints: () => ["Sₙ = na₁ + n(n − 1)d/2，或 Sₙ = n(a₁ + aₙ)/2。"],
    solution: (p) => <>S₁₀ = 10 × {a1(p)} + 45 × {d(p)} = {S10(p)}。</>,
    diagnose: (x, p) => (x === 10 * a1(p) + 90 * d(p) ? "n(n − 1)/2 = 45，不是 90。" : null),
  },
];

export default function ShulieLesson() {
  const sim = React.useRef<SlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="数列"
        where={
          <>
            人教 A 版 选择性必修第二册 · 第四章
            <br />数列的概念 · 等差数列 · 等比数列 · 数学归纳法
          </>
        }
        lede="调首项、公差或公比，看每一项和前 n 项和怎么变化。等差数列的项排成一条直线，和是一条抛物线；等比数列的项按比例放大、缩小或正负交替。"
      />
      <Band className="pt-0">
        <ShulieSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="等差与等比" sub="一个是“加”，一个是“乘”。" />
        <ConceptCards
          items={[
            { title: "等差数列", body: (<><Fx>aₙ = a₁ + (n − 1)d</Fx><Fx>Sₙ = n(a₁ + aₙ)/2</Fx><p>m + n = p + q ⇒ aₘ + aₙ = aₚ + a_q。</p></>) },
            { title: "等比数列", body: (<><Fx>aₙ = a₁qⁿ⁻¹</Fx><Fx>Sₙ = a₁(1 − qⁿ)/(1 − q)（q ≠ 1）</Fx><p>q = 1 时 Sₙ = na₁，别漏掉这种情况。</p></>) },
            { title: "Sₙ 的最值", body: (<><p>等差数列 a₁ &gt; 0、d &lt; 0 时，最后一个非负项的位置就是 Sₙ 最大的 n。</p></>) },
            { title: "求和方法", body: (<><p>倒序相加（等差）、错位相减（等差 × 等比）、裂项相消（如 1/[n(n + 1)]）、分组求和。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看柱状图" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "a₁ = 9，d = −2 的等差数列，前 n 项和 Sₙ 在 n 等于多少时最大？",
              options: ["4", "5", "6", "9"],
              answer: 1,
              explain: "aₙ = 11 − 2n，a₅ = 1 > 0，a₆ = −1 < 0。加到第 5 项最大，S₅ = 25。",
              verify: () => sim.current?.set({ kind: "ari", a1: 9, d: -2, n: 10 }),
            },
            {
              q: "a₁ = 8，q = −1/2 的等比数列，各项的符号是？",
              options: ["全为正", "全为负", "正负交替", "先正后负"],
              answer: 2,
              explain: "q < 0，每乘一次符号翻转一次；|q| < 1，绝对值越来越小。",
              verify: () => sim.current?.set({ kind: "geo", a1: 8, q: -0.5, n: 10 }),
            },
            {
              q: "a₁ = 1，q = 2，S₁₀ 等于？",
              options: ["512", "1023", "1024", "2047"],
              answer: 1,
              explain: "S₁₀ = (2¹⁰ − 1)/(2 − 1) = 1023。",
              verify: () => sim.current?.set({ kind: "geo", a1: 1, q: 2, n: 10 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：等差数列的基本量</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在等差数列 {"{aₙ}"} 中，a{p.i} = {p.u}，a{p.j} = {p.v}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>五个基本量 a₁、d、n、aₙ、Sₙ，知三求二。</li>
              <li>把算出的 a₁、d 放进上面的模拟检查。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="shulie" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
