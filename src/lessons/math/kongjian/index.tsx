"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { fmt } from "../_kit";
import { KongjianSim, type KjHandle } from "./sim";

/** Cube of edge 2; P on CC₁ with CP = t, so P = (0, 2, t). Plane A₁BD has normal (−1, 1, 1). */
type Ex = { t: number };
const EX: Ex[] = [{ t: 1 }, { t: 0.5 }, { t: 2 }, { t: 1.5 }];
const dist = (p: Ex) => (2 + p.t) / Math.sqrt(3);
const sinA = (p: Ex) => p.t / (Math.sqrt(3) * Math.sqrt(4 + (p.t - 2) ** 2));

const PARTS: PracticePart<Ex>[] = [
  {
    key: "nx",
    label: () => <>平面 A₁BD 的法向量 n = (x, 1, 1) 中的 x</>,
    unit: "",
    answer: () => -1,
    hints: () => ["D(0, 0, 0)，A₁(2, 0, 2)，B(2, 2, 0)：DA₁ = (2, 0, 2)，DB = (2, 2, 0)。", "n · DA₁ = 0：2x + 2 = 0。", "再用 n · DB = 0 检验：2x + 2 = 0。"],
    solution: () => <>x = −1，n = (−1, 1, 1)。</>,
  },
  {
    key: "d",
    label: () => "点 P 到平面 A₁BD 的距离",
    unit: "",
    answer: dist,
    hints: (p) => ["d = |DP · n| / |n|，D 在平面内。", <>DP = (0, 2, {fmt(p.t)})，|n| = √3。</>],
    solution: (p) => <>d = |0 + 2 + {fmt(p.t)}| / √3 = {fmt(2 + p.t)} / √3 ≈ {fmt(dist(p), 3)}。</>,
    diagnose: (x, p) => (Math.abs(x - (2 + p.t)) < 0.01 ? "还要除以 |n| = √3。" : null),
  },
  {
    key: "sin",
    label: () => "直线 D₁P 与平面 A₁BD 所成角的正弦值",
    unit: "",
    answer: sinA,
    hints: (p) => [<>D₁(0, 0, 2)，D₁P = (0, 2, {fmt(p.t - 2)})。</>, "线面角 θ：sin θ = |cos⟨D₁P, n⟩| = |D₁P · n| / (|D₁P||n|)。", "注意是正弦，不是余弦。"],
    solution: (p) => (
      <>
        D₁P · n = {fmt(p.t)}，|D₁P| = √{fmt(4 + (p.t - 2) ** 2)}，sin θ = {fmt(p.t)} / (√3 × √{fmt(4 + (p.t - 2) ** 2)}) ≈ {fmt(sinA(p), 3)}。
      </>
    ),
  },
];

export default function KongjianLesson() {
  const sim = React.useRef<KjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="空间向量与立体几何"
        where={
          <>
            人教 A 版 选择性必修第一册 · 第一章
            <br />空间向量及其运算 · 空间向量基本定理 · 坐标表示 · 用空间向量研究距离、夹角问题
          </>
        }
        lede="在棱长为 2 的正方体里建坐标系，用方向向量和法向量算异面直线所成角、线面角和点到平面的距离。转一转，看看向量和平面在空间里的样子。"
      />
      <Band className="pt-0">
        <KongjianSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="把几何问题变成坐标计算" sub="建系、写坐标、求向量、套公式。" />
        <ConceptCards
          items={[
            { title: "异面直线所成角", body: (<><Fx>cos θ = |u · v| / (|u||v|)</Fx><p>θ ∈ (0, π/2]，所以要加绝对值。</p></>) },
            { title: "线面角", body: (<><Fx>sin θ = |cos⟨u, n⟩|</Fx><p>u 是直线方向向量，n 是平面法向量。线面角 θ ∈ [0, π/2]。</p></>) },
            { title: "二面角", body: (<><p>两平面法向量夹角的余弦是 |cos⟨n₁, n₂⟩|，二面角是它或它的补角，要结合图形判断锐钝。</p></>) },
            { title: "点到平面的距离", body: (<><Fx>d = |AP · n| / |n|</Fx><p>A 是平面内任意一点：AP 在法向量方向上的投影长度。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看正方体" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "正方体 ABCD-A₁B₁C₁D₁ 中，A₁B 与 B₁C 所成的角是？",
              options: ["30°", "45°", "60°", "90°"],
              answer: 2,
              explain: "B₁C ∥ A₁D，△A₁BD 是等边三角形，所以是 60°。用向量：cos θ = 4 / (√8 × √8) = 1/2。",
              verify: () => sim.current?.show("ll1"),
            },
            {
              q: "体对角线 AC₁ 与平面 A₁BD 的位置关系是？",
              options: ["平行", "垂直", "斜交成 45°", "在平面内"],
              answer: 1,
              explain: "AC₁ = (−2, 2, 2) 与法向量 (−1, 1, 1) 共线，所以 AC₁ ⊥ 平面 A₁BD。",
              verify: () => sim.current?.show("lp2"),
            },
            {
              q: "线面角 θ 与直线方向向量、平面法向量夹角 φ 的关系是？",
              options: ["θ = φ", "sin θ = |cos φ|", "cos θ = |cos φ|", "θ = π − φ"],
              answer: 1,
              explain: "法向量与平面垂直，θ 与 φ（或 π − φ）互余，所以 sin θ = |cos φ|。",
              verify: () => sim.current?.show("lp1"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：法向量、距离与线面角</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：棱长为 2 的正方体 ABCD-A₁B₁C₁D₁ 中，以 D 为原点，DA、DC、DD₁ 分别为 x、y、z 轴建立坐标系。点 P 在棱 CC₁ 上，且 CP = {fmt(p.t)}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先写出所有要用到的点的坐标。</li>
              <li>结果保留三位小数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="kongjian" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
