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
import { NewtonSim, type NewtonSimHandle } from "@/sims/newton/sim";

type Ex = { m: number; D: number; R: number; v: number };
const EX: Ex[] = [
  { m: 1200, D: 3000, R: 600, v: 20 },
  { m: 900, D: 2700, R: 450, v: 25 },
  { m: 1500, D: 4500, R: 1500, v: 30 },
  { m: 800, D: 2000, R: 400, v: 16 },
];
const ans = (p: Ex) => {
  const F = p.D - p.R,
    a = F / p.m,
    t = p.v / a;
  return { F, a, t, s: 0.5 * a * t * t };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "F",
    label: () => "Calculate the resultant force on the car.",
    unit: "N",
    answer: (p) => ans(p).F,
    hints: () => ["水平方向有两个力：driving force 向前，resistive force 向后。", "规定向前为正，反向的力取负。", "ΣF = D − R"],
    solution: (p) => `ΣF = ${p.D} − ${p.R} = ${fm(ans(p).F)} N，方向向前。`,
    diagnose: (a, p) => (near(a, p.D + p.R) ? "阻力和运动方向相反，要减去。" : null),
  },
  {
    key: "a",
    label: () => "Calculate the acceleration of the car.",
    unit: "m s⁻²",
    answer: (p) => ans(p).a,
    hints: () => ["Newton’s second law: ΣF = ma。", "ΣF 一定是合力。", "a = ΣF ÷ m"],
    solution: (p) => `a = ${fm(ans(p).F)} ÷ ${p.m} = ${fm(ans(p).a)} m s⁻²。`,
    diagnose: (a, p) => (near(a, p.D / p.m) ? "用了 driving force 而不是合力，漏掉了阻力。" : null),
  },
  {
    key: "t",
    label: (p) => `Calculate the time taken to reach ${p.v} m s⁻¹ from rest.`,
    unit: "s",
    answer: (p) => ans(p).t,
    hints: () => ["从静止开始匀加速：v = u + at，u = 0。", "t = v ÷ a。", "用 (b) 的加速度。"],
    solution: (p) => `t = ${p.v} ÷ ${fm(ans(p).a)} = ${fm(ans(p).t)} s。`,
  },
  {
    key: "s",
    label: () => "Calculate the distance travelled in this time.",
    unit: "m",
    answer: (p) => ans(p).s,
    hints: () => ["匀加速运动：s = ut + ½at²，或 s = (u + v)t / 2。", "u = 0。", "平均速度是 v/2。"],
    solution: (p) => `s = (0 + ${p.v}) × ${fm(ans(p).t)} ÷ 2 = ${fm(ans(p).s)} m。`,
    diagnose: (a, p) => (near(a, p.v * ans(p).t) ? "汽车在加速，不是一直以末速度行驶，要用平均速度 v/2。" : null),
  },
];

export default function Ial1A5Lesson() {
  const sim = React.useRef<NewtonSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.5 牛顿运动定律"
        en="Newton’s laws of motion"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 20–22 页
          </>
        }
        lede="合力决定加速度。拉一拉箱子，看合力为零时为什么它不动；再坐一次电梯，看秤的读数和加速度方向的关系。"
      />
      <Band className="pt-0">
        <NewtonSim ref={sim} lang="ial" />
        <p className="mt-3 max-w-[60em] text-[13px] text-muted-foreground">
          模拟里用 μ 设定摩擦力的大小（μ 不在 IAL 考纲里，只是为了方便调节）；IAL 题目中 g 取 9.81 m s⁻²，模拟里为了读数整齐取 10 m s⁻²。
        </p>
      </Band>

      <Band ruled>
        <BandTitle title="三条定律" sub="IAL 常考：用第二定律计算，用第三定律辨认作用力与反作用力（Newton’s third law pairs）。" />
        <ConceptCards
          items={[
            {
              title: "第一定律",
              en: "Newton’s first law",
              body: <p>合力为零时，物体保持静止或匀速直线运动。所以“在动”不需要力，“改变运动”才需要力。</p>,
            },
            {
              title: "第二定律",
              en: "Newton’s second law",
              body: (
                <>
                  <Fx>ΣF = ma</Fx>
                  <p>ΣF 是合力，a 与 ΣF 同方向。重量 W = mg，g = 9.81 N kg⁻¹。</p>
                </>
              ),
            },
            {
              title: "第三定律",
              en: "Newton’s third law",
              body: (
                <>
                  <p>A 对 B 施力，B 同时对 A 施一个大小相等、方向相反的力。一对力：同种性质、作用在两个不同物体上。</p>
                  <p>人站在地上：地球拉人的重力，和人拉地球的引力是一对；地面对人的支持力不是重力的反作用力。</p>
                </>
              ),
            },
            {
              title: "电梯里的秤",
              en: "apparent weight",
              body: (
                <>
                  <Fx>R = m(g + a)</Fx>
                  <p>取向上为正。秤读的是支持力 R，不是重量。加速度向上时读数变大，向下时变小。</p>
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
              q: "An 8 N pull acts on a 5 kg box, but the maximum friction is 10 N. The box…",
              options: ["accelerates at 1.6 m s⁻²", "stays at rest", "moves at constant speed", "moves backwards"],
              answer: 1,
              explain: "拉力不超过最大摩擦力，静摩擦力正好等于 8 N，合力为零，箱子不动。",
              verify: () => sim.current?.go({ mode: "push", push: { F: 8, m: 5, mu: 0.2 }, play: true }),
            },
            {
              q: "A lift is moving down and speeding up. The scale reading is…",
              options: ["more than the weight", "equal to the weight", "less than the weight", "zero"],
              answer: 2,
              explain: "加速度向下，R = m(g − a) 小于 mg，读数变小。",
              verify: () => sim.current?.go({ mode: "lift", lift: "dnAcc" }),
            },
            {
              q: "A lift is moving up but slowing down. The scale reading is…",
              options: ["more than the weight", "equal to the weight", "less than the weight", "zero"],
              answer: 2,
              explain: "电梯在上升，但在减速，加速度向下，读数变小。读数只看加速度方向，不看速度方向。",
              verify: () => sim.current?.go({ mode: "lift", lift: "upDec" }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。driving force 和 resistive force 都看作恒力。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A car of mass {p.m} kg starts from rest. The driving force is {p.D} N and the total resistive force is {p.R} N.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                质量 {p.m} kg 的汽车从静止出发，牵引力 {p.D} N，总阻力 {p.R} N。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1a-5" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
