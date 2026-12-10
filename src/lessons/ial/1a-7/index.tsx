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

type Ex = { T: number; th: number; m: number };
const EX: Ex[] = [
  { T: 50, th: 30, m: 20 },
  { T: 80, th: 40, m: 25 },
  { T: 120, th: 25, m: 40 },
  { T: 60, th: 35, m: 15 },
];
const rad = (d: number) => (d * Math.PI) / 180;
const ans = (p: Ex) => {
  const h = p.T * Math.cos(rad(p.th)),
    v = p.T * Math.sin(rad(p.th));
  return { h, v, fr: h, R: p.m * 9.81 - v };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "h",
    label: () => "Calculate the horizontal component of the tension.",
    unit: "N",
    answer: (p) => ans(p).h,
    hints: () => ["分量 = 力 × 夹角的余弦或正弦。", "θ 是绳子和水平方向的夹角，所以水平分量用 cos。", "T cosθ"],
    solution: (p) => `T cosθ = ${p.T} × cos${p.th}° = ${fm(ans(p).h)} N。`,
    diagnose: (a, p) => (near(a, ans(p).v) ? "sin 和 cos 用反了：和角 θ 相邻的分量用 cosθ。" : null),
  },
  {
    key: "v",
    label: () => "Calculate the vertical component of the tension.",
    unit: "N",
    answer: (p) => ans(p).v,
    hints: () => ["竖直分量是和 θ 相对的那条边。", "用 sinθ。", "T sinθ"],
    solution: (p) => `T sinθ = ${p.T} × sin${p.th}° = ${fm(ans(p).v)} N。`,
    diagnose: (a, p) => (near(a, ans(p).h) ? "sin 和 cos 用反了。" : null),
  },
  {
    key: "fr",
    label: () => "The sledge moves at constant velocity. State the size of the friction force.",
    unit: "N",
    answer: (p) => ans(p).fr,
    hints: () => ["constant velocity 表示合力为零（Newton’s first law）。", "水平方向：拉力的水平分量 = 摩擦力。", "用 (a) 的答案。"],
    solution: (p) => `匀速，水平方向合力为零：friction = T cosθ = ${fm(ans(p).fr)} N。`,
  },
  {
    key: "R",
    label: () => "Calculate the normal contact force from the ground. (g = 9.81 N kg⁻¹)",
    unit: "N",
    answer: (p) => ans(p).R,
    hints: (p) => [
      "竖直方向也平衡：向上的力之和 = 向下的力之和。",
      "向上：支持力 R 和拉力的竖直分量；向下：重量 W = mg。",
      `R = ${p.m} × 9.81 − T sinθ`,
    ],
    solution: (p) => `R + T sinθ = mg，R = ${fm(p.m * 9.81)} − ${fm(ans(p).v)} = ${fm(ans(p).R)} N。拉绳向上提，地面的支持力反而变小。`,
    diagnose: (a, p) => (near(a, p.m * 9.81 + ans(p).v) ? "拉力的竖直分量向上，帮着“托”雪橇，应该减去。" : near(a, p.m * 9.81) ? "支持力不等于重量：拉力的竖直分量也在向上托。" : null),
  },
];

export default function Ial1A7Lesson() {
  const sim = React.useRef<ForceSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.7 矢量分解"
        en="Resolving vectors"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 26–27 页
          </>
        }
        lede="把一个力拆成两个互相垂直的分量（components），两个方向就可以分开算。先在斜面上看重力怎样拆，再看任意一个力的水平和竖直分量。"
      />
      <Band className="pt-0">
        <ForceSim ref={sim} lang="ial" modes={["incline", "compose"]} />
      </Band>

      <Band ruled>
        <BandTitle title="一个力，两个分量" sub="分量的大小只和力的大小、夹角有关。分完以后，两个方向互不影响。" />
        <ConceptCards
          items={[
            {
              title: "水平和竖直",
              en: "horizontal and vertical components",
              body: (
                <>
                  <Fx>F_H = F cosθ</Fx>
                  <Fx>F_V = F sinθ</Fx>
                  <p>θ 是力与水平方向的夹角。和 θ 相邻的分量用 cos，相对的用 sin。</p>
                </>
              ),
            },
            {
              title: "斜面上的重量",
              en: "weight on a slope",
              body: (
                <>
                  <Fx>along the slope: W sinθ</Fx>
                  <Fx>perpendicular: W cosθ</Fx>
                  <p>检查方法：θ = 0 时，沿斜面的分量应为 0。</p>
                </>
              ),
            },
            {
              title: "为什么要分解",
              en: "why resolve",
              body: <p>互相垂直的方向彼此独立。平衡问题里分别写出“水平方向合力为零”和“竖直方向合力为零”；有加速度时，只在加速度方向用 ΣF = ma。</p>,
            },
            {
              title: "和抛体的关系",
              en: "link to projectiles",
              body: <p>1A.8 抛体运动把初速度分解成水平分量 u cosθ 和竖直分量 u sinθ，两个方向分开用 suvat，就是同一个思路。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "As a slope gets steeper, the component of weight along the slope…",
              options: ["increases", "decreases", "stays the same", "becomes zero"],
              answer: 0,
              explain: "沿斜面的分量是 W sinθ，θ 越大 sinθ 越大；垂直斜面的分量 W cosθ 则越来越小。",
              verify: () => sim.current?.go({ mode: "incline", incline: { th: 5, m: 2, mu: 0.8 }, sweepTo: 38 }),
            },
            {
              q: "At what slope angle are the two components of weight equal?",
              options: ["30°", "45°", "60°", "90°"],
              answer: 1,
              explain: "W sinθ = W cosθ 时 tanθ = 1，θ = 45°。",
              verify: () => sim.current?.go({ mode: "incline", incline: { th: 45, m: 2, mu: 1 } }),
            },
            {
              q: "A 10 N force acts at 30° above the horizontal. Its horizontal component is…",
              options: ["5.0 N", "8.7 N", "10 N", "11.5 N"],
              answer: 1,
              explain: "10 × cos30° ≈ 8.7 N；竖直分量是 10 × sin30° = 5.0 N。打开“Resultant components”看虚线。",
              verify: () => sim.current?.go({ mode: "compose", F1: { x: 8.66, y: 5 }, F2: { x: 0, y: 0 }, opt: { comp: true, tri: false } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          labels={["(a)", "(b)", "(c)", "(d)"]}
          heading={
            <>
              <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">Exam-style 练习</h2>
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。g 取 9.81 N kg⁻¹。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A child pulls a sledge of mass {p.m} kg along horizontal snow using a rope. The tension in the rope is {p.T} N and the rope makes an angle of {p.th}° with the horizontal.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                用绳拉质量 {p.m} kg 的雪橇在水平雪地上运动，绳的拉力 {p.T} N，与水平方向成 {p.th}°。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1a-7" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
