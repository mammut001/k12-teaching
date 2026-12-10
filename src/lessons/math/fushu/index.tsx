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
import { abs, FushuSim, mul, zt, type FsHandle, type Z } from "./sim";

type Ex = { z1: Z; z2: Z };
const EX: Ex[] = [
  { z1: [1, 2], z2: [3, -1] },
  { z1: [2, -1], z2: [1, 1] },
  { z1: [3, 4], z2: [1, 2] },
  { z1: [2, 2], z2: [1, -1] },
];
const prod = (p: Ex) => mul(p.z1, p.z2);
/** z1 / z2 = z1 · conj(z2) / |z2|² */
const quot = (p: Ex): Z => {
  const n = mul(p.z1, [p.z2[0], -p.z2[1]]);
  const d = p.z2[0] ** 2 + p.z2[1] ** 2;
  return [n[0] / d, n[1] / d];
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "re",
    label: () => "z₁z₂ 的实部",
    unit: "",
    answer: (p) => prod(p)[0],
    hints: (p) => ["像多项式一样展开，再用 i² = −1。", <>(a + bi)(c + di) = (ac − bd) + (ad + bc)i，这里 a = {p.z1[0]}，b = {p.z1[1]}，c = {p.z2[0]}，d = {p.z2[1]}。</>],
    solution: (p) => <>z₁z₂ = {zt(prod(p))}，实部 {fmt(prod(p)[0])}。</>,
    diagnose: (x, p) => (Math.abs(x - (p.z1[0] * p.z2[0] + p.z1[1] * p.z2[1])) < 0.01 ? "i² = −1，bd 前面是减号。" : null),
  },
  {
    key: "im",
    label: () => "z₁z₂ 的虚部",
    unit: "",
    answer: (p) => prod(p)[1],
    hints: () => ["虚部是 ad + bc，是实数，不带 i。"],
    solution: (p) => <>虚部 {fmt(prod(p)[1])}。</>,
  },
  {
    key: "abs",
    label: () => "|z₁z₂|",
    unit: "",
    answer: (p) => abs(prod(p)),
    hints: (p) => ["可以直接算上面结果的模，也可以用 |z₁z₂| = |z₁||z₂|。", <>|z₁| = √{p.z1[0] ** 2 + p.z1[1] ** 2}，|z₂| = √{p.z2[0] ** 2 + p.z2[1] ** 2}。</>],
    solution: (p) => <>|z₁z₂| = √{(p.z1[0] ** 2 + p.z1[1] ** 2) * (p.z2[0] ** 2 + p.z2[1] ** 2)} ≈ {fmt(abs(prod(p)), 3)}。</>,
  },
  {
    key: "q",
    label: () => "z₁ / z₂ 的虚部",
    unit: "",
    answer: (p) => quot(p)[1],
    hints: (p) => ["分子分母同乘分母的共轭复数，让分母变成实数。", <>分母：({zt(p.z2)})({zt([p.z2[0], -p.z2[1]])}) = {p.z2[0] ** 2 + p.z2[1] ** 2}。</>],
    solution: (p) => <>z₁ / z₂ = {zt(quot(p))}，虚部 {fmt(quot(p)[1], 3)}。</>,
  },
];

export default function FushuLesson() {
  const sim = React.useRef<FsHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="复数"
        where={
          <>
            人教 A 版 必修第二册 · 第七章
            <br />复数的概念 · 复数的四则运算 · 复数的三角表示
          </>
        }
        lede="复数 a + bi 对应复平面上的点 (a, b)。拖动 z₁、z₂：加法就是向量加法；乘法让模相乘、辐角相加，乘以 i 就是逆时针转 90°。"
      />
      <Band className="pt-0">
        <FushuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="数系的扩充" sub="引入 i² = −1，实数就扩充成了复数。" />
        <ConceptCards
          items={[
            { title: "概念", body: (<><p>z = a + bi（a, b ∈ R）。b = 0 时是实数；a = 0 且 b ≠ 0 时是纯虚数。</p><p>两个复数相等：实部、虚部分别相等。</p></>) },
            { title: "几何意义", body: (<><p>z ↔ 点 Z(a, b) ↔ 向量 OZ。</p><Fx>|z| = √(a² + b²)</Fx><p>共轭复数 z̄ = a − bi，与 z 关于实轴对称。</p></>) },
            { title: "四则运算", body: (<><p>乘法按多项式展开，用 i² = −1；除法分子分母同乘分母的共轭。</p><p>iⁿ 以 4 为周期：i, −1, −i, 1。</p></>) },
            { title: "三角表示", body: (<><Fx>z = r(cos θ + i sin θ)</Fx><p>相乘：模相乘，辐角相加。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "(1 + i)² 等于？",
              options: ["2", "2i", "1 + 2i", "0"],
              answer: 1,
              explain: "1 + 2i + i² = 2i。几何上：模 √2 平方为 2，辐角 45° 加倍为 90°。",
              verify: () => sim.current?.set([1, 1], [1, 1], "mul"),
            },
            {
              q: "一个复数乘以 i，对应的点怎样变化？",
              options: ["关于实轴对称", "逆时针旋转 90°", "顺时针旋转 90°", "模变为原来的 2 倍"],
              answer: 1,
              explain: "i 的模是 1，辐角是 90°：模不变，辐角加 90°。",
              verify: () => sim.current?.set([2, 1], [0, 1], "mul"),
            },
            {
              q: "|3 + 4i| 等于？",
              options: ["7", "5", "25", "√7"],
              answer: 1,
              explain: "√(3² + 4²) = 5，就是点 (3, 4) 到原点的距离。",
              verify: () => sim.current?.set([3, 4], [1, 1], "conj"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：复数的乘法与除法</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：已知 z₁ = {zt(p.z1)}，z₂ = {zt(p.z2)}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>虚部是 b，不是 bi。</li>
              <li>结果是分数时，写成小数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="fushu" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
