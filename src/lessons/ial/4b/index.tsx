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
import { CircuitSim, type CircuitHandle } from "@/sims/circuit/sim";

type Ex = { E: number; r: number; R1: number; R2: number };
const EX: Ex[] = [
  { E: 6, r: 1, R1: 6, R2: 3 },
  { E: 12, r: 0.5, R1: 10, R2: 15 },
  { E: 9, r: 2, R1: 8, R2: 8 },
  { E: 4.5, r: 0.5, R1: 4, R2: 12 },
];
const ans = (p: Ex) => {
  const Rp = (p.R1 * p.R2) / (p.R1 + p.R2);
  const I = p.E / (Rp + p.r);
  const V = I * Rp;
  return { Rp, I, V, I1: V / p.R1 };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "Rp",
    label: () => "Calculate the combined resistance of the two resistors.",
    unit: "Ω",
    answer: (p) => ans(p).Rp,
    hints: () => ["两个电阻并联。", "1/R = 1/R₁ + 1/R₂。", "两个电阻并联时也可以用 R₁R₂/(R₁ + R₂)。"],
    solution: (p) => `R = ${p.R1} × ${p.R2} ÷ (${p.R1} + ${p.R2}) = ${fm(ans(p).Rp)} Ω。`,
    diagnose: (a, p) => (near(a, p.R1 + p.R2) ? "这是串联的算法。并联：1/R = 1/R₁ + 1/R₂。" : near(a, 1 / ans(p).Rp) ? "算出的是 1/R，还要取倒数。" : null),
  },
  {
    key: "I",
    label: () => "Calculate the current in the battery.",
    unit: "A",
    answer: (p) => ans(p).I,
    hints: () => ["ε = I(R + r)。", "R 是外电路总电阻，即 (a) 的结果。", "I = ε/(R + r)。"],
    solution: (p) => `I = ${p.E} ÷ (${fm(ans(p).Rp)} + ${p.r}) = ${fm(ans(p).I)} A。`,
    diagnose: (a, p) => (near(a, p.E / ans(p).Rp) ? "漏了内阻：I = ε/(R + r)。" : null),
  },
  {
    key: "V",
    label: () => "Calculate the terminal potential difference of the battery.",
    unit: "V",
    answer: (p) => ans(p).V,
    hints: () => ["端电压 V = ε − Ir。", "Ir 叫 lost volts（内阻上损失的电压）。", "也等于 IR（外电路电阻 × 电流）。"],
    solution: (p) => `V = ε − Ir = ${p.E} − ${fm(ans(p).I)} × ${p.r} = ${fm(ans(p).V)} V。`,
    diagnose: (a, p) => (near(a, p.E) ? "有电流时端电压小于电动势：V = ε − Ir。" : near(a, ans(p).I * p.r) ? "这是 lost volts。端电压 = ε − Ir。" : null),
  },
  {
    key: "I1",
    label: (p) => `Calculate the current in the ${p.R1} Ω resistor.`,
    unit: "A",
    answer: (p) => ans(p).I1,
    hints: () => ["并联的两个电阻两端电压相同，都等于端电压。", "I₁ = V/R₁。", "检查：I₁ + I₂ 应等于 (b)。"],
    solution: (p) => `I₁ = ${fm(ans(p).V)} ÷ ${p.R1} = ${fm(ans(p).I1)} A。`,
    diagnose: (a, p) => (near(a, p.E / p.R1) ? "并联电阻两端的电压是端电压，不是电动势。" : near(a, ans(p).I) ? "这是总电流，要分到这一条支路。" : null),
  },
];

export default function Ial4BLesson() {
  const board = React.useRef<BoardHandle>(null);
  const sim = React.useRef<CircuitHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4B 完整电路"
        en="Complete electrical circuits"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4B
            <br />
            Student Book 1 第 172–189 页 · 串并联、电路规律、分压、e.m.f. 与内阻、功率
          </>
        }
        lede="自己接电路：选元件点到格线上，选导线可以拖动连线。先从示例电路开始，换一换元件、加一块电表，看读数怎样变。"
      />
      <Band className="pt-0">
        <BoardSim ref={board} lang="ial" initial="emf" />
      </Band>

      <Band ruled>
        <BandTitle title="分压电路与电源内阻" sub="同一套电路规律，换成可以连续调节的电阻来看。" />
        <div className="mt-5">
          <CircuitSim ref={sim} lang="ial" modes={["series", "parallel", "divider", "emf"]} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="五个要点" sub="Kirchhoff 两条定律：电荷守恒（节点电流）、能量守恒（回路电压）。" />
        <ConceptCards
          items={[
            {
              title: "串联与并联",
              en: "4B.1",
              body: (
                <>
                  <Fx>R = R₁ + R₂</Fx>
                  <Fx>1/R = 1/R₁ + 1/R₂</Fx>
                </>
              ),
            },
            {
              title: "电路规律",
              en: "4B.2 Kirchhoff’s laws",
              body: <p>节点：流入 = 流出。任一闭合回路：电动势之和 = 各电阻上电压降之和（ΣE = ΣIR）。</p>,
            },
            {
              title: "分压器",
              en: "4B.3 potential divider",
              body: (
                <>
                  <Fx>V_out = V_in × R₂/(R₁ + R₂)</Fx>
                  <p>可配合热敏、光敏电阻做传感器。</p>
                </>
              ),
            },
            {
              title: "电动势与内阻",
              en: "4B.4 e.m.f.",
              body: (
                <>
                  <Fx>ε = I(R + r)，V = ε − Ir</Fx>
                  <p>V–I 图：截距 = ε，斜率 = −r。</p>
                </>
              ),
            },
            {
              title: "电路中的功率",
              en: "4B.5 power",
              body: <p>外电阻得到的功率 I²R 在 R = r 时最大，此时效率只有 50%。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "The switch is opened so no current flows. The voltmeter across the cell reads…",
              options: ["zero", "the e.m.f.", "less than the e.m.f.", "more than the e.m.f."],
              answer: 1,
              explain: "没有电流就没有 lost volts（Ir = 0），端电压等于电动势 6 V。闭合后读数降到 5 V。",
              verify: () => board.current?.go({ preset: "emf", patch: { "h-3-4": { closed: false } }, select: "h-3-2" }),
            },
            {
              q: "In the e.m.f. circuit, the external resistance is reduced. The terminal p.d. …",
              options: ["increases", "decreases", "stays equal to ε", "becomes negative"],
              answer: 1,
              explain: "电流变大，内阻上的 Ir 变大，端电压 ε − Ir 变小。看 V–I 图上的点往右下滑。",
              verify: () => sim.current?.go({ mode: "emf", c: { E: 6, r: 2, R: 2 } }),
            },
            {
              q: "A potential divider has an LDR as the lower component. The room gets brighter. V_out across the LDR…",
              options: ["increases", "decreases", "stays the same", "equals V_in"],
              answer: 1,
              explain: "光照增强，LDR 电阻变小，分到的电压变小。",
              verify: () => sim.current?.go({ mode: "divider", c: { sensor: "ldr", light: 1, R1: 10000 } }),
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
              A battery of e.m.f. {p.E} V and internal resistance {p.r} Ω is connected to a {p.R1} Ω resistor and a {p.R2} Ω resistor in parallel.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                电动势 {p.E} V、内阻 {p.r} Ω 的电池，外接 {p.R1} Ω 与 {p.R2} Ω 两个电阻并联。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="4b" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
