"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { GntSim, type GntHandle } from "./sim";

/** m g of a saturated monoaldehyde CₙH₂ₙO; silver mirror, then oxidise → acid → ethyl ester. */
type Ex = { C: number; m: number; ag: number; y: number; name: string; ester: string };
const MOf = (p: Ex) => 14 * p.C + 16;
const nOf = (p: Ex) => p.m / MOf(p);
const mk = (C: number, n: number, y: number, name: string, ester: string): Ex => {
  const M = 14 * C + 16;
  return { C, m: +(n * M).toFixed(3), ag: +(n * (C === 1 ? 4 : 2) * 108).toFixed(2), y, name, ester };
};
const EX: Ex[] = [mk(2, 0.05, 60, "乙醛", "乙酸乙酯"), mk(3, 0.05, 50, "丙醛", "丙酸乙酯"), mk(1, 0.05, 80, "甲醛", "甲酸乙酯"), mk(4, 0.02, 75, "丁醛", "丁酸乙酯")];
const esterM = (p: Ex) => MOf(p) + 44; // RCHO → RCOOH (+16) → RCOOC₂H₅ (+46 − 18)
const esterMass = (p: Ex) => (nOf(p) * esterM(p) * p.y) / 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "ag",
    label: () => "析出银的物质的量",
    unit: "mol",
    answer: (p) => p.ag / 108,
    hints: () => ["Ag 的摩尔质量 108 g/mol。"],
    solution: (p) => <>n(Ag) = {p.ag} ÷ 108 = {+(p.ag / 108).toFixed(3)} mol。</>,
  },
  {
    key: "M",
    label: () => "该醛的摩尔质量",
    unit: "g/mol",
    answer: MOf,
    hints: (p) => [
      "一元醛：RCHO ~ 2Ag。",
      <>按 2Ag 算：n(醛) = {+(p.ag / 216).toFixed(3)} mol，M = {p.m} ÷ n。</>,
      "最简单的醛 HCHO 的 M = 30。算出来比 30 还小，说明是甲醛：HCHO 相当于有两个醛基，HCHO ~ 4Ag。",
    ],
    solution: (p) =>
      p.C === 1 ? (
        <>按 2Ag 算 M = {p.m} ÷ {+(p.ag / 216).toFixed(3)} = 15，不可能。所以是甲醛：n = {+(p.ag / 108).toFixed(3)} ÷ 4 = {+nOf(p).toFixed(3)} mol，M = 30 g/mol。</>
      ) : (
        <>n(醛) = {+(p.ag / 108).toFixed(3)} ÷ 2 = {+nOf(p).toFixed(3)} mol，M = {p.m} ÷ {+nOf(p).toFixed(3)} = {MOf(p)} g/mol。</>
      ),
    diagnose: (a, p) => (p.C === 1 && near(a, 15) ? "M = 15 比甲醛还小，不可能。想想 HCHO 能还原出几个 Ag。" : null),
  },
  {
    key: "C",
    label: () => "该醛分子中的碳原子数",
    unit: "",
    answer: (p) => p.C,
    check: (a, w) => a === w,
    hints: () => ["饱和一元醛的通式 CₙH₂ₙO。", "M = 14n + 16。"],
    solution: (p) => <>14n + 16 = {MOf(p)}，n = {p.C}，是{p.name}。</>,
  },
  {
    key: "ester",
    label: () => "得到酯的质量",
    unit: "g",
    answer: esterMass,
    hints: (p) => [
      "醛 → 羧酸 → 酯，碳骨架不变，物质的量 1 : 1 : 1（按产率打折）。",
      <>酯的摩尔质量：羧酸 {MOf(p) + 16} + 乙醇 46 − 水 18 = {esterM(p)}。</>,
      <>再乘以产率 {p.y}%。</>,
    ],
    solution: (p) => (
      <>
        {p.ester} 的 M = {esterM(p)}，m = {+nOf(p).toFixed(3)} × {esterM(p)} × {p.y}% = {+esterMass(p).toFixed(3)} g。
      </>
    ),
    diagnose: (a, p) => (near(a, nOf(p) * esterM(p)) ? "忘了乘以产率。" : null),
  },
];

export default function GntLesson() {
  const sim = React.useRef<GntHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="官能团的转化与鉴别"
        where={
          <>
            人教版 选择性必修 3 · 第三章 烃的衍生物
            <br />卤代烃 · 醇 酚 · 醛 酮 · 羧酸 羧酸衍生物 · 有机合成
          </>
        }
        lede="以乙醇为中心，点一点卤代烃、醇、醛、羧酸、酯之间怎样一步转化，每一步要什么条件。再到试管里，用银氨溶液、新制 Cu(OH)₂、FeCl₃ 等试剂把它们区分开。"
      />
      <Band className="pt-0">
        <GntSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="官能团决定性质" sub="条件不同，同一种物质的产物也可能不同。" />
        <ConceptCards
          items={[
            { title: "卤代烃", body: (<><p>NaOH 水溶液、加热：水解（取代）成醇。</p><p>NaOH 醇溶液、加热：消去成烯。与卤素相连碳的邻碳上要有氢。</p></>) },
            { title: "醇与酚", body: (<><p>羟基连在链烃基上是醇，直接连在苯环上是酚。</p><p>苯酚有弱酸性（比碳酸弱），遇 FeCl₃ 显紫色，与浓溴水生成白色沉淀。</p></>) },
            { title: "醛", body: (<><p>既能被氧化成羧酸，又能被还原成醇。</p><Fx>RCHO ~ 2Ag ~ Cu₂O，HCHO ~ 4Ag</Fx></>) },
            { title: "羧酸与酯", body: (<><p>酯化反应：酸脱羟基、醇脱氢，可逆，浓硫酸作催化剂和吸水剂。</p><p>酯在酸中水解可逆，在碱中水解完全。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再验证" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "溴乙烷与 NaOH 的乙醇溶液共热，主要生成什么？",
              options: ["乙醇", "乙烯", "乙醛", "乙酸乙酯"],
              answer: 1,
              explain: "在醇溶液中发生消去反应，脱去 HBr 生成乙烯。若换成 NaOH 水溶液，则水解生成乙醇。",
              verify: () => sim.current?.edge(1),
            },
            {
              q: "苯酚溶液能与 NaHCO₃ 溶液反应放出 CO₂ 吗？",
              options: ["能，苯酚是酸", "不能，苯酚的酸性比碳酸弱", "能，但要加热", "不能，苯酚不溶于水"],
              answer: 1,
              explain: "酸性：羧酸 > 碳酸 > 苯酚 > HCO₃⁻。苯酚能与 Na₂CO₃ 反应生成 NaHCO₃，但不能与 NaHCO₃ 反应。",
              verify: () => sim.current?.test("phoh", "nahco3"),
            },
            {
              q: "只用一种试剂区分乙醇、乙醛、乙酸，最合适的是？",
              options: ["金属钠", "新制 Cu(OH)₂ 悬浊液", "FeCl₃ 溶液", "NaOH 溶液"],
              answer: 1,
              explain: "乙酸使蓝色沉淀溶解；乙醛加热后生成砖红色沉淀；乙醇无明显变化。",
              verify: () => sim.current?.test("cho", "cuoh"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：银镜反应与酯化</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.m} g 某饱和一元醛与足量银氨溶液充分反应，析出银 {p.ag} g。另取等质量的该醛，完全氧化成羧酸后，与足量乙醇发生酯化反应，产率为 {p.y}%。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>算出的摩尔质量小于 30，要想到甲醛。</li>
              <li>多步转化中碳骨架不变，可以直接用关系式。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="guannengtuan" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
