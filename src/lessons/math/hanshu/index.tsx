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
import { HanshuSim, type HanshuHandle } from "./sim";

/** f(x) = x² − 2ax + 3 on [0, 2]. */
type Ex = { a: number };
const EX: Ex[] = [{ a: 0.5 }, { a: 3 }, { a: 1.5 }, { a: -1 }];
const f = (p: Ex, x: number) => x * x - 2 * p.a * x + 3;
const minOf = (p: Ex) => f(p, Math.min(2, Math.max(0, p.a)));
const maxOf = (p: Ex) => Math.max(f(p, 0), f(p, 2));
const fx = (p: Ex) => poly([1, "x²"], [-2 * p.a, "x"], [3, ""]);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "axis",
    label: () => "对称轴 x = ?",
    unit: "",
    answer: (p) => p.a,
    hints: () => ["y = x² + bx + c 的对称轴是 x = −b/2。"],
    solution: (p) => <>x = {fmt(p.a)}。</>,
  },
  {
    key: "min",
    label: () => "f(x) 在 [0, 2] 上的最小值",
    unit: "",
    answer: minOf,
    hints: (p) => [
      "开口向上。先看对称轴在不在区间 [0, 2] 里。",
      p.a < 0 ? "对称轴在区间左边，函数在 [0, 2] 上递增。" : p.a > 2 ? "对称轴在区间右边，函数在 [0, 2] 上递减。" : "对称轴在区间里，最小值在顶点处取到。",
    ],
    solution: (p) => {
      const x = Math.min(2, Math.max(0, p.a));
      return <>在 x = {fmt(x)} 处取最小值 f({fmt(x)}) = {fmt(minOf(p))}。</>;
    },
    diagnose: (x, p) => (Math.abs(x - (3 - p.a * p.a)) < 0.01 && (p.a < 0 || p.a > 2) ? "顶点不在区间里，不能直接用顶点的值。" : null),
  },
  {
    key: "max",
    label: () => "f(x) 在 [0, 2] 上的最大值",
    unit: "",
    answer: maxOf,
    hints: () => ["开口向上的抛物线，最大值在区间端点处取到。", "哪个端点离对称轴更远，哪个端点的函数值更大。"],
    solution: (p) => <>f(0) = {fmt(f(p, 0))}，f(2) = {fmt(f(p, 2))}，最大值 {fmt(maxOf(p))}。</>,
  },
];

export default function HanshuLesson() {
  const sim = React.useRef<HanshuHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="函数的概念与性质"
        where={
          <>
            人教 A 版 必修第一册 · 第三章
            <br />函数的概念及其表示 · 函数的基本性质 · 幂函数
          </>
        }
        lede="从几个基本函数出发，伸缩、平移，看定义域、值域、单调区间和奇偶性怎么跟着变。拖动点 P，看它的对称点在不在曲线上。"
      />
      <Band className="pt-0">
        <HanshuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="函数的三要素与性质" sub="定义域、对应关系、值域；单调性、奇偶性、最值。" />
        <ConceptCards
          items={[
            { title: "图像变换", body: (<><p>y = f(x − h) + k：把 y = f(x) 向右平移 h、向上平移 k。</p><p>“左加右减”只对 x 本身加减。</p></>) },
            { title: "单调性", body: (<><p>区间内任取 x₁ &lt; x₂，都有 f(x₁) &lt; f(x₂)，就是增函数。</p><p>单调区间不能随便用“∪”连起来，比如 1/x。</p></>) },
            { title: "奇偶性", body: (<><p>先看定义域是否关于原点对称。</p><Fx>f(−x) = f(x) 偶；f(−x) = −f(x) 奇</Fx><p>偶函数图像关于 y 轴对称，奇函数关于原点对称。</p></>) },
            { title: "幂函数", body: (<><p>y = xᵅ。α = 1, 2, 3, ½, −1 是要掌握的五个。</p><p>α &gt; 0 时在 (0, +∞) 上递增，α &lt; 0 时递减。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再变换" sub="先选一个答案，再按“变换看看”。" />
        <PredictQuiz
          verifyLabel="变换看看"
          items={[
            {
              q: "y = (x − 2)² + 1 的图像怎样由 y = x² 得到？",
              options: ["向左 2，向上 1", "向右 2，向上 1", "向右 2，向下 1", "向左 2，向下 1"],
              answer: 1,
              explain: "x 换成 x − 2 是向右平移 2；再加 1 是向上平移 1。顶点从 (0, 0) 到 (2, 1)。",
              verify: () => sim.current?.set({ base: "x2", a: 1, h: 2, k: 1 }),
            },
            {
              q: "f(x) = x³ + 1 是什么函数？",
              options: ["奇函数", "偶函数", "既奇又偶", "非奇非偶"],
              answer: 3,
              explain: "f(−x) = −x³ + 1，既不等于 f(x)，也不等于 −f(x) = −x³ − 1。图像不再关于原点对称。",
              verify: () => sim.current?.set({ base: "x3", a: 1, h: 0, k: 1 }),
            },
            {
              q: "y = 1/(x − 1) 的单调递减区间是？",
              options: ["(−∞, 1) ∪ (1, +∞)", "(−∞, 1) 和 (1, +∞)", "R", "(1, +∞)"],
              answer: 1,
              explain: "在两段上分别递减，但不能合起来写：取 x₁ = 0、x₂ = 2，f(0) = −1 < f(2) = 1。",
              verify: () => sim.current?.set({ base: "inv", a: 1, h: 1, k: 0 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：二次函数在闭区间上的最值</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：已知 f(x) = {fx(p)}，x ∈ [0, 2]。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先找对称轴，再看它和区间的位置关系。</li>
              <li>最大值和最小值都可能在端点处取到。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="hanshu" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
