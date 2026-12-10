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
import { piText, SanjiaoSim, type SjHandle } from "./sim";

/** y = A sin(ωx + φ): a highest point and the next zero to its right are given. */
type Ex = { A: number; w: number; deg: number };
const EX: Ex[] = [
  { A: 2, w: 2, deg: 60 },
  { A: 3, w: 1, deg: -30 },
  { A: 1, w: 3, deg: 45 },
  { A: 2, w: 4, deg: 30 },
];
const ph = (p: Ex) => (p.deg * Math.PI) / 180;
const xMax = (p: Ex) => (Math.PI / 2 - ph(p)) / p.w;
const xZero = (p: Ex) => xMax(p) + Math.PI / (2 * p.w);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "A",
    label: () => "A 的值",
    unit: "",
    answer: (p) => p.A,
    hints: () => ["最高点的纵坐标就是振幅 A（A > 0）。"],
    solution: (p) => <>A = {p.A}。</>,
  },
  {
    key: "w",
    label: () => "ω 的值",
    unit: "",
    answer: (p) => p.w,
    hints: (p) => ["从最高点到相邻的零点，是四分之一个周期。", <>T/4 = {piText(xZero(p))} − {piText(xMax(p))} = {piText(xZero(p) - xMax(p))}。</>, "再用 T = 2π/ω。"],
    solution: (p) => <>T = 4 × {piText(xZero(p) - xMax(p))} = {piText((2 * Math.PI) / p.w)}，ω = 2π/T = {p.w}。</>,
    diagnose: (x, p) => (Math.abs(x - p.w / 2) < 0.01 ? "这段是 T/4，不是 T/2。" : null),
  },
  {
    key: "phi",
    label: () => "φ 对应的角度（单位：度）",
    unit: "°",
    answer: (p) => p.deg,
    hints: (p) => ["最高点处 ωx + φ = π/2 + 2kπ。", <>代入：{p.w} × {piText(xMax(p))} + φ = π/2。</>, "再结合 |φ| < π/2 取值，最后换算成度。"],
    solution: (p) => <>φ = π/2 − {piText(p.w * xMax(p))} = {piText(ph(p))}，即 {p.deg}°。</>,
  },
  {
    key: "f0",
    label: () => "f(0) 的值",
    unit: "",
    answer: (p) => p.A * Math.sin(ph(p)),
    hints: () => ["f(0) = A sin φ。"],
    solution: (p) => <>f(0) = {p.A} sin({p.deg}°) ≈ {fmt(p.A * Math.sin(ph(p)), 3)}。</>,
  },
];

export default function SanjiaoLesson() {
  const sim = React.useRef<SjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="三角函数"
        where={
          <>
            人教 A 版 必修第一册 · 第五章
            <br />任意角和弧度制 · 三角函数的概念与诱导公式 · 图像与性质 · 恒等变换 · y = A sin(ωx + φ)
          </>
        }
        lede="在单位圆上拖动点 P，它的纵坐标就是 sin α，横坐标就是 cos α。把 α 展开到横轴上，就得到正弦曲线。再调 A、ω、φ，看曲线怎样伸缩和平移。"
      />
      <Band className="pt-0">
        <SanjiaoSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="从单位圆到正弦曲线" sub="三角函数是定义在单位圆上的。" />
        <ConceptCards
          items={[
            { title: "定义", body: (<><p>角 α 的终边与单位圆交于 P(x, y)：sin α = y，cos α = x，tan α = y/x（x ≠ 0）。</p><Fx>sin²α + cos²α = 1</Fx></>) },
            { title: "弧度制", body: (<><p>180° = π rad。弧长 l = |α|r，扇形面积 S = ½lr。</p></>) },
            { title: "诱导公式", body: (<><p>“奇变偶不变，符号看象限”。例如 sin(π − α) = sin α，cos(π/2 − α) = sin α。</p></>) },
            { title: "y = A sin(ωx + φ)", body: (<><p>振幅 A，周期 T = 2π/ω，初相 φ。</p><Fx>两角和：sin(α + β) = sin α cos β + cos α sin β</Fx></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“验证”。" />
        <PredictQuiz
          verifyLabel="验证"
          items={[
            {
              q: "sin 150° 等于多少？",
              options: ["−1/2", "1/2", "√3/2", "−√3/2"],
              answer: 1,
              explain: "150° 在第二象限，sin 150° = sin(180° − 30°) = sin 30° = 1/2。",
              verify: () => sim.current?.circle(150),
            },
            {
              q: "y = sin 2x 的最小正周期是？",
              options: ["π/2", "π", "2π", "4π"],
              answer: 1,
              explain: "T = 2π/ω = 2π/2 = π，横坐标压缩到原来的一半。",
              verify: () => sim.current?.wave(1, 2, 0),
            },
            {
              q: "y = sin(x + π/3) 的图像怎样由 y = sin x 得到？",
              options: ["向左平移 π/3", "向右平移 π/3", "向上平移 π/3", "向下平移 π/3"],
              answer: 0,
              explain: "x 换成 x + π/3，是向左平移 π/3。“左加右减”。",
              verify: () => sim.current?.wave(1, 1, Math.PI / 3),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由图像特征求解析式</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：函数 f(x) = A sin(ωx + φ)（A &gt; 0，ω &gt; 0，|φ| &lt; π/2）的图像上有一个最高点 ({piText(xMax(p))}, {p.A})，它右侧相邻的第一个零点是 ({piText(xZero(p))}, 0)。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>相邻最高点与零点相差 T/4，相邻两个零点相差 T/2。</li>
              <li>求 φ 时，代入最高点最稳妥。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="sanjiao" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
