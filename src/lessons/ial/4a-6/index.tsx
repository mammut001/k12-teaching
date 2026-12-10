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
import { CircuitSim, type CircuitHandle } from "@/sims/circuit/sim";

/** Resistances in kΩ. */
type Ex = { Vin: number; R1: number; Rc: number; Rh: number; X: number };
const EX: Ex[] = [
  { Vin: 6, R1: 4.7, Rc: 15, Rh: 2.0, X: 4.0 },
  { Vin: 9, R1: 10, Rc: 22, Rh: 3.3, X: 6.0 },
  { Vin: 5, R1: 2.2, Rc: 10, Rh: 1.5, X: 3.0 },
  { Vin: 12, R1: 6.8, Rc: 30, Rh: 4.0, X: 9.0 },
];
const out = (p: Ex, Rt: number) => (p.Vin * Rt) / (p.R1 + Rt);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c",
    label: (p) => `Calculate V_out when the thermistor is cold (${p.Rc} kΩ).`,
    unit: "V",
    answer: (p) => out(p, p.Rc),
    hints: () => ["串联分压：电压按电阻成正比分配。", "V_out = V_in × R_th/(R₁ + R_th)。", "kΩ 和 kΩ 相除，单位可以不换。"],
    solution: (p) => `V_out = ${p.Vin} × ${p.Rc} ÷ (${p.R1} + ${p.Rc}) = ${fm(out(p, p.Rc))} V。`,
    diagnose: (a, p) => (near(a, p.Vin - out(p, p.Rc)) ? "这是定值电阻两端的电压。输出接在热敏电阻两端。" : null),
  },
  {
    key: "h",
    label: (p) => `Calculate V_out when the thermistor is hot (${p.Rh} kΩ).`,
    unit: "V",
    answer: (p) => out(p, p.Rh),
    hints: () => ["温度升高，NTC 热敏电阻的电阻变小。", "同样用分压公式。", "电阻小了，分到的电压也少了。"],
    solution: (p) => `V_out = ${p.Vin} × ${p.Rh} ÷ (${p.R1} + ${p.Rh}) = ${fm(out(p, p.Rh))} V。`,
    diagnose: (a, p) => (near(a, p.Vin - out(p, p.Rh)) ? "这是定值电阻两端的电压。输出接在热敏电阻两端。" : null),
  },
  {
    key: "I",
    label: () => "Calculate the current in the circuit when the thermistor is hot, in mA.",
    unit: "mA",
    answer: (p) => p.Vin / (p.R1 + p.Rh),
    hints: () => ["I = V_in/(R₁ + R_th)。", "电阻用 kΩ 时，V ÷ kΩ 得到的就是 mA。", "代入热的时候的电阻。"],
    solution: (p) => `I = ${p.Vin} ÷ (${p.R1} + ${p.Rh}) kΩ = ${fm(p.Vin / (p.R1 + p.Rh))} mA。`,
    diagnose: (a, p) => (near(a, p.Vin / (p.R1 + p.Rh) / 1000) ? "这是 A，题目要 mA。" : null),
  },
  {
    key: "R",
    label: (p) => `What value of fixed resistor would make V_out = ${p.X} V when the thermistor is cold? Give your answer in kΩ.`,
    unit: "kΩ",
    answer: (p) => (p.Rc * (p.Vin - p.X)) / p.X,
    hints: () => ["定值电阻两端电压 = V_in − V_out。", "串联电流相同，电压比 = 电阻比：R₁/R_th = (V_in − V_out)/V_out。", "R₁ = R_th × (V_in − V_out)/V_out。"],
    solution: (p) => `R₁ = ${p.Rc} × (${p.Vin} − ${p.X}) ÷ ${p.X} = ${fm((p.Rc * (p.Vin - p.X)) / p.X)} kΩ。`,
    diagnose: (a, p) => (near(a, (p.Rc * p.X) / (p.Vin - p.X)) ? "比例倒过来了：电压大的分到的电阻大。" : null),
  },
];

export default function Ial4A6Lesson() {
  const sim = React.useRef<CircuitHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4A.6 半导体"
        en="Semiconductors"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4A Electrical quantities
            <br />
            Student Book 1 第 164–167 页
          </>
        }
        lede="热敏电阻和光敏电阻是半导体：变热或变亮时，更多电子被释放出来导电，电阻反而变小。把它们放进分压电路，就成了温度和光的传感器。"
      />
      <Band className="pt-0">
        <CircuitSim ref={sim} lang="ial" modes={["divider"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="金属：温度↑ 电阻↑；半导体：温度↑ 电阻↓。原因都在 I = nAvq 里。" />
        <ConceptCards
          items={[
            {
              title: "半导体为什么不同",
              en: "n increases",
              body: <p>半导体的载流子数 n 很小。加热或光照给电子能量，n 大大增加，这个效果远超过离子振动加剧的影响，所以电阻变小。</p>,
            },
            {
              title: "热敏电阻",
              en: "NTC thermistor",
              body: <p>Negative temperature coefficient：温度升高，电阻减小。在这里 25 °C 时约 10 kΩ。</p>,
            },
            {
              title: "光敏电阻",
              en: "LDR",
              body: <p>光照越强，电阻越小。这里黑暗时约 100 kΩ，强光下约 1 kΩ。</p>,
            },
            {
              title: "分压传感器",
              en: "potential divider",
              body: (
                <>
                  <Fx>V_out = V_in × R₂/(R₁ + R₂)</Fx>
                  <p>输出接在哪个元件两端，就取那个元件的电阻作分子。</p>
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
              q: "The temperature of the thermistor rises from 25 °C to 80 °C. V_out across the thermistor…",
              options: ["rises", "falls", "stays the same", "becomes V_in"],
              answer: 1,
              explain: "NTC 热敏电阻变热电阻变小，分到的电压变少。",
              verify: () => sim.current?.go({ mode: "divider", c: { sensor: "ntc", temp: 80, R1: 10000 } }),
            },
            {
              q: "The LDR is covered (dark). V_out across the LDR…",
              options: ["rises", "falls", "stays the same", "becomes zero"],
              answer: 0,
              explain: "黑暗时 LDR 电阻很大（约 100 kΩ），分到几乎全部电压。可以用来做天黑自动亮的路灯。",
              verify: () => sim.current?.go({ mode: "divider", c: { sensor: "ldr", light: 0, R1: 10000 } }),
            },
            {
              q: "To make V_out (across a cold thermistor) larger, the fixed resistor R₁ should be…",
              options: ["increased", "decreased", "removed", "replaced by a wire"],
              answer: 1,
              explain: "R₁ 变小，热敏电阻在总电阻中占的比例变大，分到的电压变多。",
              verify: () => sim.current?.go({ mode: "divider", c: { sensor: "ntc", temp: 10, R1: 2000 } }),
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
              A temperature sensor is made from a {p.R1} kΩ fixed resistor in series with an NTC thermistor, connected to a {p.Vin} V supply of negligible internal resistance. V_out is measured across the thermistor.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                {p.R1} kΩ 定值电阻与 NTC 热敏电阻串联，接 {p.Vin} V 电源，输出取热敏电阻两端电压。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="4a-6" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
