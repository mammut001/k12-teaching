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
import { LitiSim, type LitiHandle } from "./sim";

/** A cone with base radius r and slant height l. */
type Ex = { r: number; l: number };
const EX: Ex[] = [
  { r: 3, l: 5 },
  { r: 5, l: 13 },
  { r: 6, l: 10 },
  { r: 8, l: 10 },
];
const hOf = (p: Ex) => Math.sqrt(p.l * p.l - p.r * p.r);
const P = Math.PI;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "h",
    label: () => "圆锥的高 h",
    unit: "",
    answer: hOf,
    hints: () => ["高、底面半径、母线组成直角三角形，母线是斜边。", "h = √(l² − r²)。"],
    solution: (p) => <>h = √({p.l}² − {p.r}²) = {fmt(hOf(p))}。</>,
  },
  {
    key: "side",
    label: () => "侧面积（保留两位小数）",
    unit: "",
    answer: (p) => P * p.r * p.l,
    hints: () => ["侧面展开是一个扇形，半径是母线 l，弧长是底面周长 2πr。", "S侧 = ½ × 2πr × l = πrl。"],
    solution: (p) => <>S侧 = π × {p.r} × {p.l} = {p.r * p.l}π ≈ {fmt(P * p.r * p.l, 2)}。</>,
  },
  {
    key: "V",
    label: () => "体积（保留两位小数）",
    unit: "",
    answer: (p) => (P * p.r * p.r * hOf(p)) / 3,
    hints: () => ["V = ⅓ S底 h = ⅓πr²h。"],
    solution: (p) => <>V = ⅓ × π × {p.r}² × {fmt(hOf(p))} = {fmt((p.r * p.r * hOf(p)) / 3)}π ≈ {fmt((P * p.r * p.r * hOf(p)) / 3, 2)}。</>,
    diagnose: (x, p) => (Math.abs(x - P * p.r * p.r * hOf(p)) / (P * p.r * p.r * hOf(p)) < 0.02 ? "锥体的体积要乘 ⅓。" : null),
  },
  {
    key: "deg",
    label: () => "侧面展开图（扇形）的圆心角（度）",
    unit: "°",
    answer: (p) => (360 * p.r) / p.l,
    hints: () => ["扇形弧长 = 底面周长 2πr，扇形半径 = l。", "圆心角 θ = 2πr / l（弧度），再乘 180/π 化成度：360° × r / l。"],
    solution: (p) => <>θ = 360° × {p.r} / {p.l} ≈ {fmt((360 * p.r) / p.l, 2)}°。</>,
  },
];

export default function LitiLesson() {
  const sim = React.useRef<LitiHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="立体几何初步"
        where={
          <>
            人教 A 版 必修第二册 · 第八章
            <br />基本立体图形 · 表面积与体积 · 空间点、直线、平面之间的位置关系
          </>
        }
        lede="把正方体、棱锥、圆柱、圆锥、圆台和球转起来看：看得见的棱画实线，看不见的画虚线，和课本上的直观图一样。调尺寸，表面积和体积跟着变。"
      />
      <Band className="pt-0">
        <LitiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="表面积与体积" sub="柱、锥、台、球四类公式，台体介于柱和锥之间。" />
        <ConceptCards
          items={[
            { title: "柱体", body: (<><Fx>V = Sh</Fx><p>圆柱侧面展开是矩形：S侧 = 2πrh。</p></>) },
            { title: "锥体", body: (<><Fx>V = ⅓Sh</Fx><p>圆锥侧面展开是扇形：S侧 = πrl。等底等高的锥体体积是柱体的 ⅓。</p></>) },
            { title: "台体", body: (<><Fx>V = ⅓h(S′ + √(S′S) + S)</Fx><p>S′ = 0 时变成锥体，S′ = S 时变成柱体。</p></>) },
            { title: "球", body: (<><Fx>S = 4πR²，V = ⁴⁄₃πR³</Fx><p>正方体的外接球直径等于体对角线 √3 a，内切球直径等于棱长 a。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再转一转" sub="先选一个答案，再按“看图形”。" />
        <PredictQuiz
          verifyLabel="看图形"
          items={[
            {
              q: "棱长为 2 的正方体，外接球的半径是？",
              options: ["1", "√2", "√3", "2"],
              answer: 2,
              explain: "外接球的直径是体对角线 2√3，半径 √3。",
              verify: () => sim.current?.show("cube", { r: 2 }),
            },
            {
              q: "圆锥的侧面展开图是什么形状？",
              options: ["三角形", "扇形", "梯形", "矩形"],
              answer: 1,
              explain: "母线绕顶点转一圈，展开后是以母线为半径的扇形，弧长等于底面周长。",
              verify: () => sim.current?.show("cone", { r: 3, h: 4 }),
            },
            {
              q: "等底等高的圆柱和圆锥，体积之比是？",
              options: ["1 : 1", "2 : 1", "3 : 1", "3 : 2"],
              answer: 2,
              explain: "V柱 = πr²h，V锥 = ⅓πr²h。",
              verify: () => sim.current?.show("cyl", { r: 3, h: 4 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：圆锥的高、侧面积、体积与展开图</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：圆锥的底面半径为 {p.r}，母线长为 {p.l}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>π 取计算器上的值，结果保留两位小数。</li>
              <li>把上面的模拟切到圆锥，调到同样的尺寸可以对照。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="liti" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
