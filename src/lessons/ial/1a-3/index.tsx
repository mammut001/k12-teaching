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
import { ForceSim, type ForceSimHandle } from "@/sims/forces/sim";

type Ex = { F1: number; F2: number; m: number };
const EX: Ex[] = [
  { F1: 600, F2: 800, m: 400 },
  { F1: 900, F2: 1200, m: 1500 },
  { F1: 500, F2: 1200, m: 520 },
  { F1: 2400, F2: 700, m: 1000 },
];
const ans = (p: Ex) => {
  const F = Math.hypot(p.F1, p.F2);
  return { F, th: (Math.atan2(p.F2, p.F1) * 180) / Math.PI, a: F / p.m };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "F",
    label: () => "Calculate the magnitude of the resultant force.",
    unit: "N",
    answer: (p) => ans(p).F,
    hints: () => ["两个力互相垂直（due east 和 due north）。", "互相垂直的两个力，合力用勾股定理（Pythagoras）。", "F = √(F₁² + F₂²)"],
    solution: (p) => `F = √(${p.F1}² + ${p.F2}²) = ${fm(ans(p).F)} N。`,
    diagnose: (a, p) => (near(a, p.F1 + p.F2) ? "只有同方向的力才能直接相加。这两个力互相垂直，要用勾股定理。" : null),
  },
  {
    key: "th",
    label: () => "Calculate the angle between the resultant force and due east.",
    unit: "°",
    answer: (p) => ans(p).th,
    check: (a, w) => Math.abs(a - w) <= 1,
    hints: (p) => ["画出矢量三角形：东向的力是邻边，北向的力是对边。", "tanθ = opposite ÷ adjacent。", `θ = tan⁻¹(${p.F2} ÷ ${p.F1})`],
    solution: (p) => `θ = tan⁻¹(${p.F2}/${p.F1}) = ${ans(p).th.toFixed(1)}°，方向北偏东 ${(90 - ans(p).th).toFixed(1)}°（即东偏北 ${ans(p).th.toFixed(1)}°）。`,
    diagnose: (a, p) => (Math.abs(a - (90 - ans(p).th)) < 1.5 ? "这是和正北方向的夹角。题目问的是和正东方向的夹角。" : null),
  },
  {
    key: "a",
    label: (p) => `The boat has a mass of ${p.m} kg. Calculate its initial acceleration, assuming no other horizontal forces act.`,
    unit: "m s⁻²",
    answer: (p) => ans(p).a,
    hints: () => ["用 Newton’s second law：a = ΣF ÷ m。", "ΣF 是 (a) 求出的合力。", "a 的方向和合力方向相同。"],
    solution: (p) => `a = ${fm(ans(p).F)} ÷ ${p.m} = ${fm(ans(p).a)} m s⁻²，方向与合力相同。`,
    diagnose: (a, p) => (near(a, (p.F1 + p.F2) / p.m) ? "合力不是两个力直接相加，先用 (a) 的结果。" : null),
  },
];

export default function Ial1A3Lesson() {
  const sim = React.useRef<ForceSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.3 力的合成"
        en="Adding forces"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 15–16 页
          </>
        }
        lede="力是矢量，相加时要考虑方向。拖动两个蓝色箭头的端点，看合力（resultant force）怎样随夹角变化。"
      />
      <Band className="pt-0">
        <ForceSim ref={sim} lang="ial" modes={["compose"]} />
      </Band>

      <Band ruled>
        <BandTitle title="三种情况" sub="同一直线、互相垂直、任意角度。考试中前两种用计算，第三种常用比例作图（scale drawing）。" />
        <ConceptCards
          items={[
            {
              title: "同一直线上",
              en: "forces in a line",
              body: (
                <>
                  <p>先规定一个正方向，同向相加、反向相减。结果的正负就是合力的方向。</p>
                  <Fx>ΣF = 8 N + (−6 N) = 2 N</Fx>
                </>
              ),
            },
            {
              title: "互相垂直",
              en: "perpendicular forces",
              body: (
                <>
                  <Fx>F = √(F₁² + F₂²)</Fx>
                  <Fx>tanθ = F₂ / F₁</Fx>
                  <p>θ 是合力与 F₁ 的夹角。答案要同时写大小和方向。</p>
                </>
              ),
            },
            {
              title: "任意角度",
              en: "non-perpendicular forces",
              body: (
                <>
                  <p>平行四边形法则：以两个力为邻边作平行四边形，对角线就是合力。也可以把第二个力平移到第一个力的末端，首尾相接（tip-to-tail），从起点到终点的箭头就是合力。</p>
                  <p>考试中用比例作图，写清比例尺，例如 1 cm : 1 N。</p>
                </>
              ),
            },
            {
              title: "受力图",
              en: "free-body diagram",
              body: (
                <>
                  <p>只画研究对象一个物体，每个力从作用点画出，标上名称和大小。合力为零时物体处于平衡（equilibrium）：静止或匀速直线运动。</p>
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
              q: "Two forces of 8 N and 6 N act on an object. Which resultant is impossible?",
              options: ["2 N", "10 N", "14 N", "15 N"],
              answer: 3,
              explain: "合力最大 8 + 6 = 14 N（同向），最小 8 − 6 = 2 N（反向），15 N 不可能。看夹角从 0° 转到 180° 时合力的变化范围。",
              verify: () => sim.current?.go({ F1: { x: 8, y: 0 }, F2: { x: 6, y: 0 }, sweep: true }),
            },
            {
              q: "8 N east and 6 N north. What is the resultant?",
              options: ["14 N", "2 N", "10 N", "48 N"],
              answer: 2,
              explain: "√(8² + 6²) = 10 N，方向东偏北 tan⁻¹(6/8) ≈ 37°。",
              verify: () => sim.current?.go({ F1: { x: 8, y: 0 }, F2: { x: 0, y: 6 } }),
            },
            {
              q: "Two 10 N forces act at 120° to each other. The resultant is…",
              options: ["0 N", "10 N", "17.3 N", "20 N"],
              answer: 1,
              explain: "平行四边形被对角线分成两个等边三角形，合力也是 10 N。",
              verify: () => sim.current?.go({ F1: { x: 10, y: 0 }, F2: { x: -5, y: 8.66 } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。先画矢量三角形。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              Two ropes pull a boat. One rope pulls due east with a force of {p.F1} N and the other pulls due north with a force of {p.F2} N.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                两根绳拉一条船：一根向正东 {p.F1} N，一根向正北 {p.F2} N。
              </span>
            </p>
          )}
          onComplete={(p) => {
            const k = 10 / Math.max(p.F1, p.F2);
            sim.current?.go({ F1: { x: p.F1 * k, y: 0 }, F2: { x: 0, y: p.F2 * k } });
          }}
          completeLabel="在模拟里按比例画出来"
        />
      </Band>

      <ChapterMap course={IAL} current="1a-3" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
