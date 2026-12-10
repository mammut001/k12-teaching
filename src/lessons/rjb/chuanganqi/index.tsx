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
import { SensorSim, type SensorHandle } from "@/sims/sensor/sim";

type Ex = { E: number; R1: number; Rc: number; Rh: number; U0: number; t: number };
const EX: Ex[] = [
  { E: 6, R1: 10, Rc: 20, Rh: 5, U0: 3, t: 50 },
  { E: 9, R1: 4.7, Rc: 15, Rh: 2.2, U0: 5, t: 80 },
  { E: 5, R1: 2.2, Rc: 10, Rh: 1.0, U0: 2.5, t: 100 },
  { E: 12, R1: 6.8, Rc: 30, Rh: 3.3, U0: 6, t: 25 },
];
const UR = (p: Ex, Rt: number) => (p.E * p.R1) / (p.R1 + Rt);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c",
    label: (p) => `低温时热敏电阻为 ${p.Rc} kΩ，R₁ 两端的电压`,
    unit: "V",
    answer: (p) => UR(p, p.Rc),
    hints: () => ["串联分压：电压与电阻成正比。", "U₁ = E·R₁/(R₁ + R_t)。", "kΩ 与 kΩ 相除，不用换单位。"],
    solution: (p) => `U₁ = ${p.E} × ${p.R1} ÷ (${p.R1} + ${p.Rc}) = ${fm(UR(p, p.Rc))} V。`,
    diagnose: (a, p) => (near(a, p.E - UR(p, p.Rc)) ? "这是热敏电阻两端的电压，题目问的是 R₁。" : null),
  },
  {
    key: "h",
    label: (p) => `高温时热敏电阻降为 ${p.Rh} kΩ，R₁ 两端的电压`,
    unit: "V",
    answer: (p) => UR(p, p.Rh),
    hints: () => ["热敏电阻（NTC）温度升高电阻变小。", "同样用分压公式。", "热敏电阻分到的电压变少，R₁ 分到的变多。"],
    solution: (p) => `U₁ = ${p.E} × ${p.R1} ÷ (${p.R1} + ${p.Rh}) = ${fm(UR(p, p.Rh))} V。`,
  },
  {
    key: "Rt",
    label: (p) => `报警器在 R₁ 两端电压达到 ${p.U0} V 时报警，此时热敏电阻的阻值`,
    unit: "kΩ",
    answer: (p) => (p.R1 * (p.E - p.U0)) / p.U0,
    hints: () => ["热敏电阻两端电压 = E − U₀。", "串联电流相同：电压比 = 电阻比。", "R_t = R₁(E − U₀)/U₀。"],
    solution: (p) => `R_t = ${p.R1} × (${p.E} − ${p.U0}) ÷ ${p.U0} = ${fm((p.R1 * (p.E - p.U0)) / p.U0)} kΩ。`,
    diagnose: (a, p) => (near(a, (p.R1 * p.U0) / (p.E - p.U0)) ? "比例倒了：电压大的那个电阻大。" : null),
  },
  {
    key: "Rpt",
    label: (p) => `另用铂电阻（金属热电阻）测温：R = R₀(1 + αt)，R₀ = 100 Ω，α = 0.0039 /°C。${p.t} °C 时它的阻值`,
    unit: "Ω",
    answer: (p) => 100 * (1 + 0.0039 * p.t),
    hints: () => ["金属热电阻的阻值随温度升高而增大，近似线性。", "R = R₀(1 + αt)。", "代入 t。"],
    solution: (p) => `R = 100 × (1 + 0.0039 × ${p.t}) = ${fm(100 * (1 + 0.0039 * p.t))} Ω。`,
  },
];

export default function ChuanganqiLesson() {
  const sim = React.useRef<SensorHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="传感器"
        where={
          <>
            人教版 选择性必修第二册 · 第五章
            <br />
            传感器原理、常见传感器、简单自动控制
          </>
        }
        lede="把光照、温度这样的非电学量变成电压，再交给控制电路去开灯、报警。拖动光照或温度，看控制电压什么时候越过 3 V；调 R₁，改变“动作点”。"
      />
      <Band className="pt-0">
        <SensorSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="传感器：把非电学量转换为电学量（电压、电流、电阻、通断）。" />
        <ConceptCards
          items={[
            {
              title: "光敏电阻",
              body: <p>半导体材料，光照越强电阻越小。黑暗中可达几百千欧，强光下只有几千欧。</p>,
            },
            {
              title: "热敏电阻与金属热电阻",
              body: (
                <>
                  <Fx>
                    <i>R</i> = <i>R</i>
                    <sub>0</sub>(1 + <i>αt</i>)
                  </Fx>
                  <p>热敏电阻（半导体）温度升高电阻变小，灵敏度高；金属热电阻温度升高电阻变大，线性好，常用铂。</p>
                </>
              ),
            },
            {
              title: "其他常见传感器",
              body: <p>电阻应变片（力 → 电阻）、电容式传感器（位移、压力 → 电容）、霍尔元件（磁感应强度 → 电压）、干簧管（磁场 → 通断）。</p>,
            },
            {
              title: "自动控制",
              body: <p>传感器与定值电阻串联分压，取出的电压送入控制电路（门电路、继电器）。调节可变电阻就能改变动作的灵敏度。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "天越来越暗，光敏电阻两端的电压？",
              options: ["变大", "变小", "不变", "变为零"],
              answer: 0,
              explain: "光照减弱，光敏电阻阻值变大，分得的电压变大；超过 3 V 时路灯亮。",
              verify: () => sim.current?.go({ kind: "ldr", light: 0.15, R1: 10 }),
            },
            {
              q: "想让路灯在更暗的时候才亮，R₁ 应该？",
              options: ["调大", "调小", "不变", "短路"],
              answer: 0,
              explain: "R₁ 大了，光敏电阻要更大（更暗）才能分到 3 V。看曲线和虚线的交点向左移。",
              verify: () => sim.current?.go({ kind: "ldr", light: 0.25, R1: 25 }),
            },
            {
              q: "温度升高，热敏电阻报警器中 R₁ 两端的电压？",
              options: ["变大", "变小", "不变", "先变大后变小"],
              answer: 0,
              explain: "热敏电阻变小，R₁ 分得的电压变大，超过 3 V 就报警。",
              verify: () => sim.current?.go({ kind: "ntc", temp: 70, R1: 10 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：温度报警电路</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：电源电动势 E = {p.E} V（内阻不计），定值电阻 R₁ = {p.R1} kΩ 与热敏电阻串联，报警器接在 R₁ 两端。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="chuanganqi" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
