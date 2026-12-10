"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { CollisionSim, type CollisionHandle } from "@/sims/collision/sim";

type Ex = { m1: number; v1: number; m2: number; v1p: number; dt: number };
const EX: Ex[] = [
  { m1: 2, v1: 3, m2: 2, v1p: 1, dt: 0.05 },
  { m1: 3, v1: 2, m2: 1, v1p: 1, dt: 0.02 },
  { m1: 1, v1: 4, m2: 3, v1p: -0.5, dt: 0.1 },
  { m1: 4, v1: 2.5, m2: 1, v1p: 2, dt: 0.04 },
];
const ans = (p: Ex) => {
  const P = p.m1 * p.v1,
    v2 = (P - p.m1 * p.v1p) / p.m2;
  const loss = 0.5 * p.m1 * p.v1 * p.v1 - 0.5 * p.m1 * p.v1p * p.v1p - 0.5 * p.m2 * v2 * v2;
  return { P, v2, loss: Math.abs(loss) < 1e-9 ? 0 : loss, F: (p.m2 * v2) / p.dt };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "P",
    label: () => "碰撞前系统的总动量（以 A 的运动方向为正）",
    unit: "kg·m/s",
    answer: (p) => ans(p).P,
    hints: () => ["动量 p = mv，是矢量。", "碰前 B 静止，动量为 0。", "总动量 = m_A v_A + 0。"],
    solution: (p) => `p = ${p.m1} × ${p.v1} = ${fm(ans(p).P)} kg·m/s。`,
  },
  {
    key: "v2",
    label: (p) => `碰后 A 的速度为 ${p.v1p} m/s${p.v1p < 0 ? "（负号表示反弹）" : ""}，求 B 碰后的速度`,
    unit: "m/s",
    answer: (p) => ans(p).v2,
    hints: () => ["气垫导轨上合外力为零，系统动量守恒。", "m_A v_A = m_A v_A′ + m_B v_B′。", "v_B′ = (m_A v_A − m_A v_A′)/m_B，注意 v_A′ 的正负。"],
    solution: (p) => `v_B′ = (${fm(ans(p).P)} − ${p.m1} × (${p.v1p})) ÷ ${p.m2} = ${fm(ans(p).v2)} m/s。`,
    diagnose: (a, p) => (near(a, (ans(p).P - p.m1 * Math.abs(p.v1p)) / p.m2) && p.v1p < 0 ? "A 反弹了，v_A′ 取负值代入。" : near(a, p.v1) ? "这是“交换速度”，只有质量相等的弹性碰撞才成立。" : null),
  },
  {
    key: "loss",
    label: () => "碰撞过程中损失的机械能（若没有损失填 0）",
    unit: "J",
    answer: (p) => ans(p).loss,
    hints: () => ["碰前、碰后分别算总动能 Σ½mv²。", "损失的动能 = 碰前总动能 − 碰后总动能。", "动量守恒，但动能不一定守恒。"],
    solution: (p) => `ΔE = ½×${p.m1}×${p.v1}² − (½×${p.m1}×${p.v1p}² + ½×${p.m2}×${fm(ans(p).v2)}²) = ${fm(ans(p).loss)} J。${ans(p).loss === 0 ? "动能没有损失：这是弹性碰撞。" : ""}`,
  },
  {
    key: "F",
    label: (p) => `若碰撞时间为 ${p.dt} s，B 受到的平均作用力大小`,
    unit: "N",
    answer: (p) => ans(p).F,
    hints: () => ["对 B 用动量定理：FΔt = Δp。", "B 的动量从 0 变为 m_B v_B′。", "F = m_B v_B′ / Δt。"],
    solution: (p) => `F = ${p.m2} × ${fm(ans(p).v2)} ÷ ${p.dt} = ${fm(ans(p).F)} N。`,
  },
];

