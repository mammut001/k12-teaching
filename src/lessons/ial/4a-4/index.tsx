"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { area, ResistivitySim, type WireHandle } from "@/sims/resistivity/sim";

type Ex = { d: number; L: number; rho: number; name: string; k: number; dk: number };
const EX: Ex[] = [
  { d: 0.3, L: 0.8, rho: 4.9e-7, name: "constantan", k: 12.4, dk: 0.25 },
  { d: 0.4, L: 1.5, rho: 1.1e-6, name: "nichrome", k: 8.8, dk: 0.4 },
  { d: 0.2, L: 0.5, rho: 4.9e-7, name: "constantan", k: 15.6, dk: 0.2 },
  { d: 0.5, L: 2.0, rho: 1.1e-6, name: "nichrome", k: 5.6, dk: 0.5 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const R = (p: Ex) => (p.rho * p.L) / area(p.d);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "A",
    label: () => "Calculate the cross-sectional area of the wire in m².",
    unit: "m²",
    answer: (p) => area(p.d),
    check: rel,
    hints: () => ["横截面是圆：A = πd²/4 = πr²。", "先把直径从 mm 换成 m：× 10⁻³。", "答案很小，可以写成 7.07e-8 这样的形式。"],
    solution: (p) => `A = π × (${p.d}×10⁻³)² ÷ 4 = ${area(p.d).toExponential(2)} m²。`,
    diagnose: (a, p) => (rel(a, Math.PI * (p.d * 1e-3) ** 2) ? "用的是直径：A = πd²/4，或者 πr²，r = d/2。" : rel(a, area(p.d) * 1e6) ? "这是 mm²，题目要 m²。" : null),
  },
  {
    key: "R",
    label: (p) => `Calculate the resistance of a ${p.L} m length of this wire.`,
    unit: "Ω",
    answer: R,
    hints: () => ["R = ρL/A。", "ρ 的单位是 Ω m，L 用 m，A 用 m²。", "用 (a) 的面积。"],
    solution: (p) => `R = ${p.rho.toExponential(1)} × ${p.L} ÷ ${area(p.d).toExponential(2)} = ${fm(R(p))} Ω。`,
  },
  {
    key: "R2",
    label: (p) => `A wire of the same material and length has diameter ${(p.d * 2).toFixed(1)} mm. Calculate its resistance.`,
    unit: "Ω",
    answer: (p) => R(p) / 4,
    hints: () => ["直径加倍，面积变为原来的几倍？", "A ∝ d²：面积 × 4。", "R ∝ 1/A：电阻变为 1/4。"],
    solution: (p) => `直径 × 2 → 面积 × 4 → R = ${fm(R(p))} ÷ 4 = ${fm(R(p) / 4)} Ω。`,
    diagnose: (a, p) => (near(a, R(p) / 2) ? "面积和直径的平方成正比：直径加倍，面积变为 4 倍。" : null),
  },
  {
    key: "rho",
    label: (p) => `In an experiment, the gradient of the graph of R against L for a wire of diameter ${p.dk} mm is ${p.k} Ω m⁻¹. Calculate the resistivity.`,
    unit: "Ω m",
    answer: (p) => p.k * area(p.dk),
    check: rel,
    hints: () => ["R = (ρ/A) L，所以 R–L 图的斜率 = ρ/A。", "ρ = 斜率 × A。", "用这根导线的直径重新算 A。"],
    solution: (p) => `ρ = gradient × A = ${p.k} × ${area(p.dk).toExponential(3)} = ${(p.k * area(p.dk)).toExponential(2)} Ω m。`,
    diagnose: (a, p) => (rel(a, p.k / area(p.dk)) ? "斜率 = ρ/A，所以 ρ = 斜率 × A，不是除以。" : null),
  },
];

export default function Ial4A4Lesson() {
  const sim = React.useRef<WireHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4A.4 电阻率"
        en="Resistivity"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4A Electrical quantities
            <br />
            Student Book 1 第 159–160 页 · Core practical
          </>
        }
        lede="电阻由导线本身决定：越长越大，越粗越小，还取决于材料。拖动长度和直径，看 R–L 图的斜率 ρ/A 怎样变化。"
      />
      <Band className="pt-0">
        <ResistivitySim ref={sim} lang="ial" />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="电阻率 ρ 是材料的性质，与导线的形状无关。" />
        <ConceptCards
          items={[
            {
              title: "电阻率公式",
              en: "resistivity",
              body: (
                <>
                  <Fx>R = ρL / A</Fx>
                  <p>ρ 的单位是 Ω m。铜约 1.7 × 10⁻⁸ Ω m，康铜约 4.9 × 10⁻⁷ Ω m。</p>
                </>
              ),
            },
            {
              title: "横截面积",
              en: "area",
              body: (
                <>
                  <Fx>A = πd² / 4</Fx>
                  <p>用千分尺（micrometer）在导线不同位置、不同方向量几次直径取平均。</p>
                </>
              ),
            },
            {
              title: "实验方法",
              en: "core practical",
              body: <p>用鳄鱼夹在米尺上改变接入的长度 L，测出对应的 R，画 R–L 图。斜率 = ρ/A，所以 ρ = 斜率 × A。</p>,
            },
            {
              title: "误差注意",
              en: "precautions",
              body: <p>电流要小、通电时间要短，避免导线发热使电阻变化。图线不过原点通常是接触电阻造成的，用斜率就能消除它的影响。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Doubling the diameter of a wire (same length and material) changes its resistance by a factor of…",
              options: ["2", "½", "¼", "4"],
              answer: 2,
              explain: "面积 ∝ d²，直径加倍面积 × 4，电阻变为 1/4。把直径从 0.3 mm 拖到 0.6 mm 看读数。",
              verify: () => sim.current?.go({ d: 0.6, L: 0.5, mat: "con" }),
            },
            {
              q: "Which wire has the steepest R–L graph?",
              options: ["thick copper", "thin copper", "thick nichrome", "thin nichrome"],
              answer: 3,
              explain: "斜率 = ρ/A：电阻率大、横截面小的最陡。镍铬合金的电阻率约是铜的 65 倍。",
              verify: () => sim.current?.go({ d: 0.2, L: 0.5, mat: "ni" }),
            },
            {
              q: "Cutting a wire in half (length) changes its resistivity by a factor of…",
              options: ["½", "1 (no change)", "2", "¼"],
              answer: 1,
              explain: "电阻减半，但电阻率是材料的性质，不变。",
              verify: () => sim.current?.go({ L: 0.4, mat: "con" }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。很小的数可以写成 7.07e-8 或 7.07×10^-8。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A {p.name} wire has a diameter of {p.d} mm. The resistivity of {p.name} is {p.rho === 1.1e-6 ? "1.1 × 10⁻⁶" : "4.9 × 10⁻⁷"} Ω m.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                {p.name === "nichrome" ? "镍铬合金" : "康铜"}导线，直径 {p.d} mm。
              </span>
            </p>
          )}
          onComplete={(p) => sim.current?.go({ d: p.d, L: p.L, mat: p.name === "nichrome" ? "ni" : "con" })}
          completeLabel="Set this wire in the simulation"
        />
      </Band>

      <ChapterMap course={IAL} current="4a-4" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
