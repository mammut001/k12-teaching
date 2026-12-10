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
import { SuvatSim, type SuvatHandle } from "@/sims/suvat/sim";

type Ex = { u: number; h: number };
const EX: Ex[] = [
  { u: 5, h: 20 },
  { u: 2, h: 45 },
  { u: 8, h: 12 },
  { u: 0, h: 30 },
];
const G = 9.81;
const ans = (p: Ex) => {
  const v = Math.sqrt(p.u * p.u + 2 * G * p.h);
  return { v, t: (v - p.u) / G, avg: (p.u + v) / 2 };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "Calculate the speed of the stone as it reaches the water.",
    unit: "m s⁻¹",
    answer: (p) => ans(p).v,
    hints: (p) => ["列出已知：u、a = g、s = h；没给 t，也不问 t。", "不含 t 的公式：v² = u² + 2as。", `v = √(${p.u}² + 2 × 9.81 × ${p.h})`],
    solution: (p) => `取向下为正：v² = ${p.u}² + 2 × 9.81 × ${p.h}，v = ${fm(ans(p).v)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, Math.sqrt(2 * G * p.h)) && p.u > 0 ? "漏了初速度 u：v² = u² + 2as。" : near(a, p.u * p.u + 2 * G * p.h) ? "还要开根号。" : null),
  },
  {
    key: "t",
    label: () => "Calculate the time taken to reach the water.",
    unit: "s",
    answer: (p) => ans(p).t,
    hints: () => ["现在 v 也知道了。", "v = u + at。", "t = (v − u) ÷ g"],
    solution: (p) => `t = (${fm(ans(p).v)} − ${p.u}) ÷ 9.81 = ${fm(ans(p).t)} s。`,
    diagnose: (a, p) => (near(a, ans(p).v / G) && p.u > 0 ? "要减去初速度：t = (v − u)/a。" : null),
  },
  {
    key: "avg",
    label: () => "Calculate the average velocity during the fall.",
    unit: "m s⁻¹",
    answer: (p) => ans(p).avg,
    hints: () => ["匀加速运动：平均速度 = (u + v) / 2。", "也可以用 s ÷ t 验算。", "两种方法结果应该一样。"],
    solution: (p) => `average velocity = (${p.u} + ${fm(ans(p).v)}) ÷ 2 = ${fm(ans(p).avg)} m s⁻¹（= ${p.h} ÷ ${fm(ans(p).t)}）。`,
  },
];

export default function Ial1A6Lesson() {
  const sim = React.useRef<SuvatHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.6 运动学公式"
        en="Kinematics equations"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 23–25 页
          </>
        }
        lede="匀加速直线运动只有五个量：s、u、v、a、t。拖动 u、a、t，看 v–t 图怎样变；再用右下角的小工具，按“没给也不问的量”挑出该用的公式。"
      />
      <Band className="pt-0">
        <SuvatSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="用 suvat 的三步" sub="列出五个量 → 圈出已知的三个和要求的一个 → 选不含第五个量的公式。" />
        <ConceptCards
          items={[
            {
              title: "适用条件",
              en: "when suvat works",
              body: <p>只适用于直线上的匀加速运动（uniform acceleration）。加速度变化时，回到 v–t 图，用斜率和面积。</p>,
            },
            {
              title: "符号",
              en: "signs",
              body: (
                <>
                  <p>先选一个正方向，所有矢量按这个方向带符号。竖直上抛取向上为正时，a = −9.81 m s⁻²。</p>
                  <Fx>a = −g = −9.81 m s⁻²</Fx>
                </>
              ),
            },
            {
              title: "五个公式",
              en: "the equations",
              body: (
                <>
                  <Fx>v = u + at</Fx>
                  <Fx>s = ut + ½at²</Fx>
                  <Fx>v² = u² + 2as</Fx>
                  <Fx>s = ½(u + v)t</Fx>
                  <p>考试公式表里有前三个，后两个可以由 v–t 图推出。</p>
                </>
              ),
            },
            {
              title: "测 g",
              en: "Core Practical 1",
              body: <p>让物体从不同高度自由下落，测时间。由 s = ½gt²，画 s–t² 图，斜率等于 g/2。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "You know u, a and s, and want v. Which equation?",
              options: ["v = u + at", "s = ut + ½at²", "v² = u² + 2as", "s = ½(u + v)t"],
              answer: 2,
              explain: "没给也不问的是 t，所以选不含 t 的 v² = u² + 2as。右下角选中 t，它会被标红。",
              verify: () => sim.current?.go({ missing: "t" }),
            },
            {
              q: "A ball is thrown straight up at 10 m s⁻¹. At the top, its velocity is…",
              options: ["10 m s⁻¹", "9.81 m s⁻¹", "0", "−10 m s⁻¹"],
              answer: 2,
              explain: "到最高点时速度为 0，但加速度仍是 −9.81 m s⁻²。模拟里 u = 10、a = −9.8、t ≈ 1.0 s 时 v 接近 0。",
              verify: () => sim.current?.go({ u: 10, a: -9.8, t: 1, missing: "s" }),
            },
            {
              q: "A car at 20 m s⁻¹ brakes at −4 m s⁻² for 5 s. How far does it travel?",
              options: ["100 m", "50 m", "20 m", "150 m"],
              answer: 1,
              explain: "5 s 时 v = 20 − 4 × 5 = 0，v–t 图是一个三角形，面积 = ½ × 5 × 20 = 50 m。",
              verify: () => sim.current?.go({ u: 20, a: -4, t: 5, missing: "v" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          labels={["(a)", "(b)", "(c)"]}
          heading={
            <>
              <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">Exam-style 练习</h2>
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。g = 9.81 m s⁻²，忽略空气阻力，取向下为正。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              {p.u > 0 ? `A stone is thrown vertically downwards at ${p.u} m s⁻¹` : "A stone is dropped from rest"} from a bridge {p.h} m above the water. Air resistance is negligible.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                {p.u > 0 ? `从离水面 ${p.h} m 的桥上以 ${p.u} m s⁻¹ 竖直向下扔出一块石头。` : `从离水面 ${p.h} m 的桥上由静止释放一块石头。`}
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1a-6" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
