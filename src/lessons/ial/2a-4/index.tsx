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
import { FallSim, type FallHandle } from "@/sims/fall/sim";

type Ex = { m: number; k: number; k2: number; v1: number };
const EX: Ex[] = [
  { m: 80, k: 0.25, k2: 30, v1: 30 },
  { m: 60, k: 0.2, k2: 25, v1: 40 },
  { m: 100, k: 0.3, k2: 40, v1: 50 },
  { m: 70, k: 0.28, k2: 35, v1: 20 },
];
const g = 9.81;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "W",
    label: () => "Calculate the weight of the skydiver.",
    unit: "N",
    answer: (p) => p.m * g,
    hints: () => ["W = mg。", "g = 9.81 N kg⁻¹。", "包括装备的总质量。"],
    solution: (p) => `W = ${p.m} × 9.81 = ${fm(p.m * g)} N。`,
  },
  {
    key: "a",
    label: (p) => `Calculate the acceleration when the speed is ${p.v1} m s⁻¹.`,
    unit: "m s⁻²",
    answer: (p) => g - (p.k * p.v1 * p.v1) / p.m,
    hints: () => ["先算这一速度下的阻力 D = kv²。", "合力 = W − D。", "a = (W − D)/m。"],
    solution: (p) => `D = ${p.k} × ${p.v1}² = ${fm(p.k * p.v1 * p.v1)} N，a = (${fm(p.m * g)} − ${fm(p.k * p.v1 * p.v1)}) ÷ ${p.m} = ${fm(g - (p.k * p.v1 * p.v1) / p.m)} m s⁻²。`,
    diagnose: (a) => (near(a, g) ? "有空气阻力，加速度小于 g。" : null),
  },
  {
    key: "vt",
    label: () => "Calculate the terminal velocity before the parachute opens.",
    unit: "m s⁻¹",
    answer: (p) => Math.sqrt((p.m * g) / p.k),
    hints: () => ["收尾速度时：阻力 = 重力，加速度为零。", "kv² = mg。", "v = √(mg/k)。"],
    solution: (p) => `v = √(${fm(p.m * g)} ÷ ${p.k}) = ${fm(Math.sqrt((p.m * g) / p.k))} m s⁻¹。`,
    diagnose: (a, p) => (near(a, (p.m * g) / p.k) ? "还要开根号：D = kv²。" : null),
  },
  {
    key: "vt2",
    label: (p) => `The parachute opens and k becomes ${p.k2} kg m⁻¹. Calculate the new terminal velocity.`,
    unit: "m s⁻¹",
    answer: (p) => Math.sqrt((p.m * g) / p.k2),
    hints: () => ["同样 kv² = mg。", "k 变大很多，收尾速度变小。", "v = √(mg/k₂)。"],
    solution: (p) => `v = √(${fm(p.m * g)} ÷ ${p.k2}) = ${fm(Math.sqrt((p.m * g) / p.k2))} m s⁻¹。`,
  },
];

export default function Ial2A4Lesson() {
  const sim = React.useRef<FallHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2A.4 收尾速度"
        en="Terminal velocity"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2A Fluids
            <br />
            Student Book 1 第 67–69 页
          </>
        }
        lede="跳伞运动员刚跳出时加速度是 g；速度越大空气阻力越大，加速度越来越小，最后匀速下落。打开降落伞，阻力突然变大，又减速到一个新的收尾速度。"
      />
      <Band className="pt-0">
        <FallSim ref={sim} modes={["sky", "stokes"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="At terminal velocity the resultant force is zero." />
        <ConceptCards
          items={[
            {
              title: "受力变化",
              en: "forces",
              body: <p>开始：只有重力，a = g。加速：阻力增大，合力减小。收尾：阻力 + 浮力 = 重力，a = 0。</p>,
            },
            {
              title: "v–t 图",
              en: "velocity–time graph",
              body: <p>斜率是加速度：从 g 开始逐渐变平，最后成为水平线。打开降落伞后速度骤降，再变平。</p>,
            },
            {
              title: "在空气中",
              en: "in air",
              body: (
                <>
                  <Fx>D ≈ kv²（高速时）</Fx>
                  <p>收尾速度 v = √(mg/k)。张开四肢、打开降落伞都是增大 k。</p>
                </>
              ),
            },
            {
              title: "在液体中",
              en: "in a liquid",
              body: (
                <>
                  <Fx>W = U + 6πηrv_t</Fx>
                  <p>小球在黏稠液体里很快达到收尾速度。</p>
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
              q: "Just after leaving the plane, the skydiver’s acceleration is…",
              options: ["zero", "about g", "more than g", "negative"],
              answer: 1,
              explain: "速度还很小，阻力几乎为零，只受重力。",
              verify: () => sim.current?.go({ mode: "sky", c: { m: 80 } }),
            },
            {
              q: "A heavier skydiver (same shape) has a terminal velocity that is…",
              options: ["smaller", "the same", "larger", "zero"],
              answer: 2,
              explain: "v = √(mg/k)：m 越大，需要更大的阻力来平衡，速度更大。",
              verify: () => sim.current?.go({ mode: "sky", c: { m: 120 } }),
            },
            {
              q: "Immediately after the parachute opens, the resultant force on the skydiver is…",
              options: ["zero", "downwards", "upwards", "the weight"],
              answer: 2,
              explain: "速度还很大，阻力远大于重力，合力向上，所以减速。先等速度稳定，再点「Open parachute」。",
              verify: () => sim.current?.go({ mode: "sky", c: { m: 80 } }),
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
              A skydiver of total mass {p.m} kg falls through air. The air resistance is D = kv², where k = {p.k} kg m⁻¹ before the parachute opens.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                总质量 {p.m} kg 的跳伞者，空气阻力 D = kv²，开伞前 k = {p.k} kg m⁻¹。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2a-4" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
