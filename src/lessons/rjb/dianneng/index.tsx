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
import { CircuitSim, type CircuitHandle } from "@/sims/circuit/sim";

type Ex = { E: number; r: number; R: number };
const EX: Ex[] = [
  { E: 6, r: 1, R: 5 },
  { E: 12, r: 2, R: 4 },
  { E: 3, r: 0.5, R: 2.5 },
  { E: 9, r: 1.5, R: 3 },
];
const ans = (p: Ex) => {
  const I = p.E / (p.R + p.r);
  return { I, U: I * p.R, P: I * I * p.R, eta: (100 * p.R) / (p.R + p.r) };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "I",
    label: () => "电路中的电流",
    unit: "A",
    answer: (p) => ans(p).I,
    hints: () => ["闭合电路欧姆定律：I = E/(R + r)。", "内阻 r 也要算在总电阻里。", "代入 E、R、r。"],
    solution: (p) => `I = ${p.E} ÷ (${p.R} + ${p.r}) = ${fm(ans(p).I)} A。`,
    diagnose: (a, p) => (near(a, p.E / p.R) ? "漏了内阻：I = E/(R + r)。" : null),
  },
  {
    key: "U",
    label: () => "路端电压（电压表的示数）",
    unit: "V",
    answer: (p) => ans(p).U,
    hints: () => ["路端电压就是外电阻两端的电压。", "U = IR，或 U = E − Ir。", "两种算法结果相同，可以互相检查。"],
    solution: (p) => `U = E − Ir = ${p.E} − ${fm(ans(p).I)} × ${p.r} = ${fm(ans(p).U)} V。`,
    diagnose: (a, p) => (near(a, p.E) ? "有电流时内阻上有电压降，路端电压小于电动势。" : near(a, ans(p).I * p.r) ? "这是内电压 Ir。路端电压 = E − Ir。" : null),
  },
  {
    key: "P",
    label: () => "电源的输出功率",
    unit: "W",
    answer: (p) => ans(p).P,
    hints: () => ["输出功率就是外电阻消耗的功率。", "P出 = UI = I²R。", "不要用 EI，那是电源的总功率。"],
    solution: (p) => `P出 = UI = ${fm(ans(p).U)} × ${fm(ans(p).I)} = ${fm(ans(p).P)} W。`,
    diagnose: (a, p) => (near(a, p.E * ans(p).I) ? "EI 是电源的总功率，其中一部分 I²r 消耗在内阻上。" : null),
  },
  {
    key: "eta",
    label: () => "电源的效率（百分数）",
    unit: "%",
    answer: (p) => ans(p).eta,
    hints: () => ["效率 = 输出功率 ÷ 总功率。", "η = UI/(EI) = U/E。", "也等于 R/(R + r)。"],
    solution: (p) => `η = U/E = ${fm(ans(p).U)} ÷ ${p.E} = ${fm(ans(p).eta)}%。`,
    diagnose: (a, p) => (near(a, ans(p).eta / 100) ? "题目要百分数：乘以 100。" : null),
  },
];

export default function DiannengLesson() {
  const sim = React.useRef<CircuitHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="电能 能量守恒定律"
        where={
          <>
            人教版 必修第三册 · 第十二章
            <br />
            电功率、闭合电路欧姆定律、能量守恒
          </>
        }
        lede="真实的电源有内阻，一部分电压“用在”电源内部。拖动滑动变阻器，看电流、路端电压和输出功率怎样变化，右边的 U–I 图上那个点怎样滑动。"
      />
      <Band className="pt-0">
        <CircuitSim ref={sim} modes={["emf"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="闭合电路问题的核心只有一个式子：E = U外 + U内。" />
        <ConceptCards
          items={[
            {
              title: "电功和电功率",
              body: (
                <>
                  <Fx>
                    <i>W</i> = <i>UIt</i>，<i>P</i> = <i>UI</i>
                  </Fx>
                  <p>电流做功就是电能转化为其他形式的能。</p>
                </>
              ),
            },
            {
              title: "焦耳定律",
              body: (
                <>
                  <Fx>
                    <i>Q</i> = <i>I</i>²<i>Rt</i>
                  </Fx>
                  <p>纯电阻电路 W = Q；电动机等非纯电阻电路 W &gt; Q，多出的部分变成机械能。</p>
                </>
              ),
            },
            {
              title: "闭合电路欧姆定律",
              body: (
                <>
                  <Fx>
                    <i>I</i> = <i>E</i>/(<i>R</i> + <i>r</i>)
                  </Fx>
                  <Fx>
                    <i>U</i> = <i>E</i> − <i>Ir</i>
                  </Fx>
                  <p>外电阻增大，电流减小，路端电压增大；外电路断开时 U = E，短路时 I = E/r。</p>
                </>
              ),
            },
            {
              title: "输出功率",
              body: (
                <>
                  <Fx>
                    <i>P</i>
                    <sub>出</sub> = <i>E</i>²<i>R</i>/(<i>R</i> + <i>r</i>)²
                  </Fx>
                  <p>R = r 时输出功率最大，为 E²/(4r)，但此时效率只有 50%。</p>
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
              q: "把滑动变阻器的阻值调大，路端电压会？",
              options: ["变大", "变小", "不变", "等于零"],
              answer: 0,
              explain: "R 变大，电流 I 变小，内电压 Ir 变小，U = E − Ir 变大。U–I 图上的点向左上方滑动。",
              verify: () => sim.current?.go({ mode: "emf", c: { E: 6, r: 1, R: 20 } }),
            },
            {
              q: "外电路短路（R = 0）时，电流等于？",
              options: ["0", "E/r", "无穷大", "E/R"],
              answer: 1,
              explain: "只剩内阻限制电流：I = E/r。内阻很小时短路电流很大，非常危险。",
              verify: () => sim.current?.go({ mode: "emf", c: { E: 6, r: 1, R: 0 } }),
            },
            {
              q: "外电阻 R 等于内阻 r 时，什么最大？",
              options: ["电流", "路端电压", "电源的输出功率", "电源效率"],
              answer: 2,
              explain: "P出 = E²R/(R + r)²，R = r 时最大。此时效率只有 50%。",
              verify: () => sim.current?.go({ mode: "emf", c: { E: 6, r: 1, R: 1 } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：闭合电路</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：电源电动势 E = {p.E} V，内阻 r = {p.r} Ω，外接电阻 R = {p.R} Ω。求：
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "emf", c: { E: p.E, r: p.r, R: p.R } })}
          completeLabel="在模拟里接上这个电路"
        />
      </Band>

      <ChapterMap course={RJB} current="dianneng" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
