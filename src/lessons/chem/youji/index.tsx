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
import { YoujiSim, type YoujiHandle } from "./sim";

type Ex = { n: number; a: number; b: number };
const EX: Ex[] = [
  { n: 0.5, a: 0.5, b: 1 },
  { n: 0.2, a: 0.4, b: 0.4 },
  { n: 0.1, a: 0.2, b: 0.3 },
  { n: 0.1, a: 0.3, b: 0.4 },
];
const x = (p: Ex) => p.a / p.n;
const y = (p: Ex) => (2 * p.b) / p.n;
const NAMES: Record<string, string> = { "1,4": "CH₄（甲烷）", "2,4": "C₂H₄（乙烯）", "2,6": "C₂H₆（乙烷）", "3,8": "C₃H₈（丙烷）" };

const PARTS: PracticePart<Ex>[] = [
  {
    key: "x",
    label: () => "该烃分子中碳原子数",
    unit: "",
    answer: x,
    check: (a, w) => Math.abs(a - w) < 1e-6,
    hints: () => ["碳原子全部变成 CO₂：1 个 C 对应 1 个 CO₂。", "n(C) = n(CO₂)。", "碳原子数 = n(CO₂) ÷ n(烃)"],
    solution: (p) => <>x = {fm(p.a)} ÷ {fm(p.n)} = {sig(x(p))}。</>,
  },
  {
    key: "y",
    label: () => "该烃分子中氢原子数",
    unit: "",
    answer: y,
    check: (a, w) => Math.abs(a - w) < 1e-6,
    hints: () => ["氢原子全部变成 H₂O。", "1 个 H₂O 里有 2 个 H：n(H) = 2n(H₂O)。", "氢原子数 = 2n(H₂O) ÷ n(烃)"],
    solution: (p) => <>y = 2 × {fm(p.b)} ÷ {fm(p.n)} = {sig(y(p))}，分子式为 {NAMES[`${x(p)},${y(p)}`] ?? `C${x(p)}H${y(p)}`}。</>,
    diagnose: (a, p) => (Math.abs(a - p.b / p.n) < 1e-6 ? "1 个水分子含 2 个氢原子，要乘 2。" : null),
  },
  {
    key: "o",
    label: () => "燃烧消耗 O₂ 的物质的量",
    unit: "mol",
    answer: (p) => p.n * (x(p) + y(p) / 4),
    hints: () => ["CₓHᵧ + (x + y/4) O₂ → x CO₂ + y/2 H₂O。", "也可以数氧原子：CO₂ 和 H₂O 里的氧全部来自 O₂。", "n(O₂) = n(CO₂) + n(H₂O)/2"],
    solution: (p) => (
      <>
        n(O₂) = {fm(p.a)} + {fm(p.b)} ÷ 2 = {sig(p.n * (x(p) + y(p) / 4))} mol。
      </>
    ),
    diagnose: (a, p) => (near(a, p.a + p.b) ? "H₂O 里只有 1 个氧原子，对应 1/2 个 O₂。" : null),
  },
];

export default function YoujiLesson() {
  const sim = React.useRef<YoujiHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="有机物的空间结构"
        where={
          <>
            人教版 必修第二册 · 第七章 有机化合物
            <br />第一节 认识有机化合物 · 第二节 乙烯与有机高分子材料 · 第三节 乙醇与乙酸
          </>
        }
        lede="甲烷、乙烯、苯、乙醇、乙酸……拖动三维模型转一转，看哪些原子在同一平面，碳原子周围的键怎样分布。"
      />
      <Band className="pt-0">
        <YoujiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三种基本构型" sub="判断原子共面、共线，就从这三个模板出发。" />
        <ConceptCards
          items={[
            { title: "甲烷：四面体", body: (<><p>饱和碳原子连 4 个原子，呈四面体，键角约 109°28′。</p><p>与它相连的原子最多 3 个共面（含该碳原子）。</p></>) },
            { title: "乙烯：平面", body: (<><p>碳碳双键两端的 6 个原子共平面，键角约 120°。</p><Fx>CH₂=CH₂</Fx></>) },
            { title: "乙炔：直线", body: (<><p>碳碳三键两端的 4 个原子在同一直线上。</p><Fx>H–C≡C–H</Fx></>) },
            { title: "苯：平面正六边形", body: (<><p>12 个原子共平面。6 个碳碳键完全相同，是介于单键和双键之间的特殊化学键，所以苯不能使溴水褪色。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再转一转" sub="先选一个答案，再按“转模型看看”。" />
        <PredictQuiz
          verifyLabel="转模型看看"
          items={[
            {
              q: "甲烷分子中的 4 个氢原子在同一平面上吗？",
              options: ["在，呈正方形", "不在，呈正四面体", "在，呈正三角形加中心", "只有 2 个氢在平面上"],
              answer: 1,
              explain: "碳原子在正四面体中心，4 个 H 在四个顶点，键角 109°28′。所以 CH₂Cl₂ 只有一种结构——如果是平面正方形就会有两种。",
              verify: () => sim.current?.show("ch4"),
            },
            {
              q: "乙烯分子的 6 个原子是否在同一平面上？",
              options: ["是", "否", "只有 2 个碳共面", "4 个氢共面，碳不在"],
              answer: 0,
              explain: "碳碳双键不能旋转，两个碳和四个氢都在同一平面，键角约 120°。打开“显示平面”可以看到。",
              verify: () => sim.current?.show("c2h4", true),
            },
            {
              q: "苯分子中的碳碳键是？",
              options: ["单双键交替", "6 个完全相同", "都是单键", "都是双键"],
              answer: 1,
              explain: "苯的 6 个碳碳键键长完全相等，是介于单键和双键之间的特殊键。凯库勒式里的单双键交替只是一种写法。",
              verify: () => sim.current?.show("c6h6", true),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由燃烧产物求分子式</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{fm(p.n)} mol 某气态烃完全燃烧，生成 {fm(p.a)} mol CO₂ 和 {fm(p.b)} mol H₂O。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>原子守恒：C 都进了 CO₂，H 都进了 H₂O。</li>
              <li>烷烃 CₙH₂ₙ₊₂，烯烃 CₙH₂ₙ。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="youji" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
