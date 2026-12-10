"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { RippleSim, type RippleHandle } from "@/sims/ripple/sim";

type Ex = { f: number; r1: number; r2: number };
const EX: Ex[] = [
  { f: 680, r1: 3.0, r2: 3.75 },
  { f: 850, r1: 4.2, r2: 5.4 },
  { f: 1020, r1: 6.0, r2: 6.25 },
  { f: 425, r1: 2.0, r2: 3.0 },
];
const V = 340;
const lam = (p: Ex) => V / p.f;
const n = (p: Ex) => (p.r2 - p.r1) / lam(p);
const phase = (p: Ex) => {
  const x = (n(p) * 360) % 360;
  return Math.abs(x - 360) < 1e-6 ? 0 : x;
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lam",
    label: () => "Calculate the wavelength of the sound.",
    unit: "m",
    answer: lam,
    hints: () => ["v = fλ。", "λ = v/f。", "声速取 340 m s⁻¹。"],
    solution: (p) => `λ = 340 ÷ ${p.f} = ${fm(lam(p))} m。`,
  },
  {
    key: "pd",
    label: () => "Calculate the path difference at the listener.",
    unit: "m",
    answer: (p) => p.r2 - p.r1,
    hints: () => ["路程差 = 到两个声源的距离之差。", "Δ = r₂ − r₁。", "取正值。"],
    solution: (p) => `Δ = ${p.r2} − ${p.r1} = ${fm(p.r2 - p.r1)} m。`,
  },
  {
    key: "n",
    label: () => "Express the path difference as a number of wavelengths.",
    unit: "λ",
    answer: n,
    hints: () => ["路程差 ÷ 波长。", "整数 → 同相到达，加强；半整数 → 反相，减弱。", "用 (a)、(b) 的结果。"],
    solution: (p) => `${fm(p.r2 - p.r1)} ÷ ${fm(lam(p))} = ${fm(n(p))} λ：${Math.abs(n(p) - Math.round(n(p))) < 0.01 ? "整数倍，constructive，声音响。" : Math.abs(n(p) - Math.round(n(p))) > 0.49 ? "半整数倍，destructive，声音很轻。" : "介于两者之间。"}`,
  },
  {
    key: "ph",
    label: () => "Calculate the phase difference between the two waves arriving at the listener, in degrees (between 0 and 360).",
    unit: "°",
    answer: phase,
    check: (a, w) => {
      const x = ((a % 360) + 360) % 360;
      return Math.abs(x - w) <= 2 || Math.abs(x - w) >= 358;
    },
    hints: () => ["每差一个波长，相位差 360°。", "φ = (Δ/λ) × 360°。", "超过 360° 的部分减去 360° 的整数倍。"],
    solution: (p) => `φ = ${fm(n(p))} × 360° = ${fm(n(p) * 360)}°，即 ${fm(phase(p))}°。`,
  },
];

export default function Ial3B4Lesson() {
  const sim = React.useRef<RippleHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3B.4 干涉"
        en="Wave interference"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3B The behaviour of waves
            <br />
            Student Book 1 第 111–113 页
          </>
        }
        lede="两个相干波源发出的波在水面上叠加，出现稳定的加强带和减弱带。拖动 P 点，读出它到两个波源的路程差。"
      />
      <Band className="pt-0">
        <RippleSim ref={sim} lang="ial" modes={["two", "double"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Path difference decides whether two coherent waves arrive in phase or in antiphase." />
        <ConceptCards
          items={[
            {
              title: "相干波源",
              en: "coherence",
              body: <p>频率相同、相位差恒定的两个波源才能形成稳定的干涉图样。常用一个波源经两条缝分成两列。</p>,
            },
            {
              title: "路程差",
              en: "path difference",
              body: (
                <>
                  <Fx>Δ = nλ → constructive</Fx>
                  <Fx>Δ = (n + ½)λ → destructive</Fx>
                </>
              ),
            },
            {
              title: "相位差",
              en: "phase difference",
              body: (
                <>
                  <Fx>φ = 2πΔ / λ</Fx>
                  <p>同相波源时，相位差完全由路程差决定。</p>
                </>
              ),
            },
            {
              title: "双缝",
              en: "Young’s double slit",
              body: <p>缝间距越小或波长越长，亮纹之间越疏。这个实验是光具有波动性的有力证据。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "At a point where the path difference is 2λ, the waves from two in-phase sources…",
              options: ["cancel", "reinforce", "have a 90° phase difference", "have different frequencies"],
              answer: 1,
              explain: "整数个波长：同相到达，振幅相加。在强度视图里把 P 拖到亮带上，读路程差。",
              verify: () => sim.current?.go({ mode: "two", c: { view: "int" } }),
            },
            {
              q: "The two sources are moved further apart. The interference bands become…",
              options: ["further apart", "closer together", "unchanged", "invisible"],
              answer: 1,
              explain: "波源间距增大，路程差随位置变化更快，加强带、减弱带更密。",
              verify: () => sim.current?.go({ mode: "two", c: { d: 0.35, view: "int" } }),
            },
            {
              q: "In a double-slit experiment the wavelength is increased. The fringe spacing…",
              options: ["increases", "decreases", "stays the same", "becomes zero"],
              answer: 0,
              explain: "条纹间距 ∝ λ。颜色从蓝变红时，屏上的亮度峰分得更开。",
              verify: () => sim.current?.go({ mode: "double", c: { lam: 0.12, d: 0.2, view: "int" } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。声速 340 m s⁻¹。</p>
            </>
          }
          stem={(p, i, nn) => (
            <p>
              <b>
                Question {i + 1} of {nn}.
              </b>{" "}
              Two loudspeakers are connected to the same signal generator at {p.f} Hz, so they emit sound in phase. A listener is {p.r1} m from one speaker and {p.r2} m from the other.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                两个扬声器接同一信号发生器（{p.f} Hz，同相）。听者距两扬声器分别 {p.r1} m 和 {p.r2} m。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="3b-4" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
