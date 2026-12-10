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
import { HuiguiSim, type HgHandle } from "./sim";

type Ex = { xs: number[]; ys: number[]; x0: number };
const EX: Ex[] = [
  { xs: [2, 4, 5, 6, 8], ys: [30, 40, 60, 50, 70], x0: 10 },
  { xs: [1, 2, 3, 4, 5], ys: [2, 3, 5, 6, 9], x0: 6 },
  { xs: [1, 2, 3, 4, 5], ys: [10, 8, 7, 5, 3], x0: 6 },
  { xs: [3, 4, 5, 6, 7], ys: [2.5, 3, 4, 4.5, 6], x0: 10 },
];
const st = (e: Ex) => {
  const n = e.xs.length;
  const mx = e.xs.reduce((s, x) => s + x, 0) / n,
    my = e.ys.reduce((s, y) => s + y, 0) / n;
  const sxy = e.xs.reduce((s, x, i) => s + x * e.ys[i], 0),
    sxx = e.xs.reduce((s, x) => s + x * x, 0);
  const b = (sxy - n * mx * my) / (sxx - n * mx * mx);
  return { n, mx, my, sxy, sxx, b, a: my - b * mx };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "b",
    label: () => "b̂ 的值",
    unit: "",
    answer: (e) => st(e).b,
    hints: (e) => {
      const s = st(e);
      return [<>先算 x̄ = {fmt(s.mx)}，ȳ = {fmt(s.my)}。</>, <>Σxᵢyᵢ = {fmt(s.sxy)}，Σxᵢ² = {fmt(s.sxx)}。</>, "b̂ = (Σxᵢyᵢ − n x̄ ȳ) / (Σxᵢ² − n x̄²)。"];
    },
    solution: (e) => {
      const s = st(e);
      return <>b̂ = ({fmt(s.sxy)} − 5 × {fmt(s.mx)} × {fmt(s.my)}) / ({fmt(s.sxx)} − 5 × {fmt(s.mx)}²) = {fmt(s.b, 3)}。</>;
    },
  },
  {
    key: "a",
    label: () => "â 的值",
    unit: "",
    answer: (e) => st(e).a,
    hints: () => ["回归直线过中心点 (x̄, ȳ)。", "â = ȳ − b̂ x̄。"],
    solution: (e) => {
      const s = st(e);
      return <>â = {fmt(s.my)} − {fmt(s.b, 3)} × {fmt(s.mx)} = {fmt(s.a, 3)}。</>;
    },
  },
  {
    key: "y",
    label: (e) => <>x = {e.x0} 时 y 的预测值</>,
    unit: "",
    answer: (e) => st(e).a + st(e).b * e.x0,
    hints: () => ["代入回归方程 ŷ = b̂x + â。", "这是估计值，不是一定会取到的值。"],
    solution: (e) => {
      const s = st(e);
      return <>ŷ = {fmt(s.b, 3)} × {e.x0} + ({fmt(s.a, 3)}) = {fmt(s.a + s.b * e.x0, 3)}。</>;
    },
  },
];

export default function HuiguiLesson() {
  const sim = React.useRef<HgHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="成对数据的统计分析"
        where={
          <>
            人教 A 版 选择性必修第三册 · 第八章
            <br />成对数据的统计相关性 · 一元线性回归模型及其应用 · 列联表与独立性检验
          </>
        }
        lede="拖动散点，看最小二乘回归直线怎样跟着转、相关系数 r 怎样变化。再换到列联表，调四个格子里的人数，看 χ² 什么时候大到可以认为两个变量有关联。"
      />
      <Band className="pt-0">
        <HuiguiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="相关、回归与独立性检验" sub="数值变量看回归，分类变量看列联表。" />
        <ConceptCards
          items={[
            { title: "相关系数", body: (<><p>r ∈ [−1, 1]。r &gt; 0 正相关，r &lt; 0 负相关；|r| 越接近 1，线性相关越强。</p></>) },
            { title: "回归直线", body: (<><Fx>b̂ = (Σxᵢyᵢ − n x̄ȳ) / (Σxᵢ² − n x̄²)，â = ȳ − b̂x̄</Fx><p>使残差平方和最小，且必过 (x̄, ȳ)。</p></>) },
            { title: "残差与 R²", body: (<><p>残差 eᵢ = yᵢ − ŷᵢ。R² 越接近 1，拟合效果越好。</p></>) },
            { title: "独立性检验", body: (<><Fx>χ² = n(ad − bc)² / [(a + b)(c + d)(a + c)(b + d)]</Fx><p>χ² ≥ 临界值 xα 时，在显著性水平 α 下认为两变量有关联。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "相关系数 r = −0.98 说明什么？",
              options: ["几乎没有相关性", "强正相关", "强负相关", "y 随 x 增大而增大"],
              answer: 2,
              explain: "|r| 接近 1，线性相关很强；r 为负，x 增大时 y 倾向于减小。",
              verify: () => sim.current?.preset("neg"),
            },
            {
              q: "最小二乘回归直线一定经过哪个点？",
              options: ["原点", "(x̄, ȳ)", "第一个数据点", "(0, ȳ)"],
              answer: 1,
              explain: "由 â = ȳ − b̂x̄ 可知 ȳ = b̂x̄ + â，所以 (x̄, ȳ) 在直线上。拖动任意点试试。",
              verify: () => sim.current?.preset("weak"),
            },
            {
              q: "算得 χ² ≈ 4.84，在 α = 0.05（临界值 3.841）下应如何下结论？",
              options: ["认为两个变量有关联", "认为两个变量没有关联", "认为两个变量一定有因果关系", "无法判断"],
              answer: 0,
              explain: "4.84 ≥ 3.841，可以认为有关联，犯错误的概率不超过 0.05。但关联不等于因果。",
              verify: () => sim.current?.table([31, 19, 20, 30]),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：求经验回归方程</h2>}
          stem={(e, i, n) => (
            <div>
              <p>
                第 {i + 1} 题（共 {n} 题）：测得 x 与 y 的 5 组数据如下，求 y 关于 x 的经验回归方程 ŷ = b̂x + â，并作预测：
              </p>
              <table className="mt-2 text-sm tabular-nums">
                <tbody>
                  <tr>
                    <td className="border px-2 py-1">x</td>
                    {e.xs.map((x, j) => (
                      <td key={j} className="border px-2 py-1 text-center">{x}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border px-2 py-1">y</td>
                    {e.ys.map((y, j) => (
                      <td key={j} className="border px-2 py-1 text-center">{y}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>列表计算 xᵢyᵢ 和 xᵢ²，不容易漏项。</li>
              <li>结果保留三位小数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="huigui" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
