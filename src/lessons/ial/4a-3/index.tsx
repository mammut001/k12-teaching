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
import { IVSim, type IVHandle } from "@/sims/iv/sim";

type Ex = { V1: number; I1: number; V2: number; I2: number; t: number };
const EX: Ex[] = [
  { V1: 1.0, I1: 0.1, V2: 6.0, I2: 0.3, t: 60 },
  { V1: 2.0, I1: 0.15, V2: 12, I2: 0.4, t: 30 },
  { V1: 0.5, I1: 0.08, V2: 3.0, I2: 0.2, t: 120 },
  { V1: 1.5, I1: 0.12, V2: 9.0, I2: 0.36, t: 45 },
];
const R1 = (p: Ex) => p.V1 / p.I1,
  R2 = (p: Ex) => p.V2 / p.I2;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "R1",
    label: (p) => `Calculate the resistance of the lamp when the p.d. is ${p.V1} V.`,
    unit: "Ω",
    answer: R1,
    hints: () => ["电阻的定义 R = V/I，对任何元件、任何一点都成立。", "用这一点的 V 和 I，不要用图线的斜率。", "代入 V₁、I₁。"],
    solution: (p) => `R = V/I = ${p.V1} ÷ ${p.I1} = ${fm(R1(p))} Ω。`,
    diagnose: (a, p) => (near(a, p.I1 / p.V1) ? "倒过来了：R = V/I。" : null),
  },
  {
    key: "R2",
    label: (p) => `Calculate the resistance of the lamp when the p.d. is ${p.V2} V.`,
    unit: "Ω",
    answer: R2,
    hints: () => ["同样用 R = V/I。", "代入 V₂、I₂。", "比较两个电阻：电压高时灯丝更热。"],
    solution: (p) => `R = ${p.V2} ÷ ${p.I2} = ${fm(R2(p))} Ω。`,
    diagnose: (a, p) => (near(a, (p.V2 - p.V1) / (p.I2 - p.I1)) ? "这是两点连线的斜率（ΔV/ΔI），不是这一点的电阻。R = V/I。" : null),
  },
  {
    key: "pct",
    label: () => "Calculate the percentage increase in resistance.",
    unit: "%",
    answer: (p) => ((R2(p) - R1(p)) / R1(p)) * 100,
    check: (a, w) => near(a, w, 0.02, 0.5),
    hints: () => ["百分比增加 = (新 − 旧)/旧 × 100%。", "“旧”是低电压时的电阻。", "用 (a)、(b) 的结果。"],
    solution: (p) => `(${fm(R2(p))} − ${fm(R1(p))}) ÷ ${fm(R1(p))} × 100% = ${fm(((R2(p) - R1(p)) / R1(p)) * 100)}%。`,
    diagnose: (a, p) => (near(a, ((R2(p) - R1(p)) / R2(p)) * 100, 0.02, 0.5) ? "分母要用原来的（较小的）电阻。" : null),
  },
  {
    key: "W",
    label: (p) => `Calculate the energy transferred by the lamp in ${p.t} s at ${p.V2} V.`,
    unit: "J",
    answer: (p) => p.V2 * p.I2 * p.t,
    hints: () => ["W = VIt。", "用高电压时的 V 和 I。", "时间用秒。"],
    solution: (p) => `W = ${p.V2} × ${p.I2} × ${p.t} = ${fm(p.V2 * p.I2 * p.t)} J。`,
  },
];

export default function Ial4A3Lesson() {
  const sim = React.useRef<IVHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4A.3 I–V 特性"
        en="Current and voltage relationships"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4A Electrical quantities
            <br />
            Student Book 1 第 156–158 页 · Core practical
          </>
        }
        lede="改变元件两端的电压，记下电流，画出 I–V 图。定值电阻是直线，灯丝是越来越平的曲线，二极管几乎只让电流朝一个方向走。"
      />
      <Band className="pt-0">
        <IVSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="某一点的电阻 = 这一点的 V/I（蓝色虚线的斜率倒数），不是曲线切线的斜率。" />
        <ConceptCards
          items={[
            {
              title: "欧姆定律",
              en: "Ohm’s law",
              body: (
                <>
                  <Fx>I ∝ V（温度不变）</Fx>
                  <p>欧姆导体的 I–V 图是过原点的直线，电阻 R = V/I 是常数。</p>
                </>
              ),
            },
            {
              title: "灯丝",
              en: "filament lamp",
              body: <p>电流越大，灯丝越热，金属离子振动越剧烈，电子更难通过：电阻变大，曲线越来越平。反接时对称。</p>,
            },
            {
              title: "二极管",
              en: "diode",
              body: <p>正向电压超过约 0.6 V 才明显导通；反向时电阻极大，几乎没有电流。常用来保护电路或整流。</p>,
            },
            {
              title: "实验电路",
              en: "core practical",
              body: <p>用分压电路（potential divider）可以把电压从 0 开始连续调节；电流表串联，电压表并联在元件两端。反接电源测负半轴。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "As the p.d. across a filament lamp increases, its resistance…",
              options: ["decreases", "stays constant", "increases", "becomes zero"],
              answer: 2,
              explain: "看右边 R = V/I 的读数：1 V 时约 10 Ω，6 V 时 20 Ω。灯丝温度升高，电阻变大。",
              verify: () => sim.current?.go({ part: "lamp", V: 6 }),
            },
            {
              q: "A diode has a reverse p.d. of 2 V across it. The current is…",
              options: ["large", "about the same as forward", "almost zero", "the same as a resistor"],
              answer: 2,
              explain: "反向时二极管的电阻极大，电流几乎为零。",
              verify: () => sim.current?.go({ part: "diode", V: -2 }),
            },
            {
              q: "Doubling the p.d. across a fixed resistor (at constant temperature) makes the current…",
              options: ["halve", "double", "quadruple", "stay the same"],
              answer: 1,
              explain: "欧姆导体 I ∝ V，图线是过原点的直线。",
              verify: () => sim.current?.go({ part: "resistor", V: 4 }),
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
              A student measures the current in a filament lamp. At {p.V1} V the current is {p.I1} A; at {p.V2} V the current is {p.I2} A.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                测小灯泡：{p.V1} V 时电流 {p.I1} A，{p.V2} V 时电流 {p.I2} A。
              </span>
            </p>
          )}
          onComplete={() => sim.current?.go({ part: "lamp", V: 6 })}
          completeLabel="Look at the lamp’s I–V curve"
        />
      </Band>

      <ChapterMap course={IAL} current="4a-3" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
