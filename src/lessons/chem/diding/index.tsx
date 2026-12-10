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
import { DidingSim, type DidingHandle } from "./sim";

type Ex = { ca: number; va: number; cb: number; vb: number };
const EX: Ex[] = [
  { ca: 0.1, va: 20, cb: 0.1, vb: 10 },
  { ca: 0.01, va: 25, cb: 0.01, vb: 15 },
  { ca: 0.2, va: 10, cb: 0.1, vb: 15 },
  { ca: 0.05, va: 20, cb: 0.1, vb: 9 },
];
const ex = (p: Ex) => p.ca * p.va - p.cb * p.vb; // mmol of H⁺ left
const pH2 = (p: Ex) => -Math.log10(ex(p) / (p.va + p.vb));
const phOk = (a: number, w: number) => Math.abs(a - w) <= 0.05;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "p0",
    label: () => "滴定前盐酸的 pH",
    unit: "",
    answer: (p) => -Math.log10(p.ca),
    check: phOk,
    hints: () => ["HCl 是强酸，完全电离：c(H⁺) = c(HCl)。", "pH = −lg c(H⁺)。", "lg 2 ≈ 0.30，lg 5 ≈ 0.70。"],
    solution: (p) => <>c(H⁺) = {fm(p.ca)} mol·L⁻¹，pH = −lg {fm(p.ca)} = {(-Math.log10(p.ca)).toFixed(2)}。</>,
  },
  {
    key: "p1",
    label: (p) => <>加入 {fm(p.vb)} mL NaOH 溶液后的 pH</>,
    unit: "",
    answer: pH2,
    check: phOk,
    hints: (p) => [
      "先算谁过量：n(H⁺) 和 n(OH⁻) 比一比。毫升乘浓度得到毫摩尔，比较方便。",
      <>剩余 H⁺：{fm(p.ca)} × {fm(p.va)} − {fm(p.cb)} × {fm(p.vb)} = {sig(ex(p))} mmol。</>,
      <>混合后体积是 {fm(p.va)} + {fm(p.vb)} = {fm(p.va + p.vb)} mL，c(H⁺) = 剩余 H⁺ ÷ 总体积。</>,
    ],
    solution: (p) => (
      <>
        c(H⁺) = {sig(ex(p))} ÷ {fm(p.va + p.vb)} = {sig(ex(p) / (p.va + p.vb))} mol·L⁻¹，pH = {pH2(p).toFixed(2)}。
      </>
    ),
    diagnose: (a, p) => (phOk(a, -Math.log10(ex(p) / p.va)) ? "混合后溶液体积变大了，要除以总体积。" : phOk(a, -Math.log10(ex(p))) ? "毫摩尔要除以毫升数，才是 mol·L⁻¹。" : null),
  },
  {
    key: "veq",
    label: () => "恰好中和时需要 NaOH 溶液的体积",
    unit: "mL",
    answer: (p) => (p.ca * p.va) / p.cb,
    hints: () => ["恰好中和：n(H⁺) = n(OH⁻)。", "c(酸)V(酸) = c(碱)V(碱)（一元酸、一元碱）。", "V(碱) = c(酸)V(酸) ÷ c(碱)"],
    solution: (p) => <>V = {fm(p.ca)} × {fm(p.va)} ÷ {fm(p.cb)} = {sig((p.ca * p.va) / p.cb)} mL。此时溶液为 NaCl，pH = 7。</>,
    diagnose: (a, p) => (near(a, (p.cb * p.va) / p.ca) ? "比例倒了：c(酸)V(酸) = c(碱)V(碱)。" : null),
  },
];

export default function DidingLesson() {
  const sim = React.useRef<DidingHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="酸碱中和滴定"
        where={
          <>
            人教版 选择性必修 1 · 第三章 水溶液中的离子反应与平衡
            <br />第二节 水的电离和溶液的 pH
          </>
        }
        lede="用 0.1 mol·L⁻¹ NaOH 滴定盐酸或醋酸，看 pH 曲线怎样在终点附近突然跳起来，再比较酚酞和甲基橙哪个更合适。"
      />
      <Band className="pt-0">
        <DidingSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="滴定曲线怎么读" sub="终点附近一滴溶液就能让 pH 改变好几个单位，这就是“突跃”。" />
        <ConceptCards
          items={[
            { title: "pH 的计算", body: (<><Fx>pH = −lg c(H⁺)</Fx><p>25 ℃ 时 Kw = c(H⁺)·c(OH⁻) = 1×10⁻¹⁴。碱性溶液先求 c(OH⁻)，再求 c(H⁺)。</p></>) },
            { title: "强酸与弱酸", body: (<><p>盐酸起点 pH = 1，终点 pH = 7。</p><p>醋酸起点 pH ≈ 2.9，半中和时 pH = pKa ≈ 4.76，终点生成 CH₃COONa 水解显碱性，pH ≈ 8.7。</p></>) },
            { title: "指示剂的选择", body: (<><p>变色范围要落在突跃范围内。</p><p>甲基橙 3.1–4.4（红→黄），酚酞 8.2–10.0（无色→红）。强碱滴弱酸选酚酞。</p></>) },
            { title: "误差分析", body: (<><Fx>c(待测) = c(标准)·V(标准) / V(待测)</Fx><p>凡是让读出的 V(标准) 偏大的操作，结果都偏高，例如滴定管没有用标准液润洗。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再滴定" sub="先选一个答案，再按“滴定看看”，模拟会从头滴到恰好中和。" />
        <PredictQuiz
          verifyLabel="滴定看看"
          items={[
            {
              q: "NaOH 恰好中和盐酸时，溶液的 pH 是？",
              options: ["小于 7", "等于 7", "大于 7", "等于 14"],
              answer: 1,
              explain: "恰好中和生成 NaCl，强酸强碱盐不水解，溶液呈中性，25 ℃ 时 pH = 7。",
              verify: () => sim.current?.demo("hcl", "phph", 20),
            },
            {
              q: "NaOH 恰好中和醋酸时，溶液呈？",
              options: ["酸性", "中性", "碱性", "无法判断"],
              answer: 2,
              explain: "生成的 CH₃COONa 中 CH₃COO⁻ 水解：CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻，溶液呈碱性，pH 约 8.7。",
              verify: () => sim.current?.demo("hac", "phph", 20),
            },
            {
              q: "用 NaOH 滴定醋酸，应该选哪种指示剂？",
              options: ["甲基橙", "酚酞", "石蕊", "都可以"],
              answer: 1,
              explain: "终点溶液显碱性，突跃范围大约在 pH 7.7–10。酚酞的变色范围 8.2–10.0 正好落在里面；甲基橙在 pH 4.4 就变黄了，会让终点提前很多。",
              verify: () => sim.current?.demo("hac", "mo", 22),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：滴定过程中的 pH</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：25 ℃ 时，用 {fm(p.cb)} mol·L⁻¹ NaOH 溶液滴定 {fm(p.va)} mL {fm(p.ca)} mol·L⁻¹ 盐酸。体积变化可以相加。pH 保留两位小数，误差 ±0.05 内算对。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先判断谁过量，再用过量的那部分算浓度。</li>
              <li>混合后的体积是两种溶液体积之和。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="diding" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
