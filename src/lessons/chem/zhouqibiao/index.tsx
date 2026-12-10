"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { ELS } from "./sim";
import { ZqbSim, type ZqbHandle } from "./sim";

type Ex = { sym: string; A: number; q: number };
const EX: Ex[] = [
  { sym: "Cl", A: 37, q: -1 },
  { sym: "Mg", A: 24, q: 2 },
  { sym: "Fe", A: 56, q: 3 },
  { sym: "S", A: 34, q: -2 },
  { sym: "Ca", A: 40, q: 2 },
];
const Z = (p: Ex) => ELS.find((e) => e.sym === p.sym)!.z;
const per = (p: Ex) => ELS.find((e) => e.sym === p.sym)!.period;
const chg = (q: number) => (q > 0 ? `${q === 1 ? "" : q}+` : `${q === -1 ? "" : -q}−`);
const sup = (s: string) => s.replace(/[0-9+−]/g, (c) => ({ "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "−": "⁻" })[c] ?? c);
const ion = (p: Ex) => (
  <span className="whitespace-nowrap">
    <sup>{p.A}</sup>
    {p.sym}
    <sup>{chg(p.q)}</sup>
  </span>
);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "p",
    label: () => "质子数",
    unit: "",
    answer: Z,
    check: (a, w) => a === w,
    hints: (p) => ["质子数 = 原子序数 = 核电荷数。", "离子带电是因为得失了电子，质子数不变。", <>在周期表里找到 {p.sym}。</>],
    solution: (p) => <>{p.sym} 是 {Z(p)} 号元素，质子数 = {Z(p)}。</>,
    diagnose: (a, p) => (a === p.A ? "质量数 A 写在左上角，它是质子数 + 中子数。" : null),
  },
  {
    key: "n",
    label: () => "中子数",
    unit: "",
    answer: (p) => p.A - Z(p),
    check: (a, w) => a === w,
    hints: (p) => ["质量数 A = 质子数 Z + 中子数 N。", <>左上角的 {p.A} 是质量数。</>, <>N = {p.A} − {Z(p)}</>],
    solution: (p) => <>N = A − Z = {p.A} − {Z(p)} = {p.A - Z(p)}。</>,
    diagnose: (a, p) => (a === p.A ? "这是质量数，还要减去质子数。" : a === p.A - Z(p) - p.q || a === p.A - Z(p) + p.q ? "中子数和电荷无关，只看 A − Z。" : null),
  },
  {
    key: "e",
    label: () => "核外电子数",
    unit: "",
    answer: (p) => Z(p) - p.q,
    check: (a, w) => a === w,
    hints: (p) => ["阳离子：失去电子，电子数 = 质子数 − 电荷数。", "阴离子：得到电子，电子数 = 质子数 + 电荷数。", <>这里带 {Math.abs(p.q)} 个{p.q > 0 ? "正" : "负"}电荷。</>],
    solution: (p) => (
      <>
        电子数 = {Z(p)} {p.q > 0 ? "−" : "+"} {Math.abs(p.q)} = {Z(p) - p.q}。
      </>
    ),
    diagnose: (a, p) => (a === Z(p) ? "这是原子的电子数。离子已经得失了电子。" : a === Z(p) + p.q ? "方向反了：带正电是失去了电子，电子数变少。" : null),
  },
  {
    key: "per",
    label: () => "该元素在周期表中的周期序数",
    unit: "",
    answer: per,
    check: (a, w) => a === w,
    hints: () => ["周期序数 = 原子的电子层数。", "注意看原子，不是离子：离子的电子层数可能少一层。", "写出原子结构示意图，数电子层。"],
    solution: (p) => <>{p.sym} 原子有 {per(p)} 个电子层，位于第 {per(p)} 周期。</>,
    diagnose: (a, p) => (p.q > 0 && a === per(p) - 1 ? "这是阳离子的电子层数。周期要看原子的电子层数。" : null),
  },
];

export default function ZqbLesson() {
  const sim = React.useRef<ZqbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="元素周期表与元素周期律"
        where={
          <>
            人教版 必修第一册 · 第四章 物质结构 元素周期律
            <br />第一节、第二节
          </>
        }
        lede="前四周期 36 种元素。点一个元素看它的原子结构、位置和化合价；切换着色，看原子半径和非金属性怎样沿周期、沿主族变化。"
      />
      <Band className="pt-0">
        <ZqbSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="位置、结构、性质" sub="原子结构决定元素在周期表中的位置，位置又反映了它的性质。" />
        <ConceptCards
          items={[
            { title: "结构 → 位置", body: (<><Fx>周期序数 = 电子层数</Fx><Fx>主族序数 = 最外层电子数</Fx><p>原子序数 = 质子数 = 核电荷数 = 原子的核外电子数。</p></>) },
            { title: "原子半径", body: (<><p>同周期从左到右，核电荷数增大，原子半径减小。</p><p>同主族从上到下，电子层数增多，原子半径增大。</p></>) },
            { title: "金属性与非金属性", body: (<><p>同周期从左到右：金属性减弱，非金属性增强。</p><p>同主族从上到下：金属性增强，非金属性减弱。</p><p>判据：与水或酸反应的剧烈程度、最高价氧化物对应水化物的酸碱性、氢化物的稳定性。</p></>) },
            { title: "化合价", body: (<><Fx>最高正价 = 主族序数</Fx><Fx>|最低负价| = 8 − 主族序数</Fx><p>O、F 没有与族序数相同的最高正价；金属没有负价。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再到表里看" sub="先选一个答案，再按“到周期表里看”。" />
        <PredictQuiz
          verifyLabel="到周期表里看"
          items={[
            {
              q: "Na、Mg、Al 的原子半径由大到小是？",
              options: ["Al > Mg > Na", "Na > Mg > Al", "Mg > Na > Al", "三者相同"],
              answer: 1,
              explain: "三者同在第三周期，电子层数相同，从左到右核电荷数增大，对最外层电子的吸引增强，原子半径减小：Na 186 pm > Mg 160 pm > Al 143 pm。",
              verify: () => sim.current?.show("Na", "r"),
            },
            {
              q: "F、Cl、Br 的非金属性由强到弱是？",
              options: ["Br > Cl > F", "F > Cl > Br", "Cl > F > Br", "一样强"],
              answer: 1,
              explain: "同主族从上到下电子层数增多，原子半径增大，得电子能力减弱，非金属性减弱。F 是非金属性最强的元素。",
              verify: () => sim.current?.show("F", "en"),
            },
            {
              q: "第三周期元素的最高价氧化物对应的水化物中，酸性最强的是？",
              options: ["H₂SiO₃", "H₃PO₄", "H₂SO₄", "HClO₄"],
              answer: 3,
              explain: "同周期从左到右非金属性增强，最高价含氧酸的酸性增强。Cl 的非金属性在第三周期最强，HClO₄ 是酸性最强的含氧酸。",
              verify: () => sim.current?.show("Cl", "en"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：读懂一个离子符号</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：对于离子 {ion(p)}（即 {sup(`${p.A}`)}
              {p.sym}
              {sup(chg(p.q))}），求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>左上角是质量数 A，右上角是电荷。</li>
              <li>A = Z + N；离子的电子数 = Z − 电荷数（阴离子电荷为负）。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="zhouqibiao" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
