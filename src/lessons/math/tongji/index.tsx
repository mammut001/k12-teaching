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
import { TongjiSim, type TjHandle } from "./sim";

/** Five groups [50,60) … [90,100]; heights are 频率/组距, one of them unknown (index u). */
type Ex = { h: number[]; u: number };
const EX: Ex[] = [
  { h: [0.01, 0.02, 0.035, 0.025, 0.01], u: 2 },
  { h: [0.005, 0.015, 0.03, 0.03, 0.02], u: 3 },
  { h: [0.01, 0.025, 0.035, 0.02, 0.01], u: 0 },
  { h: [0.01, 0.02, 0.04, 0.02, 0.01], u: 1 },
];
const fr = (p: Ex) => p.h.map((x) => x * 10);
const mean = (p: Ex) => fr(p).reduce((s, q, i) => s + q * (55 + 10 * i), 0);
const quant = (p: Ex, q: number) => {
  const f = fr(p);
  let acc = 0;
  for (let i = 0; i < 5; i++) {
    if (acc + f[i] >= q - 1e-9) return 50 + 10 * i + ((q - acc) / f[i]) * 10;
    acc += f[i];
  }
  return 100;
};
const G = ["[50, 60)", "[60, 70)", "[70, 80)", "[80, 90)", "[90, 100]"];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "a 的值",
    unit: "",
    answer: (p) => p.h[p.u],
    hints: () => ["所有矩形的面积（频率）之和为 1。", "每个矩形的面积 = 高 × 组距 10。"],
    solution: (p) => <>(其余四个高之和 + a) × 10 = 1，a = 0.1 − {fmt(0.1 - p.h[p.u], 3)} = {fmt(p.h[p.u], 3)}。</>,
    diagnose: (x, p) => (Math.abs(x - p.h[p.u] * 10) < 0.002 ? "这是频率，题目要的是高（频率/组距）。" : null),
  },
  {
    key: "mean",
    label: () => "平均数的估计值",
    unit: "分",
    answer: mean,
    hints: () => ["每组用组中值代表：55, 65, 75, 85, 95。", "平均数 ≈ Σ 组中值 × 该组频率。"],
    solution: (p) => <>{fr(p).map((q, i) => `${55 + 10 * i}×${fmt(q, 2)}`).join(" + ")} = {fmt(mean(p), 2)}。</>,
  },
  {
    key: "med",
    label: () => "中位数的估计值",
    unit: "分",
    answer: (p) => quant(p, 0.5),
    hints: (p) => ["中位数左边的面积是 0.5。", <>从左往右累加频率：{fr(p).map((q) => fmt(q, 2)).join("，")}。</>, "找到累加超过 0.5 的那一组，在组内按比例取点。"],
    solution: (p) => {
      const m = quant(p, 0.5);
      const i = Math.min(4, Math.floor((m - 50) / 10 - 1e-9));
      return <>中位数在 {G[Math.max(0, i)]} 内，估计为 {fmt(m, 2)}。</>;
    },
  },
  {
    key: "p80",
    label: () => "第 80 百分位数的估计值",
    unit: "分",
    answer: (p) => quant(p, 0.8),
    hints: () => ["它左边的面积是 0.8。", "方法和中位数一样。"],
    solution: (p) => <>估计为 {fmt(quant(p, 0.8), 2)}。</>,
  },
];

export default function TongjiLesson() {
  const sim = React.useRef<TjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="统计"
        where={
          <>
            人教 A 版 必修第二册 · 第九章
            <br />随机抽样 · 用样本估计总体（频率分布直方图、百分位数、集中趋势与离散程度）
          </>
        }
        lede="200 个成绩画成频率分布直方图。换数据的形状、换组距、拖百分位：看平均数、中位数和百分位数在图上的位置，以及偏态数据里平均数被拉向哪一边。"
      />
      <Band className="pt-0">
        <TongjiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="用样本估计总体" sub="直方图里，面积就是频率。" />
        <ConceptCards
          items={[
            { title: "频率分布直方图", body: (<><p>纵轴是 频率/组距，所以矩形面积 = 频率，面积和为 1。</p></>) },
            { title: "百分位数", body: (<><p>第 p 百分位数：有 p% 的数据小于或等于它。在直方图中，它左边的面积是 p%。</p><p>第 25、50、75 百分位数是三个四分位数，第 50 个就是中位数。</p></>) },
            { title: "集中趋势", body: (<><Fx>x̄ ≈ Σ 组中值 × 频率</Fx><p>中位数：左边面积为 0.5 的点；众数：最高矩形的组中值。</p></>) },
            { title: "离散程度", body: (<><Fx>s² = (1/n) Σ (xᵢ − x̄)²</Fx><p>每个数据加 a，方差不变；每个数据乘 k，方差变为 k² 倍。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看直方图" sub="先选一个答案，再按“看图”。" />
        <PredictQuiz
          verifyLabel="看图"
          items={[
            {
              q: "数据右偏（右边拖着长尾巴）时，平均数和中位数谁大？",
              options: ["平均数大", "中位数大", "一样大", "无法判断"],
              answer: 0,
              explain: "平均数受极端大值影响，被拉向右边；中位数只看位置，不受影响。",
              verify: () => sim.current?.set("right"),
            },
            {
              q: "在频率分布直方图中，中位数左边的矩形面积之和是多少？",
              options: ["0.25", "0.5", "0.75", "看组距"],
              answer: 1,
              explain: "中位数把数据分成个数相等的两半，左边的频率和是 0.5。",
              verify: () => sim.current?.set("sym", 10, 50),
            },
            {
              q: "第 25 百分位数又叫什么？",
              options: ["中位数", "第一四分位数", "第三四分位数", "众数"],
              answer: 1,
              explain: "25%、50%、75% 三个百分位数把数据四等分，分别是第一、第二（中位数）、第三四分位数。",
              verify: () => sim.current?.set("sym", 10, 25),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由直方图估计数字特征</h2>}
          stem={(p, i, n) => (
            <div>
              <p>
                第 {i + 1} 题（共 {n} 题）：某次测试成绩的频率分布直方图中，五组的高（频率/组距）如下，其中一组未知，记为 a。求：
              </p>
              <table className="mt-2 text-sm tabular-nums">
                <tbody>
                  <tr>
                    {G.map((g) => (
                      <td key={g} className="border px-2 py-1">{g}</td>
                    ))}
                  </tr>
                  <tr>
                    {p.h.map((x, j) => (
                      <td key={j} className="border px-2 py-1 text-center">{j === p.u ? "a" : fmt(x, 3)}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先把每组的“高”乘组距化成频率。</li>
              <li>中位数和百分位数用“面积”找。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="tongji" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
