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
import { EnergySim, type EnergyHandle } from "@/sims/energy/sim";

type Ex = { m: number; h: number; mu: number };
const EX: Ex[] = [
  { m: 2, h: 5, mu: 0.25 },
  { m: 1, h: 1.8, mu: 0.3 },
  { m: 3, h: 3.2, mu: 0.4 },
  { m: 0.5, h: 7.2, mu: 0.6 },
];
const ans = (p: Ex) => ({ v: Math.sqrt(20 * p.h), W: p.m * 10 * p.h, x: p.h / p.mu, Q: p.m * 10 * p.h });

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "物块滑到曲面底端时的速度大小",
    unit: "m/s",
    answer: (p) => ans(p).v,
    hints: () => ["曲面光滑，只有重力做功，机械能守恒。", "mgh = ½mv²，质量可以约掉。", "v = √(2gh)。"],
    solution: (p) => `mgh = ½mv²，v = √(2 × 10 × ${p.h}) = ${fm(ans(p).v)} m/s。`,
    diagnose: (a, p) => (near(a, 20 * p.h) ? "还要开根号：v = √(2gh)。" : near(a, Math.sqrt(10 * p.h)) ? "少了系数 2：½mv² = mgh，所以 v² = 2gh。" : null),
  },
  {
    key: "W",
    label: () => "下滑过程中重力做的功",
    unit: "J",
    answer: (p) => ans(p).W,
    hints: () => ["重力做功只和高度差有关，和路径无关。", "W_G = mgh。", "曲面的形状不影响结果。"],
    solution: (p) => `W_G = mgh = ${p.m} × 10 × ${p.h} = ${fm(ans(p).W)} J。`,
  },
  {
    key: "x",
    label: () => "物块在粗糙水平面上滑行的距离",
    unit: "m",
    answer: (p) => ans(p).x,
    hints: () => ["对水平滑行过程用动能定理：合力做的功 = 动能的变化。", "只有摩擦力做功：−μmg·x = 0 − ½mv²。", "x = v²/(2μg) = h/μ。"],
    solution: (p) => `−μmg·x = 0 − ½mv²，x = h/μ = ${p.h} ÷ ${p.mu} = ${fm(ans(p).x)} m。`,
    diagnose: (a, p) => (near(a, p.h * p.mu) ? "乘反了：x = h ÷ μ。" : near(a, ans(p).v / p.mu) ? "动能定理里用的是 v²，不是 v。" : null),
  },
  {
    key: "Q",
    label: () => "整个过程中因摩擦产生的内能",
    unit: "J",
    answer: (p) => ans(p).Q,
    hints: () => ["能量守恒：开始时的重力势能最后去了哪里？", "物块最后停下，动能为零，又回到了水平面，势能也减少了 mgh。", "Q = mgh（也等于摩擦力 × 滑行距离）。"],
    solution: (p) => `Q = μmg·x = mgh = ${fm(ans(p).Q)} J，开始的重力势能全部变成了内能。`,
  },
];

export default function JixienengLesson() {
  const sim = React.useRef<EnergyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="机械能守恒定律"
        where={
          <>
            人教版 必修第二册 · 第八章
            <br />
            功和功率、动能定理、机械能守恒
          </>
        }
        lede="小物块沿轨道来回滑动，右边四根能量条实时变化：动能和势能此消彼长，摩擦把一部分变成内能，总能量始终不变。"
      />
      <Band className="pt-0">
        <EnergySim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="选公式的顺序：先看能不能用机械能守恒（只有重力、弹力做功），不行就用动能定理，最后看能量守恒。" />
        <ConceptCards
          items={[
            {
              title: "功和功率",
              body: (
                <>
                  <Fx>
                    <i>W</i> = <i>Fl</i> cos<i>α</i>，<i>P</i> = <i>Fv</i>
                  </Fx>
                  <p>α 是力和位移的夹角，α &gt; 90° 时力做负功。汽车功率一定时，速度越大牵引力越小。</p>
                </>
              ),
            },
            {
              title: "动能定理",
              body: (
                <>
                  <Fx>
                    <i>W</i>
                    <sub>合</sub> = ½<i>mv</i>
                    <sub>2</sub>² − ½<i>mv</i>
                    <sub>1</sub>²
                  </Fx>
                  <p>合力做的总功等于动能的变化。不用管中间的加速度，曲线运动、变力做功也能用。</p>
                </>
              ),
            },
            {
              title: "重力势能",
              body: (
                <>
                  <Fx>
                    <i>E</i>
                    <sub>p</sub> = <i>mgh</i>
                  </Fx>
                  <p>h 相对于所选的参考平面，可以为负。重力做的功只与高度差有关：重力做正功，势能减少。</p>
                </>
              ),
            },
            {
              title: "机械能守恒",
              body: (
                <>
                  <Fx>
                    <i>E</i>
                    <sub>k1</sub> + <i>E</i>
                    <sub>p1</sub> = <i>E</i>
                    <sub>k2</sub> + <i>E</i>
                    <sub>p2</sub>
                  </Fx>
                  <p>条件：只有重力或弹力做功。有摩擦时机械能减少，减少的部分变成内能，总能量守恒。</p>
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
              q: "在光滑的碗里，物块从左边某一高度由静止释放，它能滑到右边多高？",
              options: ["比释放点高", "和释放点一样高", "比释放点低", "到不了右边"],
              answer: 1,
              explain: "没有摩擦，机械能守恒，到最高点时动能为零，势能回到原来的值，所以和释放点一样高。看虚线：物块每次都正好到达它。",
              verify: () => sim.current?.go({ track: "bowl", x0: 0.8, mu: 0 }),
            },
            {
              q: "有摩擦时，动能 + 势能 + 内能的总和会怎样？",
              options: ["越来越小", "保持不变", "越来越大", "先变大后变小"],
              answer: 1,
              explain: "机械能在减少，内能在增加，增加的正好等于减少的。看最右边的“总能量”条，高度一直不变。",
              verify: () => sim.current?.go({ track: "bowl", x0: 0.8, mu: 0.03 }),
            },
            {
              q: "物块从左边坡道释放，能不能翻过中间的小丘？（不计摩擦）",
              options: ["一定能", "一定不能", "看释放高度是否高于小丘", "看物块质量"],
              answer: 2,
              explain: "只要释放高度高于小丘顶，到丘顶时还剩动能，就能翻过去，和质量无关。这里释放高度约 1.1 m，低于小丘顶 1.8 m，翻不过去；把释放位置往左拖、提高释放点再试。",
              verify: () => sim.current?.go({ track: "hill", x0: 1.6, mu: 0 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：先守恒，再动能定理</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：质量为 {p.m} kg 的物块从高 {p.h} m 的光滑曲面顶端由静止滑下，滑到底端后进入粗糙水平面，与水平面间的动摩擦因数为 {p.mu}，g 取 10 m/s²。求：
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="jixieneng" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
