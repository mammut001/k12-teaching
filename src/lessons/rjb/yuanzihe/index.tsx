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
import { DecaySim, type DecayHandle } from "@/sims/decay/sim";

type Ex = { T: number; t: number; m0: number; dm: number; what: string };
const EX: Ex[] = [
  { T: 8, t: 24, m0: 16, dm: 0.0189, what: "碘 131" },
  { T: 3.8, t: 11.4, m0: 40, dm: 0.0055, what: "氡 222" },
  { T: 5, t: 15, m0: 64, dm: 0.0024, what: "某放射性元素" },
  { T: 12, t: 36, m0: 24, dm: 0.0091, what: "某放射性元素" },
];
const left = (p: Ex) => p.m0 * Math.pow(0.5, p.t / p.T);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "m",
    label: (p) => `经过 ${p.t} 天，剩下未衰变的质量`,
    unit: "g",
    answer: left,
    hints: () => ["先算经过了几个半衰期：n = t/T。", "m = m₀(½)ⁿ。", "每过一个半衰期剩一半。"],
    solution: (p) => `n = ${p.t}/${p.T} = ${fm(p.t / p.T)}，m = ${p.m0} × (½)^${fm(p.t / p.T)} = ${fm(left(p))} g。`,
    diagnose: (a, p) => (near(a, p.m0 / (p.t / p.T) / 2) || near(a, p.m0 - (p.m0 / 2) * (p.t / p.T)) ? "半衰期是“每次剩一半”，不是每次减少同样的量。" : null),
  },
  {
    key: "dm",
    label: () => "这段时间内已经衰变的质量",
    unit: "g",
    answer: (p) => p.m0 - left(p),
    hints: () => ["已衰变 = 原有 − 剩余。", "用上一问的结果。", "注意：衰变产物仍在，只是不再是这种核。"],
    solution: (p) => `${p.m0} − ${fm(left(p))} = ${fm(p.m0 - left(p))} g。`,
  },
  {
    key: "t1",
    label: () => "从开始算起，经过多少天只剩 1 g",
    unit: "天",
    answer: (p) => p.T * Math.log2(p.m0),
    check: (a, w) => near(a, w, 0.02, 0.1),
    hints: () => ["(½)ⁿ = 1/m₀。", "n = log₂ m₀。", "t = nT。"],
    solution: (p) => `n = log₂${p.m0} = ${fm(Math.log2(p.m0))}，t = ${fm(Math.log2(p.m0))} × ${p.T} = ${fm(p.T * Math.log2(p.m0))} 天。`,
  },
  {
    key: "E",
    label: (p) => `某核反应的质量亏损为 ${p.dm} u，释放的核能（1 u 相当于 931.5 MeV）`,
    unit: "MeV",
    answer: (p) => p.dm * 931.5,
    hints: () => ["质能方程 ΔE = Δmc²。", "1 u 对应 931.5 MeV。", "直接相乘。"],
    solution: (p) => `ΔE = ${p.dm} × 931.5 = ${fm(p.dm * 931.5)} MeV。`,
  },
];

export default function YuanziheLesson() {
  const sim = React.useRef<DecayHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="原子核"
        where={
          <>
            人教版 选择性必修第三册 · 第五章
            <br />
            天然放射、半衰期、核反应、核能
          </>
        }
        lede="400 个放射性原子核，每一个什么时候衰变都是随机的；但每过一个半衰期，剩下的总是差不多一半。再看看 α、β、γ 三种射线能穿透什么、在磁场中怎样偏转。"
      />
      <Band className="pt-0">
        <DecaySim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="原子核由质子和中子组成；核反应遵守电荷数守恒和质量数守恒。" />
        <ConceptCards
          items={[
            {
              title: "三种射线",
              body: <p>α：氦核，电离本领强，一张纸就能挡住。β：高速电子，能穿透几毫米铝板。γ：光子，穿透力最强，几厘米铅板才能挡住。</p>,
            },
            {
              title: "衰变",
              body: <p>α 衰变：质量数减 4，电荷数减 2。β 衰变：质量数不变，电荷数加 1（中子变成质子放出电子）。γ 射线伴随衰变放出。</p>,
            },
            {
              title: "半衰期",
              body: (
                <>
                  <Fx>
                    <i>m</i> = <i>m</i>
                    <sub>0</sub>(½)<sup>t/T</sup>
                  </Fx>
                  <p>由原子核内部决定，与温度、压强、化学状态无关；是大量原子核的统计规律。</p>
                </>
              ),
            },
            {
              title: "核能",
              body: (
                <>
                  <Fx>
                    Δ<i>E</i> = Δ<i>mc</i>
                    <sup>2</sup>
                  </Fx>
                  <p>重核裂变（核电站）和轻核聚变（太阳）都有质量亏损，释放核能。1 u 相当于 931.5 MeV。</p>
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
              q: "经过两个半衰期，剩下的原子核占原来的？",
              options: ["0", "1/4", "1/2", "1/3"],
              answer: 1,
              explain: "第一个半衰期剩 1/2，第二个半衰期再剩一半，1/4，不是全部衰变完。",
              verify: () => sim.current?.go({ mode: "decay", half: 3 }),
            },
            {
              q: "在放射源前放一张纸，计数率几乎降到零，射线是？",
              options: ["α", "β", "γ", "无法判断"],
              answer: 0,
              explain: "α 粒子质量大、电荷多，电离能力强，一张纸就能挡住。",
              verify: () => sim.current?.go({ mode: "rays", ray: "a", abs: "paper", field: false }),
            },
            {
              q: "三种射线穿过垂直纸面的磁场，不偏转的是？",
              options: ["α", "β", "γ", "都偏转"],
              answer: 2,
              explain: "γ 是光子，不带电。α 带正电、β 带负电，偏转方向相反，β 偏得更厉害（质量小）。",
              verify: () => sim.current?.go({ mode: "rays", ray: "g", abs: "none", field: true }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：半衰期与核能</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.what}的半衰期为 {p.T} 天，现有 {p.m0} g。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="yuanzihe" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
