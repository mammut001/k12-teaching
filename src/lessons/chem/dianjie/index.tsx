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
import { DjSim, type DjHandle } from "./sim";

type Ex = { I: number; t: number };
const EX: Ex[] = [
  { I: 1.93, t: 50 },
  { I: 3.86, t: 50 },
  { I: 0.965, t: 30 },
  { I: 9.65, t: 20 },
];
const Q = (p: Ex) => p.I * p.t * 60;
const ne = (p: Ex) => Q(p) / 96500;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "q",
    label: () => "通过的电量 Q",
    unit: "C",
    answer: Q,
    hints: (p) => ["Q = It，时间要用秒。", <>{fm(p.t)} min = {fm(p.t * 60)} s。</>, <>Q = {fm(p.I)} × {fm(p.t * 60)}</>],
    solution: (p) => <>Q = {fm(p.I)} A × {fm(p.t * 60)} s = {sig(Q(p), 4)} C。</>,
    diagnose: (a, p) => (near(a, p.I * p.t) ? "时间要换成秒（× 60）。" : null),
  },
  {
    key: "e",
    label: () => "转移电子的物质的量",
    unit: "mol",
    answer: ne,
    hints: () => ["1 mol 电子带电 96500 C（法拉第常数）。", "n(e⁻) = Q / F。", "F = 96500 C·mol⁻¹"],
    solution: (p) => <>n(e⁻) = {sig(Q(p), 4)} ÷ 96500 = {sig(ne(p))} mol。</>,
  },
  {
    key: "cu",
    label: () => "阴极析出铜的质量",
    unit: "g",
    answer: (p) => (ne(p) / 2) * 64,
    hints: () => ["阴极：Cu²⁺ + 2e⁻ = Cu。", "2 mol 电子析出 1 mol Cu。", "m = n(e⁻) ÷ 2 × 64"],
    solution: (p) => <>n(Cu) = {sig(ne(p))} ÷ 2 = {sig(ne(p) / 2)} mol，m = {sig((ne(p) / 2) * 64)} g。</>,
    diagnose: (a, p) => (near(a, ne(p) * 64) ? "1 个 Cu²⁺ 要得 2 个电子，铜的物质的量是电子的一半。" : null),
  },
  {
    key: "o2",
    label: () => "阳极产生 O₂ 的体积（标准状况）",
    unit: "L",
    answer: (p) => (ne(p) / 4) * 22.4,
    hints: () => ["阳极：2H₂O − 4e⁻ = O₂↑ + 4H⁺。", "4 mol 电子生成 1 mol O₂。", "V = n(e⁻) ÷ 4 × 22.4"],
    solution: (p) => <>n(O₂) = {sig(ne(p))} ÷ 4 = {sig(ne(p) / 4)} mol，V = {sig((ne(p) / 4) * 22.4)} L。</>,
    diagnose: (a, p) => (near(a, (ne(p) / 2) * 22.4) ? "生成 1 个 O₂ 要失去 4 个电子，不是 2 个。" : null),
  },
];

export default function DjLesson() {
  const sim = React.useRef<DjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="电解池"
        where={
          <>
            人教版 选择性必修 1 · 第四章 化学反应与电能
            <br />第二节 电解池
          </>
        }
        lede="把电能变成化学能。换电解质和电极，接通电源，看两极各放出什么、析出多少，溶液颜色和酸碱性怎样变。"
      />
      <Band className="pt-0">
        <DjSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="电解池的规律" sub="阳极连电源正极，发生氧化反应；阴极连电源负极，发生还原反应。" />
        <ConceptCards
          items={[
            { title: "阴极放电顺序", body: (<><Fx>Ag⁺ &gt; Cu²⁺ &gt; H⁺ &gt; … &gt; Na⁺</Fx><p>水溶液中 K⁺、Ca²⁺、Na⁺、Mg²⁺、Al³⁺ 不放电，由水电离的 H⁺ 得电子。</p></>) },
            { title: "阳极放电顺序", body: (<><p>活性电极（除 Au、Pt、石墨外的金属）自己先失电子溶解。</p><Fx>惰性电极：Cl⁻ &gt; OH⁻ &gt; 含氧酸根</Fx></>) },
            { title: "电镀与精炼", body: (<><p>电镀：镀层金属作阳极，镀件作阴极，电解液浓度基本不变。</p><p>精炼铜：粗铜作阳极，纯铜作阴极；比铜活泼的杂质溶解，不活泼的形成阳极泥。</p></>) },
            { title: "电量计算", body: (<><Fx>Q = It，n(e⁻) = Q / F</Fx><p>各电极转移的电子数相等，用电子守恒找各产物之间的关系：Cu ~ 2e⁻，O₂ ~ 4e⁻，H₂ ~ 2e⁻。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再通电" sub="先选一个答案，再按“通电看看”。" />
        <PredictQuiz
          verifyLabel="通电看看"
          items={[
            {
              q: "用石墨电极电解 CuCl₂ 溶液，阳极上得到？",
              options: ["Cu", "O₂", "Cl₂", "H₂"],
              answer: 2,
              explain: "阳极发生氧化反应，Cl⁻ 比 OH⁻ 更容易失电子：2Cl⁻ − 2e⁻ = Cl₂↑。铜在阴极析出。",
              verify: () => sim.current?.demo("cucl2"),
            },
            {
              q: "电解滴有酚酞的饱和食盐水，哪里先变红？",
              options: ["阳极附近", "阴极附近", "整个溶液同时变红", "不变红"],
              answer: 1,
              explain: "阴极上水电离出的 H⁺ 得电子放出 H₂，留下 OH⁻：2H₂O + 2e⁻ = H₂↑ + 2OH⁻，所以阴极附近先变红。",
              verify: () => sim.current?.demo("nacl"),
            },
            {
              q: "在铁件上电镀铜的过程中，CuSO₄ 溶液的浓度会？",
              options: ["变大", "变小", "基本不变", "先变大后变小"],
              answer: 2,
              explain: "阳极铜溶解：Cu − 2e⁻ = Cu²⁺；阴极析出等量的铜：Cu²⁺ + 2e⁻ = Cu。溶液中 Cu²⁺ 的量基本不变。",
              verify: () => sim.current?.demo("plate"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：电解中的电子守恒</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：用石墨电极电解足量 CuSO₄ 溶液，电流 {fm(p.I)} A，通电 {fm(p.t)} min。F = 96500 C·mol⁻¹。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>时间换成秒，先算电量和电子的物质的量。</li>
              <li>再按电极反应的电子数比例算产物。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="dianjie" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
