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
import { CollisionSim, type CollisionHandle } from "@/sims/collision/sim";

type Ex = { m: number; u: number; v: number; t: number; what: string };
const EX: Ex[] = [
  { m: 0.15, u: 20, v: 15, t: 0.01, what: "cricket ball" },
  { m: 0.06, u: 30, v: 25, t: 0.004, what: "tennis ball" },
  { m: 0.45, u: 12, v: 8, t: 0.02, what: "football" },
  { m: 0.2, u: 10, v: 10, t: 0.05, what: "rubber ball" },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "p",
    label: () => "Calculate the momentum of the ball before it hits the wall.",
    unit: "kg m s⁻¹",
    answer: (p) => p.m * p.u,
    hints: () => ["p = mv。", "动量是矢量：取朝向墙为正方向。", "单位 kg m s⁻¹（= N s）。"],
    solution: (p) => `p = ${p.m} × ${p.u} = ${fm(p.m * p.u)} kg m s⁻¹。`,
  },
  {
    key: "dp",
    label: () => "Calculate the magnitude of the change in momentum.",
    unit: "kg m s⁻¹",
    answer: (p) => p.m * (p.u + p.v),
    hints: () => ["反弹后速度方向相反，要取负号。", "Δp = m(−v) − m(u) = −m(u + v)。", "大小是 m(u + v)。"],
    solution: (p) => `|Δp| = ${p.m} × (${p.u} + ${p.v}) = ${fm(p.m * (p.u + p.v))} kg m s⁻¹。`,
    diagnose: (a, p) => (near(a, p.m * Math.abs(p.u - p.v)) ? "速度反向了！变化量是 u + v，不是 u − v。" : null),
  },
  {
    key: "F",
    label: (p) => `The ball is in contact with the wall for ${p.t} s. Calculate the average force on the ball.`,
    unit: "N",
    answer: (p) => (p.m * (p.u + p.v)) / p.t,
    hints: () => ["牛顿第二定律的动量形式：F = Δp/Δt。", "用 (b) 的动量变化。", "除以接触时间。"],
    solution: (p) => `F = ${fm(p.m * (p.u + p.v))} ÷ ${p.t} = ${fm((p.m * (p.u + p.v)) / p.t)} N。`,
    diagnose: (a, p) => (near(a, (p.m * Math.abs(p.u - p.v)) / p.t) ? "Δp 要用 m(u + v)。" : null),
  },
  {
    key: "F2",
    label: () => "A softer wall doubles the contact time, with the same speeds. Calculate the new average force.",
    unit: "N",
    answer: (p) => (p.m * (p.u + p.v)) / (2 * p.t),
    hints: () => ["动量变化不变。", "F = Δp/Δt，Δt 加倍。", "力减半。"],
    solution: (p) => `F = ${fm(p.m * (p.u + p.v))} ÷ ${2 * p.t} = ${fm((p.m * (p.u + p.v)) / (2 * p.t))} N。`,
  },
];

export default function Ial1C1Lesson() {
  const sim = React.useRef<CollisionHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1C.1 动量"
        en="Momentum"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1C Momentum
            <br />
            Student Book 1 第 48–49 页
          </>
        }
        lede="小车撞上弹簧缓冲器后弹回：动量的变化相同，软弹簧让碰撞时间变长，作用力就小。F–t 图下的面积就是动量的变化。"
      />
      <Band className="pt-0">
        <CollisionSim ref={sim} lang="ial" modes={["wall", "collide"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Force = rate of change of momentum." />
        <ConceptCards
          items={[
            {
              title: "动量",
              en: "momentum",
              body: (
                <>
                  <Fx>p = mv</Fx>
                  <p>矢量，单位 kg m s⁻¹。计算前先规定正方向。</p>
                </>
              ),
            },
            {
              title: "牛顿第二定律",
              en: "Newton’s second law",
              body: (
                <>
                  <Fx>F = Δp / Δt</Fx>
                  <p>质量不变时就是 F = ma。</p>
                </>
              ),
            },
            {
              title: "冲量",
              en: "impulse",
              body: (
                <>
                  <Fx>FΔt = Δp</Fx>
                  <p>F–t 图线下的面积。单位 N s，与 kg m s⁻¹ 相同。</p>
                </>
              ),
            },
            {
              title: "安全设计",
              en: "crumple zones, airbags",
              body: <p>动量变化由速度决定，无法改变；延长碰撞时间能减小平均作用力：汽车溃缩区、安全气囊、跳远沙坑。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "The same cart hits a soft bumper and then a stiff bumper at the same speed. The impulse is…",
              options: ["larger for the soft bumper", "larger for the stiff bumper", "the same", "zero for both"],
              answer: 2,
              explain: "两次都是以 u 撞上、以 u 弹回，Δp = 2mu 相同，F–t 曲线下的面积相同。",
              verify: () => sim.current?.go({ mode: "wall", c: { m: 1, u: 1, hard: true } }),
            },
            {
              q: "The stiff bumper gives a … peak force.",
              options: ["larger", "smaller", "equal", "zero"],
              answer: 0,
              explain: "面积相同但时间更短，所以力更大。看实线和虚线的高低。",
              verify: () => sim.current?.go({ mode: "wall", c: { m: 1, u: 1.5, hard: true } }),
            },
            {
              q: "Double the speed of the cart hitting the bumper. The change in momentum…",
              options: ["stays the same", "doubles", "quadruples", "halves"],
              answer: 1,
              explain: "Δp = 2mu 与速度成正比。",
              verify: () => sim.current?.go({ mode: "wall", c: { m: 1, u: 2, hard: false } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A {p.what} of mass {p.m} kg hits a wall at {p.u} m s⁻¹ and rebounds along the same line at {p.v} m s⁻¹.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                质量 {p.m} kg 的球以 {p.u} m s⁻¹ 垂直撞墙，以 {p.v} m s⁻¹ 沿原直线弹回。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1c-1" only={["1bc"]} title="1B Energy · 1C Momentum" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
