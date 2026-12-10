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
import { G, WorkSim, type WorkHandle } from "@/sims/work/sim";

type Ex = { F: number; th: number; s: number; t: number; m: number; v: number; Pin: number };
const EX: Ex[] = [
  { F: 50, th: 30, s: 8, t: 20, m: 40, v: 0.5, Pin: 250 },
  { F: 120, th: 20, s: 15, t: 30, m: 25, v: 1.2, Pin: 400 },
  { F: 80, th: 45, s: 5, t: 4, m: 60, v: 0.3, Pin: 220 },
  { F: 30, th: 0, s: 12, t: 6, m: 10, v: 2, Pin: 300 },
];
const W = (p: Ex) => p.F * p.s * Math.cos((p.th * Math.PI) / 180);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "W",
    label: () => "Calculate the work done by the pulling force.",
    unit: "J",
    answer: W,
    hints: () => ["只有沿位移方向的分力做功。", "W = Fs cosθ，θ 是力与位移的夹角。", "单位 J = N m。"],
    solution: (p) => `W = ${p.F} × ${p.s} × cos${p.th}° = ${fm(W(p))} J。`,
    diagnose: (a, p) => (near(a, p.F * p.s) && p.th !== 0 ? "要乘 cosθ：只有水平分量做功。" : near(a, p.F * p.s * Math.sin((p.th * Math.PI) / 180)) ? "力和位移（水平）的夹角是 θ，用 cosθ。" : null),
  },
  {
    key: "P",
    label: (p) => `The crate is moved this distance in ${p.t} s. Calculate the average power.`,
    unit: "W",
    answer: (p) => W(p) / p.t,
    hints: () => ["功率是做功的快慢。", "P = W/t。", "用 (a) 的功。"],
    solution: (p) => `P = ${fm(W(p))} ÷ ${p.t} = ${fm(W(p) / p.t)} W。`,
  },
  {
    key: "Pm",
    label: (p) => `A motor lifts a ${p.m} kg load at a constant speed of ${p.v} m s⁻¹. Calculate the useful power output of the motor.`,
    unit: "W",
    answer: (p) => p.m * G * p.v,
    hints: () => ["匀速上升：拉力 = 重力 mg。", "P = Fv。", "P = mgv，g = 9.81。"],
    solution: (p) => `P = mgv = ${p.m} × 9.81 × ${p.v} = ${fm(p.m * G * p.v)} W。`,
    diagnose: (a, p) => (near(a, p.m * p.v) ? "力是重力 mg，不是质量。" : null),
  },
  {
    key: "eff",
    label: (p) => `The motor takes ${p.Pin} W of electrical power. Calculate its efficiency as a percentage.`,
    unit: "%",
    answer: (p) => ((p.m * G * p.v) / p.Pin) * 100,
    check: (a, w) => near(a, w, 0.02, 0.5),
    hints: () => ["efficiency = useful power output ÷ total power input。", "有用功率用 (c) 的结果。", "乘 100 变成百分数。"],
    solution: (p) => `efficiency = ${fm(p.m * G * p.v)} ÷ ${p.Pin} × 100% = ${fm(((p.m * G * p.v) / p.Pin) * 100)}%。`,
    diagnose: (a, p) => (near(a, (p.m * G * p.v) / p.Pin, 0.02, 0.01) ? "题目要百分数，乘以 100。" : null),
  },
];

export default function Ial1B2Lesson() {
  const sim = React.useRef<WorkHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1B.2 功与功率"
        en="Work and power"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1B Energy
            <br />
            Student Book 1 第 39–41 页
          </>
        }
        lede="斜向上拉箱子：拉力只有水平的那部分在做功。下面三根柱子告诉你拉力做的功、摩擦力做的功和动能的增加怎样对得上。"
      />
      <Band className="pt-0">
        <WorkSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Work done = energy transferred." />
        <ConceptCards
          items={[
            {
              title: "功",
              en: "work done",
              body: (
                <>
                  <Fx>ΔW = FΔs cosθ</Fx>
                  <p>力与位移垂直时不做功；力与运动方向相反时做负功（例如摩擦力）。</p>
                </>
              ),
            },
            {
              title: "功率",
              en: "power",
              body: (
                <>
                  <Fx>P = E/t = W/t</Fx>
                  <p>单位 W = J s⁻¹。</p>
                </>
              ),
            },
            {
              title: "匀速时的功率",
              en: "P = Fv",
              body: <p>以恒定速度 v 移动时，P = Fv。电动机匀速提升重物：P = mgv。</p>,
            },
            {
              title: "效率",
              en: "efficiency",
              body: (
                <>
                  <Fx>efficiency = useful power out / total power in</Fx>
                  <p>效率不可能超过 100%。</p>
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
              q: "Same pulling force, larger angle above the horizontal (frictionless floor). Work done over 5 m…",
              options: ["increases", "decreases", "stays the same", "becomes negative"],
              answer: 1,
              explain: "W = Fs cosθ，θ 越大 cosθ 越小，水平分力做的功越少。",
              verify: () => sim.current?.go({ mode: "pull", pull: { F: 40, th: 60, mu: 0 } }),
            },
            {
              q: "The pull is too small to move the crate. The work done on the crate is…",
              options: ["positive", "negative", "zero", "equal to F × 5 m"],
              answer: 2,
              explain: "没有位移就没有做功，不管你用了多大力气。",
              verify: () => sim.current?.go({ mode: "pull", pull: { F: 10, th: 0, mu: 0.4 } }),
            },
            {
              q: "A motor lifts the same load twice as fast. Its power output…",
              options: ["halves", "stays the same", "doubles", "quadruples"],
              answer: 2,
              explain: "P = mgv：同样的功用一半的时间完成，功率加倍。",
              verify: () => sim.current?.go({ mode: "lift", lift: { m: 20, v: 1 } }),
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
              A crate is pulled {p.s} m along a floor by a rope that pulls with a force of {p.F} N at {p.th}° above the horizontal.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                用与水平方向成 {p.th}° 的 {p.F} N 拉力把箱子沿地面拉动 {p.s} m。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1b-2" only={["1bc"]} title="1B Energy · 1C Momentum" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
