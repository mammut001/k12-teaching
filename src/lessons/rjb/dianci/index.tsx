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
import { RodSim, type RodHandle } from "@/sims/rod/sim";

type Ex = { B: number; L: number; v: number; R: number; r: number };
const EX: Ex[] = [
  { B: 0.5, L: 0.4, v: 5, R: 0.8, r: 0.2 },
  { B: 0.2, L: 1, v: 10, R: 3, r: 1 },
  { B: 1.0, L: 0.5, v: 4, R: 1.5, r: 0.5 },
  { B: 0.4, L: 0.25, v: 6, R: 0.5, r: 0.1 },
];
const Ef = (p: Ex) => p.B * p.L * p.v,
  I = (p: Ex) => Ef(p) / (p.R + p.r);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "E",
    label: () => "导体棒中的感应电动势",
    unit: "V",
    answer: Ef,
    hints: () => ["导体棒切割磁感线：E = BLv。", "L 是有效切割长度（导轨间距）。", "v 垂直于 B 和棒。"],
    solution: (p) => `E = ${p.B} × ${p.L} × ${p.v} = ${fm(Ef(p))} V。`,
  },
  {
    key: "I",
    label: () => "回路中的感应电流",
    unit: "A",
    answer: I,
    hints: () => ["导体棒相当于电源，r 是它的内阻。", "闭合电路欧姆定律 I = E/(R + r)。", "代入数据。"],
    solution: (p) => `I = ${fm(Ef(p))} ÷ (${p.R} + ${p.r}) = ${fm(I(p))} A。`,
    diagnose: (a, p) => (near(a, Ef(p) / p.R) ? "棒本身也有电阻 r。" : null),
  },
  {
    key: "F",
    label: () => "导体棒受到的安培力大小",
    unit: "N",
    answer: (p) => p.B * I(p) * p.L,
    hints: () => ["F = BIL。", "方向与运动方向相反（楞次定律：阻碍相对运动）。", "用上一问的电流。"],
    solution: (p) => `F = ${p.B} × ${fm(I(p))} × ${p.L} = ${fm(p.B * I(p) * p.L)} N。`,
  },
  {
    key: "P",
    label: () => "为使导体棒匀速运动，外力做功的功率",
    unit: "W",
    answer: (p) => p.B * I(p) * p.L * p.v,
    hints: () => ["匀速：外力 = 安培力。", "P = Fv。", "它等于整个回路的电功率 EI。"],
    solution: (p) => `P = ${fm(p.B * I(p) * p.L)} × ${p.v} = ${fm(p.B * I(p) * p.L * p.v)} W，等于 EI，全部转化为电能、最终变成焦耳热。`,
  },
];

export default function DianciLesson() {
  const sim = React.useRef<RodHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="电磁感应"
        where={
          <>
            人教版 选择性必修第二册 · 第二章
            <br />
            楞次定律、法拉第电磁感应定律、涡流、自感
          </>
        }
        lede="导体棒在磁场中滑动，回路中就有感应电流；这个电流又让棒受到一个“往回拉”的安培力。松手让它滑，它会慢慢停下；用恒力拉，它最终匀速。"
      />
      <Band className="pt-0">
        <RodSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="感应电流的磁场总要阻碍引起感应电流的磁通量的变化。" />
        <ConceptCards
          items={[
            {
              title: "楞次定律",
              body: <p>“增反减同、来拒去留”。导体棒向右运动，安培力就向左。右手定则判断切割产生的电流方向。</p>,
            },
            {
              title: "法拉第电磁感应定律",
              body: (
                <>
                  <Fx>
                    <i>E</i> = <i>n</i>ΔΦ/Δ<i>t</i>
                  </Fx>
                  <p>切割磁感线时 E = BLv。</p>
                </>
              ),
            },
            {
              title: "能量转化",
              body: <p>外力克服安培力做的功 = 产生的电能 = 回路中产生的焦耳热。没有外力时，棒的动能逐渐全部变成热。</p>,
            },
            {
              title: "涡流与自感",
              body: <p>变化的磁场在大块金属中感应出涡流（电磁炉、金属探测器、电磁阻尼）。线圈中电流变化时自身产生自感电动势，阻碍电流变化。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "给导体棒一个初速度后松手（无摩擦），它会？",
              options: ["一直匀速", "越来越快", "越来越慢，最后停下", "立刻停下"],
              answer: 2,
              explain: "安培力总阻碍运动，速度越小安培力也越小，所以减速越来越慢，v–t 图是一条指数衰减曲线。",
              verify: () => sim.current?.go({ mode: "release", c: { v: 6, B: 0.5, R: 1 } }),
            },
            {
              q: "用恒力拉导体棒，最终它会？",
              options: ["一直加速", "匀速运动", "停下", "来回振动"],
              answer: 1,
              explain: "速度增大时安培力增大，直到与拉力平衡：B²L²v/R = F，此后匀速。",
              verify: () => sim.current?.go({ mode: "force", c: { F: 0.25, B: 0.5, R: 1 } }),
            },
            {
              q: "其他不变，把电阻 R 换大，恒力拉动时的最终速度？",
              options: ["变大", "变小", "不变", "为零"],
              answer: 0,
              explain: "电阻大，同样速度下电流小、安培力小，要更快才能平衡：v = FR/(B²L²)。",
              verify: () => sim.current?.go({ mode: "force", c: { F: 0.25, B: 0.5, R: 2 } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：导体棒切割磁感线</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：间距 L = {p.L} m 的光滑平行导轨处在 B = {p.B} T 的匀强磁场中，左端接 R = {p.R} Ω 的电阻。电阻为 r = {p.r} Ω 的导体棒以 {p.v} m/s 向右匀速运动。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="dianci" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
