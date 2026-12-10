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
import { FluidSim, type FluidHandle } from "@/sims/fluid/sim";

type Ex = { m: number; V: number; rho: number; liq: string };
const EX: Ex[] = [
  { m: 0.27, V: 100, rho: 1000, liq: "water" },
  { m: 0.79, V: 100, rho: 1000, liq: "water" },
  { m: 0.5, V: 200, rho: 800, liq: "oil" },
  { m: 1.2, V: 150, rho: 1030, liq: "sea water" },
];
const g = 9.81;
const U = (p: Ex) => p.rho * p.V * 1e-6 * g;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "rho",
    label: () => "Calculate the density of the object.",
    unit: "kg m⁻³",
    answer: (p) => p.m / (p.V * 1e-6),
    hints: () => ["ρ = m/V。", "体积换成 m³：1 cm³ = 10⁻⁶ m³。", "代入质量和体积。"],
    solution: (p) => `ρ = ${p.m} ÷ ${p.V}×10⁻⁶ = ${fm(p.m / (p.V * 1e-6))} kg m⁻³。`,
    diagnose: (a, p) => (near(a, p.m / p.V) ? "体积要换成 m³。" : near(a, (p.m * 1000) / p.V) ? "这是 g cm⁻³，换成 kg m⁻³ 要 ×1000。" : null),
  },
  {
    key: "W",
    label: () => "Calculate the weight of the object.",
    unit: "N",
    answer: (p) => p.m * g,
    hints: () => ["W = mg。", "g = 9.81 N kg⁻¹。", "质量用 kg。"],
    solution: (p) => `W = ${p.m} × 9.81 = ${fm(p.m * g)} N。`,
  },
  {
    key: "U",
    label: () => "Calculate the upthrust on the object when it is fully submerged.",
    unit: "N",
    answer: U,
    hints: () => ["阿基米德原理：浮力 = 排开液体的重力。", "完全浸没时排开的体积 = 物体体积。", "U = ρ_liquid V g。"],
    solution: (p) => `U = ${p.rho} × ${p.V}×10⁻⁶ × 9.81 = ${fm(U(p))} N。`,
    diagnose: (a, p) => (near(a, p.m * g) ? "浮力用液体的密度，不是物体的。" : null),
  },
  {
    key: "T",
    label: () => "The object hangs from a newtonmeter, fully submerged. What does the newtonmeter read?",
    unit: "N",
    answer: (p) => p.m * g - U(p),
    hints: () => ["物体静止：向上的力之和 = 向下的力之和。", "T + U = W。", "T = W − U。"],
    solution: (p) => `T = ${fm(p.m * g)} − ${fm(U(p))} = ${fm(p.m * g - U(p))} N。`,
    diagnose: (a, p) => (near(a, p.m * g + U(p)) ? "浮力向上，帮着托住物体：读数变小。" : null),
  },
];

export default function Ial2A1Lesson() {
  const sim = React.useRef<FluidHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2A.1 流体、密度与浮力"
        en="Fluids, density and upthrust"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2A Fluids
            <br />
            Student Book 1 第 60–62 页
          </>
        }
        lede="把不同材料的方块放进液体：比液体轻的浮起来，重的沉下去。挂在弹簧秤上慢慢放下去，读数为什么变小？"
      />
      <Band className="pt-0">
        <FluidSim ref={sim} modes={["float"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Upthrust = weight of fluid displaced (Archimedes’ principle)." />
        <ConceptCards
          items={[
            {
              title: "密度",
              en: "density",
              body: (
                <>
                  <Fx>ρ = m / V</Fx>
                  <p>单位 kg m⁻³。水 1000，冰 920，铝 2700，钢约 7800。</p>
                </>
              ),
            },
            {
              title: "浮力",
              en: "upthrust",
              body: (
                <>
                  <Fx>U = ρ_fluid V_displaced g</Fx>
                  <p>液体对物体下表面的压力大于上表面，差值就是浮力。</p>
                </>
              ),
            },
            {
              title: "沉浮",
              en: "floating and sinking",
              body: <p>物体密度小于液体：漂浮，浮力 = 重力，浸入的比例 = ρ_object / ρ_fluid。密度大于液体：下沉。</p>,
            },
            {
              title: "流体",
              en: "fluids",
              body: <p>液体和气体都能流动，都叫流体。空气中的物体也受浮力（热气球）。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "A wooden cube (600 kg m⁻³) floats in water. What fraction is under the surface?",
              options: ["40%", "60%", "100%", "it sinks"],
              answer: 1,
              explain: "漂浮时 U = W：ρ_water V_sub g = ρ_wood V g，V_sub/V = 600/1000 = 60%。",
              verify: () => sim.current?.go({ solid: "wood", liquid: "water", held: false }),
            },
            {
              q: "The same wooden cube is put in oil (800 kg m⁻³). It floats…",
              options: ["higher", "lower (more of it under the surface)", "at the same level", "it sinks"],
              answer: 1,
              explain: "油的密度小，要排开更多体积才有同样的浮力：600/800 = 75% 浸入。",
              verify: () => sim.current?.go({ solid: "wood", liquid: "oil", held: false }),
            },
            {
              q: "An aluminium cube on a balance is lowered fully into water. The reading…",
              options: ["increases", "decreases by the upthrust", "becomes zero", "stays the same"],
              answer: 1,
              explain: "读数 = W − U。1000 cm³ 的方块在水里受到 9.81 N 浮力。",
              verify: () => sim.current?.go({ solid: "al", liquid: "water", held: true, depth: 1 }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。g = 9.81 N kg⁻¹。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              An object has a mass of {p.m} kg and a volume of {p.V} cm³. It is placed in {p.liq} of density {p.rho} kg m⁻³.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                物体质量 {p.m} kg、体积 {p.V} cm³，放入密度 {p.rho} kg m⁻³ 的液体中。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2a-1" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
