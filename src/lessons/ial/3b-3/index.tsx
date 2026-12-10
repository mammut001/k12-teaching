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
import { RippleSim, type RippleHandle } from "@/sims/ripple/sim";

type Ex = { N: number; lam: number };
const EX: Ex[] = [
  { N: 300, lam: 600 },
  { N: 500, lam: 500 },
  { N: 600, lam: 650 },
  { N: 100, lam: 550 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const d = (p: Ex) => 1e-3 / p.N;
const ang = (p: Ex, n: number) => (Math.asin((n * p.lam * 1e-9) / d(p)) * 180) / Math.PI;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "d",
    label: () => "Calculate the slit spacing d in metres.",
    unit: "m",
    answer: d,
    check: rel,
    hints: () => ["每毫米 N 条缝，相邻缝的间距是 1/N mm。", "1 mm = 10⁻³ m。", "d = 10⁻³/N m。"],
    solution: (p) => `d = 1 × 10⁻³ ÷ ${p.N} = ${d(p).toExponential(3)} m。`,
    diagnose: (a, p) => (rel(a, 1 / p.N) ? "这是毫米，换成米：× 10⁻³。" : null),
  },
  {
    key: "t1",
    label: () => "Calculate the angle of the first-order maximum.",
    unit: "°",
    answer: (p) => ang(p, 1),
    check: (a, w) => near(a, w, 0.01, 0.2),
    hints: () => ["光栅方程 d sinθ = nλ。", "n = 1，λ 换成米（× 10⁻⁹）。", "θ = arcsin(λ/d)。"],
    solution: (p) => `sinθ = ${p.lam}×10⁻⁹ ÷ ${d(p).toExponential(3)} = ${fm((p.lam * 1e-9) / d(p))}，θ = ${fm(ang(p, 1))}°。`,
  },
  {
    key: "t2",
    label: () => "Calculate the angle of the second-order maximum.",
    unit: "°",
    answer: (p) => ang(p, 2),
    check: (a, w) => near(a, w, 0.01, 0.2),
    hints: () => ["n = 2。", "sinθ₂ = 2λ/d。", "注意：θ₂ 不是 θ₁ 的两倍。"],
    solution: (p) => `sinθ = 2 × ${p.lam}×10⁻⁹ ÷ ${d(p).toExponential(3)} = ${fm((2 * p.lam * 1e-9) / d(p))}，θ = ${fm(ang(p, 2))}°。`,
    diagnose: (a, p) => (near(a, 2 * ang(p, 1), 0.01, 0.2) ? "是 sinθ 加倍，不是 θ 加倍。" : null),
  },
  {
    key: "nmax",
    label: () => "Calculate the highest order of maximum that can be observed.",
    unit: "",
    answer: (p) => Math.floor(d(p) / (p.lam * 1e-9)),
    check: (a, w) => a === w,
    hints: () => ["θ 最大不超过 90°，sinθ ≤ 1。", "n ≤ d/λ。", "取整数部分（向下取整）。"],
    solution: (p) => `d/λ = ${fm(d(p) / (p.lam * 1e-9))}，所以最高 n = ${Math.floor(d(p) / (p.lam * 1e-9))}。`,
    diagnose: (a, p) => (a === Math.ceil(d(p) / (p.lam * 1e-9)) ? "要向下取整：sinθ 不能超过 1。" : null),
  },
];

export default function Ial3B3Lesson() {
  const sim = React.useRef<RippleHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3B.3 衍射"
        en="Diffraction"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3B The behaviour of waves
            <br />
            Student Book 1 第 108–110 页
          </>
        }
        lede="波穿过缝隙后会散开。缝宽和波长差不多时散得最厉害。很多条等间距的缝组成光栅，亮纹变得又细又亮。"
      />
      <Band className="pt-0">
        <RippleSim ref={sim} lang="ial" modes={["slit", "grating"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Diffraction is most noticeable when the gap is similar in size to the wavelength." />
        <ConceptCards
          items={[
            {
              title: "衍射",
              en: "diffraction",
              body: <p>波通过缝隙或绕过障碍物边缘时传播方向展开。波长、频率、速度都不变。</p>,
            },
            {
              title: "缝宽与波长",
              en: "gap ≈ λ",
              body: <p>缝宽远大于波长：几乎不散开。缝宽接近波长：明显衍射。声波波长约 1 m，所以能绕过门口；光波长约 500 nm，所以影子边缘清晰。</p>,
            },
            {
              title: "衍射光栅",
              en: "diffraction grating",
              body: (
                <>
                  <Fx>d sinθ = nλ</Fx>
                  <p>d 是相邻缝间距，n 是级数。缝越多，亮纹越细越亮，可以精确测波长。</p>
                </>
              ),
            },
            {
              title: "电子衍射",
              en: "electron diffraction",
              body: <p>电子穿过晶体薄膜也能产生衍射图样，说明电子具有波动性（3D 量子物理会详细讲）。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "The gap is made narrower, closer to the wavelength. The spreading of the waves…",
              options: ["increases", "decreases", "stays the same", "stops"],
              answer: 0,
              explain: "缝宽接近波长时衍射最明显，波穿过后几乎呈半圆形散开。",
              verify: () => sim.current?.go({ mode: "slit", c: { a: 0.06, lam: 0.07, view: "wave" } }),
            },
            {
              q: "Same gap, longer wavelength. The diffraction…",
              options: ["increases", "decreases", "stays the same", "disappears"],
              answer: 0,
              explain: "决定衍射程度的是 缝宽/波长 的比值，波长变长，比值变小，散得更开。",
              verify: () => sim.current?.go({ mode: "slit", c: { a: 0.2, lam: 0.14, view: "wave" } }),
            },
            {
              q: "Reducing the slit spacing d of a grating makes the first-order maximum…",
              options: ["move closer to the centre", "move further from the centre", "disappear", "stay put"],
              answer: 1,
              explain: "sinθ = λ/d，d 变小，θ 变大。看屏上的亮度曲线。",
              verify: () => sim.current?.go({ mode: "grating", c: { g: 0.06, lam: 0.05, view: "int" } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。很小的数可以写成 3.33e-6。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              Light of wavelength {p.lam} nm is shone normally onto a diffraction grating with {p.N} lines per mm.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                波长 {p.lam} nm 的光垂直照射每毫米 {p.N} 条刻线的光栅。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="3b-3" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
