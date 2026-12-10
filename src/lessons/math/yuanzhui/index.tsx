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
import { YuanzhuiSim, type YzHandle } from "./sim";

/** Ellipse with semi-major axis a and focal distance 2c (foci on the x-axis). */
type Ex = { a: number; c: number };
const EX: Ex[] = [
  { a: 5, c: 4 },
  { a: 10, c: 8 },
  { a: 13, c: 12 },
  { a: 25, c: 24 },
];
const bOf = (p: Ex) => Math.sqrt(p.a * p.a - p.c * p.c);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "b",
    label: () => "短半轴长 b",
    unit: "",
    answer: bOf,
    hints: () => ["椭圆中 a² = b² + c²。"],
    solution: (p) => <>b = √({p.a}² − {p.c}²) = {fmt(bOf(p))}，方程 x²/{p.a * p.a} + y²/{fmt(bOf(p) ** 2)} = 1。</>,
  },
  {
    key: "e",
    label: () => "离心率 e",
    unit: "",
    answer: (p) => p.c / p.a,
    hints: () => ["e = c / a。"],
    solution: (p) => <>e = {p.c}/{p.a} ≈ {fmt(p.c / p.a, 3)}。</>,
  },
  {
    key: "per",
    label: () => "△PF₁F₂ 的周长",
    unit: "",
    answer: (p) => 2 * p.a + 2 * p.c,
    hints: () => ["由定义 |PF₁| + |PF₂| = 2a。", "再加上焦距 |F₁F₂| = 2c。"],
    solution: (p) => <>2a + 2c = {2 * p.a} + {2 * p.c} = {2 * p.a + 2 * p.c}。</>,
  },
  {
    key: "S",
    label: () => "当 PF₁ ⊥ PF₂ 时，△PF₁F₂ 的面积",
    unit: "",
    answer: (p) => bOf(p) ** 2,
    hints: () => [
      "设 |PF₁| = m，|PF₂| = n：m + n = 2a，m² + n² = (2c)²。",
      "把第一个式子平方再减去第二个：2mn = 4a² − 4c² = 4b²。",
      "面积 = ½mn。",
    ],
    solution: (p) => <>mn = 2b² = {fmt(2 * bOf(p) ** 2)}，S = ½mn = b² = {fmt(bOf(p) ** 2)}。</>,
    diagnose: (x, p) => (Math.abs(x - 2 * bOf(p) ** 2) < 0.01 ? "这是 mn，面积还要乘 ½。" : null),
  },
];

export default function YuanzhuiLesson() {
  const sim = React.useRef<YzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="圆锥曲线的方程"
        where={
          <>
            人教 A 版 选择性必修第一册 · 第三章
            <br />椭圆 · 双曲线 · 抛物线
          </>
        }
        lede="椭圆是到两个焦点距离之和不变的点，双曲线是距离之差不变的点，抛物线是到焦点和准线距离相等的点。拖着 P 沿曲线走一圈，看看这些量是不是真的不变。"
      />
      <Band className="pt-0">
        <YuanzhuiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三种曲线，一个视角" sub="都由“距离”定义，离心率 e 把它们串起来。" />
        <ConceptCards
          items={[
            { title: "椭圆", body: (<><Fx>x²/a² + y²/b² = 1，a² = b² + c²</Fx><p>|PF₁| + |PF₂| = 2a（2a &gt; 2c）。0 &lt; e &lt; 1。</p></>) },
            { title: "双曲线", body: (<><Fx>x²/a² − y²/b² = 1，c² = a² + b²</Fx><p>||PF₁| − |PF₂|| = 2a。e &gt; 1，渐近线 y = ±(b/a)x。</p></>) },
            { title: "抛物线", body: (<><Fx>y² = 2px（p &gt; 0）</Fx><p>焦点 (p/2, 0)，准线 x = −p/2。焦半径 |PF| = x₀ + p/2。e = 1。</p></>) },
            { title: "焦点三角形", body: (<><p>椭圆中 ∠F₁PF₂ = θ 时，S = b² tan(θ/2)；θ = 90° 时 S = b²。</p><p>常用：定义 + 余弦定理。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖着 P 走" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "椭圆 x²/25 + y²/9 = 1 上任一点到两个焦点的距离之和是？",
              options: ["5", "8", "10", "6"],
              answer: 2,
              explain: "a = 5，距离之和为 2a = 10，与点的位置无关。",
              verify: () => sim.current?.set("ell", 5, 4),
            },
            {
              q: "a 不变，c 越来越接近 a，椭圆会怎样？",
              options: ["越来越圆", "越来越扁", "不变", "变成双曲线"],
              answer: 1,
              explain: "e = c/a 接近 1，b = √(a² − c²) 接近 0，椭圆被压扁。c = 0 时是圆。",
              verify: () => sim.current?.set("ell", 5, 4.5),
            },
            {
              q: "抛物线 y² = 4x 的焦点坐标是？",
              options: ["(1, 0)", "(2, 0)", "(4, 0)", "(0, 1)"],
              answer: 0,
              explain: "2p = 4，p = 2，焦点 (p/2, 0) = (1, 0)，准线 x = −1。",
              verify: () => sim.current?.set("par", undefined, undefined, 2),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：椭圆的焦点三角形</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：椭圆 x²/a² + y²/b² = 1（a &gt; b &gt; 0）的长轴长为 {2 * p.a}，焦距为 {2 * p.c}，F₁、F₂ 是它的两个焦点，P 是椭圆上一点。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>长轴长是 2a，焦距是 2c，别把一半忘了。</li>
              <li>焦点三角形问题，先想定义。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="yuanzhui" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
