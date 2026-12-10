"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { CircularSim, type CircularHandle } from "@/sims/circular/sim";

type Ex = { m: number; R: number; v: number };
const EX: Ex[] = [
  { m: 1000, R: 40, v: 10 },
  { m: 1200, R: 50, v: 15 },
  { m: 800, R: 90, v: 12 },
  { m: 2000, R: 25, v: 10 },
];
const ans = (p: Ex) => {
  const a = (p.v * p.v) / p.R;
  return { a, F: p.m * a, N: p.m * 10 - p.m * a, vc: Math.sqrt(10 * p.R) };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "汽车在桥顶时的向心加速度",
    unit: "m/s²",
    answer: (p) => ans(p).a,
    hints: () => ["向心加速度 a = v²/r，方向指向圆心。", "桥顶时圆心在下方，所以 a 竖直向下。", "代入 v 和桥面半径 R。"],
    solution: (p) => `a = v²/R = ${p.v}² ÷ ${p.R} = ${fm(ans(p).a)} m/s²，方向竖直向下。`,
    diagnose: (a, p) => (near(a, p.v / p.R) ? "少了平方：a = v²/r。" : null),
  },
  {
    key: "F",
    label: () => "汽车需要的向心力",
    unit: "N",
    answer: (p) => ans(p).F,
    hints: () => ["F = ma = mv²/R。", "向心力不是一个新的力，而是重力和支持力的合力。", "用 (1) 的结果乘以质量。"],
    solution: (p) => `F = mv²/R = ${p.m} × ${fm(ans(p).a)} = ${fm(ans(p).F)} N。`,
  },
  {
    key: "N",
    label: () => "桥面对汽车的支持力",
    unit: "N",
    answer: (p) => ans(p).N,
    hints: () => ["竖直方向两个力：重力向下，支持力向上。", "合力向下，提供向心力：mg − F_N = mv²/R。", "F_N = mg − mv²/R。"],
    solution: (p) => `F_N = mg − mv²/R = ${p.m * 10} − ${fm(ans(p).F)} = ${fm(ans(p).N)} N，比重力小。`,
    diagnose: (a, p) => (near(a, p.m * 10 + ans(p).F) ? "这是凹形桥最低点的情况。拱形桥最高点合力向下，要用 mg − F_N。" : near(a, p.m * 10) ? "支持力不等于重力：两者的差正好提供向心力。" : null),
  },
  {
    key: "vc",
    label: () => "车速多大时，汽车对桥顶的压力恰好为零",
    unit: "m/s",
    answer: (p) => ans(p).vc,
    hints: () => ["压力为零，说明只有重力提供向心力。", "mg = mv²/R。", "v = √(gR)，与质量无关。"],
    solution: (p) => `mg = mv²/R，v = √(gR) = √(10 × ${p.R}) = ${fm(ans(p).vc)} m/s。`,
    diagnose: (a, p) => (near(a, 10 * p.R) ? "还要开根号：v = √(gR)。" : null),
  },
];

export default function YuanzhouLesson() {
  const sim = React.useRef<CircularHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="圆周运动"
        where={
          <>
            人教版 必修第二册 · 第六章
            <br />
            线速度、角速度、向心力、生活中的圆周运动
          </>
        }
        lede="做圆周运动需要一个指向圆心的力。把转盘越转越快，看物块在哪一刻被甩出去；再开车过一座拱桥，看桥面压力怎样随车速变小。"
      />
      <Band className="pt-0">
        <CircularSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="匀速圆周运动速度大小不变、方向时刻在变，所以一定有加速度，是变加速运动。" />
        <ConceptCards
          items={[
            {
              title: "描述圆周运动",
              body: (
                <>
                  <Fx>
                    <i>v</i> = <i>ωr</i>，<i>T</i> = 2π/<i>ω</i>
                  </Fx>
                  <p>同一转盘上各点 ω 相同；皮带传动、齿轮咬合的边缘各点 v 相同。</p>
                </>
              ),
            },
            {
              title: "向心加速度",
              body: (
                <>
                  <Fx>
                    <i>a</i> = <i>v</i>²/<i>r</i> = <i>ω</i>²<i>r</i>
                  </Fx>
                  <p>方向始终指向圆心，只改变速度的方向，不改变速度的大小。</p>
                </>
              ),
            },
            {
              title: "向心力",
              body: (
                <>
                  <Fx>
                    <i>F</i> = <i>mv</i>²/<i>r</i> = <i>mω</i>²<i>r</i>
                  </Fx>
                  <p>向心力是按效果命名的，由某个力或几个力的合力提供：转盘上是静摩擦力，拱桥上是重力和支持力的合力，卫星是万有引力。</p>
                </>
              ),
            },
            {
              title: "离心现象",
              body: (
                <>
                  <p>当提供的力小于需要的向心力 mω²r 时，物体逐渐远离圆心；力突然消失时，物体沿切线方向飞出。</p>
                  <p>转盘上物块的最大角速度 ω = √(μg/r)：离圆心越远，越容易被甩出。</p>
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
              q: "转盘慢慢加速，放在离圆心 0.45 m 处的物块，和放在 0.15 m 处的相比？",
              options: ["远的先被甩出", "近的先被甩出", "同时被甩出", "都不会被甩出"],
              answer: 0,
              explain: "需要的向心力 mω²r 与 r 成正比，最大静摩擦力却一样，所以离圆心远的先不够。模拟里物块放在 0.45 m 处，ω 超过 √(μg/r) ≈ 2.98 rad/s 时飞出。",
              verify: () => sim.current?.go({ mode: "table", table: { r: 0.45, w: 1, mu: 0.4 }, ramp: 6 }),
            },
            {
              q: "物块被甩出的瞬间，沿什么方向飞出去？",
              options: ["沿半径向外", "沿切线方向", "向圆心", "沿原来的圆继续转"],
              answer: 1,
              explain: "飞出瞬间它的速度沿切线方向，此后水平方向不再受力，做匀速直线运动（俯视图）。“沿半径向外飞”是常见的错误印象。",
              verify: () => sim.current?.go({ mode: "table", table: { r: 0.3, w: 2, mu: 0.4 }, ramp: 6 }),
            },
            {
              q: "R = 40 m 的拱形桥，汽车以多大速度通过桥顶时对桥面的压力为零？",
              options: ["10 m/s", "20 m/s", "40 m/s", "与汽车质量有关"],
              answer: 1,
              explain: "只有重力提供向心力：mg = mv²/R，v = √(gR) = 20 m/s，与质量无关。车速再大，汽车就会离开桥面。",
              verify: () => sim.current?.go({ mode: "bridge", bridge: { v: 20, R: 40, dip: false } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：汽车过拱形桥</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：质量为 {p.m} kg 的汽车以 {p.v} m/s 的速度通过半径为 {p.R} m 的拱形桥顶，g 取 10 m/s²。求：
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "bridge", bridge: { v: p.v, R: p.R, m: p.m, dip: false } })}
          completeLabel="在模拟里看这座桥"
        />
      </Band>

      <ChapterMap course={RJB} current="yuanzhou" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
