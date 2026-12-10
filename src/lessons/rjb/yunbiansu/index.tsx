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
import { TickerTapeSim, type TapeSimHandle } from "@/sims/ticker-tape/sim";

type Ex = { v0: number; a: number; t2: number; t3: number };
const EX: Ex[] = [
  { v0: 20, a: 5, t2: 2, t3: 6 },
  { v0: 10, a: 2, t2: 3, t3: 8 },
  { v0: 12, a: 3, t2: 2, t3: 5 },
  { v0: 15, a: 5, t2: 1, t3: 4 },
  { v0: 30, a: 6, t2: 3, t3: 10 },
];
const ans = (p: Ex) => {
  const ts = p.v0 / p.a;
  return { ts, v2: p.v0 - p.a * p.t2, x3: (p.v0 * p.v0) / (2 * p.a), last: 0.5 * p.a };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "ts",
    label: () => "汽车从刹车到停止所用的时间",
    unit: "s",
    answer: (p) => ans(p).ts,
    hints: (p) => [
      <>
        用速度公式 <i>v</i> = <i>v</i>
        <sub>0</sub> + <i>at</i>，停下时 <i>v</i> = 0。
      </>,
      `取初速度方向为正，刹车时加速度 a = −${p.a} m/s²。`,
      `0 = ${p.v0} − ${p.a}t，解出 t。`,
    ],
    solution: (p) => `由 0 = ${p.v0} − ${p.a}t 得 t = ${fm(ans(p).ts)} s。`,
    diagnose: (a, p) => (near(a, p.a / p.v0) ? "除反了：t = v₀ ÷ a。" : null),
  },
  {
    key: "v2",
    label: (p) => `刹车后 ${p.t2} s 末的速度大小`,
    unit: "m/s",
    answer: (p) => ans(p).v2,
    hints: (p) => [
      `先确认：${p.t2} s 时车还没停（停车时间是第 (1) 问的答案）。`,
      <>
        直接用 <i>v</i> = <i>v</i>
        <sub>0</sub> + <i>at</i>，<i>a</i> 取负值。
      </>,
      `v = ${p.v0} − ${p.a} × ${p.t2} = ?`,
    ],
    solution: (p) => `v = ${p.v0} − ${p.a} × ${p.t2} = ${fm(ans(p).v2)} m/s。`,
    diagnose: (a, p) => (near(a, p.v0 + p.a * p.t2) ? "刹车时加速度与速度反向，应该减去 at。" : null),
  },
  {
    key: "x3",
    label: (p) => `刹车后 ${p.t3} s 内的位移大小`,
    unit: "m",
    answer: (p) => ans(p).x3,
    hints: (p) => [
      `先比较：${p.t3} s 和停车时间哪个长？`,
      "车停下后就不再运动，位移只算到停车为止。",
      <>
        用 <i>v</i>² − <i>v</i>
        <sub>0</sub>² = 2<i>ax</i>，末速度 <i>v</i> = 0：<i>x</i> = <i>v</i>
        <sub>0</sub>² / (2<i>a</i>)。
      </>,
    ],
    solution: (p) => `车在 ${fm(ans(p).ts)} s 时已停下，所以 ${p.t3} s 内的位移 = ${p.v0}² ÷ (2 × ${p.a}) = ${fm(ans(p).x3)} m。`,
    diagnose: (a, p) => {
      const trap = p.v0 * p.t3 - 0.5 * p.a * p.t3 * p.t3;
      if (near(a, trap) || near(a, Math.abs(trap))) return "刹车陷阱：车在这之前就停了，不能把 t 直接代进位移公式。";
      if (near(a, p.v0 * p.t3)) return "车在减速，不是匀速。";
      return null;
    },
  },
  {
    key: "last",
    label: () => "停止前最后 1 s 内的位移大小",
    unit: "m",
    answer: (p) => ans(p).last,
    hints: () => [
      "倒过来看：把刹车过程逆着时间看，就是从静止开始的匀加速运动。",
      "最后 1 s 就是逆过程的第 1 s。",
      <>
        <i>x</i> = ½<i>at</i>²，<i>t</i> = 1 s。
      </>,
    ],
    solution: (p) => `逆向看成初速度为零的匀加速：x = ½ × ${p.a} × 1² = ${fm(ans(p).last)} m。`,
    diagnose: (a, p) => (near(a, p.a) ? "少了 ½：x = ½at²。" : null),
  },
];

