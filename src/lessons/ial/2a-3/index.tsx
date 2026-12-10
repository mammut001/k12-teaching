"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm, sci } from "@/lib/utils";
import { FallSim, type FallHandle } from "@/sims/fall/sim";

type Ex = { r: number; rs: number; rf: number; vt: number; liq: string };
const EX: Ex[] = [
  { r: 1.0, rs: 7800, rf: 1260, vt: 0.0115, liq: "glycerol" },
  { r: 1.5, rs: 7800, rf: 960, vt: 0.05, liq: "castor oil" },
  { r: 2.0, rs: 2500, rf: 1260, vt: 0.0078, liq: "glycerol" },
  { r: 0.8, rs: 7800, rf: 1260, vt: 0.0082, liq: "glycerol" },
];
const g = 9.81;
const Vb = (p: Ex) => (4 / 3) * Math.PI * (p.r * 1e-3) ** 3;
const W = (p: Ex) => p.rs * Vb(p) * g,
  U = (p: Ex) => p.rf * Vb(p) * g;
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "W",
    label: () => "Calculate the weight of the ball.",
    unit: "N",
    answer: W,
    check: rel,
    hints: () => ["球的体积 V = 4/3 πr³，r 用米。", "W = ρ_ball V g。", "答案很小，可以写成 3.2e-4。"],
    solution: (p) => `V = ${sci(Vb(p), 3)} m³，W = ${p.rs} × ${sci(Vb(p), 3)} × 9.81 = ${sci(W(p), 3)} N。`,
    diagnose: (a, p) => (rel(a, W(p) * 1e9) || rel(a, W(p) * 1e6) ? "半径要换成米：1 mm = 10⁻³ m。" : null),
  },
  {
    key: "U",
    label: () => "Calculate the upthrust on the ball.",
    unit: "N",
    answer: U,
    check: rel,
    hints: () => ["浮力 = 排开液体的重力。", "U = ρ_liquid V g。", "V 和上一问相同。"],
    solution: (p) => `U = ${p.rf} × ${sci(Vb(p), 3)} × 9.81 = ${sci(U(p), 3)} N。`,
  },
  {
    key: "F",
    label: () => "The ball falls at its terminal velocity. Calculate the viscous drag on it.",
    unit: "N",
    answer: (p) => W(p) - U(p),
    check: rel,
    hints: () => ["收尾速度时加速度为零，受力平衡。", "W = U + F。", "F = W − U。"],
    solution: (p) => `F = ${sci(W(p), 3)} − ${sci(U(p), 3)} = ${sci(W(p) - U(p), 3)} N。`,
    diagnose: (a, p) => (rel(a, W(p)) ? "别忘了浮力也向上。" : null),
  },
  {
    key: "eta",
    label: (p) => `The terminal velocity is ${p.vt} m s⁻¹. Calculate the viscosity of the ${p.liq}.`,
    unit: "Pa s",
    answer: (p) => (W(p) - U(p)) / (6 * Math.PI * p.r * 1e-3 * p.vt),
    hints: () => ["Stokes’ law：F = 6πηrv。", "η = F/(6πrv)。", "r 用米。"],
    solution: (p) => `η = ${sci(W(p) - U(p), 3)} ÷ (6π × ${p.r}×10⁻³ × ${p.vt}) = ${fm((W(p) - U(p)) / (6 * Math.PI * p.r * 1e-3 * p.vt))} Pa s。`,
    diagnose: (a, p) => (near(a, ((W(p) - U(p)) / (6 * Math.PI * p.r * 1e-3 * p.vt)) * 1e-3) ? "半径用的是 mm，要换成 m。" : null),
  },
];

export default function Ial2A3Lesson() {
  const sim = React.useRef<FallHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2A.3 黏度"
        en="Viscosity"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2A Fluids
            <br />
            Student Book 1 第 65–66 页 · Core practical
          </>
        }
        lede="小钢球在甘油里下落，很快就以收尾速度匀速下降。用 A、B 两根橡皮圈之间的时间算出速度，再用斯托克斯定律求黏度。"
      />
      <Band className="pt-0">
        <FallSim ref={sim} modes={["stokes"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Viscosity describes how much a fluid resists flowing." />
        <ConceptCards
          items={[
            {
              title: "黏度",
              en: "viscosity η",
              body: <p>流体内部各层之间的“摩擦”。单位 Pa s。水约 0.001，甘油约 1.4（20 °C）。</p>,
            },
            {
              title: "斯托克斯定律",
              en: "Stokes’ law",
              body: (
                <>
                  <Fx>F = 6πηrv</Fx>
                  <p>只适用于小球、低速、层流的情况。</p>
                </>
              ),
            },
            {
              title: "温度",
              en: "temperature",
              body: <p>液体温度升高，黏度明显减小（糖浆加热后好倒）；气体则相反。实验时要记录温度。</p>,
            },
            {
              title: "落球法",
              en: "core practical",
              body: <p>第一根橡皮圈要离液面足够远，保证小球已达到收尾速度；测几次取平均。v = 距离/时间，再由 W = U + F 求 η。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "The glycerol is warmed from 20 °C to 35 °C. The terminal velocity of the ball…",
              options: ["increases", "decreases", "stays the same", "becomes zero"],
              answer: 0,
              explain: "温度升高黏度变小，阻力变小，收尾速度变大。",
              verify: () => sim.current?.go({ mode: "stokes", c: { T: 35, fluid: "glycerol", ball: "steel", r: 1.5 } }),
            },
            {
              q: "A ball with twice the radius (same material) has a terminal velocity…",
              options: ["the same", "twice as large", "four times as large", "half as large"],
              answer: 2,
              explain: "W − U ∝ r³，阻力 ∝ rv，所以 v ∝ r²：半径加倍，收尾速度变为 4 倍。",
              verify: () => sim.current?.go({ mode: "stokes", c: { T: 20, r: 3, ball: "steel" } }),
            },
            {
              q: "A glass ball (less dense than steel), same size, terminal velocity is…",
              options: ["larger", "smaller", "the same", "zero"],
              answer: 1,
              explain: "W − U 小了，平衡时需要的阻力小，所以速度小。",
              verify: () => sim.current?.go({ mode: "stokes", c: { T: 20, r: 1.5, ball: "glass" } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。g = 9.81 N kg⁻¹；很小的数可以写成 3.2e-4。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A ball of radius {p.r} mm and density {p.rs} kg m⁻³ falls through {p.liq} of density {p.rf} kg m⁻³.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                半径 {p.r} mm、密度 {p.rs} kg m⁻³ 的小球在密度 {p.rf} kg m⁻³ 的液体中下落。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2a-3" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
