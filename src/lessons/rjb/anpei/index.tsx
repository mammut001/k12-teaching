"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm, sci } from "@/lib/utils";
import { MagneticSim, type MagHandle } from "@/sims/magnetic/sim";

type Ex = { B: number; L: number; I: number; v: number; Bp: number };
const EX: Ex[] = [
  { B: 0.5, L: 0.2, I: 3, v: 2, Bp: 0.2 },
  { B: 0.2, L: 0.5, I: 4, v: 1.5, Bp: 0.1 },
  { B: 0.8, L: 0.1, I: 2.5, v: 3, Bp: 0.5 },
  { B: 0.3, L: 0.4, I: 5, v: 4, Bp: 0.25 },
];
const e = 1.6e-19,
  mp = 1.67e-27;
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const r = (p: Ex) => (mp * p.v * 1e6) / (e * p.Bp);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "F",
    label: (p) => `长 ${p.L} m 的直导线垂直放在 B = ${p.B} T 的匀强磁场中，通以 ${p.I} A 电流，求安培力大小`,
    unit: "N",
    answer: (p) => p.B * p.I * p.L,
    hints: () => ["导线与磁场垂直时 F = BIL。", "若夹角为 θ，F = BIL sinθ。", "代入数据。"],
    solution: (p) => `F = ${p.B} × ${p.I} × ${p.L} = ${fm(p.B * p.I * p.L)} N。`,
  },
  {
    key: "f",
    label: (p) => `质子以 ${p.v}×10⁶ m/s 垂直射入 B = ${p.Bp} T 的匀强磁场，求洛伦兹力大小`,
    unit: "N",
    answer: (p) => e * p.v * 1e6 * p.Bp,
    check: rel,
    hints: () => ["f = qvB（v ⊥ B）。", "质子 q = 1.6×10⁻¹⁹ C。", "可以写成 6.4e-14。"],
    solution: (p) => `f = 1.6×10⁻¹⁹ × ${p.v}×10⁶ × ${p.Bp} = ${sci(e * p.v * 1e6 * p.Bp, 3)} N。`,
  },
  {
    key: "r",
    label: () => "质子做匀速圆周运动的轨道半径",
    unit: "m",
    answer: r,
    check: rel,
    hints: () => ["洛伦兹力提供向心力：qvB = mv²/r。", "r = mv/(qB)。", "质子质量 m = 1.67×10⁻²⁷ kg。"],
    solution: (p) => `r = 1.67×10⁻²⁷ × ${p.v}×10⁶ ÷ (1.6×10⁻¹⁹ × ${p.Bp}) = ${fm(r(p))} m。`,
    diagnose: (a, p) => (rel(a, (e * p.Bp) / (mp * p.v * 1e6)) ? "倒过来了：r = mv/(qB)。" : null),
  },
  {
    key: "T",
    label: () => "质子运动的周期",
    unit: "s",
    answer: (p) => (2 * Math.PI * mp) / (e * p.Bp),
    check: rel,
    hints: () => ["T = 2πr/v。", "代入 r = mv/(qB)，v 约掉。", "T = 2πm/(qB)，与速度无关。"],
    solution: (p) => `T = 2π × 1.67×10⁻²⁷ ÷ (1.6×10⁻¹⁹ × ${p.Bp}) = ${sci((2 * Math.PI * mp) / (e * p.Bp), 3)} s。`,
  },
];

export default function AnpeiLesson() {
  const sim = React.useRef<MagHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="安培力与洛伦兹力"
        where={
          <>
            人教版 选择性必修第二册 · 第一章
            <br />
            安培力、洛伦兹力、带电粒子在磁场中的运动
          </>
        }
        lede="质子射进磁场后走一个半圆又出来：洛伦兹力总垂直于速度，只改变方向不改变快慢。换成 α 粒子、负离子，改变速度和磁场，看半径怎样变。"
      />
      <Band className="pt-0">
        <MagneticSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="安培力是洛伦兹力的宏观表现；方向都用左手定则判断。" />
        <ConceptCards
          items={[
            {
              title: "安培力",
              body: (
                <>
                  <Fx>
                    <i>F</i> = <i>BIL</i> sin<i>θ</i>
                  </Fx>
                  <p>左手定则：磁感线穿入手心，四指指向电流方向，大拇指所指就是安培力方向。</p>
                </>
              ),
            },
            {
              title: "洛伦兹力",
              body: (
                <>
                  <Fx>
                    <i>F</i> = <i>qvB</i>
                  </Fx>
                  <p>四指指向正电荷运动方向（负电荷则反向）。洛伦兹力永远不做功。</p>
                </>
              ),
            },
            {
              title: "匀速圆周运动",
              body: (
                <>
                  <Fx>
                    <i>r</i> = <i>mv</i>/(<i>qB</i>)，<i>T</i> = 2π<i>m</i>/(<i>qB</i>)
                  </Fx>
                  <p>周期与速度无关——回旋加速器正是利用这一点。</p>
                </>
              ),
            },
            {
              title: "应用",
              body: <p>速度选择器：只有 v = E/B 的粒子直线通过。质谱仪：同样速度下 r ∝ m/q，可以把同位素分开。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "质子速度加倍，磁场不变，轨道半径？",
              options: ["不变", "加倍", "减半", "变为 4 倍"],
              answer: 1,
              explain: "r = mv/(qB) ∝ v。周期却不变：路程加倍，速度也加倍。",
              verify: () => sim.current?.go({ mode: "lorentz", c: { pk: "p", v: 2, B: 0.1, into: true } }),
            },
            {
              q: "把质子换成负氢离子（质量相同、电荷相反），它会？",
              options: ["半径不变，向另一侧偏转", "半径加倍", "直线通过", "向同一侧偏转"],
              answer: 0,
              explain: "电荷反号，洛伦兹力反向，向另一侧绕圈；q、m 大小相同，半径一样。",
              verify: () => sim.current?.go({ mode: "lorentz", c: { pk: "h", v: 1, B: 0.1, into: true } }),
            },
            {
              q: "速度选择器中，比 E/B 快的质子会？",
              options: ["直线通过", "偏向洛伦兹力方向", "偏向电场力方向", "停下来"],
              answer: 1,
              explain: "qvB > qE，洛伦兹力占上风，向上偏，打到极板上。",
              verify: () => sim.current?.go({ mode: "selector", c: { vs: 1.6, U: 200, Bs: 0.1 } }), // v₀ = 1.0×10⁵ m/s
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：安培力与带电粒子的圆周运动</h2>}
          stem={(p, i, n) => <p>第 {i + 1} 题（共 {n} 题）：（质子 q = 1.6×10⁻¹⁹ C，m = 1.67×10⁻²⁷ kg；很小的数可以写成 6.4e-14）</p>}
        />
      </Band>

      <ChapterMap course={RJB} current="anpei" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
