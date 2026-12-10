"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { TingSim, type TingHandle } from "./sim";

/** V L of a gaseous chain hydrocarbon (STP) is passed into bromine in CCl₄. */
type Ex = { V: number; gain: number; br: number; C: number; H: number; name: string };
const mk = (C: number, H: number, mol: number, pi: number, name: string): Ex => ({
  V: +(mol * 22.4).toFixed(3),
  gain: +(mol * (12 * C + H)).toFixed(2),
  br: +(mol * pi * 160).toFixed(2),
  C,
  H,
  name,
});
const EX: Ex[] = [mk(2, 4, 0.1, 1, "乙烯"), mk(3, 6, 0.05, 1, "丙烯"), mk(2, 2, 0.05, 2, "乙炔"), mk(4, 6, 0.02, 2, "1,3-丁二烯或丁炔"), mk(3, 4, 0.1, 2, "丙炔或丙二烯")];
const nOf = (p: Ex) => p.V / 22.4;
const MOf = (p: Ex) => 12 * p.C + p.H;
const piOf = (p: Ex) => Math.round(p.br / 160 / nOf(p));
const int = (a: number, w: number) => a === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "n",
    label: () => "烃的物质的量",
    unit: "mol",
    answer: nOf,
    hints: () => ["标准状况下气体摩尔体积 22.4 L/mol。", "n = V ÷ Vm。"],
    solution: (p) => <>n = {p.V} ÷ 22.4 = {+nOf(p).toFixed(3)} mol。</>,
  },
  {
    key: "M",
    label: () => "烃的摩尔质量",
    unit: "g/mol",
    answer: MOf,
    hints: () => ["烃全部被溴吸收（加成后留在溶液里），溶液增加的质量就是烃的质量。", "M = m ÷ n。"],
    solution: (p) => <>M = {p.gain} ÷ {+nOf(p).toFixed(3)} = {MOf(p)} g/mol。</>,
    diagnose: (a, p) => (Math.abs(a - (p.gain + p.br) / nOf(p)) < 1 ? "增重只算烃的质量，不要把溴加进去。" : null),
  },
  {
    key: "pi",
    label: () => "1 mol 该烃最多能与几 mol Br₂ 加成",
    unit: "mol",
    answer: piOf,
    check: int,
    hints: (p) => [<>n(Br₂) = {p.br} ÷ 160。</>, "再除以烃的物质的量。", "一个 C=C 加成 1 个 Br₂；一个 C≡C 加成 2 个 Br₂。"],
    solution: (p) => <>n(Br₂) = {p.br} ÷ 160 = {+(p.br / 160).toFixed(3)} mol，比值为 {piOf(p)}：{piOf(p) === 1 ? "分子中有 1 个碳碳双键。" : "分子中有 1 个碳碳三键或 2 个碳碳双键。"}</>,
  },
  {
    key: "H",
    label: () => "分子式 CₓHᵧ 中的 y",
    unit: "",
    answer: (p) => p.H,
    check: int,
    hints: (p) => [piOf(p) === 1 ? "只含一个双键的链烃是烯烃，通式 CₙH₂ₙ。" : "比烷烃少 4 个氢：通式 CₙH₂ₙ₋₂。", <>用 M = {MOf(p)} 列方程求 n。</>, "再写出氢原子数。"],
    solution: (p) => (
      <>
        {piOf(p) === 1 ? <>14n = {MOf(p)}</> : <>14n − 2 = {MOf(p)}</>}，n = {p.C}，分子式 C{p.C}H{p.H}（{p.name}）。
      </>
    ),
  },
];

export default function TingLesson() {
  const sim = React.useRef<TingHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="烃的性质对比实验"
        where={
          <>
            人教版 选择性必修 3 · 第二章 烃
            <br />第一节 烷烃 · 第二节 烯烃 炔烃 · 第三节 芳香烃
          </>
        }
        lede="把甲烷、乙烯、乙炔、苯和甲苯分别和溴水、酸性 KMnO₄、氯气等试剂混合。哪些褪色，是加成、取代还是氧化？苯加溴水为什么也“褪色”？"
      />
      <Band className="pt-0">
        <TingSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="结构决定性质" sub="饱和程度不同，能发生的反应也不同。" />
        <ConceptCards
          items={[
            { title: "烷烃", body: (<><p>只含单键，性质稳定。光照下与卤素单质发生取代，可以燃烧。</p><p>不能使溴水、酸性 KMnO₄ 褪色。</p></>) },
            { title: "烯烃与炔烃", body: (<><p>含碳碳双键或三键，易发生加成，能被酸性 KMnO₄ 氧化，还能加聚。</p><Fx>CH₂=CH₂ + Br₂ → CH₂BrCH₂Br</Fx></>) },
            { title: "苯", body: (<><p>六个碳碳键完全相同，介于单键与双键之间。易取代（溴代、硝化），难加成，不能使酸性 KMnO₄ 褪色。</p><p>与溴水只发生萃取。</p></>) },
            { title: "苯的同系物", body: (<><p>苯环使侧链变活泼：甲苯能使酸性 KMnO₄ 褪色，被氧化成苯甲酸。</p><p>侧链也使苯环变活泼：甲苯硝化可得 TNT。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再做实验" sub="先选一个答案，再按“做实验”。" />
        <PredictQuiz
          verifyLabel="做实验"
          items={[
            {
              q: "把苯加入溴水中振荡，会看到什么？",
              options: ["不分层，溶液褪色", "分层，上层橙红、下层几乎无色", "分层，下层橙红", "生成白色沉淀"],
              answer: 1,
              explain: "溴在苯中溶解度更大，被苯萃取出来；苯密度比水小，在上层。这是物理变化，不是加成。",
              verify: () => sim.current?.run("c6h6", "brw"),
            },
            {
              q: "甲苯能使酸性 KMnO₄ 溶液褪色吗？",
              options: ["能，苯环被氧化", "能，甲基被氧化成羧基", "不能，和苯一样稳定", "不能，只能萃取"],
              answer: 1,
              explain: "苯环使甲基变活泼，甲基被氧化成 −COOH，生成苯甲酸，苯环本身不变。",
              verify: () => sim.current?.run("tol", "kmno4"),
            },
            {
              q: "甲烷与氯气混合，光照一段时间后，试管中会出现什么？",
              options: ["溶液褪色，无其他现象", "黄绿色变浅，管壁出现油状液滴", "立即爆炸", "生成黑色固体"],
              answer: 1,
              explain: "发生取代反应，生成的 CH₂Cl₂、CHCl₃、CCl₄ 是油状液体。",
              verify: () => sim.current?.run("ch4", "cl2"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由加成的量推断分子式</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：标准状况下，{p.V} L 某气态链烃通入足量溴的 CCl₄ 溶液中，被完全吸收，溶液质量增加 {p.gain} g，共消耗 Br₂ {p.br} g。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>加成反应中，烃“全部进入”溶液，增重 = 烃的质量。</li>
              <li>1 mol C=C 消耗 1 mol Br₂；1 mol C≡C 消耗 2 mol Br₂。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="ting" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
