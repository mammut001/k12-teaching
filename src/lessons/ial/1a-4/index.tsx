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
import { MomentsSim, type BeamHandle } from "@/sims/moments/sim";

type Ex = { W1: number; Wb: number; p: number };
const EX: Ex[] = [
  { W1: 40, Wb: 20, p: 0.25 },
  { W1: 60, Wb: 30, p: 0.5 },
  { W1: 24, Wb: 12, p: 0.2 },
  { W1: 50, Wb: 40, p: 0.25 },
];
const ans = (p: Ex) => {
  const a = p.W1 * (1 - p.p),
    b = p.Wb * p.p,
    W2 = (a - b) / (1 + p.p);
  return { a, b, W2, R: p.W1 + p.Wb + W2 };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "Calculate the moment of the load at the left end about the pivot.",
    unit: "N m",
    answer: (p) => ans(p).a,
    hints: (p) => ["moment = force × perpendicular distance from the pivot。", `左端离中点 1.0 m，支点在中点左边 ${p.p} m，所以左端离支点 ${fm(1 - p.p)} m。`, `${p.W1} × ${fm(1 - p.p)}`],
    solution: (p) => `moment = ${p.W1} × ${fm(1 - p.p)} = ${fm(ans(p).a)} N m（anticlockwise）。`,
    diagnose: (a, p) => (near(a, p.W1) ? "力矩要乘以到支点的距离。" : near(a, p.W1 * 1) ? "距离要从支点量起，不是从木板中点。" : null),
  },
  {
    key: "b",
    label: () => "Calculate the moment of the plank’s own weight about the pivot.",
    unit: "N m",
    answer: (p) => ans(p).b,
    hints: () => ["uniform plank 的重心（centre of gravity）在它的中点。", "中点离支点有多远？", "plank weight × 这段距离。"],
    solution: (p) => `重心在中点，离支点 ${p.p} m：moment = ${p.Wb} × ${p.p} = ${fm(ans(p).b)} N m（clockwise）。`,
  },
  {
    key: "W2",
    label: () => "Calculate the weight that must hang from the right end to keep the plank horizontal.",
    unit: "N",
    answer: (p) => ans(p).W2,
    hints: (p) => [
      "principle of moments：平衡时 Σclockwise = Σanticlockwise。",
      `右端离支点 ${fm(1 + p.p)} m；木板自重也是顺时针的。`,
      `W₂ × ${fm(1 + p.p)} + (b) = (a)`,
    ],
    solution: (p) => `W₂ × ${fm(1 + p.p)} + ${fm(ans(p).b)} = ${fm(ans(p).a)}，W₂ = ${fm(ans(p).W2)} N。`,
    diagnose: (a, p) => (near(a, ans(p).a / (1 + p.p)) ? "漏了木板自重的力矩，它也是顺时针的。" : null),
  },
  {
    key: "R",
    label: () => "Calculate the upward force exerted by the pivot on the plank.",
    unit: "N",
    answer: (p) => ans(p).R,
    hints: () => ["平衡时竖直方向合力也为零。", "支点向上的力 = 所有向下的力之和。", "W₁ + W₂ + plank weight"],
    solution: (p) => `R = ${p.W1} + ${fm(ans(p).W2)} + ${p.Wb} = ${fm(ans(p).R)} N。`,
    diagnose: (a, p) => (near(a, p.W1 + ans(p).W2) ? "别忘了木板自重。" : null),
  },
];

export default function Ial1A4Lesson() {
  const sim = React.useRef<BeamHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.4 力矩"
        en="Moments"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 17–19 页
          </>
        }
        lede="同样大的力，离支点越远，转动效果越大。挂上两个重物、移动支点，看木板往哪边转，什么时候刚好平衡。"
      />
      <Band className="pt-0">
        <MomentsSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三个要点" sub="IAL 计算题的标准写法：先写 principle of moments，再分别列出顺时针和逆时针的力矩。" />
        <ConceptCards
          items={[
            {
              title: "力矩",
              en: "moment of a force",
              body: (
                <>
                  <Fx>moment = Fx</Fx>
                  <p>x 是支点到力的作用线的垂直距离（perpendicular distance），单位 N m。</p>
                </>
              ),
            },
            {
              title: "力矩平衡",
              en: "principle of moments",
              body: (
                <>
                  <Fx>Σ clockwise = Σ anticlockwise</Fx>
                  <p>物体平衡时，对任意一点，顺时针力矩之和等于逆时针力矩之和；同时合力为零。</p>
                </>
              ),
            },
            {
              title: "重心",
              en: "centre of gravity",
              body: <p>物体的重量可以看作作用在一个点上。均匀物体的重心在几何中心：均匀木板在中点。支点不在中点时，木板自重也会产生力矩。</p>,
            },
            {
              title: "常见失分点",
              en: "common slips",
              body: <p>距离要从支点量起；不要漏掉物体自身重量的力矩；求支点受力时，用“向上的力 = 向下的力之和”。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "A 4 N weight hangs 0.5 m left of the pivot. What weight 0.25 m to the right balances it?",
              options: ["2 N", "4 N", "8 N", "16 N"],
              answer: 2,
              explain: "4 × 0.5 = 2 N m，所以右边需要 2 ÷ 0.25 = 8 N。距离减半，力要加倍。",
              verify: () => sim.current?.go({ p: 0, Wb: 0, w1: 4, x1: -0.5, w2: 8, x2: 0.25 }),
            },
            {
              q: "A uniform plank with no loads is pivoted 0.25 m left of its centre. It…",
              options: ["stays level", "tips down on the longer side", "tips down on the shorter side", "depends on its length"],
              answer: 1,
              explain: "重心在中点，位于支点右侧，自重产生顺时针力矩，木板向长的一侧倒。",
              verify: () => sim.current?.go({ p: -0.25, Wb: 10, w1: 0, w2: 0 }),
            },
            {
              q: "Moving a load twice as far from the pivot makes its moment…",
              options: ["half as big", "the same", "twice as big", "four times as big"],
              answer: 2,
              explain: "moment = F × x，力不变，距离加倍，力矩加倍。把 W₂ 从 0.25 m 拖到 0.5 m 看看。",
              verify: () => sim.current?.go({ p: 0, Wb: 0, w1: 4, x1: -0.5, w2: 4, x2: 0.5 }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。先画图，标出每个力到支点的距离。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A uniform plank 2.0 m long has a weight of {p.Wb} N. It rests on a pivot {p.p} m to the left of its centre. A load of {p.W1} N hangs from the left end.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                长 2.0 m 的均匀木板重 {p.Wb} N，支点在中点左侧 {p.p} m，左端挂 {p.W1} N 的重物。
              </span>
            </p>
          )}
          onComplete={(p) => sim.current?.go({ p: -p.p, Wb: p.Wb, w1: p.W1, x1: -1, w2: Math.round(ans(p).W2), x2: 1 })}
          completeLabel="Show it in the simulation"
        />
      </Band>

      <ChapterMap course={IAL} current="1a-4" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
