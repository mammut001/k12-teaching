"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { FluidSim, type FluidHandle } from "@/sims/fluid/sim";

type Ex = { A1: number; v1: number; A2: number; rho: number; Vt: number };
const EX: Ex[] = [
  { A1: 20, v1: 0.5, A2: 5, rho: 1000, Vt: 50 },
  { A1: 12, v1: 1.5, A2: 4, rho: 1000, Vt: 90 },
  { A1: 8, v1: 0.75, A2: 2, rho: 800, Vt: 24 },
  { A1: 50, v1: 0.2, A2: 10, rho: 1000, Vt: 200 },
];
const Q = (p: Ex) => p.A1 * 1e-4 * p.v1;
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "Q",
    label: () => "Calculate the volume of liquid flowing past a point each second, in m³ s⁻¹.",
    unit: "m³ s⁻¹",
    answer: Q,
    check: rel,
    hints: () => ["每秒流过的液体是一段长 v、截面积 A 的“圆柱”。", "Q = Av。", "面积换成 m²：1 cm² = 10⁻⁴ m²。"],
    solution: (p) => `Q = ${p.A1}×10⁻⁴ × ${p.v1} = ${Q(p).toExponential(2)} m³ s⁻¹。`,
    diagnose: (a, p) => (rel(a, p.A1 * p.v1) ? "面积要换成 m²。" : null),
  },
  {
    key: "m",
    label: () => "Calculate the mass flowing past each second.",
    unit: "kg s⁻¹",
    answer: (p) => p.rho * Q(p),
    hints: () => ["m = ρV。", "每秒的质量 = ρ × 每秒的体积。", "用 (a) 的结果。"],
    solution: (p) => `${p.rho} × ${Q(p).toExponential(2)} = ${fm(p.rho * Q(p))} kg s⁻¹。`,
  },
  {
    key: "v2",
    label: (p) => `The pipe narrows to ${p.A2} cm². Calculate the speed in the narrow part.`,
    unit: "m s⁻¹",
    answer: (p) => (p.A1 * p.v1) / p.A2,
    hints: () => ["液体不可压缩，每秒流过任何截面的体积相同。", "A₁v₁ = A₂v₂。", "面积变小，速度变大。"],
    solution: (p) => `v₂ = ${p.A1} × ${p.v1} ÷ ${p.A2} = ${fm((p.A1 * p.v1) / p.A2)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, (p.A2 * p.v1) / p.A1) ? "倒过来了：截面小的地方流得快。" : null),
  },
  {
    key: "t",
    label: (p) => `How long does it take to fill a ${p.Vt} litre tank?`,
    unit: "s",
    answer: (p) => (p.Vt * 1e-3) / Q(p),
    hints: () => ["1 litre = 10⁻³ m³。", "t = V/Q。", "流量处处相同，用哪个截面算都一样。"],
    solution: (p) => `t = ${p.Vt}×10⁻³ ÷ ${Q(p).toExponential(2)} = ${fm((p.Vt * 1e-3) / Q(p))} s。`,
  },
];

export default function Ial2A2Lesson() {
  const sim = React.useRef<FluidHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2A.2 流体运动"
        en="Fluid movement"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2A Fluids
            <br />
            Student Book 1 第 63–64 页
          </>
        }
        lede="慢慢流过的液体一层一层平滑地滑过物体（层流）；流速加快，物体后面开始出现旋涡（湍流），阻力突然变大。流线型的物体能把这个转变推迟。"
      />
      <Band className="pt-0">
        <FluidSim ref={sim} modes={["flow"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Laminar flow: no abrupt changes in speed or direction; turbulent flow: eddies and mixing." />
        <ConceptCards
          items={[
            {
              title: "层流",
              en: "laminar (streamline) flow",
              body: <p>流体分层平滑流动，各层之间不混合；流线互不相交，任何一点的速度不随时间变化。</p>,
            },
            {
              title: "湍流",
              en: "turbulent flow",
              body: <p>流速很大或物体形状突变时出现，流体中形成旋涡，速度方向和大小都在乱变，阻力显著增大。</p>,
            },
            {
              title: "阻力",
              en: "drag",
              body: <p>物体在流体中运动受到的阻力，随速度增大而增大；湍流时增长得更快。</p>,
            },
            {
              title: "流线型",
              en: "streamlining",
              body: <p>前圆后尖的形状让流体沿表面平滑流开，推迟湍流的出现：鱼、飞机、赛车。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "The flow speed past a sphere is increased a lot. The flow becomes…",
              options: ["more laminar", "turbulent, with eddies behind the sphere", "stationary", "unchanged"],
              answer: 1,
              explain: "速度超过一定值，球后方出现交替的旋涡。",
              verify: () => sim.current?.go({ speed: 3.2, shape: "ball" }),
            },
            {
              q: "At the same high speed, a streamlined shape gives…",
              options: ["more turbulence", "laminar flow and less drag", "no flow", "the same as the sphere"],
              answer: 1,
              explain: "流线型推迟了湍流：同样的速度下仍是层流。",
              verify: () => sim.current?.go({ speed: 3.2, shape: "foil" }),
            },
            {
              q: "In laminar flow, two streamlines…",
              options: ["cross each other", "never cross", "join together", "spin"],
              answer: 1,
              explain: "流线表示流体运动的路径，层流中它们互不相交。",
              verify: () => sim.current?.go({ speed: 1, shape: "ball" }),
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
              <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">拓展练习：流量与连续性</h2>
              <p className="mt-2 text-muted-foreground">本节考纲以定性为主；这组计算帮助理解“流动”。题目用英文，提示用中文。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              Liquid of density {p.rho} kg m⁻³ flows with laminar flow at {p.v1} m s⁻¹ through a pipe of cross-sectional area {p.A1} cm².
              <span className="mt-2 block text-[15px] text-muted-foreground">
                密度 {p.rho} kg m⁻³ 的液体以 {p.v1} m s⁻¹ 流过截面积 {p.A1} cm² 的管道。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2a-2" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
