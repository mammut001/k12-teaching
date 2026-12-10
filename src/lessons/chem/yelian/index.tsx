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
import { YelianSim, type YelianHandle } from "./sim";

type Ex = { m: number; fe: number };
const EX: Ex[] = [
  { m: 10.2, fe: 11.2 },
  { m: 20.4, fe: 5.6 },
  { m: 5.1, fe: 28 },
  { m: 51, fe: 16.8 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "al",
    label: (p) => <>电解 {fm(p.m)} g 熔融 Al₂O₃，最多得到铝的质量</>,
    unit: "g",
    answer: (p) => (p.m / 102) * 54,
    hints: (p) => ["2Al₂O₃(熔融) =电解= 4Al + 3O₂↑，1 mol Al₂O₃ 得 2 mol Al。", <>n(Al₂O₃) = {fm(p.m)} ÷ 102。</>, "m(Al) = 2n(Al₂O₃) × 27"],
    solution: (p) => <>n(Al₂O₃) = {sig(p.m / 102)} mol，n(Al) = {sig((p.m / 102) * 2)} mol，m(Al) = {sig((p.m / 102) * 54)} g。</>,
    diagnose: (a, p) => (near(a, (p.m / 102) * 27) ? "1 个 Al₂O₃ 里有 2 个 Al 原子。" : null),
  },
  {
    key: "o2",
    label: () => "同时在阳极放出 O₂ 的质量",
    unit: "g",
    answer: (p) => (p.m / 102) * 48,
    hints: () => ["氧元素全部变成 O₂：质量守恒。", "m(O₂) = m(Al₂O₃) − m(Al)", "或者：1 mol Al₂O₃ 放出 1.5 mol O₂。"],
    solution: (p) => <>m(O₂) = {fm(p.m)} − {sig((p.m / 102) * 54)} = {sig((p.m / 102) * 48)} g。</>,
    diagnose: (a, p) => (near(a, (p.m / 102) * 32) ? "1 mol Al₂O₃ 放出 1.5 mol O₂，不是 1 mol。" : null),
  },
  {
    key: "therm",
    label: (p) => <>用铝热反应 Fe₂O₃ + 2Al =高温= 2Fe + Al₂O₃ 制得 {fm(p.fe)} g 铁，需要铝的质量</>,
    unit: "g",
    answer: (p) => (p.fe / 56) * 27,
    hints: () => ["铝和铁的物质的量之比是 2 : 2 = 1 : 1。", "n(Al) = n(Fe) = m(Fe) ÷ 56", "m(Al) = n × 27"],
    solution: (p) => <>n(Fe) = {sig(p.fe / 56)} mol = n(Al)，m(Al) = {sig((p.fe / 56) * 27)} g。</>,
    diagnose: (a, p) => (near(a, (p.fe / 56) * 54) ? "Al 和 Fe 的计量数都是 2，物质的量相等，不用再乘 2。" : null),
  },
];

export default function YelianLesson() {
  const sim = React.useRef<YelianHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="金属的冶炼"
        where={
          <>
            人教版 必修第二册 · 第八章 化学与可持续发展
            <br />第一节 自然资源的开发利用
          </>
        }
        lede="越活泼的金属，它的离子越难得到电子，冶炼就越难。点活动性顺序里的金属，看工业上用哪种方法、发生什么反应、能炼出多少金属。"
      />
      <Band className="pt-0">
        <YelianSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="冶炼的本质" sub="金属冶炼就是把金属离子还原成金属原子：Mⁿ⁺ + ne⁻ = M。" />
        <ConceptCards
          items={[
            { title: "电解法", body: (<><p>K、Ca、Na、Mg、Al：电解熔融的氯化物或氧化物。</p><Fx>2NaCl(熔融) =电解= 2Na + Cl₂↑</Fx><p>Al 电解熔融 Al₂O₃，不用 AlCl₃（共价化合物，熔融不导电）；Mg 电解 MgCl₂，不用 MgO（熔点太高）。</p></>) },
            { title: "热还原法", body: (<><p>Zn、Fe、Sn、Pb、Cu：用 C、CO、H₂ 或 Al 作还原剂。</p><Fx>Fe₂O₃ + 3CO =高温= 2Fe + 3CO₂</Fx><p>铝热反应放出大量热，可用于焊接铁轨。</p></>) },
            { title: "热分解法", body: (<><p>Hg、Ag：氧化物不稳定，加热就分解。</p><Fx>2HgO =△= 2Hg + O₂↑</Fx></>) },
            { title: "资源的综合利用", body: (<><p>海水提镁：贝壳→石灰乳沉淀 Mg²⁺→Mg(OH)₂→MgCl₂→电解。</p><p>海水提溴：Cl₂ 氧化 Br⁻ → 热空气吹出 → SO₂ 吸收富集 → 再用 Cl₂ 氧化。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再选金属" sub="先选一个答案，再按“看冶炼方法”。" />
        <PredictQuiz
          verifyLabel="看冶炼方法"
          items={[
            {
              q: "工业上冶炼铝，用的是？",
              options: ["电解熔融 AlCl₃", "电解熔融 Al₂O₃", "用 CO 还原 Al₂O₃", "加热分解 Al₂O₃"],
              answer: 1,
              explain: "铝很活泼，只能电解。AlCl₃ 是共价化合物，熔融时不导电，所以电解的是熔融 Al₂O₃，并加冰晶石降低熔点。",
              verify: () => sim.current?.show("Al"),
            },
            {
              q: "高炉炼铁的主要原理是？",
              options: ["电解法", "热还原法（CO 还原铁的氧化物）", "热分解法", "物理富集"],
              answer: 1,
              explain: "铁处在活动性顺序的中间，用焦炭燃烧生成的 CO 在高温下还原铁矿石：Fe₂O₃ + 3CO =高温= 2Fe + 3CO₂。",
              verify: () => sim.current?.show("Fe"),
            },
            {
              q: "汞的冶炼方法是？",
              options: ["电解 HgCl₂ 溶液", "用氢气还原", "加热 HgO 使其分解", "沙里淘汞"],
              answer: 2,
              explain: "汞很不活泼，HgO 受热即分解：2HgO =△= 2Hg + O₂↑。银的氧化物也是这样。",
              verify: () => sim.current?.show("Hg"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：冶炼中的计算</h2>}
          stem={(p, i, n) => <p>第 {i + 1} 题（共 {n} 题）：M(Al₂O₃) = 102 g·mol⁻¹，Al 27，Fe 56，O 16。</p>}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先写化学方程式，再按计量数之比算物质的量。</li>
              <li>质量守恒可以帮你检查答案。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="yelian" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
