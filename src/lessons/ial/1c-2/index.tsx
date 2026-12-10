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
import { CollisionSim, type CollisionHandle } from "@/sims/collision/sim";

type Ex = { mA: number; uA: number; mB: number; vA: number };
const EX: Ex[] = [
  { mA: 2, uA: 3, mB: 2, vA: 1 },
  { mA: 0.5, uA: 4, mB: 1.5, vA: -1 },
  { mA: 3, uA: 2, mB: 1, vA: 1 },
  { mA: 1, uA: 5, mB: 4, vA: -1 },
];
const ans = (p: Ex) => {
  const P = p.mA * p.uA,
    vB = (P - p.mA * p.vA) / p.mB;
  const loss = 0.5 * p.mA * p.uA ** 2 - 0.5 * p.mA * p.vA ** 2 - 0.5 * p.mB * vB ** 2;
  return { P, vB, loss: Math.abs(loss) < 1e-9 ? 0 : loss, common: P / (p.mA + p.mB) };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "P",
    label: () => "Calculate the total momentum before the collision.",
    unit: "kg m s⁻¹",
    answer: (p) => ans(p).P,
    hints: () => ["B 静止，动量为 0。", "p = m_A u_A。", "取 A 的运动方向为正。"],
    solution: (p) => `p = ${p.mA} × ${p.uA} = ${fm(ans(p).P)} kg m s⁻¹。`,
  },
  {
    key: "vB",
    label: (p) => `After the collision A moves at ${p.vA} m s⁻¹${p.vA < 0 ? " (it bounces back)" : ""}. Calculate the velocity of B.`,
    unit: "m s⁻¹",
    answer: (p) => ans(p).vB,
    hints: () => ["没有外力，总动量守恒。", "m_A u_A = m_A v_A + m_B v_B。", "反弹的速度取负值代入。"],
    solution: (p) => `v_B = (${fm(ans(p).P)} − ${p.mA} × (${p.vA})) ÷ ${p.mB} = ${fm(ans(p).vB)} m s⁻¹。`,
    diagnose: (a, p) => (p.vA < 0 && near(a, (ans(p).P - p.mA * Math.abs(p.vA)) / p.mB) ? "A 反弹，速度是负的：减去一个负数等于加上它。" : null),
  },
  {
    key: "loss",
    label: () => "Calculate the kinetic energy lost in the collision (enter 0 if none).",
    unit: "J",
    answer: (p) => ans(p).loss,
    hints: () => ["分别算碰前、碰后的总动能。", "E_k = ½mv²。", "动能减少说明是非弹性碰撞（inelastic）。"],
    solution: (p) => `ΔE_k = ${fm(0.5 * p.mA * p.uA ** 2)} − ${fm(0.5 * p.mA * p.vA ** 2 + 0.5 * p.mB * ans(p).vB ** 2)} = ${fm(ans(p).loss)} J。${ans(p).loss === 0 ? "动能守恒：弹性碰撞。" : ""}`,
  },
  {
    key: "c",
    label: () => "If instead the trolleys had stuck together, calculate their common velocity.",
    unit: "m s⁻¹",
    answer: (p) => ans(p).common,
    hints: () => ["粘在一起：两车速度相同。", "m_A u_A = (m_A + m_B)v。", "v = p/(m_A + m_B)。"],
    solution: (p) => `v = ${fm(ans(p).P)} ÷ ${p.mA + p.mB} = ${fm(ans(p).common)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, ans(p).P / p.mB) ? "粘在一起后总质量是 m_A + m_B。" : null),
  },
];

export default function Ial1C2Lesson() {
  const sim = React.useRef<CollisionHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1C.2 动量守恒"
        en="Conservation of linear momentum"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1C Momentum
            <br />
            Student Book 1 第 50–53 页
          </>
        }
        lede="气垫导轨上的两辆小车碰撞或弹开：总动量柱碰前碰后一样长；动能柱只有弹性碰撞时才不变。"
      />
      <Band className="pt-0">
        <CollisionSim ref={sim} lang="ial" modes={["collide", "explode"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="In a closed system with no external force, total momentum is conserved." />
        <ConceptCards
          items={[
            {
              title: "动量守恒",
              en: "conservation",
              body: (
                <>
                  <Fx>m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂</Fx>
                  <p>注意方向：反向的速度取负值。</p>
                </>
              ),
            },
            {
              title: "弹性碰撞",
              en: "elastic",
              body: <p>动量和动能都守恒。质量相等、一个静止时，两者交换速度。</p>,
            },
            {
              title: "非弹性碰撞",
              en: "inelastic",
              body: <p>动量守恒，动能减少（变成内能、声音、形变）。粘在一起时动能损失最多。</p>,
            },
            {
              title: "爆炸与反冲",
              en: "explosions",
              body: <p>原来静止，总动量为 0；分开后两部分动量大小相等、方向相反，质量大的速度小。动能来自储存的能量（弹簧、化学能）。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Trolley A (1 kg) hits stationary trolley B (1 kg) in an elastic collision. Afterwards…",
              options: ["both move at half speed", "A stops and B moves off at A’s speed", "A bounces back", "both stop"],
              answer: 1,
              explain: "等质量弹性碰撞交换速度。",
              verify: () => sim.current?.go({ mode: "collide", c: { mA: 1, mB: 1, uA: 1.5, uB: 0, e: 1 } }),
            },
            {
              q: "Two trolleys at rest are pushed apart by a spring. Their total momentum afterwards is…",
              options: ["positive", "negative", "zero", "equal to the spring energy"],
              answer: 2,
              explain: "开始时总动量为 0，之后仍为 0：两车动量大小相等、方向相反。",
              verify: () => sim.current?.go({ mode: "explode", c: { mA: 1, mB: 1, E: 2 } }),
            },
            {
              q: "In the explosion, A has 3 times the mass of B. A moves off…",
              options: ["3 times faster than B", "at the same speed as B", "at ⅓ of B’s speed", "not at all"],
              answer: 2,
              explain: "m_A v_A = m_B v_B，质量大 3 倍，速度只有 1/3。",
              verify: () => sim.current?.go({ mode: "explode", c: { mA: 3, mB: 1, E: 3 } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。取 A 的初速度方向为正。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              Trolley A of mass {p.mA} kg moves at {p.uA} m s⁻¹ towards a stationary trolley B of mass {p.mB} kg on a frictionless track.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                质量 {p.mA} kg 的小车 A 以 {p.uA} m s⁻¹ 撞向静止的、质量 {p.mB} kg 的小车 B。
              </span>
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "collide", c: { mA: p.mA, mB: p.mB, uA: Math.min(3, p.uA), uB: 0 } })}
          completeLabel="Run a collision"
        />
      </Band>

      <ChapterMap course={IAL} current="1c-2" only={["1bc"]} title="1B Energy · 1C Momentum" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
