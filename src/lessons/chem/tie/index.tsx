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
import { TieSim, type TieHandle } from "./sim";

type Ex = { a: number; b: number };
const EX: Ex[] = [
  { a: 0.4, b: 0.1 },
  { a: 0.8, b: 0.1 },
  { a: 0.5, b: 0.2 },
  { a: 0.3, b: 0.05 },
];
const left = (p: Ex) => p.a - 2 * p.b;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "fe2",
    label: () => "反应后溶液中 n(Fe²⁺)",
    unit: "mol",
    answer: (p) => 3 * p.b,
    hints: (p) => [
      "铁粉和 Fe³⁺ 发生归中反应：2Fe³⁺ + Fe = 3Fe²⁺。",
      <>Fe³⁺ 有 {fm(p.a)} mol，最多能消耗 {fm(p.a / 2)} mol 铁；铁只有 {fm(p.b)} mol，铁完全反应。</>,
      "1 mol Fe 生成 3 mol Fe²⁺（2 mol 来自 Fe³⁺，1 mol 来自铁本身）。",
    ],
    solution: (p) => <>Fe 不足，全部反应：n(Fe²⁺) = 3 × {fm(p.b)} = {sig(3 * p.b)} mol。</>,
    diagnose: (x, p) =>
      near(x, 2 * p.b) ? "铁粉自己也变成了 Fe²⁺：2Fe³⁺ + Fe = 3Fe²⁺，是 3 倍。" : near(x, p.b) ? "看化学计量数：1 mol Fe 生成 3 mol Fe²⁺。" : null,
  },
  {
    key: "fe3",
    label: () => "反应后剩余的 n(Fe³⁺)",
    unit: "mol",
    answer: left,
    hints: (p) => ["消耗的 Fe³⁺ 是铁的 2 倍。", <>消耗 Fe³⁺：2 × {fm(p.b)} mol。</>, <>剩余 = {fm(p.a)} − 2 × {fm(p.b)}</>],
    solution: (p) => <>n(Fe³⁺) = {fm(p.a)} − 2 × {fm(p.b)} = {sig(left(p))} mol。</>,
    diagnose: (x, p) => (near(x, p.a - p.b) ? "1 mol Fe 消耗 2 mol Fe³⁺，不是 1 mol。" : near(x, p.a - 3 * p.b) ? "生成了 3 倍的 Fe²⁺，但消耗的 Fe³⁺ 只是 2 倍。" : null),
  },
  {
    key: "cu",
    label: () => "再向溶液中加入足量铜粉，最多能溶解铜的质量",
    unit: "g",
    answer: (p) => (left(p) / 2) * 64,
    hints: () => ["剩余的 Fe³⁺ 能氧化铜：2Fe³⁺ + Cu = 2Fe²⁺ + Cu²⁺（印刷电路板腐蚀原理）。", "1 mol Cu 消耗 2 mol Fe³⁺。Fe²⁺ 不能氧化铜。", "m(Cu) = n(Fe³⁺) ÷ 2 × 64"],
    solution: (p) => (
      <>
        n(Cu) = {sig(left(p))} ÷ 2 = {sig(left(p) / 2)} mol，m = {sig(left(p) / 2)} × 64 = {sig((left(p) / 2) * 64)} g。
      </>
    ),
    diagnose: (x, p) =>
      near(x, left(p) * 64) ? "1 mol Cu 失去 2 mol 电子，消耗 2 mol Fe³⁺，所以 Cu 的物质的量是 Fe³⁺ 的一半。" : near(x, (p.a / 2) * 64) ? "前面的铁粉已经消耗了一部分 Fe³⁺，要用剩下的量。" : null,
  },
];

