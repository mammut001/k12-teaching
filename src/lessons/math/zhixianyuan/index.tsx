"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { fmt, poly } from "../_kit";
import { ZhixianyuanSim, type ZxyHandle } from "./sim";

/** Circle (x − a)² + (y − b)² = r² and line Ax + By + C = 0. */
type Ex = { a: number; b: number; r: number; A: number; B: number; C: number };
const EX: Ex[] = [
  { a: 1, b: 2, r: 3, A: 3, B: 4, C: -1 },
  { a: 2, b: -1, r: 5, A: 1, B: -1, C: 1 },
  { a: 0, b: 0, r: 2, A: 1, B: 1, C: -2 },
  { a: 3, b: 4, r: 5, A: 4, B: -3, C: 5 },
];
const dOf = (p: Ex) => Math.abs(p.A * p.a + p.B * p.b + p.C) / Math.hypot(p.A, p.B);
const circ = (p: Ex) => {
  const x = p.a === 0 ? "x²" : `(x ${p.a > 0 ? "−" : "+"} ${Math.abs(p.a)})²`;
  const y = p.b === 0 ? "y²" : `(y ${p.b > 0 ? "−" : "+"} ${Math.abs(p.b)})²`;
  return `${x} + ${y} = ${p.r * p.r}`;
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "d",
    label: () => "圆心到直线的距离 d",
    unit: "",
    answer: dOf,
    hints: (p) => [<>圆心 ({p.a}, {p.b})，半径 {p.r}。</>, "点到直线的距离 d = |Ax₀ + By₀ + C| / √(A² + B²)。"],
    solution: (p) => <>d = |{p.A}×{p.a} + {p.B}×{p.b} + {p.C}| / √{p.A * p.A + p.B * p.B} ≈ {fmt(dOf(p), 3)}，d &lt; r，相交。</>,
  },
  {
    key: "chord",
    label: () => "直线被圆截得的弦长",
    unit: "",
    answer: (p) => 2 * Math.sqrt(p.r * p.r - dOf(p) ** 2),
    hints: () => ["半弦、d、半径组成直角三角形。", "弦长 = 2√(r² − d²)。"],
    solution: (p) => <>2√({p.r * p.r} − {fmt(dOf(p) ** 2, 3)}) ≈ {fmt(2 * Math.sqrt(p.r * p.r - dOf(p) ** 2), 3)}。</>,
    diagnose: (x, p) => (Math.abs(x - Math.sqrt(p.r * p.r - dOf(p) ** 2)) < 0.01 ? "这是半弦长，要乘 2。" : null),
  },
  {
    key: "k",
    label: () => "过圆心且垂直于该直线的直线的斜率",
    unit: "",
    answer: (p) => p.B / p.A,
    hints: (p) => [<>已知直线的斜率 k = −A/B = {fmt(-p.A / p.B, 3)}。</>, "两条直线垂直：k₁k₂ = −1。"],
    solution: (p) => <>k = −1 ÷ ({fmt(-p.A / p.B, 3)}) = {fmt(p.B / p.A, 3)}。</>,
  },
];

export default function ZhixianyuanLesson() {
  const sim = React.useRef<ZxyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="直线和圆的方程"
        where={
          <>
            人教 A 版 选择性必修第一册 · 第二章
            <br />直线的倾斜角与斜率 · 直线的方程 · 距离公式 · 圆的方程 · 直线与圆、圆与圆的位置关系
          </>
        }
        lede="拖动两点画一条直线，再拖动圆心、调半径。圆心到直线的距离 d 和半径 r 比一比，就知道是相交、相切还是相离，相交时还能算出弦长。"
      />
      <Band className="pt-0">
        <ZhixianyuanSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="用代数研究几何" sub="直线是一次方程，圆是二次方程。" />
        <ConceptCards
          items={[
            { title: "斜率与方程", body: (<><Fx>k = (y₂ − y₁)/(x₂ − x₁) = tan α</Fx><p>点斜式、斜截式、两点式、截距式、一般式 Ax + By + C = 0。竖直直线斜率不存在。</p></>) },
            { title: "平行与垂直", body: (<><p>斜率都存在时：l₁ ∥ l₂ ⇔ k₁ = k₂ 且截距不同；l₁ ⊥ l₂ ⇔ k₁k₂ = −1。</p></>) },
            { title: "距离", body: (<><Fx>d = |Ax₀ + By₀ + C| / √(A² + B²)</Fx><p>两平行线距离：|C₁ − C₂| / √(A² + B²)。</p></>) },
            { title: "圆", body: (<><p>标准方程 (x − a)² + (y − b)² = r²；一般方程 x² + y² + Dx + Ey + F = 0（D² + E² − 4F &gt; 0）。</p><p>直线与圆：比较 d 与 r；弦长 2√(r² − d²)。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "直线 x + y − 2 = 0 与圆 x² + y² = 2 的位置关系是？",
              options: ["相交", "相切", "相离", "直线过圆心"],
              answer: 1,
              explain: "d = |−2| / √2 = √2 = r，相切。",
              verify: () => sim.current?.set([0, 2], [2, 0], [0, 0], Math.SQRT2),
            },
            {
              q: "过点 (1, −2) 和 (1, 3) 的直线，斜率是？",
              options: ["0", "1", "5", "不存在"],
              answer: 3,
              explain: "两点横坐标相同，直线竖直，倾斜角 90°，斜率不存在。方程是 x = 1。",
              verify: () => sim.current?.set([1, -2], [1, 3], [3, 1], 2),
            },
            {
              q: "圆 x² + y² − 4x + 2y = 0 的圆心和半径是？",
              options: ["(2, −1)，√5", "(−2, 1)，√5", "(2, −1)，5", "(4, −2)，2"],
              answer: 0,
              explain: "配方：(x − 2)² + (y + 1)² = 5。",
              verify: () => sim.current?.set([-3, 3], [4, 3], [2, -1], Math.sqrt(5)),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：直线与圆相交的弦长</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：已知圆 C：{circ(p)}，直线 l：{poly([p.A, "x"], [p.B, "y"], [p.C, ""])} = 0。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先从圆的方程读出圆心和半径。</li>
              <li>结果保留三位小数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="zhixianyuan" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
