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
import { NewtonSim, type NewtonSimHandle } from "@/sims/newton/sim";

type Ex = { m: number; F: number; mu: number; t: number };
const EX: Ex[] = [
  { m: 10, F: 50, mu: 0.2, t: 4 },
  { m: 5, F: 30, mu: 0.4, t: 3 },
  { m: 20, F: 100, mu: 0.25, t: 5 },
  { m: 4, F: 20, mu: 0.3, t: 2 },
  { m: 8, F: 40, mu: 0.15, t: 6 },
];
const ans = (p: Ex) => {
  const f = p.mu * p.m * 10,
    a = (p.F - f) / p.m;
  return { f, a, v: a * p.t, x: 0.5 * a * p.t * p.t };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "f",
    label: () => "箱子受到的滑动摩擦力",
    unit: "N",
    answer: (p) => ans(p).f,
    hints: () => [
      "滑动摩擦力 f = μF_N，先求支持力。",
      "竖直方向平衡：F_N = mg。",
      "f = μmg。",
    ],
    solution: (p) => `F_N = mg = ${p.m * 10} N，f = μF_N = ${p.mu} × ${p.m * 10} = ${fm(ans(p).f)} N。`,
    diagnose: (a, p) => (near(a, p.mu * p.F) ? "摩擦力用的是支持力 F_N = mg，不是拉力 F。" : null),
  },
  {
    key: "a",
    label: () => "箱子的加速度",
    unit: "m/s²",
    answer: (p) => ans(p).a,
    hints: (p) => [
      "水平方向受两个力：拉力向前，摩擦力向后。",
      `合力 = F − f = ${p.F} − f。`,
      <>
        <i>a</i> = <i>F</i>
        <sub>合</sub> / <i>m</i>。
      </>,
    ],
    solution: (p) => `a = (${p.F} − ${fm(ans(p).f)}) ÷ ${p.m} = ${fm(ans(p).a)} m/s²。`,
    diagnose: (a, p) => (near(a, p.F / p.m) ? "漏了摩擦力：牛顿第二定律里的 F 是合力。" : near(a, (p.F + ans(p).f) / p.m) ? "摩擦力方向和运动方向相反，要减去。" : null),
  },
  {
    key: "v",
    label: (p) => `${p.t} s 末的速度`,
    unit: "m/s",
    answer: (p) => ans(p).v,
    hints: () => ["从静止开始做匀加速直线运动。", "v = v₀ + at，v₀ = 0。", "用第 (2) 问的加速度。"],
    solution: (p) => `v = at = ${fm(ans(p).a)} × ${p.t} = ${fm(ans(p).v)} m/s。`,
    diagnose: (a, p) => (near(a, (p.F / p.m) * p.t) ? "加速度要用扣掉摩擦力后的结果。" : null),
  },
  {
    key: "x",
    label: (p) => `${p.t} s 内的位移`,
    unit: "m",
    answer: (p) => ans(p).x,
    hints: () => ["初速度为零的匀加速运动。", "x = ½at²。", "或者用平均速度：x = (0 + v)/2 × t。"],
    solution: (p) => `x = ½ × ${fm(ans(p).a)} × ${p.t}² = ${fm(ans(p).x)} m。`,
    diagnose: (a, p) => (near(a, ans(p).a * p.t * p.t) ? "少了 ½：x = ½at²。" : near(a, ans(p).v * p.t) ? "箱子是在加速，不是一直以末速度运动，要用平均速度 v/2。" : null),
  },
];

export default function NiudunLesson() {
  const sim = React.useRef<NewtonSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="运动和力的关系"
        where={
          <>
            人教版 必修第一册 · 第四章
            <br />
            牛顿运动定律、超重和失重
          </>
        }
        lede="力决定的是加速度，不是速度。拉一拉箱子，看拉力不够大时为什么它不动；再坐一次电梯，看体重秤的读数为什么会变。"
      />
      <Band className="pt-0">
        <NewtonSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="用牛顿定律解题只有两类：已知力求运动，已知运动求力。中间的桥梁都是加速度。" />
        <ConceptCards
          items={[
            {
              title: "牛顿第一定律",
              body: (
                <>
                  <p>物体不受力（或合力为零）时，保持静止或匀速直线运动。力不是维持运动的原因，而是改变运动状态的原因。</p>
                  <p>一切物体都有惯性，质量是惯性大小的唯一量度，和速度无关。</p>
                </>
              ),
            },
            {
              title: "牛顿第二定律",
              body: (
                <>
                  <Fx>
                    <i>F</i>
                    <sub>合</sub> = <i>ma</i>
                  </Fx>
                  <p>
                    <i>a</i> 的方向与合力方向相同，合力一变，<i>a</i> 立刻跟着变。式子里的 <i>F</i> 一定是合力。
                  </p>
                </>
              ),
            },
            {
              title: "单位制",
              body: (
                <>
                  <Fx>1 N = 1 kg·m/s²</Fx>
                  <p>力学的三个基本单位是千克、米、秒。计算前先把单位统一成国际单位，结果的单位就一定对。</p>
                </>
              ),
            },
            {
              title: "超重和失重",
              body: (
                <>
                  <Fx>
                    <i>F</i>
                    <sub>N</sub> = <i>m</i>(<i>g</i> + <i>a</i>)
                  </Fx>
                  <p>
                    取向上为正。加速度向上时示数变大（超重），向下时变小（失重），<i>a</i> = −<i>g</i> 时示数为零（完全失重）。物体的重力本身没有变。
                  </p>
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
              q: "用 8 N 的力水平拉一个 5 kg 的箱子，μ = 0.2，箱子会怎样？",
              options: ["以 1.6 m/s² 加速", "保持静止", "匀速运动", "先动后停"],
              answer: 1,
              explain: "最大静摩擦力约 μmg = 10 N，比 8 N 大，箱子拉不动。此时静摩擦力正好等于 8 N，合力为零。",
              verify: () => sim.current?.go({ mode: "push", push: { F: 8, m: 5, mu: 0.2 }, play: true }),
            },
            {
              q: "电梯加速下降时，站在体重秤上的人看到的示数会？",
              options: ["比体重大", "等于体重", "比体重小", "变成零"],
              answer: 2,
              explain: "加速度向下，属于失重：N = m(g − a) = 50 × 8 = 400 N，秤显示 40 kg。",
              verify: () => sim.current?.go({ mode: "lift", lift: "dnAcc" }),
            },
            {
              q: "电梯在减速上升，这时是超重还是失重？",
              options: ["超重", "失重", "完全失重", "都不是"],
              answer: 1,
              explain: "电梯虽然在上升，但在减速，加速度向下，所以是失重。判断超重失重只看加速度方向。",
              verify: () => sim.current?.go({ mode: "lift", lift: "upDec" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：已知力求运动</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：质量为 {p.m} kg 的箱子静止在水平地面上，受到 {p.F} N 的水平拉力开始运动，箱子与地面间的动摩擦因数为 {p.mu}，g 取 10 m/s²。求：
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "push", push: { F: p.F, m: p.m, mu: p.mu }, play: true })}
          completeLabel="在模拟里拉一次"
        />
      </Band>

      <ChapterMap course={RJB} current="niudun" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
