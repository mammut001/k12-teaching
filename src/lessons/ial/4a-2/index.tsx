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

type Ex = { V: number; I: number; t: number; what: string };
const EX: Ex[] = [
  { V: 12, I: 2.0, t: 300, what: "car headlamp" },
  { V: 230, I: 0.26, t: 3600, what: "laptop charger" },
  { V: 6, I: 0.5, t: 120, what: "small motor" },
  { V: 3, I: 0.3, t: 600, what: "torch bulb" },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "P",
    label: () => "Calculate the power.",
    unit: "W",
    answer: (p) => p.V * p.I,
    hints: () => ["功率是单位时间转移的能量。", "电压 = 每库仑电荷转移的能量，电流 = 每秒通过的电荷。", "P = VI。"],
    solution: (p) => `P = VI = ${p.V} × ${p.I} = ${fm(p.V * p.I)} W。`,
  },
  {
    key: "W",
    label: (p) => `Calculate the energy transferred in ${p.t} s.`,
    unit: "J",
    answer: (p) => p.V * p.I * p.t,
    hints: () => ["W = Pt。", "也可以写成 W = VIt。", "时间用秒。"],
    solution: (p) => `W = VIt = ${p.V} × ${p.I} × ${p.t} = ${fm(p.V * p.I * p.t)} J。`,
    diagnose: (a, p) => (near(a, (p.V * p.I * p.t) / 60) ? "时间要用秒。" : null),
  },
  {
    key: "R",
    label: () => "Calculate its resistance when operating.",
    unit: "Ω",
    answer: (p) => p.V / p.I,
    hints: () => ["电阻的定义：R = V/I。", "代入工作时的电压和电流。", "也可以用 P = V²/R 检查。"],
    solution: (p) => `R = V/I = ${p.V} ÷ ${p.I} = ${fm(p.V / p.I)} Ω。`,
    diagnose: (a, p) => (near(a, p.V * p.I) ? "这是功率。R = V/I。" : near(a, p.I / p.V) ? "倒过来了：R = V/I。" : null),
  },
  {
    key: "P2",
    label: () => "The p.d. is halved and the resistance stays the same. Calculate the new power.",
    unit: "W",
    answer: (p) => (p.V * p.I) / 4,
    hints: () => ["电阻不变时，用 P = V²/R 最方便。", "电压减半，V² 变为原来的 1/4。", "电流也减半，所以 P = VI 也变为 1/4。"],
    solution: (p) => `P = (V/2)²/R = P/4 = ${fm((p.V * p.I) / 4)} W。`,
    diagnose: (a, p) => (near(a, (p.V * p.I) / 2) ? "电压减半时电流也减半：功率变为 1/4，不是 1/2。" : null),
  },
];

export default function Ial4A2Lesson() {
  const sim = React.useRef<BoardHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4A.2 电能转移"
        en="Electrical energy transfer"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4A Electrical quantities
            <br />
            Student Book 1 第 153–155 页
          </>
        }
        lede="电压是每库仑电荷转移的能量，功率等于电压乘电流。灯越亮，功率越大：比一比一盏灯、两盏串联、两盏并联时的亮度。"
      />
      <Band className="pt-0">
        <BoardSim ref={sim} lang="ial" initial="series" />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="P = VI 是普适的；I²R 和 V²/R 用于电阻上的发热功率。" />
        <ConceptCards
          items={[
            {
              title: "电势差",
              en: "potential difference",
              body: (
                <>
                  <Fx>V = W / Q</Fx>
                  <p>1 V = 1 J C⁻¹：每库仑电荷经过元件时转移 1 J 的能量。</p>
                </>
              ),
            },
            {
              title: "电动势",
              en: "e.m.f.",
              body: <p>电源对每库仑电荷做的功，即其他形式的能转化为电能的多少。e.m.f. 与 p.d. 单位都是 V，但能量转移的方向相反。</p>,
            },
            {
              title: "功率",
              en: "power",
              body: (
                <>
                  <Fx>P = VI = I²R = V²/R</Fx>
                  <p>单位 W = J s⁻¹。</p>
                </>
              ),
            },
            {
              title: "能量",
              en: "energy",
              body: (
                <>
                  <Fx>W = VIt</Fx>
                  <p>家用电费按 kWh 计：1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J。</p>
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
              q: "Two identical lamps in series on one cell. Compared with one lamp alone on the same cell, each lamp is…",
              options: ["equally bright", "brighter", "dimmer (¼ of the power)", "dimmer (½ of the power)"],
              answer: 2,
              explain: "每盏灯分到一半电压，电流也减半，P = VI 变为 1/4。删掉一盏灯、用导线接上试试。",
              verify: () => sim.current?.go({ preset: "series", select: "h-1-2" }),
            },
            {
              q: "Close the switch that connects a wire across lamp L1. What happens to L2?",
              options: ["it goes out", "it gets brighter", "no change", "it gets dimmer"],
              answer: 1,
              explain: "L1 被短路（电流几乎全走导线），电路总电阻减半，L2 两端电压变为整个电源电压，更亮；L1 熄灭。",
              verify: () => sim.current?.go({ preset: "shorted", patch: { "h-0-2": { closed: true } }, select: "h-1-3" }),
            },
            {
              q: "Reverse the cell in the series circuit. The lamps…",
              options: ["go out", "are just as bright", "get brighter", "flicker"],
              answer: 1,
              explain: "电流方向反了（红点反向流动），但大小不变，灯泡发热的功率 I²R 不变。",
              verify: () => sim.current?.go({ preset: "series", patch: { "h-3-3": { flip: true } }, select: "h-3-3" }),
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
              A {p.what} operates with a potential difference of {p.V} V across it and a current of {p.I} A in it.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                一个用电器工作时两端电压 {p.V} V，电流 {p.I} A。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="4a-2" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
