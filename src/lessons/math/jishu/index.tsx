"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { C, JishuSim, type JsHandle } from "./sim";

/** (x + 2)ⁿ: the coefficient of xᵏ. */
type Ex = { n: number; k: number };
const EX: Ex[] = [
  { n: 5, k: 3 },
  { n: 6, k: 2 },
  { n: 4, k: 1 },
  { n: 7, k: 5 },
];
const int = (a: number, w: number) => a === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "C",
    label: (p) => <>二项式系数 C({p.n}, {p.n - p.k})</>,
    unit: "",
    answer: (p) => C(p.n, p.n - p.k),
    check: int,
    hints: () => ["C(n, m) = n! / [m!(n − m)!]，也可以用 C(n, m) = C(n, n − m) 简化。"],
    solution: (p) => <>C({p.n}, {p.n - p.k}) = C({p.n}, {p.k}) = {C(p.n, p.k)}。</>,
  },
  {
    key: "coef",
    label: (p) => <>展开式中 x{p.k === 1 ? "" : <sup>{p.k}</sup>} 的系数</>,
    unit: "",
    answer: (p) => C(p.n, p.k) * 2 ** (p.n - p.k),
    check: int,
    hints: (p) => ["通项 T₍ᵣ₊₁₎ = C(n, r)·xⁿ⁻ʳ·2ʳ。", <>x 的指数 n − r = {p.k}，所以 r = {p.n - p.k}。</>, "系数 = C(n, r) × 2ʳ：别忘了 2 的幂。"],
    solution: (p) => <>r = {p.n - p.k}，系数 = C({p.n}, {p.n - p.k}) × 2<sup>{p.n - p.k}</sup> = {C(p.n, p.k)} × {2 ** (p.n - p.k)} = {C(p.n, p.k) * 2 ** (p.n - p.k)}。</>,
    diagnose: (a, p) => (a === C(p.n, p.k) ? "这是二项式系数，项的系数还要乘 2 的幂。" : null),
  },
  {
    key: "sumC",
    label: () => "所有二项式系数之和",
    unit: "",
    answer: (p) => 2 ** p.n,
    check: int,
    hints: () => ["C(n, 0) + C(n, 1) + … + C(n, n) = 2ⁿ。"],
    solution: (p) => <>2<sup>{p.n}</sup> = {2 ** p.n}。</>,
  },
  {
    key: "sumK",
    label: () => "所有项的系数之和",
    unit: "",
    answer: (p) => 3 ** p.n,
    check: int,
    hints: () => ["令 x = 1，展开式就变成各项系数之和。"],
    solution: (p) => <>(1 + 2)<sup>{p.n}</sup> = {3 ** p.n}。它和二项式系数之和不是一回事。</>,
    diagnose: (a, p) => (a === 2 ** p.n ? "这是二项式系数之和。各项系数还包含 2 的幂，令 x = 1。" : null),
  },
];

export default function JishuLesson() {
  const sim = React.useRef<JsHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="计数原理"
        where={
          <>
            人教 A 版 选择性必修第三册 · 第六章
            <br />分类加法与分步乘法计数原理 · 排列与组合 · 二项式定理
          </>
        }
        lede="从 n 个字母里取 k 个：顺序要紧就是排列，不要紧就是组合。把所有情况列出来数一数，再看组合数怎样排成杨辉三角，又怎样成为二项展开式的系数。"
      />
      <Band className="pt-0">
        <JishuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="两个原理，两种数" sub="分类用加法，分步用乘法。" />
        <ConceptCards
          items={[
            { title: "两个计数原理", body: (<><p>分类加法：几类办法任选一类就能完成，方法数相加。</p><p>分步乘法：几步都做完才完成，方法数相乘。</p></>) },
            { title: "排列数", body: (<><Fx>A(n, k) = n(n − 1)…(n − k + 1) = n! / (n − k)!</Fx><p>相邻问题捆绑，不相邻问题插空。</p></>) },
            { title: "组合数", body: (<><Fx>C(n, k) = A(n, k) / k!</Fx><p>C(n, k) = C(n, n − k)，C(n + 1, k) = C(n, k − 1) + C(n, k)。</p></>) },
            { title: "二项式定理", body: (<><Fx>T₍ᵣ₊₁₎ = C(n, r) aⁿ⁻ʳ bʳ</Fx><p>二项式系数之和 2ⁿ；各项系数之和令变量为 1。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再数一数" sub="先选一个答案，再按“列出来”。" />
        <PredictQuiz
          verifyLabel="列出来"
          items={[
            {
              q: "从 5 人中选 2 人分别担任正、副班长，有几种选法？",
              options: ["10", "20", "25", "5"],
              answer: 1,
              explain: "职务不同，顺序要紧：A(5, 2) = 5 × 4 = 20。",
              verify: () => sim.current?.set(5, 2, true),
            },
            {
              q: "从 5 人中选 2 人去参加活动，有几种选法？",
              options: ["10", "20", "25", "5"],
              answer: 0,
              explain: "只选人不排顺序：C(5, 2) = 20 / 2! = 10。",
              verify: () => sim.current?.set(5, 2, false),
            },
            {
              q: "C(6, 2) + C(6, 3) 等于？",
              options: ["C(6, 5)", "C(7, 3)", "C(12, 5)", "C(7, 5)"],
              answer: 1,
              explain: "杨辉三角里肩上两数之和：C(6, 2) + C(6, 3) = C(7, 3) = 35。C(7, 5) = 21，不对。",
              verify: () => sim.current?.set(7, 3, false),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：二项展开式的系数</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：对于 (x + 2)<sup>{p.n}</sup> 的展开式，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“二项式系数”只看 C(n, r)；“项的系数”还要乘上常数部分。</li>
              <li>上面的杨辉三角第 n 行就是 C(n, 0) 到 C(n, n)。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="jishu" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
