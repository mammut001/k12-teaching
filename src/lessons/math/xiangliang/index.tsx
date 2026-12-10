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
import { XiangliangSim, type XlHandle } from "./sim";

/** Triangle ABC with sides b, c and included angle A (degrees). */
type Ex = { b: number; c: number; A: number };
const EX: Ex[] = [
  { b: 3, c: 5, A: 60 },
  { b: 5, c: 8, A: 60 },
  { b: 2, c: 4, A: 120 },
  { b: 3, c: 8, A: 60 },
];
const rad = (d: number) => (d * Math.PI) / 180;
const aOf = (p: Ex) => Math.sqrt(p.b * p.b + p.c * p.c - 2 * p.b * p.c * Math.cos(rad(p.A)));
const area = (p: Ex) => 0.5 * p.b * p.c * Math.sin(rad(p.A));
const sinB = (p: Ex) => (p.b * Math.sin(rad(p.A))) / aOf(p);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "边 a 的长",
    unit: "",
    answer: aOf,
    hints: (p) => ["已知两边及夹角，用余弦定理。", <>a² = b² + c² − 2bc cos A = {p.b}² + {p.c}² − 2×{p.b}×{p.c}×cos {p.A}°。</>, <>cos {p.A}° = {p.A === 60 ? "1/2" : "−1/2"}。</>],
    solution: (p) => <>a² = {fmt(aOf(p) ** 2)}，a = {fmt(aOf(p), 3)}。</>,
    diagnose: (x, p) => (Math.abs(x - aOf(p) ** 2) < 0.05 ? "这是 a²，还要开方。" : null),
  },
  {
    key: "S",
    label: () => "△ABC 的面积",
    unit: "",
    answer: area,
    hints: () => ["S = ½ bc sin A。", "sin 60° = sin 120° = √3/2 ≈ 0.866。"],
    solution: (p) => <>S = ½ × {p.b} × {p.c} × sin {p.A}° ≈ {fmt(area(p), 3)}。</>,
  },
  {
    key: "sinB",
    label: () => "sin B 的值",
    unit: "",
    answer: sinB,
    hints: () => ["正弦定理：a / sin A = b / sin B。", "sin B = b sin A / a。"],
    solution: (p) => <>sin B = {p.b} × sin {p.A}° ÷ {fmt(aOf(p), 3)} ≈ {fmt(sinB(p), 3)}。</>,
  },
];

export default function XiangliangLesson() {
  const sim = React.useRef<XlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="平面向量及其应用"
        where={
          <>
            人教 A 版 必修第二册 · 第六章
            <br />平面向量的概念与运算 · 基本定理及坐标表示 · 余弦定理与正弦定理
          </>
        }
        lede="拖动两个向量的终点，看加法的平行四边形、减法的三角形，以及数量积和投影。两个向量的数量积为零，它们就垂直。"
      />
      <Band className="pt-0">
        <XiangliangSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="向量的运算" sub="几何上是平行四边形和投影，坐标上是对应分量相加、相乘。" />
        <ConceptCards
          items={[
            { title: "线性运算", body: (<><p>a + b：平行四边形法则或三角形法则（首尾相接）。a − b：共起点，由减向量终点指向被减向量终点。</p></>) },
            { title: "数量积", body: (<><Fx>a · b = |a||b| cos θ = x₁x₂ + y₁y₂</Fx><p>a ⊥ b ⇔ a · b = 0；a ∥ b ⇔ x₁y₂ − x₂y₁ = 0。</p></>) },
            { title: "投影", body: (<><p>a 在 b 上的投影向量是 (|a| cos θ) · b/|b|。θ 为钝角时投影与 b 反向。</p></>) },
            { title: "解三角形", body: (<><Fx>a² = b² + c² − 2bc cos A</Fx><p>a / sin A = b / sin B = c / sin C = 2R。S = ½ bc sin A。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "a = (3, 1)，b = (1, 2)，a + b 等于？",
              options: ["(4, 3)", "(2, −1)", "(3, 2)", "(4, 2)"],
              answer: 0,
              explain: "坐标对应相加：(3 + 1, 1 + 2) = (4, 3)。",
              verify: () => sim.current?.set([3, 1], [1, 2], "add"),
            },
            {
              q: "a = (2, 1)，下面哪个向量与 a 垂直？",
              options: ["(1, 2)", "(−1, 2)", "(2, −1)", "(4, 2)"],
              answer: 1,
              explain: "(2, 1) · (−1, 2) = −2 + 2 = 0。(4, 2) 与 a 平行。",
              verify: () => sim.current?.set([2, 1], [-1, 2], "dot"),
            },
            {
              q: "a = (2, 2)，b = (3, 0)，a 在 b 上的投影数量是？",
              options: ["2", "√2", "6", "2√2"],
              answer: 0,
              explain: "|a| cos θ = a · b / |b| = 6 / 3 = 2：就是 a 的横坐标。",
              verify: () => sim.current?.set([2, 2], [3, 0], "dot"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：余弦定理与正弦定理</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在 △ABC 中，b = {p.b}，c = {p.c}，A = {p.A}°。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>余弦定理其实是向量 a = c − b 两边平方：a² = b² + c² − 2b · c。</li>
              <li>结果保留三位小数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="xiangliang" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
