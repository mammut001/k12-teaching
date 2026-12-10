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
import { flight, ObliqueSim, type ObliqueHandle } from "@/sims/oblique/sim";

type Ex = { u: number; th: number };
const EX: Ex[] = [
  { u: 20, th: 30 },
  { u: 15, th: 45 },
  { u: 25, th: 60 },
  { u: 12, th: 20 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "ux",
    label: () => "Calculate the horizontal component of the initial velocity.",
    unit: "m s⁻¹",
    answer: (p) => flight(p).ux,
    hints: () => ["把初速度分解成水平和竖直两个分量。", "θ 是与水平方向的夹角：水平分量用 cos。", "u cosθ"],
    solution: (p) => `u cosθ = ${p.u} × cos${p.th}° = ${fm(flight(p).ux)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, flight(p).uy) ? "sin 和 cos 用反了。" : null),
  },
  {
    key: "T",
    label: () => "Calculate the time of flight.",
    unit: "s",
    answer: (p) => flight(p).T,
    hints: () => ["竖直方向：初速度 u sinθ，加速度 −g，落回地面时竖直位移 s = 0。", "上升时间 t = u sinθ / g，下降时间相同。", "T = 2u sinθ / g"],
    solution: (p) => `T = 2 × ${p.u} × sin${p.th}° ÷ 9.81 = ${fm(flight(p).T)} s。`,
    diagnose: (a, p) => (near(a, flight(p).T / 2) ? "这是到最高点的时间，落回地面还要再下降同样长的时间。" : near(a, (2 * flight(p).ux) / 9.81) ? "竖直方向要用竖直分量 u sinθ。" : null),
  },
  {
    key: "H",
    label: () => "Calculate the maximum height reached.",
    unit: "m",
    answer: (p) => flight(p).H,
    hints: () => ["最高点竖直速度为 0。", "竖直方向：v² = u² + 2as，v = 0。", "H = (u sinθ)² / 2g"],
    solution: (p) => `H = (${fm(flight(p).uy)})² ÷ (2 × 9.81) = ${fm(flight(p).H)} m。`,
    diagnose: (a, p) => (near(a, (p.u * p.u) / (2 * 9.81)) ? "要用竖直分量 u sinθ，不是 u。" : null),
  },
  {
    key: "R",
    label: () => "Calculate the horizontal distance travelled before it lands.",
    unit: "m",
    answer: (p) => flight(p).R,
    hints: () => ["水平方向没有加速度，做匀速运动。", "range = 水平分量 × 飞行时间。", "用 (a) 和 (b) 的答案相乘。"],
    solution: (p) => `range = ${fm(flight(p).ux)} × ${fm(flight(p).T)} = ${fm(flight(p).R)} m。`,
    diagnose: (a, p) => (near(a, flight(p).ux * flight(p).T / 2) ? "飞行时间要用全程时间，不是到最高点的时间。" : null),
  },
];

export default function Ial1A8Lesson() {
  const sim = React.useRef<ObliqueHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.8 抛体运动"
        en="Projectiles"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 28–29 页
          </>
        }
        lede="把初速度拆成水平和竖直两个分量：水平方向匀速，竖直方向是加速度为 −g 的匀变速运动。调一调速度和角度，看射程和最大高度怎样变。"
      />
      <Band className="pt-0">
        <ObliqueSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="两个方向，各算各的" sub="唯一把两个方向连起来的量是时间 t。" />
        <ConceptCards
          items={[
            {
              title: "分解初速度",
              en: "resolve u",
              body: (
                <>
                  <Fx>u_H = u cosθ</Fx>
                  <Fx>u_V = u sinθ</Fx>
                </>
              ),
            },
            {
              title: "水平方向",
              en: "horizontal",
              body: (
                <>
                  <p>不计空气阻力时水平方向不受力，速度不变。</p>
                  <Fx>s_H = u cosθ × t</Fx>
                </>
              ),
            },
            {
              title: "竖直方向",
              en: "vertical",
              body: (
                <>
                  <p>a = −9.81 m s⁻²，用 suvat。最高点竖直速度为 0，但水平速度不为 0。</p>
                  <Fx>t_up = u sinθ / g</Fx>
                </>
              ),
            },
            {
              title: "射程",
              en: "range on level ground",
              body: (
                <>
                  <Fx>R = u² sin2θ / g</Fx>
                  <p>θ = 45° 时射程最大；θ 和 90° − θ 射程相同。中文课本里的平抛运动就是 θ = 0 的特殊情况。</p>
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
              q: "At a fixed launch speed on level ground, which angle gives the longest range?",
              options: ["30°", "45°", "60°", "90°"],
              answer: 1,
              explain: "R = u² sin2θ / g，sin2θ 在 θ = 45° 时最大，等于 1。",
              verify: () => sim.current?.go({ th: 45, comp: false }),
            },
            {
              q: "A ball is launched at 30° and again at 60°, same speed. The ranges are…",
              options: ["30° goes further", "60° goes further", "the same", "impossible to tell"],
              answer: 2,
              explain: "sin60° = sin120°，所以射程相同；60° 的飞得更高、用时更长。虚线是互补角的轨迹。",
              verify: () => sim.current?.go({ th: 30, comp: true }),
            },
            {
              q: "At the highest point, the projectile’s velocity is…",
              options: ["zero", "vertical", "horizontal, equal to u cosθ", "equal to u"],
              answer: 2,
              explain: "最高点竖直分量为 0，只剩不变的水平分量 u cosθ。看飞到顶点时的箭头。",
              verify: () => sim.current?.go({ th: 55, comp: false }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。g = 9.81 m s⁻²，地面水平，忽略空气阻力。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A ball is kicked from level ground with a velocity of {p.u} m s⁻¹ at {p.th}° above the horizontal.
              <span className="mt-2 block text-[15px] text-muted-foreground">从水平地面以 {p.u} m s⁻¹、与水平方向成 {p.th}° 踢出一个球。</span>
            </p>
          )}
          onComplete={(p) => sim.current?.go({ u: p.u, th: p.th, comp: false })}
          completeLabel="Launch it in the simulation"
        />
      </Band>

      <ChapterMap course={IAL} current="1a-8" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
