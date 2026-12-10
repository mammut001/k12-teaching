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
import { ACSim, type ACHandle } from "@/sims/ac/sim";

type Ex = { N: number; B: number; S: number; w: number; n1: number; n2: number; U1: number; P: number; U: number; r: number };
const EX: Ex[] = [
  { N: 100, B: 0.5, S: 0.02, w: 100, n1: 1100, n2: 55, U1: 220, P: 1e5, U: 1e4, r: 10 },
  { N: 50, B: 0.4, S: 0.05, w: 200, n1: 2200, n2: 110, U1: 220, P: 2e5, U: 2e4, r: 8 },
  { N: 200, B: 0.2, S: 0.01, w: 314, n1: 500, n2: 2500, U1: 220, P: 5e4, U: 5e3, r: 5 },
  { N: 80, B: 0.25, S: 0.04, w: 150, n1: 1000, n2: 50, U1: 220, P: 1e6, U: 1e5, r: 20 },
];
const Em = (p: Ex) => p.N * p.B * p.S * p.w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "Em",
    label: (p) => `${p.N} 匝、面积 ${p.S} m² 的线圈在 B = ${p.B} T 的磁场中以 ω = ${p.w} rad/s 匀速转动，感应电动势的峰值`,
    unit: "V",
    answer: Em,
    hints: () => ["线圈平面与磁场平行时电动势最大。", "Em = NBSω。", "代入数据。"],
    solution: (p) => `Em = ${p.N} × ${p.B} × ${p.S} × ${p.w} = ${fm(Em(p))} V。`,
  },
  {
    key: "E",
    label: () => "电动势的有效值",
    unit: "V",
    answer: (p) => Em(p) / Math.SQRT2,
    hints: () => ["正弦式交变电流的有效值 = 峰值/√2。", "有效值是按电流的热效应定义的。", "Em/√2 ≈ 0.707 Em。"],
    solution: (p) => `E = ${fm(Em(p))} ÷ √2 = ${fm(Em(p) / Math.SQRT2)} V。`,
    diagnose: (a, p) => (near(a, Em(p) / 2) ? "有效值是 Em/√2，不是 Em/2。" : null),
  },
  {
    key: "U2",
    label: (p) => `理想变压器原线圈 ${p.n1} 匝接 ${p.U1} V 交流电，副线圈 ${p.n2} 匝，副线圈电压`,
    unit: "V",
    answer: (p) => (p.U1 * p.n2) / p.n1,
    hints: () => ["U₁/U₂ = n₁/n₂。", "U₂ = U₁n₂/n₁。", "匝数多的一侧电压高。"],
    solution: (p) => `U₂ = ${p.U1} × ${p.n2} ÷ ${p.n1} = ${fm((p.U1 * p.n2) / p.n1)} V。`,
    diagnose: (a, p) => (near(a, (p.U1 * p.n1) / p.n2) ? "比例倒了：U₂ = U₁n₂/n₁。" : null),
  },
  {
    key: "loss",
    label: (p) => `用 ${p.U / 1e3} kV 的电压输送 ${p.P / 1e3} kW 的电功率，输电线总电阻 ${p.r} Ω，线路上损失的功率`,
    unit: "W",
    answer: (p) => (p.P / p.U) ** 2 * p.r,
    hints: () => ["先求输电电流 I = P/U。", "损失功率 P损 = I²r。", "不要用 U²/r：U 不是导线两端的电压。"],
    solution: (p) => `I = ${p.P} ÷ ${p.U} = ${fm(p.P / p.U)} A，P损 = ${fm(p.P / p.U)}² × ${p.r} = ${fm((p.P / p.U) ** 2 * p.r)} W。`,
    diagnose: (a, p) => (near(a, (p.U * p.U) / p.r) ? "U 是输电电压，不是导线上的电压降，不能用 U²/r。" : null),
  },
];

export default function JiaobianLesson() {
  const sim = React.useRef<ACHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="交变电流"
        where={
          <>
            人教版 选择性必修第二册 · 第三章
            <br />
            交变电流的产生与描述、变压器、远距离输电
          </>
        }
        lede="线圈在磁场中匀速转动，电动势按正弦规律变化：经过中性面时为零，线圈平面与磁场平行时最大。再用变压器改变电压，看高压输电为什么能减少损耗。"
      />
      <Band className="pt-0">
        <ACSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="正弦式交变电流：e = Em sin ωt，Em = NBSω。" />
        <ConceptCards
          items={[
            {
              title: "产生",
              body: <p>线圈在匀强磁场中绕垂直于磁场的轴匀速转动。中性面：磁通量最大，变化率为零，电动势为零。</p>,
            },
            {
              title: "描述",
              body: (
                <>
                  <Fx>
                    <i>E</i> = <i>E</i>
                    <sub>m</sub>/√2
                  </Fx>
                  <p>峰值、有效值、周期 T、频率 f = 1/T。我国民用交流电 220 V、50 Hz。</p>
                </>
              ),
            },
            {
              title: "理想变压器",
              body: (
                <>
                  <Fx>
                    <i>U</i>
                    <sub>1</sub>/<i>U</i>
                    <sub>2</sub> = <i>n</i>
                    <sub>1</sub>/<i>n</i>
                    <sub>2</sub>
                  </Fx>
                  <p>P₁ = P₂，所以 I₁/I₂ = n₂/n₁。输入功率由输出功率决定。</p>
                </>
              ),
            },
            {
              title: "远距离输电",
              body: (
                <>
                  <Fx>
                    <i>P</i>
                    <sub>损</sub> = (<i>P</i>/<i>U</i>)²<i>r</i>
                  </Fx>
                  <p>输电电压提高到 n 倍，损失降为 1/n²。</p>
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
              q: "线圈经过中性面（线圈平面与磁场垂直）时，感应电动势？",
              options: ["最大", "为零", "等于有效值", "方向不变"],
              answer: 1,
              explain: "此时磁通量最大，但磁通量的变化率为零（边框的速度平行于磁感线），电动势为零；每经过一次中性面，电流方向改变一次。",
              verify: () => sim.current?.go({ mode: "generator", c: { N: 100, B: 0.5 } }),
            },
            {
              q: "副线圈匝数比原线圈多，这是？",
              options: ["降压变压器", "升压变压器", "电流也变大", "不能工作"],
              answer: 1,
              explain: "U₂ = U₁n₂/n₁ > U₁；电流反而变小。",
              verify: () => sim.current?.go({ mode: "transformer", c: { n1: 500, n2: 1500, RL: 50 } }),
            },
            {
              q: "输送功率不变，输电电压从 10 kV 提高到 110 kV，线路损失变为原来的？",
              options: ["1/11", "1/121", "11 倍", "不变"],
              answer: 1,
              explain: "电流变为 1/11，损失 I²r 变为 1/121。",
              verify: () => sim.current?.go({ mode: "transmission", c: { U: 1.1e5, P: 1e5, r: 10 } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：发电、变压与输电</h2>}
          stem={(p, i, n) => <p>第 {i + 1} 题（共 {n} 题）：从发电机到变压器，再到输电线路，一共四问。</p>}
        />
      </Band>

      <ChapterMap course={RJB} current="jiaobian" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
