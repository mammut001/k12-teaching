"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { GaofenziSim, POLY, type GfzHandle, type Pid } from "./sim";

/** A polymer sample of average Mr M; its degree of polymerisation is n. */
type Ex = { id: Pid; n: number };
const EX: Ex[] = [
  { id: "pvc", n: 2000 },
  { id: "pla", n: 1000 },
  { id: "ps", n: 1000 },
  { id: "pa66", n: 100 },
  { id: "pet", n: 200 },
];
const P = (p: Ex) => POLY[p.id];
const cond = (p: Ex) => P(p).kind === "cond";
const Mbar = (p: Ex) => P(p).uM * p.n + (cond(p) ? 18 : 0);
const water = (p: Ex) => (cond(p) ? P(p).mono.length * p.n - 1 : 0);
const monoMass = (p: Ex) => p.n * P(p).mono.reduce((s, m) => s + m.M, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "u",
    label: () => "链节的式量",
    unit: "",
    answer: (p) => P(p).uM,
    hints: (p) =>
      cond(p)
        ? ["缩聚时，每个单体之间脱去一个 H₂O。", <>链节 = {P(p).mono.map((m) => m.M).join(" + ")} − {P(p).mono.length === 2 ? "2 × 18" : "18"}。</>]
        : ["加聚时没有小分子生成，链节的组成和单体相同。", "链节式量 = 单体的相对分子质量。"],
    solution: (p) => (
      <>
        链节 {P(p).unit}，式量 {P(p).uM}。
      </>
    ),
  },
  {
    key: "n",
    label: () => "聚合度 n",
    unit: "",
    answer: (p) => p.n,
    check: (a, w) => Math.abs(a - w) <= 0.5,
    hints: (p) => ["n ≈ 平均相对分子质量 ÷ 链节式量。", cond(p) ? "缩聚物两端还有端基（共 18），对 n 的影响很小，取整即可。" : "加聚物：n = M̄ ÷ 单体式量。"],
    solution: (p) => <>n = {cond(p) ? <>({Mbar(p)} − 18)</> : Mbar(p)} ÷ {P(p).uM} = {p.n}。</>,
  },
  {
    key: "w",
    label: () => "生成 1 mol 该高分子，同时生成 H₂O 的物质的量",
    unit: "mol",
    answer: water,
    hints: (p) =>
      cond(p)
        ? P(p).mono.length === 2
          ? ["两种单体各 n 个，共 2n 个分子连成一条链，有 2n − 1 个连接处。", "每个连接处脱去一个 H₂O。"]
          : ["n 个单体连成一条链，有 n − 1 个连接处。", "每个连接处脱去一个 H₂O。"]
        : ["加聚反应有没有小分子生成？"],
    solution: (p) => (cond(p) ? <>{P(p).mono.length === 2 ? "2n − 1" : "n − 1"} = {water(p)} mol。</> : <>加聚反应没有小分子生成，为 0。</>),
    diagnose: (a, p) => (cond(p) && near(a, P(p).mono.length * p.n) ? "链的两端没有脱水，要减去 1。" : null),
  },
  {
    key: "m",
    label: () => "合成 1 mol 该高分子所需单体的总质量",
    unit: "g",
    answer: monoMass,
    hints: (p) => ["质量守恒：单体总质量 = 高分子质量 + 脱去水的质量。", <>{Mbar(p)} + 18 × {water(p)}。</>],
    solution: (p) => (
      <>
        {p.n} × {P(p).mono.length === 2 ? `(${P(p).mono.map((m) => m.M).join(" + ")})` : P(p).mono[0].M} = {monoMass(p)} g，等于 {Mbar(p)} + 18 × {water(p)}。
      </>
    ),
  },
];

export default function GaofenziLesson() {
  const sim = React.useRef<GfzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="加聚与缩聚"
        where={
          <>
            人教版 选择性必修 3 · 第五章 合成高分子
            <br />第一节 合成高分子的基本方法 · 第二节 高分子材料
          </>
        }
        lede="小分子单体怎样连成长链？选一种单体按“聚合”：加聚是双键打开、首尾相连；缩聚是官能团之间脱去小分子。数一数脱去了几个水。"
      />
      <Band className="pt-0">
        <GaofenziSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="两种聚合方式" sub="看单体有什么官能团，就知道它能怎样聚合。" />
        <ConceptCards
          items={[
            { title: "加成聚合", body: (<><p>单体含碳碳双键等不饱和键。双键打开，彼此连接，没有小分子生成。</p><p>链节与单体组成相同；由链节找单体：主链每两个碳断开，恢复双键。</p></>) },
            { title: "缩合聚合", body: (<><p>单体至少有两个能反应的官能团（−OH、−COOH、−NH₂ 等），聚合时生成小分子（常为 H₂O）。</p><Fx>两种单体各 n 个：脱去 (2n − 1) H₂O</Fx></>) },
            { title: "聚合度", body: (<><p>链节重复的次数 n。高分子是 n 不同的分子的混合物，只有平均相对分子质量，没有固定熔点。</p><Fx>n ≈ M̄ ÷ 链节式量</Fx></>) },
            { title: "高分子材料", body: (<><p>线型结构有热塑性，网状结构有热固性。塑料、合成纤维、合成橡胶是三大合成材料。</p><p>聚乳酸可降解，聚丙烯酸钠是高吸水性树脂。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再聚合" sub="先选一个答案，再按“聚合看看”。" />
        <PredictQuiz
          verifyLabel="聚合看看"
          items={[
            {
              q: "聚乙烯能使溴的 CCl₄ 溶液褪色吗？",
              options: ["能，它是乙烯聚合来的", "不能，聚合后双键已经打开", "能，但要光照", "只有低聚合度的才能"],
              answer: 1,
              explain: "加聚时碳碳双键打开成单键，聚乙烯分子中没有双键，不能发生加成。",
              verify: () => sim.current?.show("pe"),
            },
            {
              q: "下列单体中，能发生缩聚反应的是？",
              options: ["乙烯", "氯乙烯", "乳酸 CH₃CH(OH)COOH", "苯乙烯"],
              answer: 2,
              explain: "乳酸同时有 −OH 和 −COOH，分子之间可以酯化，连成长链并脱去水。其余三种只有双键，只能加聚。",
              verify: () => sim.current?.show("pla"),
            },
            {
              q: "n mol 对苯二甲酸与 n mol 乙二醇缩聚成 1 mol 涤纶，生成多少 H₂O？",
              options: ["n mol", "2n mol", "(2n − 1) mol", "(n − 1) mol"],
              answer: 2,
              explain: "共 2n 个单体连成一条链，有 2n − 1 个酯基连接处，每处脱去一个 H₂O。",
              verify: () => sim.current?.show("pet"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：聚合度与质量守恒</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某种{P(p).name}由 {P(p).mono.map((m) => `${m.name}（${m.f}）`).join(" 与 ")}
              {cond(p) ? "缩聚" : "加聚"}而成，其平均相对分子质量为 {Mbar(p)}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>H 1，C 12，N 14，O 16，Cl 35.5。</li>
              <li>缩聚物的端基一般写成 H− 和 −OH，合起来是一个 H₂O 的质量。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="gaofenzi" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
