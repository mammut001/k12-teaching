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
import { RippleSim, type RippleHandle } from "@/sims/ripple/sim";
import { WaveSim, type WaveHandle } from "@/sims/wave/sim";

type Ex = { lam: number; v: number; A: number; t: number };
const EX: Ex[] = [
  { lam: 4, v: 2, A: 5, t: 3 },
  { lam: 6, v: 4, A: 4, t: 3 },
  { lam: 2, v: 5, A: 3, t: 0.6 },
  { lam: 12, v: 6, A: 10, t: 5 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "T",
    label: () => "波的周期",
    unit: "s",
    answer: (p) => p.lam / p.v,
    hints: () => ["一个周期内，波向前传播一个波长。", "v = λ/T。", "T = λ/v。"],
    solution: (p) => `T = λ/v = ${p.lam} ÷ ${p.v} = ${fm(p.lam / p.v)} s。`,
    diagnose: (a, p) => (near(a, p.v / p.lam) ? "这是频率。T = λ/v。" : near(a, p.lam * p.v) ? "T = λ/v，是相除。" : null),
  },
  {
    key: "f",
    label: () => "波源振动的频率",
    unit: "Hz",
    answer: (p) => p.v / p.lam,
    hints: () => ["波的频率等于波源的振动频率。", "f = 1/T。", "也可以 f = v/λ。"],
    solution: (p) => `f = v/λ = ${fm(p.v / p.lam)} Hz。`,
  },
  {
    key: "d",
    label: (p) => `经过 ${p.t} s，波向前传播的距离`,
    unit: "m",
    answer: (p) => p.v * p.t,
    hints: () => ["波在同一种介质中匀速传播。", "x = vt。", "注意：传播的是振动形式，质点并不随波迁移。"],
    solution: (p) => `x = vt = ${p.v} × ${p.t} = ${fm(p.v * p.t)} m。`,
  },
  {
    key: "s",
    label: (p) => `这 ${p.t} s 内，介质中某个质点通过的路程`,
    unit: "cm",
    answer: (p) => (p.t / (p.lam / p.v)) * 4 * p.A,
    hints: () => ["质点只在平衡位置附近振动，不随波前进。", "一个周期内，质点通过的路程是 4A。", "先算 t 是几个周期（这里正好是 T/4 的整数倍）。"],
    solution: (p) => `t/T = ${p.t} ÷ ${fm(p.lam / p.v)} = ${fm(p.t / (p.lam / p.v))}，路程 = ${fm(p.t / (p.lam / p.v))} × 4 × ${p.A} = ${fm((p.t / (p.lam / p.v)) * 4 * p.A)} cm。`,
    diagnose: (a, p) => (near(a, p.v * p.t * 100) || near(a, p.v * p.t) ? "这是波传播的距离。质点只在原地振动，一个周期走 4A。" : near(a, (p.t / (p.lam / p.v)) * 2 * p.A) ? "一个周期内质点走 4 个振幅（上、下、再回来）。" : null),
  },
];

export default function JixieboLesson() {
  const sim = React.useRef<WaveHandle>(null);
  const tank = React.useRef<RippleHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="机械波"
        where={
          <>
            人教版 选择性必修第一册 · 第三章
            <br />
            波的形成、波的描述、波的干涉与衍射
          </>
        }
        lede="上面是波形图——某一时刻所有质点的位置；下面是振动图——某一个质点在不同时刻的位置。拖动 P 点的位置，看两张图怎样对应。"
      />
      <Band className="pt-0">
        <WaveSim ref={sim} modes={["travel", "pulses"]} />
      </Band>

      <Band ruled>
        <BandTitle title="波的干涉与衍射：水波槽" sub="两列频率相同的波叠加，出现稳定的加强区和减弱区；波遇到小孔或障碍物会绕过去。" />
        <div className="mt-5">
          <RippleSim ref={tank} modes={["two", "slit"]} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="传播的是振动的形式和能量，质点本身不随波迁移。" />
        <ConceptCards
          items={[
            {
              title: "横波与纵波",
              body: <p>质点振动方向与传播方向垂直的是横波（波峰、波谷），在同一直线上的是纵波（密部、疏部）。声波是纵波。</p>,
            },
            {
              title: "波长、频率、波速",
              body: (
                <>
                  <Fx>
                    <i>v</i> = <i>λf</i> = <i>λ</i>/<i>T</i>
                  </Fx>
                  <p>频率由波源决定，波速由介质决定。波从一种介质进入另一种介质，频率不变。</p>
                </>
              ),
            },
            {
              title: "波的干涉",
              body: <p>频率相同的两列波叠加：到两波源的路程差为波长整数倍处振动加强，为半波长奇数倍处振动减弱，加强区和减弱区相互间隔。</p>,
            },
            {
              title: "波的衍射",
              body: <p>缝、孔的宽度或障碍物的尺寸跟波长相差不多或更小时，衍射现象明显。多普勒效应：波源与观察者相互靠近时，接收到的频率变高。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "一列横波向右传播，P 点会随波向右移动吗？",
              options: ["会，和波一样快", "会，但比波慢", "不会，只上下振动", "先向右再向左"],
              answer: 2,
              explain: "看红点 P：它只在平衡位置上下振动，振动图是一条正弦曲线。向前传的是“振动的形式”。",
              verify: () => sim.current?.go({ mode: "travel", c: { lng: false, dir: 1, xP: 1 } }),
            },
            {
              q: "两个相同的波源，到 P 点的路程差恰好是半个波长，P 点的振动？",
              options: ["加强", "减弱", "时强时弱", "无法判断"],
              answer: 1,
              explain: "一列波的波峰和另一列的波谷同时到达，相互抵消。拖动 P 到浅色的带上，读路程差。",
              verify: () => tank.current?.go({ mode: "two", c: { view: "int", px: 0.75, py: 0.5 } }),
            },
            {
              q: "缝宽从远大于波长缩小到和波长差不多，衍射现象？",
              options: ["更明显", "更不明显", "不变", "消失"],
              answer: 0,
              explain: "缝宽和波长相近时，波穿过后向各个方向散开。",
              verify: () => tank.current?.go({ mode: "slit", c: { a: 0.06, lam: 0.08, view: "wave" } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：波长、波速和质点的路程</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一列简谐横波沿 x 轴正方向传播，波长 λ = {p.lam} m，波速 v = {p.v} m/s，振幅 A = {p.A} cm。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="jixiebo" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
