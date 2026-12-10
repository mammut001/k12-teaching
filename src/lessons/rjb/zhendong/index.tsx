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
import { ShmSim, type ShmHandle } from "@/sims/shm/sim";

type Ex = { L: number; L2: number; n: number; t: number };
const EX: Ex[] = [
  { L: 1.0, L2: 0.25, n: 30, t: 60.3 },
  { L: 0.8, L2: 3.2, n: 50, t: 89.8 },
  { L: 1.5, L2: 0.375, n: 20, t: 49.2 },
  { L: 0.5, L2: 2.0, n: 40, t: 56.8 },
];
const g = 9.8;
const T = (L: number) => 2 * Math.PI * Math.sqrt(L / g);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "T",
    label: () => "单摆的周期（g 取 9.8 m/s²）",
    unit: "s",
    answer: (p) => T(p.L),
    hints: () => ["单摆在摆角很小时做简谐运动。", "T = 2π√(l/g)。", "周期与摆球质量、振幅无关。"],
    solution: (p) => `T = 2π√(${p.L}/9.8) = ${fm(T(p.L))} s。`,
    diagnose: (a, p) => (near(a, Math.sqrt(p.L / g)) ? "别漏了 2π。" : near(a, 2 * Math.PI * Math.sqrt(g / p.L)) ? "根号里是 l/g，不是 g/l。" : null),
  },
  {
    key: "f",
    label: () => "单摆的频率",
    unit: "Hz",
    answer: (p) => 1 / T(p.L),
    hints: () => ["频率是 1 秒内完成全振动的次数。", "f = 1/T。", "用上一问的周期。"],
    solution: (p) => `f = 1/${fm(T(p.L))} = ${fm(1 / T(p.L))} Hz。`,
  },
  {
    key: "T2",
    label: (p) => `把摆长改为 ${p.L2} m，周期变为多少`,
    unit: "s",
    answer: (p) => T(p.L2),
    hints: () => ["T ∝ √l。", "摆长变为原来的几倍，周期就变为几的平方根倍。", "也可以直接代入 T = 2π√(l/g)。"],
    solution: (p) => `T′ = T × √(${p.L2}/${p.L}) = ${fm(T(p.L2))} s。`,
    diagnose: (a, p) => (near(a, (T(p.L) * p.L2) / p.L) ? "周期与摆长的平方根成正比，不是与摆长成正比。" : null),
  },
  {
    key: "g",
    label: (p) => `另一位同学用摆长 ${p.L} m 的单摆做实验，测得完成 ${p.n} 次全振动用时 ${p.t} s，求当地重力加速度`,
    unit: "m/s²",
    answer: (p) => (4 * Math.PI * Math.PI * p.L) / (p.t / p.n) ** 2,
    hints: () => ["先算周期：T = t/n。", "由 T = 2π√(l/g) 得 g = 4π²l/T²。", "测多次全振动的总时间再除以次数，能减小计时误差。"],
    solution: (p) => `T = ${p.t}/${p.n} = ${fm(p.t / p.n)} s，g = 4π² × ${p.L} ÷ ${fm(p.t / p.n)}² = ${fm((4 * Math.PI * Math.PI * p.L) / (p.t / p.n) ** 2)} m/s²。`,
    diagnose: (a, p) => (near(a, (4 * Math.PI * Math.PI * p.L) / (p.t / (p.n / 2)) ** 2) ? "全振动 n 次，周期就是 t/n（不要再除以 2）。" : null),
  },
];

export default function ZhendongLesson() {
  const sim = React.useRef<ShmHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="机械振动"
        where={
          <>
            人教版 选择性必修第一册 · 第二章
            <br />
            简谐运动、单摆、受迫振动与共振
          </>
        }
        lede="弹簧振子来回振动，下面同步画出位移–时间图像，是一条正弦曲线。改改质量、劲度系数、振幅，看周期变不变；再看单摆和共振。"
      />
      <Band className="pt-0">
        <ShmSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="回复力与位移成正比、方向相反的振动，就是简谐运动。" />
        <ConceptCards
          items={[
            {
              title: "简谐运动",
              body: (
                <>
                  <Fx>
                    <i>x</i> = <i>A</i> sin(<i>ωt</i> + <i>φ</i>)
                  </Fx>
                  <p>回复力 F = −kx，加速度总指向平衡位置。在平衡位置速度最大、加速度为零；在最大位移处相反。</p>
                </>
              ),
            },
            {
              title: "弹簧振子的周期",
              body: (
                <>
                  <Fx>
                    <i>T</i> = 2π√(<i>m</i>/<i>k</i>)
                  </Fx>
                  <p>由振动系统本身决定（固有周期），与振幅无关。</p>
                </>
              ),
            },
            {
              title: "单摆",
              body: (
                <>
                  <Fx>
                    <i>T</i> = 2π√(<i>l</i>/<i>g</i>)
                  </Fx>
                  <p>摆角很小时近似为简谐运动。周期与摆球质量、振幅无关，可以用来测 g。</p>
                </>
              ),
            },
            {
              title: "受迫振动与共振",
              body: <p>受迫振动的频率等于驱动力的频率。驱动力频率接近固有频率时振幅最大，叫共振；阻尼越小，共振峰越尖。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "把弹簧振子的振幅从 4 cm 增大到 10 cm，周期？",
              options: ["变大", "变小", "不变", "先变大后变小"],
              answer: 2,
              explain: "T = 2π√(m/k) 与振幅无关：振幅大了，速度也大了，跑一个来回的时间不变。",
              verify: () => sim.current?.go({ mode: "spring", o: { A: 0.1, m: 0.5, k: 20 } }),
            },
            {
              q: "把单摆的摆长变为原来的 4 倍，周期变为原来的？",
              options: ["4 倍", "2 倍", "1/2", "不变"],
              answer: 1,
              explain: "T ∝ √l，摆长 ×4，周期 ×2。对比 0.5 m 和 2 m 的读数。",
              verify: () => sim.current?.go({ mode: "pendulum", o: { L: 2, th: 10 } }),
            },
            {
              q: "驱动力频率逐渐增大，经过固有频率时，受迫振动的振幅？",
              options: ["一直增大", "一直减小", "先增大后减小", "不变"],
              answer: 2,
              explain: "在固有频率附近振幅最大（共振），离开后又减小。拖动驱动频率滑块，看曲线上的红点。",
              verify: () => sim.current?.go({ mode: "resonance", o: { f: 1, heavy: false } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：单摆</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一个摆长为 {p.L} m 的单摆，在摆角很小的情况下振动。
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "pendulum", o: { L: Math.min(2.5, p.L), th: 8 } })}
          completeLabel="在模拟里看这个单摆"
        />
      </Band>

      <ChapterMap course={RJB} current="zhendong" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
