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

type Ex = { L: number; v: number; n: number; what: string };
const EX: Ex[] = [
  { L: 0.65, v: 286, n: 3, what: "A guitar string" },
  { L: 1.2, v: 48, n: 4, what: "A stretched rubber cord" },
  { L: 0.8, v: 120, n: 2, what: "A wire on a sonometer" },
  { L: 2.0, v: 30, n: 5, what: "A rope fixed at both ends" },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lam",
    label: () => "Calculate the wavelength of the fundamental (first harmonic).",
    unit: "m",
    answer: (p) => 2 * p.L,
    hints: () => ["基频时整根弦只有一个“波腹”，两端是波节。", "一个 loop 是半个波长。", "λ₁ = 2L。"],
    solution: (p) => `λ₁ = 2L = 2 × ${p.L} = ${fm(2 * p.L)} m。`,
    diagnose: (a, p) => (near(a, p.L) ? "一个 loop 只有半个波长：λ = 2L。" : null),
  },
  {
    key: "f1",
    label: () => "Calculate the fundamental frequency.",
    unit: "Hz",
    answer: (p) => p.v / (2 * p.L),
    hints: () => ["v = fλ。", "f₁ = v/λ₁ = v/2L。", "波速由弦的张力和单位长度质量决定。"],
    solution: (p) => `f₁ = ${p.v} ÷ ${fm(2 * p.L)} = ${fm(p.v / (2 * p.L))} Hz。`,
    diagnose: (a, p) => (near(a, p.v / p.L) ? "λ₁ 是 2L，所以 f₁ = v/2L。" : null),
  },
  {
    key: "fn",
    label: (p) => `Calculate the frequency of the harmonic with ${p.n} loops.`,
    unit: "Hz",
    answer: (p) => (p.n * p.v) / (2 * p.L),
    hints: () => ["n 个 loop：L = n × λ/2。", "λₙ = 2L/n。", "fₙ = n f₁。"],
    solution: (p) => `f = ${p.n} × ${fm(p.v / (2 * p.L))} = ${fm((p.n * p.v) / (2 * p.L))} Hz。`,
  },
  {
    key: "dn",
    label: () => "For this harmonic, calculate the distance between adjacent nodes.",
    unit: "m",
    answer: (p) => p.L / p.n,
    hints: () => ["相邻波节间距是半个波长。", "λₙ = 2L/n。", "间距 = λₙ/2 = L/n。"],
    solution: (p) => `间距 = L/n = ${p.L} ÷ ${p.n} = ${fm(p.L / p.n)} m。`,
    diagnose: (a, p) => (near(a, (2 * p.L) / p.n) ? "这是一个波长，相邻波节相隔半个波长。" : null),
  },
];

export default function Ial3B2Lesson() {
  const sim = React.useRef<WaveHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3B.2 驻波"
        en="Stationary waves"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3B The behaviour of waves
            <br />
            Student Book 1 第 105–107 页
          </>
        }
        lede="两列反向传播的相同波叠加，形成不再前进的驻波：波节永远不动，波腹振动最大。选不同的 n，弦上就有几个“loop”。"
      />
      <Band className="pt-0">
        <WaveSim ref={sim} lang="ial" modes={["standing"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="A stationary wave stores energy rather than transferring it." />
        <ConceptCards
          items={[
            {
              title: "形成",
              en: "formation",
              body: <p>一列波在固定端反射，与入射波叠加；两列波频率、振幅相同，方向相反。打开“加上两列反向行波”看它们怎样合成。</p>,
            },
            {
              title: "波节与波腹",
              en: "nodes and antinodes",
              body: <p>波节（N）振幅为零，波腹（A）振幅最大。相邻波节（或波腹）相隔 λ/2。</p>,
            },
            {
              title: "弦上的谐波",
              en: "harmonics",
              body: (
                <>
                  <Fx>L = nλ/2，fₙ = nv/2L</Fx>
                  <p>两端固定的弦，两端都是波节。</p>
                </>
              ),
            },
            {
              title: "相位",
              en: "phase",
              body: <p>同一个 loop 里的所有点同相振动；相邻 loop 的点反相。行波中不同位置的相位则连续变化。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "The distance between two adjacent nodes is…",
              options: ["λ", "λ/2", "λ/4", "2λ"],
              answer: 1,
              explain: "每个 loop 是半个波长。",
              verify: () => sim.current?.go({ mode: "standing", c: { n: 3, comp: false } }),
            },
            {
              q: "Two points in the same loop oscillate…",
              options: ["in phase", "in antiphase", "90° out of phase", "with the same amplitude"],
              answer: 0,
              explain: "同一个 loop 内同时向上、同时向下，只是振幅不同。",
              verify: () => sim.current?.go({ mode: "standing", c: { n: 2, comp: false } }),
            },
            {
              q: "Going from 2 loops to 4 loops on the same string, the frequency…",
              options: ["halves", "stays the same", "doubles", "quadruples"],
              answer: 2,
              explain: "fₙ = n f₁，n 从 2 到 4，频率加倍。",
              verify: () => sim.current?.go({ mode: "standing", c: { n: 4, comp: true } }),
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
              {p.what} of length {p.L} m is fixed at both ends. The speed of waves on it is {p.v} m s⁻¹.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                长 {p.L} m、两端固定的弦，波速 {p.v} m s⁻¹。
              </span>
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "standing", c: { n: p.n } })}
          completeLabel="Show this harmonic"
        />
      </Band>

      <ChapterMap course={IAL} current="3b-2" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
