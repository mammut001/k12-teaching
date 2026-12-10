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
import { ForceSim, type ForceSimHandle } from "@/sims/forces/sim";

type Ex = { m: number; th: 30 | 37 | 53 };
const TRIG: Record<number, [number, number, string]> = { 30: [0.5, Math.sqrt(3) / 2, "sin30° = 0.5，cos30° ≈ 0.87"], 37: [0.6, 0.8, "sin37° = 0.6，cos37° = 0.8"], 53: [0.8, 0.6, "sin53° = 0.8，cos53° = 0.6"] };
const EX: Ex[] = [
  { m: 2, th: 37 },
  { m: 5, th: 30 },
  { m: 4, th: 53 },
  { m: 10, th: 37 },
  { m: 3, th: 30 },
];
const ans = (p: Ex) => {
  const [s, c] = TRIG[p.th];
  return { G1: p.m * 10 * s, N: p.m * 10 * c, f: p.m * 10 * s, mu: s / c, s, c };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "G1",
    label: () => "重力沿斜面向下的分力",
    unit: "N",
    answer: (p) => ans(p).G1,
    hints: (p) => ["把重力沿斜面方向和垂直斜面方向分解。", "沿斜面的分力 = mg sinθ（斜面越陡，这个分力越大）。", `${p.m} × 10 × sin${p.th}° = ?（${TRIG[p.th][2]}）`],
    solution: (p) => `G₁ = mg sinθ = ${p.m} × 10 × ${fm(ans(p).s)} = ${fm(ans(p).G1)} N。`,
    diagnose: (a, p) => (near(a, ans(p).N) ? "sin 和 cos 用反了：沿斜面方向是 mg sinθ。可以想 θ = 0 时，沿斜面的分力应该是 0。" : null),
  },
  {
    key: "N",
    label: () => "斜面对物块的支持力",
    unit: "N",
    answer: (p) => ans(p).N,
    hints: () => ["垂直斜面方向物块没有运动，这个方向合力为零。", "支持力和重力垂直斜面的分力 mg cosθ 平衡。", "F_N = mg cosθ。"],
    solution: (p) => `F_N = mg cosθ = ${p.m} × 10 × ${fm(ans(p).c)} = ${fm(ans(p).N)} N。`,
    diagnose: (a, p) => (near(a, p.m * 10) ? "支持力不等于重力：只和重力垂直斜面的分力平衡。" : near(a, ans(p).G1) ? "sin 和 cos 用反了。" : null),
  },
  {
    key: "f",
    label: () => "物块受到的静摩擦力大小",
    unit: "N",
    answer: (p) => ans(p).f,
    hints: () => ["物块静止，沿斜面方向合力为零。", "沿斜面向下的只有 mg sinθ，所以静摩擦力沿斜面向上，和它平衡。", "静摩擦力 = mg sinθ，不能用 μF_N 算。"],
    solution: (p) => `静摩擦力 f = mg sinθ = ${fm(ans(p).f)} N，方向沿斜面向上。`,
    diagnose: (a, p) => (near(a, ans(p).N) ? "这是支持力的大小。静摩擦力要由沿斜面方向的平衡求。" : null),
  },
  {
    key: "mu",
    label: () => "物块能静止，动摩擦因数 μ 至少为多少（最大静摩擦力取滑动摩擦力）",
    unit: "",
    answer: (p) => ans(p).mu,
    hints: () => ["恰好不下滑时，静摩擦力达到最大值 μF_N。", "μ mg cosθ = mg sinθ。", "μ = tanθ。"],
    solution: (p) => `μ mg cosθ ≥ mg sinθ，所以 μ ≥ tan${p.th}° = ${fm(ans(p).mu)}。`,
    diagnose: (a, p) => (near(a, 1 / ans(p).mu) ? "除反了：μ = sinθ / cosθ = tanθ。" : null),
  },
];

