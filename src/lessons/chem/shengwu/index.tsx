"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { ShengwuSim, type SwHandle } from "./sim";

/** A protein of n amino acids in m chains, average amino-acid Mr = a. */
type Ex = { n: number; m: number; a: number };
const EX: Ex[] = [
  { n: 51, m: 2, a: 128 },
  { n: 100, m: 1, a: 120 },
  { n: 150, m: 3, a: 110 },
  { n: 200, m: 4, a: 125 },
];
const bonds = (p: Ex) => p.n - p.m;
const Mr = (p: Ex) => p.n * p.a - 18 * bonds(p);
const int = (x: number, w: number) => x === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "bonds",
    label: () => "肽键数",
    unit: "个",
    answer: bonds,
    check: int,
    hints: () => ["一条链：n 个氨基酸形成 n − 1 个肽键。", "m 条链各少 1 个：肽键数 = n − m。"],
    solution: (p) => <>{p.n} − {p.m} = {bonds(p)} 个。</>,
    diagnose: (x, p) => (x === p.n - 1 && p.m > 1 ? "这是一条链的算法。有几条链，就要减几。" : null),
  },
  {
    key: "M",
    label: () => "该蛋白质的相对分子质量",
    unit: "",
    answer: Mr,
    check: (x, w) => near(x, w, 0.0005, 0.5),
    hints: (p) => ["Mr = 氨基酸总质量 − 脱去水的质量。", <>脱去的水分子数等于肽键数 {bonds(p)}。</>, <>{p.n} × {p.a} − 18 × {bonds(p)}。</>],
    solution: (p) => <>{p.n} × {p.a} − 18 × {bonds(p)} = {p.n * p.a} − {18 * bonds(p)} = {Mr(p)}。</>,
    diagnose: (x, p) => (near(x, p.n * p.a, 0.0005, 0.5) ? "还要减去缩合时脱去的水。" : null),
  },
  {
    key: "nh2",
    label: () => "该蛋白质至少含有的游离氨基数",
    unit: "个",
    answer: (p) => p.m,
    check: int,
    hints: () => ["每条肽链的一端有一个游离的 −NH₂，另一端有一个游离的 −COOH。", "R 基中可能还有氨基，所以说“至少”。"],
    solution: (p) => <>{p.m} 条链，至少 {p.m} 个游离氨基（羧基也至少 {p.m} 个）。</>,
  },
  {
    key: "water",
    label: () => "1 mol 该蛋白质彻底水解，消耗水的质量",
    unit: "g",
    answer: (p) => 18 * bonds(p),
    hints: () => ["水解是缩合的逆过程：断开几个肽键，就消耗几个水分子。", "1 mol 水是 18 g。"],
    solution: (p) => <>{bonds(p)} mol × 18 g/mol = {18 * bonds(p)} g。</>,
  },
];

export default function ShengwuLesson() {
  const sim = React.useRef<SwHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="氨基酸的脱水缩合"
        where={
          <>
            人教版 选择性必修 3 · 第四章 生物大分子
            <br />第一节 糖类 · 第二节 蛋白质 · 第三节 核酸
          </>
        }
        lede="一个氨基酸的 −COOH 和下一个的 −NH₂ 脱去一分子水，连成肽键。自己接一条肽链，看肽键、脱水数、相对分子质量和游离的氨基、羧基怎么变。"
      />
      <Band className="pt-0">
        <ShengwuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三类生物大分子" sub="糖类、蛋白质和核酸，都能水解成小分子。" />
        <ConceptCards
          items={[
            { title: "糖类", body: (<><p>葡萄糖与果糖、蔗糖与麦芽糖互为同分异构体；淀粉和纤维素的 n 不同，不是同分异构体。</p><p>葡萄糖、麦芽糖是还原糖；蔗糖不是。淀粉遇碘变蓝。</p></>) },
            { title: "淀粉水解的检验", body: (<><p>水解用稀硫酸作催化剂。检验葡萄糖前，要先加 NaOH 中和硫酸，再加银氨溶液或新制 Cu(OH)₂。</p><p>另取少量加碘水，不变蓝说明水解完全。</p></>) },
            { title: "蛋白质", body: (<><p>氨基酸既有 −NH₂ 又有 −COOH，是两性化合物。</p><Fx>Mr = Σ氨基酸 − 18 ×（n − 链数）</Fx><p>盐析可逆；加热、重金属盐、强酸强碱使其变性，不可逆。</p></>) },
            { title: "核酸", body: (<><p>核苷酸 = 磷酸 + 戊糖 + 碱基。DNA 含脱氧核糖，RNA 含核糖。</p><p>DNA 双链中碱基通过氢键互补配对：A–T，G–C。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再连一连" sub="先选一个答案，再按“连起来看”。" />
        <PredictQuiz
          verifyLabel="连起来看"
          items={[
            {
              q: "三个氨基酸脱水缩合成三肽，脱去几分子水？",
              options: ["1", "2", "3", "6"],
              answer: 1,
              explain: "三个氨基酸之间形成两个肽键，每形成一个肽键脱去一分子水，共 2 分子。",
              verify: () => sim.current?.build(["Ala", "Gly", "Ser"]),
            },
            {
              q: "甘氨酸和丙氨酸各取一分子，能形成几种二肽？",
              options: ["1 种", "2 种", "3 种", "4 种"],
              answer: 1,
              explain: "甘氨酸的羧基接丙氨酸的氨基（Gly−Ala），或反过来（Ala−Gly），两种。顺序不同就是不同的肽。",
              verify: () => sim.current?.build(["Gly", "Ala"]),
            },
            {
              q: "丙氨酸−赖氨酸−谷氨酸组成的三肽，有几个游离的氨基和羧基？",
              options: ["氨基 1、羧基 1", "氨基 2、羧基 2", "氨基 2、羧基 1", "氨基 1、羧基 2"],
              answer: 1,
              explain: "链两端各有 1 个；赖氨酸的 R 基多一个 −NH₂，谷氨酸的 R 基多一个 −COOH。",
              verify: () => sim.current?.build(["Ala", "Lys", "Glu"]),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：蛋白质的有关计算</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某蛋白质由 {p.n} 个氨基酸组成，含 {p.m} 条肽链，氨基酸的平均相对分子质量为 {p.a}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>肽键数 = 脱水数 = 氨基酸数 − 肽链数。</li>
              <li>若有二硫键（−S−S−），每形成一个还要再减 2。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="shengwu" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
