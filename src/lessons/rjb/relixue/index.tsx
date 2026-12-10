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
import { GasSim, type GasHandle } from "@/sims/gas/sim";

type Ex = { Q: number; Wout: number; p: number; dV: number; Q3: number; Q1: number; Q2: number };
const EX: Ex[] = [
  { Q: 500, Wout: 200, p: 1.0, dV: 2, Q3: 500, Q1: 1000, Q2: 700 },
  { Q: 800, Wout: 300, p: 2.0, dV: 1.5, Q3: 750, Q1: 2500, Q2: 1500 },
  { Q: 300, Wout: 450, p: 1.5, dV: 4, Q3: 1500, Q1: 800, Q2: 600 },
  { Q: 1200, Wout: 400, p: 0.8, dV: 5, Q3: 1000, Q1: 4000, Q2: 2600 },
];
const Wp = (p: Ex) => p.p * 1e5 * p.dV * 1e-3;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "dU",
    label: (p) => `气体吸收 ${p.Q} J 热量，同时对外做功 ${p.Wout} J，内能变化多少（增加为正）`,
    unit: "J",
    answer: (p) => p.Q - p.Wout,
    hints: () => ["热力学第一定律 ΔU = Q + W。", "W 是外界对气体做的功；气体对外做功时 W 为负。", "Q 吸热为正。"],
    solution: (p) => `ΔU = ${p.Q} + (−${p.Wout}) = ${fm(p.Q - p.Wout)} J${p.Q - p.Wout < 0 ? "，内能减少" : ""}。`,
    diagnose: (a, p) => (near(a, p.Q + p.Wout) ? "气体对外做功，W 取负值。" : null),
  },
  {
    key: "W",
    label: (p) => `另一过程中，气体在 ${p.p}×10⁵ Pa 的恒定压强下体积增大 ${p.dV} L，气体对外做功多少`,
    unit: "J",
    answer: Wp,
    hints: () => ["等压过程：W = pΔV。", "1 L = 10⁻³ m³。", "也就是 p–V 图下矩形的面积。"],
    solution: (p) => `W = ${p.p}×10⁵ × ${p.dV}×10⁻³ = ${fm(Wp(p))} J。`,
    diagnose: (a, p) => (near(a, Wp(p) * 1000) || near(a, Wp(p) / 1000) ? "注意单位：1 L = 10⁻³ m³。" : null),
  },
  {
    key: "dU2",
    label: (p) => `若这个等压过程中气体吸热 ${p.Q3} J，内能变化多少`,
    unit: "J",
    answer: (p) => p.Q3 - Wp(p),
    hints: () => ["ΔU = Q + W。", "气体对外做功，W = −pΔV。", "代入上一问的功。"],
    solution: (p) => `ΔU = ${p.Q3} − ${fm(Wp(p))} = ${fm(p.Q3 - Wp(p))} J。`,
  },
  {
    key: "eta",
    label: (p) => `某热机每个循环从高温热源吸热 ${p.Q1} J，向低温热源放热 ${p.Q2} J，求热机效率（百分数）`,
    unit: "%",
    answer: (p) => ((p.Q1 - p.Q2) / p.Q1) * 100,
    hints: () => ["对外做的功 W = Q₁ − Q₂。", "η = W/Q₁。", "热力学第二定律：η 不可能达到 100%。"],
    solution: (p) => `η = (${p.Q1} − ${p.Q2}) ÷ ${p.Q1} = ${fm(((p.Q1 - p.Q2) / p.Q1) * 100)}%。`,
    diagnose: (a, p) => (near(a, (p.Q2 / p.Q1) * 100) ? "这是放出热量的比例，效率是做功占吸热的比例。" : null),
  },
];

export default function RelixueLesson() {
  const sim = React.useRef<GasHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="热力学定律"
        where={
          <>
            人教版 选择性必修第三册 · 第三章
            <br />
            功、热和内能，热力学第一、第二定律
          </>
        }
        lede="选一种过程，拖动末态，看 p–V 图下的面积（做功）和右边三根柱子：吸热 Q、外界做功 W、内能变化 ΔU，永远满足 ΔU = Q + W。"
      />
      <Band className="pt-0">
        <GasSim ref={sim} modes={["process"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="能量守恒在热现象中的表述：ΔU = Q + W。" />
        <ConceptCards
          items={[
            {
              title: "热力学第一定律",
              body: (
                <>
                  <Fx>
                    Δ<i>U</i> = <i>Q</i> + <i>W</i>
                  </Fx>
                  <p>Q：吸热为正，放热为负。W：外界对气体做功为正，气体对外做功为负。</p>
                </>
              ),
            },
            {
              title: "四种过程",
              body: <p>等容：W = 0，ΔU = Q。等温：ΔU = 0，Q = −W。等压：W = −pΔV。绝热：Q = 0，ΔU = W（压缩升温、膨胀降温）。</p>,
            },
            {
              title: "热力学第二定律",
              body: <p>热量不能自发地从低温物体传到高温物体；不可能从单一热源吸热全部用来做功而不产生其他影响。第二类永动机不可能制成。</p>,
            },
            {
              title: "热机效率",
              body: (
                <>
                  <Fx>
                    <i>η</i> = <i>W</i>/<i>Q</i>
                    <sub>1</sub> = (<i>Q</i>
                    <sub>1</sub> − <i>Q</i>
                    <sub>2</sub>)/<i>Q</i>
                    <sub>1</sub>
                  </Fx>
                  <p>总小于 100%。熵增加原理：孤立系统的熵永不减小。</p>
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
              q: "气体绝热压缩（体积变小），温度？",
              options: ["升高", "降低", "不变", "先升后降"],
              answer: 0,
              explain: "Q = 0，外界对气体做正功，ΔU = W > 0，温度升高（打气筒发热）。",
              verify: () => sim.current?.go({ mode: "process", proc: "adiab", x2: 1 }),
            },
            {
              q: "理想气体等温膨胀，它？",
              options: ["放热", "吸热，且吸收的热量等于对外做的功", "内能增加", "不做功"],
              answer: 1,
              explain: "温度不变，内能不变，ΔU = 0，所以 Q = −W：对外做多少功就吸多少热。",
              verify: () => sim.current?.go({ mode: "process", proc: "iso", x2: 4 }),
            },
            {
              q: "体积不变，把气体加热，外界对气体做的功？",
              options: ["为正", "为负", "为零", "等于吸收的热量"],
              answer: 2,
              explain: "体积不变就没有做功，吸收的热量全部变成内能。",
              verify: () => sim.current?.go({ mode: "process", proc: "isochor", x2: 450 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：热力学第一定律与热机</h2>}
          stem={(p, i, n) => <p>第 {i + 1} 题（共 {n} 题）：一定质量的理想气体经历几个不同的过程。</p>}
        />
      </Band>

      <ChapterMap course={RJB} current="relixue" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