export default function LiLesson() {
  const sim = React.useRef<ForceSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="相互作用——力"
        where={
          <>
            人教版 必修第一册 · 第三章
            <br />
            重力、弹力、摩擦力、合成与分解、平衡
          </>
        }
        lede="力是矢量，相加要用平行四边形。拖动两个力的端点，看合力怎样变化；再切到斜面，把重力拆成两个分力，看物块什么时候开始下滑。"
      />
      <Band className="pt-0">
        <ForceSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="受力分析的顺序：先重力，再找接触面上的弹力和摩擦力，最后检查合力。" />
        <ConceptCards
          items={[
            {
              title: "重力和弹力",
              body: (
                <>
                  <Fx>
                    <i>G</i> = <i>mg</i>，<i>F</i> = <i>kx</i>
                  </Fx>
                  <p>重力竖直向下。支持力垂直接触面指向被支持的物体，绳的拉力沿绳收缩的方向。弹簧在弹性限度内满足胡克定律。</p>
                </>
              ),
            },
            {
              title: "摩擦力",
              body: (
                <>
                  <Fx>
                    <i>f</i> = <i>μF</i>
                    <sub>N</sub>
                  </Fx>
                  <p>这只是滑动摩擦力的公式。静摩擦力没有公式，大小要由平衡条件或牛顿第二定律求，最大不超过最大静摩擦力。</p>
                  <p>摩擦力的方向与相对运动（或相对运动趋势）的方向相反。</p>
                </>
              ),
            },
            {
              title: "合成与分解",
              body: (
                <>
                  <Fx>
                    |<i>F</i>
                    <sub>1</sub> − <i>F</i>
                    <sub>2</sub>| ≤ <i>F</i> ≤ <i>F</i>
                    <sub>1</sub> + <i>F</i>
                    <sub>2</sub>
                  </Fx>
                  <p>两个力大小不变时，夹角越大，合力越小。斜面问题常把重力分解为沿斜面的 mg sinθ 和垂直斜面的 mg cosθ。</p>
                </>
              ),
            },
            {
              title: "共点力平衡",
              body: (
                <>
                  <Fx>
                    Σ<i>F</i>
                    <sub>x</sub> = 0，Σ<i>F</i>
                    <sub>y</sub> = 0
                  </Fx>
                  <p>静止或匀速直线运动的物体合力为零。作用力与反作用力等大、反向，但作用在两个不同物体上，不能互相抵消。</p>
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
              q: "两个力大小不变，夹角从 0° 慢慢增大到 180°，合力怎样变化？",
              options: ["一直变大", "一直变小", "先变大后变小", "不变"],
              answer: 1,
              explain: "夹角为 0° 时合力最大，等于两力之和；180° 时最小，等于两力之差。看右边“合力的范围”条上的红点一路向左移。",
              verify: () => sim.current?.go({ mode: "compose", F1: { x: 8, y: 0 }, F2: { x: 6, y: 0 }, sweep: true }),
            },
            {
              q: "两个大小都是 10 N 的力，夹角 120°，合力多大？",
              options: ["0", "10 N", "17.3 N", "20 N"],
              answer: 1,
              explain: "平行四边形变成两个等边三角形，合力沿角平分线，大小也是 10 N。这是常考的特殊角。",
              verify: () => sim.current?.go({ mode: "compose", F1: { x: 10, y: 0 }, F2: { x: -5, y: 8.66 } }),
            },
            {
              q: "物块放在斜面上始终静止，把斜面倾角慢慢调大，静摩擦力怎样变化？",
              options: ["变大", "变小", "不变", "先变大后变小"],
              answer: 0,
              explain: "静止时静摩擦力 = mg sinθ，θ 越大它越大，直到超过最大静摩擦力、物块开始下滑。这里 μ = 0.8，临界角约 38.7°，倾角加到 35° 还不会滑。",
              verify: () => sim.current?.go({ mode: "incline", incline: { th: 10, m: 2, mu: 0.8 }, sweepTo: 35 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：斜面上静止的物块</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：质量为 {p.m} kg 的物块静止在倾角为 {p.th}° 的斜面上，g 取 10 m/s²（{TRIG[p.th][2]}）。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>分不清 sin 和 cos 时，想一个极端：θ = 0 时沿斜面的分力应为 0。</li>
              <li>静摩擦力由平衡条件求，不要套 μF_N。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={RJB} current="li" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
