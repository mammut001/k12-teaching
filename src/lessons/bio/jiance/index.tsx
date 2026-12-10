"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { JianceSim, type JcHandle } from "./sim";

/** n amino acids in m chains, average Mr a, s disulfide bonds. */
type Ex = { n: number; m: number; a: number; s: number };
const EX: Ex[] = [
  { n: 51, m: 2, a: 128, s: 3 },
  { n: 100, m: 1, a: 120, s: 0 },
  { n: 150, m: 3, a: 110, s: 2 },
  { n: 200, m: 4, a: 125, s: 1 },
];
const bonds = (p: Ex) => p.n - p.m;
const Mr = (p: Ex) => p.n * p.a - 18 * bonds(p) - 2 * p.s;
const int = (x: number, w: number) => x === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "bonds",
    label: () => "肽键数（等于脱去的水分子数）",
    unit: "个",
    answer: bonds,
    check: int,
    hints: () => ["一条肽链：n 个氨基酸形成 n − 1 个肽键。", "有几条肽链就少几个：肽键数 = 氨基酸数 − 肽链数。"],
    solution: (p) => <>{p.n} − {p.m} = {bonds(p)} 个，同时脱去 {bonds(p)} 个水分子。</>,
    diagnose: (x, p) => (x === p.n - 1 && p.m > 1 ? "这是一条肽链的算法。有几条链，就要减几。" : null),
  },
  {
    key: "M",
    label: () => "这种蛋白质的相对分子质量",
    unit: "",
    answer: Mr,
    check: int,
    hints: (p) => [
      "相对分子质量 = 氨基酸的总质量 − 脱去的水的质量。",
      <>脱去 {bonds(p)} 个水，每个 18。</>,
      p.s ? <>每形成一个二硫键（−S−S−）还要脱去 2 个 H，共减 2 × {p.s}。</> : "这道题没有二硫键。",
    ],
    solution: (p) => (
      <>
        {p.n} × {p.a} − 18 × {bonds(p)}
        {p.s ? <> − 2 × {p.s}</> : null} = {Mr(p)}。
      </>
    ),
    diagnose: (x, p) =>
      x === p.n * p.a ? "还要减去脱水缩合时失去的水。" : p.s && x === p.n * p.a - 18 * bonds(p) ? "别忘了二硫键：每个二硫键再减 2。" : null,
  },
  {
    key: "O",
    label: () => "这种蛋白质至少含有的氧原子数",
    unit: "个",
    answer: (p) => p.n + p.m,
    check: int,
    hints: () => ["每个肽键 −CO−NH− 含 1 个 O。", "每条肽链末端的游离羧基 −COOH 含 2 个 O。R 基中可能还有 O，所以说“至少”。"],
    solution: (p) => <>肽键 {bonds(p)} 个 + 末端羧基 2 × {p.m} = {p.n + p.m} 个，也就是“氨基酸数 + 肽链数”。</>,
    diagnose: (x, p) => (x === bonds(p) ? "还有每条链末端羧基里的 2 个 O。" : x === 2 * p.n ? "这是没缩合时的算法，缩合时每脱一个水就少一个 O。" : null),
  },
  {
    key: "N",
    label: () => "这种蛋白质至少含有的氮原子数",
    unit: "个",
    answer: (p) => p.n,
    check: int,
    hints: () => ["每个氨基酸至少有一个氨基，含 1 个 N。", "脱水缩合脱去的是 H 和 O，N 一个也不少。"],
    solution: (p) => <>每个氨基酸至少 1 个 N，共 {p.n} 个（肽键 {bonds(p)} 个 + 末端氨基 {p.m} 个）。</>,
  },
];

