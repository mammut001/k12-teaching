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
import { crt, CRTSim, PD, PL, type CRTHandle } from "@/sims/crt/sim";

type Ex = { U1: number; U2: number };
const EX: Ex[] = [
  { U1: 1000, U2: 100 },
  { U1: 1600, U2: 200 },
  { U1: 500, U2: 50 },
  { U1: 2000, U2: 300 },
];
const ans = (p: Ex) => {
  const r = crt({ ...p, part: "e" });
  return { v0: r.v0 / 1e7, t: r.t * 1e9, y: r.yExit * 1000, tan: r.tan };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v0",
    label: () => "电子进入偏转电场时的速度（单位：10⁷ m/s）",
    unit: "×10⁷ m/s",
    answer: (p) => ans(p).v0,
    hints: (p) => ["加速过程用动能定理：电场力做的功 = 动能的增加。", "eU₁ = ½mv₀²。", `v₀ = √(2 × 1.6×10⁻¹⁹ × ${p.U1} ÷ 9.1×10⁻³¹)`],
    solution: (p) => `eU₁ = ½mv₀²，v₀ = √(2eU₁/m) ≈ ${fm(ans(p).v0)}×10⁷ m/s。`,
    diagnose: (a, p) => (near(a, ans(p).v0 / Math.SQRT2) ? "少了系数 2：v₀ = √(2eU₁/m)。" : null),
  },
  {
    key: "t",
    label: () => "电子在偏转电场中运动的时间（单位：ns）",
    unit: "ns",
    answer: (p) => ans(p).t,
    hints: () => ["进入板间后，水平方向不受力，做匀速运动。", "t = L / v₀，L = 0.06 m。", "1 ns = 10⁻⁹ s。"],
    solution: (p) => `t = L/v₀ = 0.06 ÷ ${fm(ans(p).v0)}×10⁷ ≈ ${fm(ans(p).t)} ns。`,
  },
  {
    key: "y",
    label: () => "电子离开偏转电场时的偏移量 y（单位：mm）",
    unit: "mm",
    answer: (p) => ans(p).y,
    hints: () => ["竖直方向做初速度为零的匀加速运动：a = eU₂/(md)。", "y = ½at² = ½ · eU₂/(md) · (L/v₀)²。", "把 ½mv₀² = eU₁ 代入，得 y = U₂L²/(4dU₁)。"],
    solution: (p) => `y = U₂L²/(4dU₁) = ${p.U2} × ${PL}² ÷ (4 × ${PD} × ${p.U1}) = ${fm(ans(p).y)} mm。`,
    diagnose: (a, p) => (near(a, ans(p).y * 2) ? "y = ½at²，别漏了 ½。" : near(a, ans(p).y / 1000) || near(a, ans(p).y / 10) ? "注意单位：结果要换成毫米。" : null),
  },
  {
    key: "tan",
    label: () => "电子离开偏转电场时速度方向与原方向夹角的正切 tanθ",
    unit: "",
    answer: (p) => ans(p).tan,
    hints: () => ["tanθ = v_y / v₀。", "v_y = at = eU₂L/(mdv₀)。", "化简得 tanθ = U₂L/(2dU₁)，正好是 2y/L。"],
    solution: (p) => `tanθ = U₂L/(2dU₁) = ${fm(ans(p).tan)}（= 2y/L，速度反向延长线过板间中点）。`,
    diagnose: (a, p) => (near(a, ans(p).tan / 2) ? "这是 y/L。速度偏转角的正切是位移偏转角的 2 倍：tanθ = 2y/L。" : null),
  },
];

export default function DianshiLesson() {
  const sim = React.useRef<CRTHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="静电场中的能量"
        where={
          <>
            人教版 必修第三册 · 第十章
            <br />
            电势能、电势差、电容、带电粒子的运动
          </>
        }
        lede="示波管里的电子先被加速、再被偏转，最后打在荧光屏上。调两个电压，看亮点怎样移动；再换成质子，看结果为什么一模一样。"
      />
      <Band className="pt-0">
        <CRTSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="带电粒子在电场中：加速用动能定理，偏转用类平抛。" />
        <ConceptCards
          items={[
            {
              title: "电势能和电势",
              body: (
                <>
                  <Fx>
                    <i>φ</i> = <i>E</i>
                    <sub>p</sub>/<i>q</i>
                  </Fx>
                  <p>电场力做正功，电势能减少。沿电场线方向电势逐渐降低；等势面与电场线垂直。</p>
                </>
              ),
            },
            {
              title: "电势差",
              body: (
                <>
                  <Fx>
                    <i>U</i>
                    <sub>AB</sub> = <i>W</i>
                    <sub>AB</sub>/<i>q</i>，<i>U</i> = <i>Ed</i>
                  </Fx>
                  <p>U = Ed 只适用于匀强电场，d 是沿电场方向的距离。</p>
                </>
              ),
            },
            {
              title: "电容器",
              body: (
                <>
                  <Fx>
                    <i>C</i> = <i>Q</i>/<i>U</i>，<i>C</i> = <i>εS</i>/(4π<i>kd</i>)
                  </Fx>
                  <p>平行板电容器：正对面积越大、距离越小，电容越大。</p>
                </>
              ),
            },
            {
              title: "加速与偏转",
              body: (
                <>
                  <Fx>
                    <i>qU</i>
                    <sub>1</sub> = ½<i>mv</i>
                    <sub>0</sub>²
                  </Fx>
                  <Fx>
                    <i>y</i> = <i>U</i>
                    <sub>2</sub>
                    <i>L</i>²/(4<i>dU</i>
                    <sub>1</sub>)
                  </Fx>
                  <p>先加速后偏转时，偏移量与粒子的 q、m 无关：电子和质子轨迹相同。</p>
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
              q: "其他条件不变，把加速电压 U₁ 加倍，偏移量 y 会？",
              options: ["加倍", "减半", "不变", "变为 1/4"],
              answer: 1,
              explain: "y = U₂L²/(4dU₁)，y 与 U₁ 成反比：速度更快，在板间待的时间更短。",
              verify: () => sim.current?.go({ U1: 2000, U2: 100, part: "e" }),
            },
            {
              q: "把电子换成质子（同样先加速后偏转），屏上亮点的位置？",
              options: ["更高", "更低", "不变", "打不到屏上"],
              answer: 2,
              explain: "质子质量大得多，进入速度小得多，但它在板里待得更久，两者恰好抵消：y 与 q、m 无关。",
              verify: () => sim.current?.go({ U1: 1000, U2: 100, part: "p" }),
            },
            {
              q: "偏转电压 U₂ 一直增大，会发生什么？",
              options: ["亮点一直上移", "粒子打在极板上", "粒子反向飞回", "没有变化"],
              answer: 1,
              explain: "y 超过 d/2 时粒子会打在极板上。这里 U₁ = 1000 V 时，U₂ 超过约 222 V 就出不来了。",
              verify: () => sim.current?.go({ U1: 1000, U2: 300, part: "e" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：示波管</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：电子从静止开始经 U₁ = {p.U1} V 加速后，沿中线射入平行板，板长 L = 6 cm，板间距 d = 2 cm，偏转电压 U₂ = {p.U2} V。电子质量 m = 9.1×10⁻³¹ kg，e = 1.6×10⁻¹⁹ C，不计重力。求：
            </p>
          )}
          onComplete={(p) => sim.current?.go({ U1: p.U1, U2: p.U2, part: "e" })}
          completeLabel="在模拟里看这道题"
        />
      </Band>

      <ChapterMap course={RJB} current="dianshi" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
