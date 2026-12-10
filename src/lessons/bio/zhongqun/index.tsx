"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ZhongqunSim, type ZqHandle } from "./sim";

/** Mark–recapture: M marked, n recaptured, m of them marked; area A hm²; then J-shaped growth with λ for y years. */
type Ex = { M: number; n: number; m: number; A: number; lam: number; y: number };
const EX: Ex[] = [
  { M: 40, n: 50, m: 8, A: 5, lam: 1.2, y: 2 },
  { M: 60, n: 45, m: 9, A: 4, lam: 1.5, y: 2 },
  { M: 32, n: 40, m: 5, A: 8, lam: 2, y: 3 },
  { M: 50, n: 36, m: 12, A: 2, lam: 1.1, y: 2 },
];
const est = (p: Ex) => (p.M * p.n) / p.m;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "N",
    label: () => "估算这个种群的数量",
    unit: "只",
    answer: est,
    check: (x, w) => near(x, w, 0, 0.5),
    hints: () => ["假设重捕样本中标记个体的比例，等于整个种群中标记个体的比例。", "m / n = M / N。"],
    solution: (p) => (
      <>
        N = M × n ÷ m = {p.M} × {p.n} ÷ {p.m} = {est(p)} 只。
      </>
    ),
    diagnose: (x, p) => (near(x, (p.M * p.m) / p.n, 0.01, 0.5) || near(x, (p.n * p.m) / p.M, 0.01, 0.5) ? "比例写反了：标记个体占重捕个体的比例 = 标记总数占种群总数的比例。" : null),
  },
  {
    key: "d",
    label: (p) => <>调查区域面积为 {p.A} hm²，种群密度</>,
    unit: "只/hm²",
    answer: (p) => est(p) / p.A,
    check: (x, w) => near(x, w, 0.005, 0.05),
    hints: () => ["种群密度 = 个体数 ÷ 面积。"],
    solution: (p) => (
      <>
        {est(p)} ÷ {p.A} = {est(p) / p.A} 只/hm²。
      </>
    ),
  },
  {
    key: "J",
    label: (p) => <>若之后的 {p.y} 年里种群呈“J”形增长，每年是上一年的 {p.lam} 倍，{p.y} 年后的数量</>,
    unit: "只",
    answer: (p) => est(p) * p.lam ** p.y,
    check: (x, w) => near(x, w, 0.005, 0.5),
    hints: (p) => ["“J”形增长：Nₜ = N₀λᵗ。", <>λ = {p.lam}，t = {p.y}。</>],
    solution: (p) => (
      <>
        {est(p)} × {p.lam}
        <sup>{p.y}</sup> = {Math.round(est(p) * p.lam ** p.y * 100) / 100} 只。
      </>
    ),
    diagnose: (x, p) => (near(x, est(p) * p.lam * p.y, 0.005, 0.5) ? "是每年乘以 λ，连乘 t 次，不是乘 λ 再乘 t。" : null),
  },
];

export default function ZhongqunLesson() {
  const sim = React.useRef<ZqHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="种群：J 形与 S 形增长、标记重捕法"
        where={
          <>
            人教版 选择性必修 2 · 第一章 种群及其动态
            <br />第一节 种群的数量特征 · 第二节 种群数量的变化 · 第三节 影响种群数量变化的因素
          </>
        }
        lede="比较两条曲线：理想条件下种群“J”形增长，资源和空间有限时“S”形增长，在 K/2 时增长最快、最终稳定在 K 值附近。再到池塘里做一次标记重捕：标记、放回、再捕，估算鱼的数量，看看标记物脱落会让估算偏大还是偏小。"
      />
      <Band className="pt-0">
        <ZhongqunSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="种群的数量特征与变化" sub="种群密度是种群最基本的数量特征。" />
        <ConceptCards
          items={[
            {
              title: "数量特征",
              body: (
                <>
                  <p>种群密度；出生率和死亡率、迁入率和迁出率直接决定种群密度；年龄结构可以预测变化趋势；性别比例影响出生率。</p>
                  <p>调查方法：植物和活动能力弱的动物用样方法；活动能力强、活动范围大的动物用标记重捕法。</p>
                </>
              ),
            },
            {
              title: "“J”形增长",
              body: (
                <>
                  <Fx>Nₜ = N₀λᵗ</Fx>
                  <p>条件：食物和空间条件充裕、气候适宜、没有天敌和其他竞争物种等。λ 表示该种群数量是前一年的倍数。</p>
                </>
              ),
            },
            {
              title: "“S”形增长与 K 值",
              body: (
                <>
                  <p>资源和空间有限，种内竞争加剧、捕食者增多，增长速率先增后减，在 K/2 时最大，种群数量稳定在 K 值附近。</p>
                  <p>K 值（环境容纳量）不是固定不变的：改善环境 K 值增大，破坏环境 K 值减小。</p>
                </>
              ),
            },
            {
              title: "应用",
              body: (
                <>
                  <p>渔业捕捞后剩余量维持在 K/2 左右，可以持续获得较大产量。</p>
                  <p>防治鼠害等，应降低其 K 值（如清除垃圾、养殖天敌），并在种群数量达到 K/2 之前进行防治。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再验证" sub="先选一个答案，再按“验证一下”。" />
        <PredictQuiz
          verifyLabel="验证一下"
          items={[
            {
              q: "“S”形增长中，种群增长速率最大时，种群数量是？",
              options: ["刚开始时", "K/2", "K", "超过 K"],
              answer: 1,
              explain: "数量较少时基数小，增长慢；接近 K 时资源紧张，增长又变慢；在 K/2 时增长速率最大。",
              verify: () => sim.current?.set({ panel: "growth", r: 0.4, K: 800, t: 12 }),
            },
            {
              q: "改善栖息环境，使环境容纳量从 600 提高到 1000，“S”形曲线会？",
              options: ["最终稳定在更高的数量", "增长速率最大值减小", "变成“J”形", "没有变化"],
              answer: 0,
              explain: "K 值增大，种群稳定在更高的水平，增长速率的最大值（出现在 K/2 时）也更大。",
              verify: () => sim.current?.set({ panel: "growth", K: 1000, t: 25 }),
            },
            {
              q: "标记重捕时，如果一部分标记物在重捕前脱落，估算值会？",
              options: ["偏大", "偏小", "不受影响"],
              answer: 0,
              explain: "重捕到的个体中，带标记的数目 m 偏少，N = M·n/m 就偏大。同理，标记个体更容易被天敌捕食也会让估算值偏大。",
              verify: () => sim.current?.set({ panel: "mark", drop: true, runs: 10 }),
            },
            {
              q: "标记物不脱落，多次重捕的估算值？",
              options: ["每次都恰好等于实际值", "有波动，平均值接近实际值", "总是偏大"],
              answer: 1,
              explain: "每次重捕都是随机抽样，结果有偶然性；样本足够多、重复多次取平均，结果就接近实际值。",
              verify: () => sim.current?.set({ panel: "mark", drop: false, runs: 10 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：标记重捕与“J”形增长</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在某草原调查田鼠数量，第一次捕获 {p.M} 只并全部标记后放回；一段时间后第二次捕获 {p.n} 只，其中有标记的 {p.m} 只（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>N = M × n ÷ m。</li>
              <li>标记物脱落、标记个体更易被捕食 → 估算值偏大；标记个体更易被重捕 → 估算值偏小。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="zhongqun" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
