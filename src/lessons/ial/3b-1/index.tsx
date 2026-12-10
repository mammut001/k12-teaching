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
import { WaveSim, type WaveHandle } from "@/sims/wave/sim";

type Ex = { lam: number; dx: number; A1: number; A2: number };
const EX: Ex[] = [
  { lam: 0.8, dx: 0.2, A1: 3, A2: 2 },
  { lam: 1.2, dx: 0.4, A1: 4, A2: 4 },
  { lam: 0.5, dx: 0.25, A1: 5, A2: 2 },
  { lam: 2.0, dx: 1.5, A1: 2.5, A2: 1.5 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "deg",
    label: (p) => `Two points on the wave are ${p.dx} m apart along the direction of travel. Calculate their phase difference in degrees.`,
    unit: "°",
    answer: (p) => (360 * p.dx) / p.lam,
    check: (a, w) => near(a, w, 0.01, 1),
    hints: () => ["相隔一个波长，相位差 360°。", "相位差 = (Δx/λ) × 360°。", "代入距离和波长。"],
    solution: (p) => `φ = ${p.dx}/${p.lam} × 360° = ${fm((360 * p.dx) / p.lam)}°。`,
    diagnose: (a, p) => (near(a, (360 * p.lam) / p.dx, 0.01, 1) ? "倒过来了：Δx/λ。" : null),
  },
  {
    key: "rad",
    label: () => "Give this phase difference in radians.",
    unit: "rad",
    answer: (p) => (2 * Math.PI * p.dx) / p.lam,
    hints: () => ["360° = 2π rad。", "φ(rad) = 2π Δx/λ。", "或者把 (a) 的度数乘以 π/180。"],
    solution: (p) => `φ = 2π × ${p.dx}/${p.lam} = ${fm((2 * Math.PI * p.dx) / p.lam)} rad。`,
  },
  {
    key: "inph",
    label: (p) => `Two waves of amplitudes ${p.A1} cm and ${p.A2} cm meet in phase. Calculate the amplitude of the resultant.`,
    unit: "cm",
    answer: (p) => p.A1 + p.A2,
    hints: () => ["叠加原理：合位移 = 各位移之和。", "同相：波峰与波峰相遇。", "合振幅 = A₁ + A₂。"],
    solution: (p) => `A = ${p.A1} + ${p.A2} = ${fm(p.A1 + p.A2)} cm（constructive interference）。`,
  },
  {
    key: "anti",
    label: () => "The same two waves meet in antiphase. Calculate the amplitude of the resultant.",
    unit: "cm",
    answer: (p) => Math.abs(p.A1 - p.A2),
    hints: () => ["反相：一列的波峰遇到另一列的波谷。", "位移方向相反，相减。", "合振幅 = |A₁ − A₂|。"],
    solution: (p) => `A = |${p.A1} − ${p.A2}| = ${fm(Math.abs(p.A1 - p.A2))} cm（destructive interference）。`,
  },
];

export default function Ial3B1Lesson() {
  const sim = React.useRef<WaveHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3B.1 相位与叠加"
        en="Wave phase and superposition"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3B The behaviour of waves
            <br />
            Student Book 1 第 102–104 页
          </>
        }
        lede="两列波相遇时位移直接相加。拖动相位差，看合成波（实线）在 0° 时最大、180° 时最小。"
      />
      <Band className="pt-0">
        <WaveSim ref={sim} lang="ial" modes={["phase", "pulses"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Principle of superposition: the resultant displacement is the sum of the individual displacements." />
        <ConceptCards
          items={[
            {
              title: "相位",
              en: "phase",
              body: <p>描述一个点处于振动周期中的哪个阶段。同相（in phase）：同时到达波峰；反相（antiphase）：一个波峰时另一个波谷。</p>,
            },
            {
              title: "相位差",
              en: "phase difference",
              body: (
                <>
                  <Fx>φ = 2π Δx / λ</Fx>
                  <p>相隔 λ 的两点同相；相隔 λ/2 的两点反相。用度或弧度表示。</p>
                </>
              ),
            },
            {
              title: "叠加原理",
              en: "superposition",
              body: <p>两列波相遇处的位移等于各自位移的矢量和；相遇之后各自继续传播，互不改变。</p>,
            },
            {
              title: "加强与减弱",
              en: "constructive / destructive",
              body: <p>同相叠加：振幅相加。反相叠加：振幅相减，振幅相等时完全抵消。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Two waves of equal amplitude meet with a phase difference of 180°. The resultant amplitude is…",
              options: ["double", "the same", "zero", "half"],
              answer: 2,
              explain: "反相、振幅相等：处处相互抵消，实线变成一条直线。",
              verify: () => sim.current?.go({ mode: "phase", c: { ph: 180, A: 0.2, A2: 0.2 } }),
            },
            {
              q: "A phase difference of 360° is the same as…",
              options: ["180°", "90°", "0° (in phase)", "antiphase"],
              answer: 2,
              explain: "错开整整一个波长，又同相了。",
              verify: () => sim.current?.go({ mode: "phase", c: { ph: 360, A: 0.2, A2: 0.2 } }),
            },
            {
              q: "An upward pulse meets an equal downward pulse. At the moment they overlap exactly, the rope is…",
              options: ["twice as high", "flat", "broken", "still showing both pulses"],
              answer: 1,
              explain: "位移相加为零，绳子那一瞬间是平的；之后两个脉冲继续前进，各自不变。",
              verify: () => sim.current?.go({ mode: "pulses", c: { A: 0.2, A2: -0.2 } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A progressive wave has a wavelength of {p.lam} m.
              <span className="mt-2 block text-[15px] text-muted-foreground">一列行波，波长 {p.lam} m。</span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="3b-1" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
