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
import { DaoshuSim, type DsHandle } from "./sim";

/** f(x) = p·x³ + q·x² + r·x on [L, R]; tangent slope at t. */
type Ex = { p: number; q: number; r: number; L: number; R: number; t: number };
const EX: Ex[] = [
  { p: 1, q: 0, r: -3, L: -2, R: 3, t: 2 },
  { p: 1, q: 0, r: -12, L: -3, R: 3, t: 1 },
  { p: 2, q: -6, r: 0, L: -1, R: 3, t: 1 },
  { p: 1, q: -6, r: 9, L: 0, R: 4, t: 2 },
];
const F = (e: Ex) => (x: number) => e.p * x ** 3 + e.q * x * x + e.r * x;
const D = (e: Ex) => (x: number) => 3 * e.p * x * x + 2 * e.q * x + e.r;
const crit = (e: Ex) => {
  const A = 3 * e.p,
    B = 2 * e.q,
    C = e.r;
  const disc = B * B - 4 * A * C;
  if (disc <= 0) return [];
  const s = Math.sqrt(disc);
  return [(-B - s) / (2 * A), (-B + s) / (2 * A)].sort((a, b) => a - b);
};
/** local maximum value (first critical point, since p > 0) */
const locMax = (e: Ex) => F(e)(crit(e)[0]);
const cands = (e: Ex) => [e.L, e.R, ...crit(e).filter((x) => x > e.L && x < e.R)].map((x) => [x, F(e)(x)] as const);
const maxOn = (e: Ex) => Math.max(...cands(e).map(([, y]) => y));
const minOn = (e: Ex) => Math.min(...cands(e).map(([, y]) => y));
const fx = (e: Ex) => poly([e.p, "x³"], [e.q, "x²"], [e.r, "x"]);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "k",
    label: (e) => <>曲线在 x = {e.t} 处的切线斜率</>,
    unit: "",
    answer: (e) => D(e)(e.t),
    hints: (e) => [<>先求导：f′(x) = {poly([3 * e.p, "x²"], [2 * e.q, "x"], [e.r, ""])}。</>, "切线斜率就是该点的导数值。"],
    solution: (e) => <>f′({e.t}) = {D(e)(e.t)}。</>,
  },
  {
    key: "max",
    label: () => "f(x) 的极大值",
    unit: "",
    answer: locMax,
    hints: (e) => ["令 f′(x) = 0，求出两个极值点。", <>f′(x) 在两根之外为正、之间为负：左边的根 x = {fmt(crit(e)[0], 3)} 是极大值点。</>],
    solution: (e) => <>极大值 f({fmt(crit(e)[0], 3)}) = {fmt(locMax(e), 3)}。</>,
  },
  {
    key: "hi",
    label: (e) => <>f(x) 在 [{e.L}, {e.R}] 上的最大值</>,
    unit: "",
    answer: maxOn,
    hints: (e) => ["闭区间上的最值：比较区间内的极值和两个端点的函数值。", <>f({e.L}) = {fmt(F(e)(e.L))}，f({e.R}) = {fmt(F(e)(e.R))}。</>],
    solution: (e) => <>候选值 {cands(e).map(([x, y]) => `f(${fmt(x, 3)}) = ${fmt(y, 3)}`).join("，")}，最大值 {fmt(maxOn(e), 3)}。</>,
    diagnose: (x, e) => (Math.abs(x - locMax(e)) < 0.01 && Math.abs(maxOn(e) - locMax(e)) > 0.01 ? "极大值不一定是最大值，端点也要比较。" : null),
  },
  {
    key: "lo",
    label: () => "最小值",
    unit: "",
    answer: minOn,
    hints: () => ["同样比较极小值和端点值。"],
    solution: (e) => <>最小值 {fmt(minOn(e), 3)}。</>,
  },
];

export default function DaoshuLesson() {
  const sim = React.useRef<DsHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="一元函数的导数及其应用"
        where={
          <>
            人教 A 版 选择性必修第二册 · 第五章
            <br />导数的概念及其意义 · 导数的运算 · 导数在研究函数中的应用
          </>
        }
        lede="让 Q 沿着曲线向 P 靠近，割线就变成了切线：切线的斜率就是导数。下面同步画出导函数 f′(x)，它在哪里为负，原函数就在哪里下降；它穿过 0 的地方就是极值点。"
      />
      <Band className="pt-0">
        <DaoshuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="导数是瞬时变化率" sub="几何意义是切线斜率，用来研究单调性、极值和最值。" />
        <ConceptCards
          items={[
            { title: "定义", body: (<><Fx>f′(x₀) = lim Δx→0 [f(x₀ + Δx) − f(x₀)] / Δx</Fx><p>割线斜率的极限就是切线斜率。</p></>) },
            { title: "运算", body: (<><p>(xⁿ)′ = nxⁿ⁻¹，(sin x)′ = cos x，(eˣ)′ = eˣ，(ln x)′ = 1/x。</p><p>(uv)′ = u′v + uv′，复合函数 [f(g(x))]′ = f′(g(x))·g′(x)。</p></>) },
            { title: "单调性与极值", body: (<><p>f′(x) &gt; 0 ⇒ 递增；f′(x) &lt; 0 ⇒ 递减。</p><p>f′(x₀) = 0 且两侧变号，x₀ 才是极值点：左正右负为极大，左负右正为极小。</p></>) },
            { title: "闭区间上的最值", body: (<><p>求出区间内所有极值，再与端点值比较，最大的是最大值，最小的是最小值。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看图像" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "让 Q 无限靠近 P，割线 PQ 的斜率会趋近于什么？",
              options: ["0", "f(x₀)", "f′(x₀)", "不存在"],
              answer: 2,
              explain: "割线斜率是平均变化率，Δx → 0 时它的极限就是导数，也就是切线的斜率。",
              verify: () => sim.current?.shrink(),
            },
            {
              q: "f(x) = x³ − 3x 的极大值点是？",
              options: ["x = −1", "x = 1", "x = 0", "x = √3"],
              answer: 0,
              explain: "f′(x) = 3x² − 3，在 x = −1 处由正变负，是极大值点；x = 1 处由负变正，是极小值点。",
              verify: () => sim.current?.set({ a: 0, b: -3 }, -1),
            },
            {
              q: "f(x) = x³ 在 x = 0 处的导数为 0，x = 0 是极值点吗？",
              options: ["是极大值点", "是极小值点", "不是极值点", "不能确定"],
              answer: 2,
              explain: "f′(x) = 3x² ≥ 0，两侧都为正，没有变号，所以不是极值点。f′(x₀) = 0 只是必要条件。",
              verify: () => sim.current?.set({ a: 0, b: 0 }, 0),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：切线、极值与最值</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：已知函数 f(x) = {fx(e)}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>列表判断 f′(x) 的符号，比画图更不容易出错。</li>
              <li>前两题的函数在上面的模拟里也能调出来（a = 0）。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="daoshu" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
