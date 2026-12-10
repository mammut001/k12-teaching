"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { sci } from "@/lib/utils";
import { StretchSim, type StretchHandle } from "@/sims/stretch/sim";

type Ex = { L: number; d: number; F: number; dL: number };
const EX: Ex[] = [
  { L: 2.0, d: 0.5, F: 40, dL: 2.0 },
  { L: 1.5, d: 0.4, F: 30, dL: 1.8 },
  { L: 2.5, d: 0.6, F: 50, dL: 3.7 },
  { L: 1.8, d: 0.3, F: 12, dL: 1.2 },
];
const A = (p: Ex) => (Math.PI * (p.d * 1e-3) ** 2) / 4;
const s = (p: Ex) => p.F / A(p),
  e = (p: Ex) => (p.dL * 1e-3) / p.L;
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "A",
    label: () => "Calculate the cross-sectional area of the wire.",
    unit: "m²",
    answer: A,
    check: rel,
    hints: () => ["A = πd²/4。", "直径换成米：× 10⁻³。", "答案很小，写成 1.96e-7 这样。"],
    solution: (p) => `A = π × (${p.d}×10⁻³)² ÷ 4 = ${sci(A(p), 3)} m²。`,
    diagnose: (a, p) => (rel(a, Math.PI * (p.d * 1e-3) ** 2) ? "用的是直径，要 ÷4（或用半径）。" : null),
  },
  {
    key: "s",
    label: () => "Calculate the tensile stress.",
    unit: "Pa",
    answer: s,
    check: rel,
    hints: () => ["stress σ = F/A。", "单位 Pa = N m⁻²。", "用 (a) 的面积。"],
    solution: (p) => `σ = ${p.F} ÷ ${sci(A(p), 3)} = ${sci(s(p), 3)} Pa。`,
  },
  {
    key: "e",
    label: () => "Calculate the tensile strain.",
    unit: "",
    answer: e,
    check: rel,
    hints: () => ["strain ε = Δx/x（伸长/原长）。", "单位相同，相除没有单位。", "伸长 mm 换成 m。"],
    solution: (p) => `ε = ${p.dL}×10⁻³ ÷ ${p.L} = ${sci(e(p), 3)}。`,
    diagnose: (a, p) => (rel(a, p.dL / p.L) ? "伸长是 mm，原长是 m，单位要统一。" : null),
  },
  {
    key: "E",
    label: () => "Calculate the Young modulus of the material.",
    unit: "Pa",
    answer: (p) => s(p) / e(p),
    check: rel,
    hints: () => ["E = σ/ε。", "用 (b)、(c) 的结果。", "金属的杨氏模量约 10¹¹ Pa。"],
    solution: (p) => `E = ${sci(s(p), 3)} ÷ ${sci(e(p), 3)} = ${sci(s(p) / e(p), 3)} Pa。`,
    diagnose: (a, p) => (rel(a, e(p) / s(p)) ? "倒过来了：E = 应力/应变。" : null),
  },
];

export default function Ial2B2Lesson() {
  const sim = React.useRef<StretchHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2B.2 应力、应变与杨氏模量"
        en="Stress, strain and the Young modulus"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2B Solid material properties
            <br />
            Student Book 1 第 79–80 页 · Core practical
          </>
        }
        lede="同一种材料的粗细长短不同，伸长也不同；但应力除以应变——杨氏模量——只由材料决定。拉一根金属丝，看直线段的斜率。"
      />
      <Band className="pt-0">
        <StretchSim ref={sim} modes={["wire"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Young modulus E = stress / strain, a property of the material." />
        <ConceptCards
          items={[
            {
              title: "应力",
              en: "tensile stress",
              body: (
                <>
                  <Fx>σ = F / A</Fx>
                  <p>单位 Pa。同样的拉力，越细的导线应力越大。</p>
                </>
              ),
            },
            {
              title: "应变",
              en: "tensile strain",
              body: (
                <>
                  <Fx>ε = Δx / x</Fx>
                  <p>没有单位；金属在弹性范围内通常只有 10⁻³ 量级。</p>
                </>
              ),
            },
            {
              title: "杨氏模量",
              en: "Young modulus",
              body: (
                <>
                  <Fx>E = σ / ε</Fx>
                  <p>应力–应变图直线段的斜率。钢约 2×10¹¹ Pa，铜约 1.2×10¹¹ Pa。</p>
                </>
              ),
            },
            {
              title: "实验方法",
              en: "core practical",
              body: <p>长导线（2 m 以上）使伸长明显；千分尺测直径；用参照导线和游标读伸长；逐次加砝码，画应力–应变图，取直线段斜率。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "A wire of the same steel but twice the diameter carries the same load. Its stress is…",
              options: ["the same", "half", "a quarter", "double"],
              answer: 2,
              explain: "A ∝ d²，面积变 4 倍，应力 F/A 变为 1/4。杨氏模量不变。",
              verify: () => sim.current?.go({ mode: "wire", mat: "steel", u: 0.12 }),
            },
            {
              q: "Which has the steeper straight-line section on a stress–strain graph?",
              options: ["copper", "steel", "they are the same", "rubber"],
              answer: 1,
              explain: "斜率就是杨氏模量：钢 200 GPa，比铜 120 GPa 大。切换材料比较。",
              verify: () => sim.current?.go({ mode: "wire", mat: "copper", u: 0.15 }),
            },
            {
              q: "Within the limit of proportionality, double the stress gives…",
              options: ["half the strain", "the same strain", "double the strain", "four times the strain"],
              answer: 2,
              explain: "直线段 σ ∝ ε。",
              verify: () => sim.current?.go({ mode: "wire", mat: "steel", u: 0.2 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          labels={["(a)", "(b)", "(c)", "(d)"]}
          heading={
            <>
              <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">Exam-style 练习</h2>
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。很大或很小的数可以写成 2.04e8、1.96×10^-7。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A wire of original length {p.L} m and diameter {p.d} mm extends by {p.dL} mm when a tension of {p.F} N is applied.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                原长 {p.L} m、直径 {p.d} mm 的导线，受 {p.F} N 拉力伸长 {p.dL} mm。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2b-2" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
