"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { RxySim, type RxyHandle } from "./sim";

type Ex = { eq: string; brk: [string, number, number][]; form: [string, number, number][] };
const EX: Ex[] = [
  { eq: "H₂(g) + Cl₂(g) = 2HCl(g)", brk: [["H–H", 1, 436], ["Cl–Cl", 1, 243]], form: [["H–Cl", 2, 431]] },
  { eq: "H₂(g) + Br₂(g) = 2HBr(g)", brk: [["H–H", 1, 436], ["Br–Br", 1, 193]], form: [["H–Br", 2, 366]] },
  { eq: "N₂(g) + 3H₂(g) = 2NH₃(g)", brk: [["N≡N", 1, 946], ["H–H", 3, 436]], form: [["N–H", 6, 391]] },
  { eq: "H₂(g) + I₂(g) = 2HI(g)", brk: [["H–H", 1, 436], ["I–I", 1, 151]], form: [["H–I", 2, 299]] },
];
const sum = (xs: [string, number, number][]) => xs.reduce((s, [, n, e]) => s + n * e, 0);
const list = (xs: [string, number, number][]) => xs.map(([b, n, e]) => `${n} × ${e}（${b}）`).join(" + ");

const PARTS: PracticePart<Ex>[] = [
  {
    key: "b",
    label: () => "断开反应物中化学键吸收的总能量",
    unit: "kJ",
    answer: (p) => sum(p.brk),
    hints: (p) => ["数清楚 1 mol 反应要断开哪些键、各几摩尔。", <>要断开：{p.brk.map(([b, n]) => `${n} mol ${b}`).join("、")}。</>, <>{list(p.brk)}</>],
    solution: (p) => <>吸收 {list(p.brk)} = {sum(p.brk)} kJ。</>,
    diagnose: (a, p) => (near(a, p.brk.reduce((s, [, , e]) => s + e, 0)) ? "注意化学计量数：每种键要乘上断开的物质的量。" : null),
  },
  {
    key: "f",
    label: () => "形成生成物中化学键放出的总能量",
    unit: "kJ",
    answer: (p) => sum(p.form),
    hints: (p) => ["看生成物里有哪些键、各几摩尔。", <>要形成：{p.form.map(([b, n]) => `${n} mol ${b}`).join("、")}。</>, <>{list(p.form)}</>],
    solution: (p) => <>放出 {list(p.form)} = {sum(p.form)} kJ。</>,
    diagnose: (a, p) => (near(a, p.form[0][2]) ? "生成物里不止 1 mol 这种键，要乘计量数（NH₃ 每个分子有 3 个 N–H）。" : null),
  },
  {
    key: "h",
    label: () => "该反应的 ΔH",
    unit: "kJ·mol⁻¹",
    answer: (p) => sum(p.brk) - sum(p.form),
    hints: () => ["ΔH = 反应物的键能总和 − 生成物的键能总和。", "断键吸热记正，成键放热记负。", "结果为负，说明是放热反应。"],
    solution: (p) => <>ΔH = {sum(p.brk)} − {sum(p.form)} = {sum(p.brk) - sum(p.form)} kJ·mol⁻¹。</>,
    diagnose: (a, p) => (near(a, sum(p.form) - sum(p.brk)) ? "减反了：ΔH = 反应物键能总和 − 生成物键能总和，放热反应的 ΔH 是负的。" : null),
  },
];

export default function RxyLesson() {
  const sim = React.useRef<RxyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="化学反应的热效应"
        where={
          <>
            人教版 选择性必修 1 · 第一章 化学反应的热效应
            <br />第一节 反应热 · 第二节 反应热的计算
          </>
        }
        lede="拖动活化能和反应热，看能量图怎样变；加催化剂，活化能降低而 ΔH 不变。再用盖斯定律，把已知方程式乘上系数相加，凑出你要的反应热。"
      />
      <Band className="pt-0">
        <RxySim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="反应热的三种算法" sub="ΔH 只与始态、终态有关，与途径无关。" />
        <ConceptCards
          items={[
            { title: "放热与吸热", body: (<><p>放热反应 ΔH &lt; 0，生成物能量低于反应物；吸热反应 ΔH &gt; 0。</p><Fx>ΔH = Ea(正) − Ea(逆)</Fx></>) },
            { title: "用键能算", body: (<><Fx>ΔH = Σ键能(反应物) − Σ键能(生成物)</Fx><p>断键吸热，成键放热。</p></>) },
            { title: "用能量算", body: (<><Fx>ΔH = H(生成物) − H(反应物)</Fx><p>热化学方程式要注明状态，ΔH 与化学计量数成正比。</p></>) },
            { title: "盖斯定律", body: (<><p>方程式乘以几，ΔH 也乘以几；方程式反过来写，ΔH 变号；方程式相加，ΔH 相加。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看图" sub="先选一个答案，再按“看一看”。" />
        <PredictQuiz
          verifyLabel="看一看"
          items={[
            {
              q: "给反应加入催化剂，反应热 ΔH 会？",
              options: ["变大", "变小", "不变", "变为零"],
              answer: 2,
              explain: "催化剂降低了活化能，让反应走一条“更低的山路”，但反应物和生成物的能量没变，所以 ΔH 不变。",
              verify: () => sim.current?.profile(-120, 150, true),
            },
            {
              q: "某反应正反应活化能为 100 kJ·mol⁻¹，ΔH = −40 kJ·mol⁻¹，逆反应活化能是？",
              options: ["60", "100", "140", "40"],
              answer: 2,
              explain: "ΔH = Ea(正) − Ea(逆)，所以 Ea(逆) = 100 − (−40) = 140 kJ·mol⁻¹。放热反应的逆反应活化能更大。",
              verify: () => sim.current?.profile(-40, 100, false),
            },
            {
              q: "已知 C 和 CO 的燃烧热分别为 393.5 和 283.0 kJ·mol⁻¹，C(s) + ½O₂(g) = CO(g) 的 ΔH 是？",
              options: ["−676.5", "−110.5", "+110.5", "−393.5"],
              answer: 1,
              explain: "目标 = ① − ②：ΔH = −393.5 − (−283.0) = −110.5 kJ·mol⁻¹。碳不完全燃烧的反应热很难直接测量，盖斯定律让它可以算出来。",
              verify: () => sim.current?.hess(0, true),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：用键能估算反应热</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：对于反应 {p.eq}，已知键能（kJ·mol⁻¹）：
              {[...p.brk, ...p.form].map(([b, , e]) => `${b} ${e}`).join("，")}。按 1 mol 反应计算，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>键能指断开 1 mol 化学键吸收的能量。</li>
              <li>NH₃ 中有 3 个 N–H 键，2 mol NH₃ 就有 6 mol N–H。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="rexiaoying" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