export default function YunbiansuLesson() {
  const sim = React.useRef<TapeSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="匀变速直线运动的研究"
        where={
          <>
            人教版 必修第一册 · 第二章
            <br />
            纸带、三个公式、自由落体
          </>
        }
        lede="课本里的实验是用打点计时器打纸带。这里可以随意改小车的初速度和加速度，看纸带上的点怎样变疏、变密，并直接从纸带算出加速度。"
      />
      <Band className="pt-0">
        <TickerTapeSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三个公式，两个推论" sub="匀变速直线运动只有五个量：v₀、v、a、t、x。知道其中三个，就能求另外两个。" />
        <ConceptCards
          items={[
            {
              title: "速度与时间",
              body: (
                <>
                  <Fx>
                    <i>v</i> = <i>v</i>
                    <sub>0</sub> + <i>at</i>
                  </Fx>
                  <p>
                    <i>v</i>–<i>t</i> 图像是一条倾斜直线，斜率就是 <i>a</i>。
                  </p>
                </>
              ),
            },
            {
              title: "位移与时间",
              body: (
                <>
                  <Fx>
                    <i>x</i> = <i>v</i>
                    <sub>0</sub>
                    <i>t</i> + ½<i>at</i>²
                  </Fx>
                  <p>
                    就是 <i>v</i>–<i>t</i> 图像下梯形的面积。
                  </p>
                </>
              ),
            },
            {
              title: "速度与位移",
              body: (
                <>
                  <Fx>
                    <i>v</i>² − <i>v</i>
                    <sub>0</sub>² = 2<i>ax</i>
                  </Fx>
                  <p>题目不给时间、也不问时间时，用这个最快。</p>
                </>
              ),
            },
            {
              title: "纸带的两个推论",
              body: (
                <>
                  <Fx>
                    Δ<i>x</i> = <i>aT</i>²
                  </Fx>
                  <p>
                    相邻相等时间内的位移之差恒定。某段时间中间时刻的瞬时速度，等于这段时间的平均速度，所以{" "}
                    <i>v</i>
                    <sub>B</sub> = (<i>x</i>
                    <sub>1</sub> + <i>x</i>
                    <sub>2</sub>) / 2<i>T</i>。
                  </p>
                  <p>
                    自由落体就是 <i>v</i>
                    <sub>0</sub> = 0、<i>a</i> = <i>g</i> ≈ 9.8 m/s² 的匀加速运动。
                  </p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用纸带验证" sub="选好答案后按“用模拟验证”，会按题目的条件重新打一条纸带。" />
        <PredictQuiz
          items={[
            {
              q: "小车做匀加速运动时，纸带上相邻计数点间距之差会怎样？",
              options: ["越来越大", "保持不变", "越来越小", "等于零"],
              answer: 1,
              explain: "每一段都比上一段多 aT²。a = 2 m/s²、T = 0.1 s 时，每段多 2 cm，读数区里 Δx 始终相等。",
              verify: () => sim.current?.go({ v0: 0.3, a: 2 }),
            },
            {
              q: "怎样求计数点 B 的瞬时速度？",
              options: ["x₂ / T", "(x₁ + x₂) / 2T", "(x₁ + x₂) / T", "x₁ / 2T"],
              answer: 1,
              explain: "B 是 A 到 C 这段时间的中间时刻，它的瞬时速度等于 AC 段的平均速度：(x₁ + x₂) / 2T。下方 v–t 图上的点就是这样求出来的，连起来正好是一条直线。",
              verify: () => sim.current?.go({ v0: 0.5, a: 1.5 }),
            },
            {
              q: "小车做减速运动时，纸带上的点迹会怎样？",
              options: ["越来越稀", "越来越密", "间距均匀", "先密后稀"],
              answer: 1,
              explain: "速度越来越小，相同时间内走的距离越来越短，点越来越密。如果小车停下，后面的点会重合在一起。",
              verify: () => sim.current?.go({ v0: 1, a: -1.8 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：刹车问题</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：汽车以 {p.v0} m/s 的速度行驶，司机刹车后汽车做匀减速直线运动，加速度大小为 {p.a} m/s²。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>刹车题第一步永远是先算停车时间。</li>
              <li>题目给的时间比停车时间长时，位移只算到停下为止。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={RJB} current="yunbiansu" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