export default function DongliangLesson() {
  const sim = React.useRef<CollisionHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="动量守恒定律"
        where={
          <>
            人教版 选择性必修第一册 · 第一章
            <br />
            动量、动量定理、动量守恒、碰撞、反冲
          </>
        }
        lede="气垫导轨上的两辆小车：撞一撞、弹一弹，看下面的柱状图——总动量碰前碰后一样长，动能却不一定。"
      />
      <Band className="pt-0">
        <CollisionSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="系统不受外力或所受合外力为零时，系统的总动量保持不变。" />
        <ConceptCards
          items={[
            {
              title: "动量",
              body: (
                <>
                  <Fx>
                    <i>p</i> = <i>mv</i>
                  </Fx>
                  <p>矢量，方向与速度相同。一维问题先规定正方向，再用正负号表示方向。</p>
                </>
              ),
            },
            {
              title: "动量定理",
              body: (
                <>
                  <Fx>
                    <i>F</i>Δ<i>t</i> = Δ<i>p</i>
                  </Fx>
                  <p>冲量等于动量的变化。动量变化一定时，作用时间越长，平均作用力越小——这就是缓冲的道理。</p>
                </>
              ),
            },
            {
              title: "动量守恒",
              body: (
                <>
                  <Fx>
                    <i>m</i>
                    <sub>1</sub>
                    <i>v</i>
                    <sub>1</sub> + <i>m</i>
                    <sub>2</sub>
                    <i>v</i>
                    <sub>2</sub> = <i>m</i>
                    <sub>1</sub>
                    <i>v</i>
                    <sub>1</sub>′ + <i>m</i>
                    <sub>2</sub>
                    <i>v</i>
                    <sub>2</sub>′
                  </Fx>
                  <p>内力远大于外力时（碰撞、爆炸），也可近似认为动量守恒。</p>
                </>
              ),
            },
            {
              title: "碰撞的分类",
              body: <p>弹性碰撞：动能不损失。非弹性碰撞：动能有损失。完全非弹性碰撞：碰后粘在一起，动能损失最多。反冲：原来静止的系统分开，总动量仍为零。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "质量相等的两车，A 以速度 v 撞向静止的 B，发生弹性碰撞。碰后？",
              options: ["两车一起以 v/2 运动", "A 停下，B 以 v 运动", "A 反弹，B 静止", "两车都以 v 运动"],
              answer: 1,
              explain: "质量相等的弹性碰撞会“交换速度”：A 停下，B 带走全部动量和动能。",
              verify: () => sim.current?.go({ mode: "collide", c: { mA: 1, mB: 1, uA: 1.5, uB: 0, e: 1 } }),
            },
            {
              q: "两车碰后粘在一起（完全非弹性碰撞），系统的总动能？",
              options: ["不变", "增加", "减少", "变为零"],
              answer: 2,
              explain: "总动量不变，但动能有一部分变成了内能（发热、形变）。看右边动能柱变矮了。",
              verify: () => sim.current?.go({ mode: "collide", c: { mA: 1, mB: 1, uA: 1.5, uB: 0, e: 0 } }),
            },
            {
              q: "同样的小车以同样的速度撞缓冲器，软弹簧和硬弹簧相比，软弹簧对车的平均作用力？",
              options: ["更大", "更小", "一样大", "为零"],
              answer: 1,
              explain: "两次动量变化相同（冲量相同，F–t 图面积相同），软弹簧作用时间长，平均力小。",
              verify: () => sim.current?.go({ mode: "wall", c: { m: 1, u: 1, hard: false } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：气垫导轨上的碰撞</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：气垫导轨上，质量 {p.m1} kg 的滑块 A 以 {p.v1} m/s 的速度撞向静止的、质量 {p.m2} kg 的滑块 B。
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "collide", c: { mA: p.m1, mB: p.m2, uA: p.v1 > 3 ? 3 : p.v1, uB: 0 } })}
          completeLabel="在模拟里撞一次"
        />
      </Band>

      <ChapterMap course={RJB} current="dongliang" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
