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
import { ErciSim, type ErciHandle } from "./sim";

/** x² + bx + c < 0 has solution set (r1, r2); then solve cx² + bx + 1 < 0. */
type Ex = { r1: number; r2: number };
const EX: Ex[] = [
  { r1: 1, r2: 2 },
  { r1: 2, r2: 5 },
  { r1: 1, r2: 4 },
  { r1: 4, r2: 5 },
  { r1: 2, r2: 4 },
];
const bOf = (p: Ex) => -(p.r1 + p.r2);
const cOf = (p: Ex) => p.r1 * p.r2;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "b",
    label: () => <>b 的值</>,
    unit: "",
    answer: bOf,
    hints: (p) => [<>解集的端点 {p.r1}、{p.r2} 就是方程 x² + bx + c = 0 的两个根。</>, "由根与系数的关系：x₁ + x₂ = −b。"],
    solution: (p) => <>b = −({p.r1} + {p.r2}) = {bOf(p)}。</>,
    diagnose: (x, p) => (x === p.r1 + p.r2 ? "注意符号：x₁ + x₂ = −b/a。" : null),
  },
  {
    key: "c",
    label: () => <>c 的值</>,
    unit: "",
    answer: cOf,
    hints: () => ["x₁x₂ = c/a，这里 a = 1。"],
    solution: (p) => <>c = {p.r1} × {p.r2} = {cOf(p)}。</>,
  },
  {
    key: "lo",
    label: (p) => <>不等式 {poly([cOf(p), "x²"], [bOf(p), "x"], [1, ""])} &lt; 0 的解集左端点</>,
    unit: "",
    answer: (p) => 1 / p.r2,
    hints: (p) => [<>先求方程 {poly([cOf(p), "x²"], [bOf(p), "x"], [1, ""])} = 0 的根，可以因式分解。</>, <>它等于 ({p.r1}x − 1)({p.r2}x − 1)。</>, "二次项系数为正，“小于 0”取两根之间。"],
    solution: (p) => <>两根为 1/{p.r2} = {fmt(1 / p.r2, 3)} 和 1/{p.r1} = {fmt(1 / p.r1, 3)}，左端点 {fmt(1 / p.r2, 3)}。</>,
  },
  {
    key: "hi",
    label: () => "解集右端点",
    unit: "",
    answer: (p) => 1 / p.r1,
    hints: () => ["两根中较大的那个。"],
    solution: (p) => <>解集为 ({fmt(1 / p.r2, 3)}, {fmt(1 / p.r1, 3)})。</>,
  },
];

export default function ErciLesson() {
  const sim = React.useRef<ErciHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="一元二次函数、方程和不等式"
        where={
          <>
            人教 A 版 必修第一册 · 第二章
            <br />等式性质与不等式性质 · 基本不等式 · 二次函数与一元二次方程、不等式
          </>
        }
        lede="拖动 a、b、c，看抛物线怎么动。方程的根就是抛物线和 x 轴的交点，不等式的解集就是抛物线在 x 轴上方或下方的那一段。"
      />
      <Band className="pt-0">
        <ErciSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="“三个二次”" sub="二次函数、一元二次方程、一元二次不等式，看同一张图。" />
        <ConceptCards
          items={[
            { title: "判别式", body: (<><p>Δ = b² − 4ac。Δ &gt; 0 有两个不等实根；Δ = 0 有两个相等实根；Δ &lt; 0 没有实根。</p></>) },
            { title: "根与系数的关系", body: (<><Fx>x₁ + x₂ = −b/a，x₁x₂ = c/a</Fx><p>已知解集的端点，就知道了方程的两个根。</p></>) },
            { title: "解不等式（a > 0）", body: (<><p>Δ &gt; 0 时：ax² + bx + c &gt; 0 的解集在两根之外，&lt; 0 的解集在两根之间。</p><p>a &lt; 0 时，先两边乘 −1 化成 a &gt; 0。</p></>) },
            { title: "基本不等式", body: (<><Fx>a, b &gt; 0 时，(a + b)/2 ≥ √(ab)</Fx><p>当且仅当 a = b 时取等号。积定和最小，和定积最大。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再画图" sub="先选一个答案，再按“画图”。" />
        <PredictQuiz
          verifyLabel="画图"
          items={[
            {
              q: "x² − 2x − 3 < 0 的解集是？",
              options: ["(−∞, −1) ∪ (3, +∞)", "(−1, 3)", "(−3, 1)", "∅"],
              answer: 1,
              explain: "x² − 2x − 3 = (x + 1)(x − 3)，开口向上，小于 0 取两根之间。",
              verify: () => sim.current?.set(1, -2, -3, "<"),
            },
            {
              q: "−x² + 2x − 1 ≥ 0 的解集是？",
              options: ["R", "∅", "{1}", "{x | x ≠ 1}"],
              answer: 2,
              explain: "两边乘 −1 得 (x − 1)² ≤ 0，只有 x = 1 成立。",
              verify: () => sim.current?.set(-1, 2, -1, "≥"),
            },
            {
              q: "x² + x + 1 > 0 的解集是？",
              options: ["R", "∅", "(−1, 0)", "(0, +∞)"],
              answer: 0,
              explain: "Δ = 1 − 4 < 0，抛物线开口向上且与 x 轴没有交点，整条都在 x 轴上方。",
              verify: () => sim.current?.set(1, 1, 1, ">"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由解集反求系数</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：已知关于 x 的不等式 x² + bx + c &lt; 0 的解集为 ({p.r1}, {p.r2})。求 b、c，并解不等式 cx² + bx + 1 &lt; 0。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>解集的端点是对应方程的根。</li>
              <li>写解集前先看二次项系数的正负。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="erci" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
