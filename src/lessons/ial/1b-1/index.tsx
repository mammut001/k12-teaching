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
import { EnergySim, type EnergyHandle } from "@/sims/energy/sim";

type Ex = { m: number; h: number; v2: number; u: number };
const EX: Ex[] = [
  { m: 0.5, h: 2.0, v2: 5.8, u: 8 },
  { m: 2, h: 5, v2: 9.5, u: 12 },
  { m: 0.2, h: 10, v2: 13, u: 5 },
  { m: 1.5, h: 1.2, v2: 4.6, u: 6 },
];
const g = 9.81;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "E",
    label: () => "Calculate the gravitational potential energy lost as it falls to the ground.",
    unit: "J",
    answer: (p) => p.m * g * p.h,
    hints: () => ["ΔE_grav = mgΔh。", "g = 9.81 N kg⁻¹。", "代入质量和下落高度。"],
    solution: (p) => `ΔE_grav = ${p.m} × 9.81 × ${p.h} = ${fm(p.m * g * p.h)} J。`,
  },
  {
    key: "v",
    label: () => "Assuming no air resistance, calculate its speed just before it hits the ground.",
    unit: "m s⁻¹",
    answer: (p) => Math.sqrt(2 * g * p.h),
    hints: () => ["减少的重力势能全部转化为动能。", "mgh = ½mv²，质量约掉。", "v = √(2gh)。"],
    solution: (p) => `v = √(2 × 9.81 × ${p.h}) = ${fm(Math.sqrt(2 * g * p.h))} m s⁻¹。`,
    diagnose: (a, p) => (near(a, 2 * g * p.h) ? "还要开根号。" : near(a, Math.sqrt(g * p.h)) ? "½mv² = mgh → v² = 2gh，别漏了 2。" : null),
  },
  {
    key: "W",
    label: (p) => `In fact its speed is ${p.v2} m s⁻¹. Calculate the energy transferred to the air.`,
    unit: "J",
    answer: (p) => p.m * g * p.h - 0.5 * p.m * p.v2 * p.v2,
    hints: () => ["能量守恒：减少的 GPE = 增加的 KE + 转移给空气的能量。", "先算实际的 KE = ½mv²。", "相减。"],
    solution: (p) => `${fm(p.m * g * p.h)} − ½ × ${p.m} × ${p.v2}² = ${fm(p.m * g * p.h - 0.5 * p.m * p.v2 * p.v2)} J。`,
  },
  {
    key: "H",
    label: (p) => `Another ball is thrown straight up at ${p.u} m s⁻¹. Ignoring air resistance, calculate the maximum height it reaches.`,
    unit: "m",
    answer: (p) => (p.u * p.u) / (2 * g),
    hints: () => ["上升时动能转化为重力势能。", "½mu² = mgh。", "h = u²/2g，与质量无关。"],
    solution: (p) => `h = ${p.u}² ÷ (2 × 9.81) = ${fm((p.u * p.u) / (2 * g))} m。`,
    diagnose: (a, p) => (near(a, (p.u * p.u) / g) ? "½mu² = mgh，别漏了 ½。" : null),
  },
];

export default function Ial1B1Lesson() {
  const sim = React.useRef<EnergyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1B.1 重力势能与动能"
        en="Gravitational potential and kinetic energies"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1B Energy
            <br />
            Student Book 1 第 36–38 页
          </>
        }
        lede="物块沿轨道滑下：重力势能变成动能，爬坡时再变回去。没有摩擦时两者之和保持不变；加上摩擦，看减少的那部分去了哪里。"
      />
      <Band className="pt-0">
        <EnergySim ref={sim} lang="ial" />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Energy cannot be created or destroyed, only transferred between stores." />
        <ConceptCards
          items={[
            {
              title: "重力势能",
              en: "gravitational potential energy",
              body: (
                <>
                  <Fx>ΔE_grav = mgΔh</Fx>
                  <p>只关心高度的变化，零点可以任意选。</p>
                </>
              ),
            },
            {
              title: "动能",
              en: "kinetic energy",
              body: (
                <>
                  <Fx>E_k = ½mv²</Fx>
                  <p>速度加倍，动能变为 4 倍。</p>
                </>
              ),
            },
            {
              title: "能量守恒",
              en: "conservation of energy",
              body: <p>没有阻力时，mgh = ½mv²，所以 v = √(2gh) 与质量无关。有阻力时，一部分能量变成内能（thermal energy）。</p>,
            },
            {
              title: "效率",
              en: "efficiency",
              body: (
                <>
                  <Fx>efficiency = useful output / total input</Fx>
                  <p>可以写成小数或百分数。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "A heavier block is released from the same height on a smooth track. Its speed at the bottom is…",
              options: ["greater", "smaller", "the same", "zero"],
              answer: 2,
              explain: "mgh = ½mv²，质量约掉：v = √(2gh)。把质量调到 5 kg，速率读数不变，能量读数变大。",
              verify: () => sim.current?.go({ track: "bowl", x0: 0.6, mu: 0, m: 5 }),
            },
            {
              q: "On a smooth bowl, the block is released from rest. How high does it rise on the other side?",
              options: ["lower", "to the same height", "higher", "it stops at the bottom"],
              answer: 1,
              explain: "没有能量损失，动能全部变回重力势能，回到同样的高度。",
              verify: () => sim.current?.go({ track: "bowl", x0: 1.2, mu: 0 }),
            },
            {
              q: "With friction, the total of KE and GPE decreases. Where does the energy go?",
              options: ["it is destroyed", "thermal energy", "it turns into mass", "back into the track’s GPE"],
              answer: 1,
              explain: "摩擦把机械能转移成内能（物块和轨道变热），总能量不变。",
              verify: () => sim.current?.go({ track: "bowl", x0: 0.6, mu: 0.1 }),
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
              A ball of mass {p.m} kg is dropped from a height of {p.h} m.
              <span className="mt-2 block text-[15px] text-muted-foreground">质量 {p.m} kg 的球从 {p.h} m 高处由静止落下。</span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1b-1" only={["1bc"]} title="1B Energy · 1C Momentum" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
