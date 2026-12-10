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

type Ex = { f: number; lam: number; d: number; what: string };
const EX: Ex[] = [
  { f: 5, lam: 0.4, d: 12, what: "A wave on a rope" },
  { f: 440, lam: 0.78, d: 100, what: "A sound wave in air" },
  { f: 50, lam: 3, d: 600, what: "A wave on a long spring" },
  { f: 2, lam: 1.5, d: 9, what: "A water wave" },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "Calculate the wave speed.",
    unit: "m s⁻¹",
    answer: (p) => p.f * p.lam,
    hints: () => ["一个周期内，波前进一个波长。", "v = fλ。", "λ 用米。"],
    solution: (p) => `v = fλ = ${p.f} × ${p.lam} = ${fm(p.f * p.lam)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, p.f / p.lam) || near(a, p.lam / p.f) ? "v = fλ，是相乘。" : null),
  },
  {
    key: "T",
    label: () => "Calculate the period of the wave.",
    unit: "s",
    answer: (p) => 1 / p.f,
    check: rel,
    hints: () => ["周期是完成一次全振动的时间。", "T = 1/f。", "很小的数可以写成 2.3e-3。"],
    solution: (p) => `T = 1/${p.f} = ${(1 / p.f).toPrecision(3)} s。`,
  },
  {
    key: "t",
    label: (p) => `Calculate the time for the wave to travel ${p.d} m.`,
    unit: "s",
    answer: (p) => p.d / (p.f * p.lam),
    check: rel,
    hints: () => ["波以恒定速度传播。", "t = 距离/速度。", "用 (a) 的速度。"],
    solution: (p) => `t = ${p.d} ÷ ${fm(p.f * p.lam)} = ${(p.d / (p.f * p.lam)).toPrecision(3)} s。`,
  },
  {
    key: "l2",
    label: () => "The frequency of the source is doubled. The wave speed is unchanged. Calculate the new wavelength.",
    unit: "m",
    answer: (p) => p.lam / 2,
    hints: () => ["波速由介质决定，介质不变，速度不变。", "λ = v/f。", "f 加倍，λ 减半。"],
    solution: (p) => `λ = v/(2f) = ${p.lam} ÷ 2 = ${fm(p.lam / 2)} m。`,
    diagnose: (a, p) => (near(a, p.lam * 2) ? "f 加倍，v 不变，λ = v/f 应该变小。" : null),
  },
];

export default function Ial3ALesson() {
  const sim = React.useRef<WaveHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3A 波的基础与类型"
        en="Wave basics · Wave types"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3A Basic waves
            <br />
            Student Book 1 第 90–95 页
          </>
        }
        lede="波把能量从一处带到另一处，但介质本身不跟着走。切换横波和纵波，盯住红色的质点 P：它只在原地附近振动。"
      />
      <Band className="pt-0">
        <WaveSim ref={sim} lang="ial" modes={["travel"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Waves transfer energy without transferring matter." />
        <ConceptCards
          items={[
            {
              title: "描述一列波",
              en: "amplitude, wavelength, frequency",
              body: <p>振幅 A：离开平衡位置的最大位移。波长 λ：相邻两个同相点的距离。频率 f：每秒通过的完整波数。周期 T = 1/f。</p>,
            },
            {
              title: "波动方程",
              en: "the wave equation",
              body: (
                <>
                  <Fx>v = fλ</Fx>
                  <p>频率由波源决定，速度由介质决定。</p>
                </>
              ),
            },
            {
              title: "横波",
              en: "transverse",
              body: <p>质点振动方向垂直于传播方向：绳波、水面波、所有电磁波。可以发生偏振。</p>,
            },
            {
              title: "纵波",
              en: "longitudinal",
              body: <p>质点沿传播方向前后振动，形成密部（compression）和疏部（rarefaction）：声波、地震 P 波。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "In a longitudinal wave, the particles oscillate…",
              options: ["perpendicular to the direction of travel", "parallel to the direction of travel", "in circles", "not at all"],
              answer: 1,
              explain: "看纵波视图：质点左右（沿传播方向）振动，形成密部和疏部向前移动。",
              verify: () => sim.current?.go({ mode: "travel", c: { lng: true, lam: 2, f: 0.5 } }),
            },
            {
              q: "The frequency is doubled in the same medium. The wavelength…",
              options: ["doubles", "halves", "stays the same", "quadruples"],
              answer: 1,
              explain: "v 不变，λ = v/f 减半。把频率从 0.5 Hz 调到 1 Hz、波长调到一半时波速读数不变。",
              verify: () => sim.current?.go({ mode: "travel", c: { lng: false, lam: 1, f: 1 } }),
            },
            {
              q: "A particle at the crest of a transverse wave has a velocity of…",
              options: ["maximum, upwards", "zero", "maximum, downwards", "the wave speed"],
              answer: 1,
              explain: "在波峰处质点到了最大位移，正要掉头，速度为零（振动图的最高点处切线水平）。暂停时把 P 移到波峰看看。",
              verify: () => sim.current?.go({ mode: "travel", c: { lng: false, lam: 2, f: 0.5, xP: 1.5 } }),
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
              {p.what} has a frequency of {p.f} Hz and a wavelength of {p.lam} m.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                一列波，频率 {p.f} Hz，波长 {p.lam} m。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="3a" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