export default function TieLesson() {
  const sim = React.useRef<TieHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="铁的“价态转化”"
        where={
          <>
            人教版 必修第一册 · 第三章 铁 金属材料
            <br />第一节 铁及其化合物
          </>
        }
        lede="Fe²⁺ 和 Fe³⁺ 可以互相转化：遇到氧化剂变成 Fe³⁺，遇到还原剂变回 Fe²⁺。往烧杯里加铁粉、铜粉、氯水、KSCN 和 NaOH，看颜色、离子的量和沉淀怎样变。"
      />
      <Band className="pt-0">
        <TieSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="铁三角" sub="Fe、Fe²⁺、Fe³⁺ 之间的转化，看化合价升还是降。" />
        <ConceptCards
          items={[
            { title: "Fe²⁺ → Fe³⁺", body: (<><p>加氧化剂：氯水、H₂O₂、酸性 KMnO₄、空气中的 O₂。</p><Fx>2Fe²⁺ + Cl₂ = 2Fe³⁺ + 2Cl⁻</Fx><p>所以 FeCl₂ 溶液要加少量铁粉保存，防止被氧化。</p></>) },
            { title: "Fe³⁺ → Fe²⁺", body: (<><p>加还原剂：铁粉、铜粉、I⁻ 等。</p><Fx>2Fe³⁺ + Fe = 3Fe²⁺</Fx><Fx>2Fe³⁺ + Cu = 2Fe²⁺ + Cu²⁺</Fx></>) },
            { title: "检验 Fe³⁺ 和 Fe²⁺", body: (<><p>Fe³⁺：滴 KSCN，溶液变血红色。</p><p>Fe²⁺：先滴 KSCN 不变色，再滴氯水变血红色；或加 NaOH，白色沉淀迅速变灰绿，最后变红褐。</p></>) },
            { title: "铁的氢氧化物", body: (<><p>Fe(OH)₂ 白色，极易被氧化：</p><Fx>4Fe(OH)₂ + O₂ + 2H₂O = 4Fe(OH)₃</Fx><p>Fe(OH)₃ 红褐色，受热分解成 Fe₂O₃。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再加试剂" sub="先选一个答案，再按“加试剂看看”，模拟会按顺序加入对应的试剂。" />
        <PredictQuiz
          verifyLabel="加试剂看看"
          items={[
            {
              q: "向 FeCl₃ 溶液中加入足量铁粉，充分反应后再滴入 KSCN 溶液，溶液会？",
              options: ["变血红色", "不变红", "变蓝色", "生成红褐色沉淀"],
              answer: 1,
              explain: "足量铁粉把 Fe³⁺ 全部还原成 Fe²⁺：2Fe³⁺ + Fe = 3Fe²⁺。溶液里没有 Fe³⁺ 了，所以加 KSCN 不变红。",
              verify: () => sim.current?.demo("fe3", ["fe", "fe", "scn"]),
            },
            {
              q: "向 FeCl₂ 溶液中滴加 NaOH 溶液，在空气中放置，沉淀的颜色会？",
              options: ["一直是白色", "白色→灰绿色→红褐色", "直接是红褐色", "蓝色"],
              answer: 1,
              explain: "先生成白色的 Fe(OH)₂，它很快被空气中的 O₂ 氧化，经过灰绿色，最后变成红褐色的 Fe(OH)₃。",
              verify: () => sim.current?.demo("fe2", ["naoh"]),
            },
            {
              q: "用 FeCl₃ 溶液腐蚀铜（制印刷电路板），反应后溶液里有哪些金属离子？",
              options: ["只有 Fe³⁺", "Fe²⁺ 和 Cu²⁺（可能还有 Fe³⁺）", "只有 Cu²⁺", "Fe³⁺ 和 Cu"],
              answer: 1,
              explain: "2Fe³⁺ + Cu = 2Fe²⁺ + Cu²⁺。生成 Fe²⁺ 和 Cu²⁺；如果 FeCl₃ 过量，还会剩一些 Fe³⁺。铜比铁不活泼，不能把 Fe²⁺ 还原成铁。",
              verify: () => sim.current?.demo("fe3", ["cu"]),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：Fe³⁺ 的氧化性</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：向含 {fm(p.a)} mol FeCl₃ 的溶液中加入 {fm(p.b)} mol 铁粉，充分反应。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先判断谁过量，再按不足的量计算。</li>
              <li>也可以用得失电子守恒：Fe → Fe²⁺ 失 2e⁻，Fe³⁺ → Fe²⁺ 得 1e⁻。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="tie" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
