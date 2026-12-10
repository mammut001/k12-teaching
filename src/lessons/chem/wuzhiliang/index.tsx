"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { sig } from "../_kit";
import { WzlSim, type WzlHandle } from "./sim";

type Ex = { m: number; V: number; take: number; to: number };
const EX: Ex[] = [
  { m: 10.6, V: 500, take: 50, to: 200 },
  { m: 15.9, V: 300, take: 20, to: 100 },
  { m: 2.65, V: 100, take: 10, to: 50 },
  { m: 5.3, V: 250, take: 25, to: 100 },
];
const n = (p: Ex) => p.m / 106;
const c = (p: Ex) => n(p) / (p.V / 1000);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "n",
    label: () => "n(Na₂CO₃)",
    unit: "mol",
    answer: n,
    hints: (p) => [
      "n = m / M。",
      "M(Na₂CO₃) = 2 × 23 + 12 + 3 × 16 = 106 g·mol⁻¹。",
      <>n = {fm(p.m)} ÷ 106</>,
    ],
    solution: (p) => <>n = {fm(p.m)} g ÷ 106 g·mol⁻¹ = {sig(n(p))} mol。</>,
    diagnose: (a, p) => (near(a, p.m / 83) ? "Na₂CO₃ 里有 2 个 Na，M = 106 g·mol⁻¹。" : near(a, p.m * 106) ? "n = m ÷ M，不是乘。" : null),
  },
  {
    key: "c",
    label: () => "c(Na₂CO₃)",
    unit: "mol·L⁻¹",
    answer: c,
    hints: (p) => ["c = n / V，V 是溶液的体积。", <>体积单位要用升：{fm(p.V)} mL = {fm(p.V / 1000)} L。</>, <>c = {sig(n(p))} ÷ {fm(p.V / 1000)}</>],
    solution: (p) => <>c = {sig(n(p))} mol ÷ {fm(p.V / 1000)} L = {sig(c(p))} mol·L⁻¹。</>,
    diagnose: (a, p) => (near(a, n(p) / p.V) ? "体积要换成升，再相除。" : null),
  },
  {
    key: "na",
    label: () => "c(Na⁺)",
    unit: "mol·L⁻¹",
    answer: (p) => 2 * c(p),
    hints: () => ["Na₂CO₃ = 2Na⁺ + CO₃²⁻，完全电离。", "1 个 Na₂CO₃ 电离出 2 个 Na⁺。", "c(Na⁺) = 2c(Na₂CO₃)。"],
    solution: (p) => <>c(Na⁺) = 2 × {sig(c(p))} = {sig(2 * c(p))} mol·L⁻¹。浓度与取出多少溶液无关。</>,
    diagnose: (a, p) => (near(a, c(p)) ? "1 个 Na₂CO₃ 有 2 个 Na⁺，要乘 2。" : null),
  },
  {
    key: "d",
    label: (p) => <>从中取出 {fm(p.take)} mL，加水稀释到 {fm(p.to)} mL，稀释后的 c(Na₂CO₃)</>,
    unit: "mol·L⁻¹",
    answer: (p) => (c(p) * p.take) / p.to,
    hints: (p) => [
      "稀释前后溶质的物质的量不变：c₁V₁ = c₂V₂。",
      <>取出的 {fm(p.take)} mL 浓度仍是 {sig(c(p))} mol·L⁻¹。</>,
      <>c₂ = {sig(c(p))} × {fm(p.take)} ÷ {fm(p.to)}</>,
    ],
    solution: (p) => (
      <>
        c₂ = {sig(c(p))} × {fm(p.take)} ÷ {fm(p.to)} = {sig((c(p) * p.take) / p.to)} mol·L⁻¹。
      </>
    ),
    diagnose: (a, p) =>
      near(a, (c(p) * p.to) / p.take)
        ? "比例倒了：稀释后体积变大，浓度应该变小。"
        : near(a, (c(p) * p.take) / (p.to + p.take))
          ? "稀释“到” 某体积，指的是最终总体积，不是再加这么多水。"
          : null,
  },
];

export default function WzlLesson() {
  const sim = React.useRef<WzlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="物质的量"
        where={
          <>
            人教版 必修第一册 · 第二章 海水中的重要元素——钠和氯
            <br />第三节 物质的量
          </>
        }
        lede="质量、粒子数、气体体积、溶液浓度，全都通过物质的量 n 换算。换一种物质、拖动 n，看四个量怎样一起变；再到“配制溶液”里故意犯错，看浓度是偏高还是偏低。"
      />
      <Band className="pt-0">
        <WzlSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个公式，一个中心" sub="所有换算都先变成 n，再从 n 出发。" />
        <ConceptCards
          items={[
            { title: "质量", body: (<><Fx>n = m / M</Fx><p>摩尔质量 M 在数值上等于相对分子（原子）质量，单位 g·mol⁻¹。</p></>) },
            { title: "粒子数", body: (<><Fx>n = N / N<sub>A</sub></Fx><p>N<sub>A</sub> ≈ 6.02×10²³ mol⁻¹。要分清问的是分子、原子还是离子：1 mol Na₂CO₃ 含 2 mol Na⁺。</p></>) },
            {
              title: "气体体积",
              body: (
                <>
                  <Fx>n = V / Vₘ</Fx>
                  <p>标准状况（0 ℃、101 kPa）下 Vₘ = 22.4 L·mol⁻¹，只适用于气体。标准状况下 H₂O、SO₃、CCl₄ 都不是气体。</p>
                </>
              ),
            },
            {
              title: "物质的量浓度",
              body: (
                <>
                  <Fx>c = n / V(溶液)</Fx>
                  <p>V 是溶液的体积，不是溶剂的体积。稀释前后溶质的 n 不变：c₁V₁ = c₂V₂。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再到模拟里看" sub="先选一个答案，再按“看一看”。" />
        <PredictQuiz
          verifyLabel="看一看"
          items={[
            {
              q: "标准状况下，1 mol H₂O 的体积是 22.4 L 吗？",
              options: ["是", "不是，比 22.4 L 小得多", "不是，比 22.4 L 大", "要看压强"],
              answer: 1,
              explain: "22.4 L·mol⁻¹ 只适用于标准状况下的气体。0 ℃ 时水是液体（或冰），1 mol 只有约 18 mL。",
              verify: () => sim.current?.showHub("h2o", 1),
            },
            {
              q: "配制溶液前，容量瓶里残留了少量蒸馏水。配出的溶液浓度会？",
              options: ["偏高", "偏低", "无影响", "无法判断"],
              answer: 2,
              explain: "溶质的物质的量没变；最后定容到刻度线，溶液总体积仍是 500 mL。原有的水只是提前加进去的一部分水。",
              verify: () => sim.current?.showPrep({ water: true }, "level"),
            },
            {
              q: "定容时俯视刻度线，配出的溶液浓度会？",
              options: ["偏高", "偏低", "无影响", "先高后低"],
              answer: 0,
              explain: "俯视时视线从上往下，看起来到了刻度线，实际液面还在刻度线下方，溶液体积偏小，所以 c = n / V 偏高。仰视正好相反。",
              verify: () => sim.current?.showPrep({}, "down"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：从质量到浓度</h2>}
          stem={(p, i, k) => (
            <p>
              第 {i + 1} 题（共 {k} 题）：将 {fm(p.m)} g Na₂CO₃ 固体溶于水，配成 {fm(p.V)} mL 溶液。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先求 n，再用 n 求别的量。</li>
              <li>浓度是溶液的性质，取出多少都不变；稀释才会改变。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="wuzhiliang" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
