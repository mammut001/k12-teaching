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
import { BoardSim, type BoardHandle } from "@/sims/board/sim";

type Ex = { I: number; t: number; I2: number };
const EX: Ex[] = [
  { I: 0.4, t: 120, I2: 0.15 },
  { I: 2.5, t: 60, I2: 1.1 },
  { I: 0.25, t: 300, I2: 0.08 },
  { I: 1.6, t: 45, I2: 0.9 },
];
const E = 1.6e-19;
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "Q",
    label: (p) => `Calculate the charge that flows through the cell in ${p.t} s.`,
    unit: "C",
    answer: (p) => p.I * p.t,
    hints: () => ["电流是单位时间内通过的电荷量。", "I = ΔQ/Δt，所以 ΔQ = IΔt。", "时间要用秒。"],
    solution: (p) => `ΔQ = IΔt = ${p.I} × ${p.t} = ${fm(p.I * p.t)} C。`,
    diagnose: (a, p) => (near(a, p.I / p.t) || near(a, p.t / p.I) ? "ΔQ = IΔt，是相乘。" : near(a, p.I * p.t / 60) ? "时间要用秒，不是分钟。" : null),
  },
  {
    key: "N",
    label: () => "Calculate the number of electrons that pass through the cell in this time.",
    unit: "",
    answer: (p) => (p.I * p.t) / E,
    check: rel,
    hints: () => ["每个电子带电量 e = 1.6 × 10⁻¹⁹ C。", "电子个数 = 总电荷量 ÷ 每个电子的电荷量。", "可以写成 4.8e20 或 4.8×10^20 这样的形式。"],
    solution: (p) => `N = ΔQ/e = ${fm(p.I * p.t)} ÷ 1.6×10⁻¹⁹ = ${((p.I * p.t) / E).toExponential(2)}。`,
    diagnose: (a, p) => (rel(a, p.I * p.t * E) ? "要除以 e，不是乘。" : null),
  },
  {
    key: "I1",
    label: (p) => `The current splits at a junction into two lamps. One lamp has a current of ${p.I2} A. Calculate the current in the other lamp.`,
    unit: "A",
    answer: (p) => p.I - p.I2,
    hints: () => ["Kirchhoff’s first law：流入节点的电流 = 流出节点的电流。", "电荷守恒：电荷不会在节点堆积。", "I = I₁ + I₂。"],
    solution: (p) => `I₁ = ${p.I} − ${p.I2} = ${fm(p.I - p.I2)} A。`,
    diagnose: (a, p) => (near(a, p.I + p.I2) ? "流入的总电流已经是 I，支路电流应该是 I − I₂。" : null),
  },
  {
    key: "T",
    label: () => "At the same current, how long does it take for 1000 C of charge to pass?",
    unit: "s",
    answer: (p) => 1000 / p.I,
    hints: () => ["还是 ΔQ = IΔt。", "Δt = ΔQ/I。", "代入 ΔQ = 1000 C。"],
    solution: (p) => `Δt = 1000 ÷ ${p.I} = ${fm(1000 / p.I)} s。`,
    diagnose: (a, p) => (near(a, 1000 * p.I) ? "Δt = ΔQ/I，是相除。" : null),
  },
];

export default function Ial4A1Lesson() {
  const sim = React.useRef<BoardHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4A.1 电流"
        en="Electric current"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4A Electrical quantities
            <br />
            Student Book 1 第 150–152 页
          </>
        }
        lede="电流就是电荷的流动。在下面的电路板上自己接线：电流表串在哪里，读数就是那里的电流。看看电流在分叉处怎样分开、汇合处怎样合起来。"
      />
      <Band className="pt-0">
        <BoardSim ref={sim} lang="ial" initial="parallel" />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="电荷守恒：流进一个点的电流，一定等于流出的电流。" />
        <ConceptCards
          items={[
            {
              title: "电流的定义",
              en: "current",
              body: (
                <>
                  <Fx>I = ΔQ / Δt</Fx>
                  <p>单位 A（ampere），1 A = 1 C s⁻¹。电荷量的单位 C（coulomb）。</p>
                </>
              ),
            },
            {
              title: "载流子",
              en: "charge carriers",
              body: <p>金属里是自由电子，电解液里是正负离子。电子带电 −e，e = 1.6 × 10⁻¹⁹ C；任何电荷量都是 e 的整数倍。</p>,
            },
            {
              title: "电流方向",
              en: "conventional current",
              body: <p>规定从电源正极流出、经外电路回到负极。电子实际的运动方向与之相反。电路板上的红点按规定方向流动。</p>,
            },
            {
              title: "Kirchhoff's first law",
              en: "conservation of charge",
              body: (
                <>
                  <Fx>ΣI_in = ΣI_out</Fx>
                  <p>串联电路电流处处相等；并联时干路电流等于各支路电流之和。</p>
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
              q: "Two identical lamps are in parallel. The ammeter next to the cell reads I. What does the ammeter in one branch read?",
              options: ["I", "I/2", "2I", "0"],
              answer: 1,
              explain: "两条支路相同，电流平分：每条 I/2，汇合后又是 I。对比两个电流表的读数。",
              verify: () => sim.current?.go({ preset: "parallel" }),
            },
            {
              q: "In a series circuit, the current after the lamps is … the current before them.",
              options: ["smaller than", "equal to", "larger than", "zero compared with"],
              answer: 1,
              explain: "灯泡把电能转化为光和热，但不会“用掉”电荷，电流处处相等。把电流表挪到别的位置也是同一个读数。",
              verify: () => sim.current?.go({ preset: "series", select: "v-1-5" }),
            },
            {
              q: "In the parallel circuit, open the switch in the top branch. The current in the other lamp…",
              options: ["increases", "decreases", "stays the same", "becomes zero"],
              answer: 2,
              explain: "另一条支路两端电压仍是电源电压，电流不变；干路电流变小了。",
              verify: () => sim.current?.go({ preset: "parallel", patch: { "h-1-3": { closed: false } } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。e = 1.6 × 10⁻¹⁹ C；很大的数可以写成 4.8e20 或 4.8×10^20。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A cell supplies a steady current of {p.I} A to a circuit.
              <span className="mt-2 block text-[15px] text-muted-foreground">电池给电路提供 {p.I} A 的稳定电流。</span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="4a-1" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