export default function JianceLesson() {
  const sim = React.useRef<JcHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="检测生物组织中的糖类、脂肪和蛋白质"
        where={
          <>
            人教版 必修 1 · 第二章 组成细胞的分子
            <br />第三节 细胞中的糖类和脂质 · 第四节 蛋白质 · 第五节 核酸
          </>
        }
        lede="选一种样品、一种试剂，加进试管看颜色。斐林试剂要水浴加热，双缩脲试剂要先加 A 液后加 B 液：步骤错一步，颜色就不对。"
      />
      <Band className="pt-0">
        <JianceSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="细胞里的分子" sub="元素组成化合物，化合物组成细胞。生物大分子以碳链为骨架。" />
        <ConceptCards
          items={[
            {
              title: "元素",
              body: (
                <>
                  <p>大量元素 C、H、O、N、P、S、K、Ca、Mg；微量元素 Fe、Mn、Zn、Cu、B、Mo 等。C 是最基本的元素。</p>
                  <p>细胞鲜重中含量最多的化合物是水，干重中最多的是蛋白质。</p>
                </>
              ),
            },
            {
              title: "水和无机盐",
              body: (
                <>
                  <p>自由水比例越高，代谢越旺盛；结合水比例越高，抗寒、抗旱等抗逆性越强。</p>
                  <p>无机盐多以离子形式存在：Mg²⁺ 参与构成叶绿素，Fe²⁺ 参与构成血红素。</p>
                </>
              ),
            },
            {
              title: "糖类和脂质",
              body: (
                <>
                  <p>还原糖：葡萄糖、果糖、麦芽糖等；蔗糖不是还原糖。多糖：淀粉、纤维素、糖原、几丁质。</p>
                  <p>脂质：脂肪、磷脂（构成膜）、固醇（胆固醇、性激素、维生素 D）。</p>
                </>
              ),
            },
            {
              title: "蛋白质和核酸",
              body: (
                <>
                  <p>组成人体蛋白质的氨基酸有 21 种。蛋白质多样：氨基酸的种类、数目、排列顺序不同，肽链盘曲折叠的空间结构不同。</p>
                  <Fx>Mr = n·a − 18(n − m) − 2·二硫键数</Fx>
                  <p>核酸：DNA 含脱氧核糖和 T，RNA 含核糖和 U。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再做一遍" sub="先选一个答案，再按“做一遍”在试管里验证。" />
        <PredictQuiz
          verifyLabel="做一遍"
          items={[
            {
              q: "向梨匀浆中加入斐林试剂，但不水浴加热，试管里是什么颜色？",
              options: ["砖红色", "浅蓝色", "紫色", "无色"],
              answer: 1,
              explain: "斐林试剂里有 Cu(OH)₂，本身是蓝色的。还原糖要在 50～65 ℃ 水浴加热下才能把它还原成砖红色的 Cu₂O。",
              verify: () => sim.current?.run({ sample: "pear", reagent: "fehling" }),
            },
            {
              q: "蔗糖溶液加斐林试剂，水浴加热后会出现什么？",
              options: ["砖红色沉淀", "仍为蓝色，没有砖红色沉淀", "紫色", "橘黄色"],
              answer: 1,
              explain: "蔗糖是非还原糖，不能还原 Cu(OH)₂。这也是“蔗糖不是还原糖”的实验证据。",
              verify: () => sim.current?.run({ sample: "sucrose", reagent: "fehling", heated: true }),
            },
            {
              q: "用双缩脲试剂检测豆浆中的蛋白质，正确的做法是？",
              options: ["A、B 液等量混匀后加入", "先加 A 液 1 mL，再加 B 液 4 滴", "先加 B 液，再加 A 液", "加入后水浴加热"],
              answer: 1,
              explain: "先加 A 液（NaOH）造成碱性环境，再加少量 B 液（CuSO₄）。B 液多了会生成蓝色 Cu(OH)₂，遮盖紫色；不需要加热。",
              verify: () => sim.current?.run({ sample: "soy", reagent: "biuret", way: "AB" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：蛋白质中的数量关系</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某蛋白质由 {p.n} 个氨基酸组成，含 {p.m} 条肽链
              {p.s ? <>，链之间或链内有 {p.s} 个二硫键</> : null}，氨基酸的平均相对分子质量为 {p.a}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>肽键数 = 脱水数 = 氨基酸数 − 肽链数。</li>
              <li>至少含 O：氨基酸数 + 肽链数；至少含 N：氨基酸数。</li>
              <li>每个二硫键 −S−S− 由两个 −SH 脱去 2 个 H 形成。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="jiance" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
