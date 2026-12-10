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
import { GasSim, type GasHandle } from "@/sims/gas/sim";

type Ex = { p1: number; V1: number; T1: number; V2: number; T3: number; p4: number; T4: number; V5: number };
const EX: Ex[] = [
  { p1: 1.0, V1: 6, T1: 300, V2: 4, T3: 360, p4: 2.0, T4: 400, V5: 7.5 },
  { p1: 1.0, V1: 10, T1: 280, V2: 2, T3: 350, p4: 1.5, T4: 420, V5: 12 },
  { p1: 2.0, V1: 3, T1: 250, V2: 5, T3: 300, p4: 1.0, T4: 300, V5: 4.5 },
  { p1: 1.2, V1: 5, T1: 300, V2: 3, T3: 270, p4: 2.4, T4: 360, V5: 6 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "p2",
    label: (p) => `温度不变，把气体压缩到 ${p.V2} L，压强变为多少（单位 10⁵ Pa）`,
    unit: "×10⁵ Pa",
    answer: (p) => (p.p1 * p.V1) / p.V2,
    hints: () => ["等温变化：玻意耳定律。", "p₁V₁ = p₂V₂。", "p₂ = p₁V₁/V₂。"],
    solution: (p) => `p₂ = ${p.p1} × ${p.V1} ÷ ${p.V2} = ${fm((p.p1 * p.V1) / p.V2)} × 10⁵ Pa。`,
    diagnose: (a, p) => (near(a, (p.p1 * p.V2) / p.V1) ? "体积变小，压强应变大：p₂ = p₁V₁/V₂。" : null),
  },
  {
    key: "p3",
    label: (p) => `若改为体积不变，把温度升高到 ${p.T3} K，压强变为多少`,
    unit: "×10⁵ Pa",
    answer: (p) => (p.p1 * p.T3) / p.T1,
    hints: () => ["等容变化：查理定律。", "p/T 不变，T 用热力学温度。", "p₃ = p₁T₃/T₁。"],
    solution: (p) => `p₃ = ${p.p1} × ${p.T3} ÷ ${p.T1} = ${fm((p.p1 * p.T3) / p.T1)} × 10⁵ Pa。`,
  },
  {
    key: "V4",
    label: (p) => `若同时改变压强和温度，变为 ${p.p4}×10⁵ Pa、${p.T4} K，体积是多少`,
    unit: "L",
    answer: (p) => (p.p1 * p.V1 * p.T4) / (p.T1 * p.p4),
    hints: () => ["理想气体状态方程。", "p₁V₁/T₁ = p₄V₄/T₄。", "V₄ = p₁V₁T₄/(T₁p₄)。"],
    solution: (p) => `V₄ = ${p.p1} × ${p.V1} × ${p.T4} ÷ (${p.T1} × ${p.p4}) = ${fm((p.p1 * p.V1 * p.T4) / (p.T1 * p.p4))} L。`,
  },
  {
    key: "T5",
    label: (p) => `若压强不变，体积从 ${p.V1} L 变为 ${p.V5} L，温度是多少`,
    unit: "K",
    answer: (p) => (p.T1 * p.V5) / p.V1,
    hints: () => ["等压变化：盖–吕萨克定律。", "V/T 不变。", "T₅ = T₁V₅/V₁。"],
    solution: (p) => `T₅ = ${p.T1} × ${p.V5} ÷ ${p.V1} = ${fm((p.T1 * p.V5) / p.V1)} K。`,
    diagnose: (a, p) => (near(a, (p.T1 * p.V5) / p.V1 - 273) ? "题目要热力学温度（K）。" : null),
  },
];

export default function QitiLesson() {
  const sim = React.useRef<GasHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="气体、固体和液体"
        where={
          <>
            人教版 选择性必修第三册 · 第二章
            <br />
            气体实验定律、理想气体、固体与液体
          </>
        }
        lede="容器里的分子不停地撞击器壁，大量撞击的平均效果就是压强。推活塞让体积变小，或者加热，看压强怎样变；pV/T 始终保持不变。"
      />
      <Band className="pt-0">
        <GasSim ref={sim} modes={["gas"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="一定质量的理想气体：pV/T = C。" />
        <ConceptCards
          items={[
            {
              title: "压强的微观意义",
              body: <p>大量分子频繁撞击器壁产生持续的压力。分子平均动能越大（温度高）、分子越密（体积小），压强越大。</p>,
            },
            {
              title: "三个实验定律",
              body: (
                <>
                  <Fx>
                    等温 <i>pV</i> = C；等容 <i>p</i>/<i>T</i> = C；等压 <i>V</i>/<i>T</i> = C
                  </Fx>
                  <p>温度一律用热力学温度 T = t + 273 K。</p>
                </>
              ),
            },
            {
              title: "理想气体",
              body: (
                <>
                  <Fx>
                    <i>p</i>
                    <sub>1</sub>
                    <i>V</i>
                    <sub>1</sub>/<i>T</i>
                    <sub>1</sub> = <i>p</i>
                    <sub>2</sub>
                    <i>V</i>
                    <sub>2</sub>/<i>T</i>
                    <sub>2</sub>
                  </Fx>
                  <p>温度不太低、压强不太大时，实际气体近似遵守。</p>
                </>
              ),
            },
            {
              title: "固体与液体",
              body: <p>晶体有确定熔点，单晶体各向异性；液体表面张力使液面收缩（露珠呈球形）；浸润与毛细现象；液晶兼有液体的流动性和晶体的各向异性。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "温度不变，把气体体积压缩为原来的一半，压强？",
              options: ["变为一半", "不变", "变为 2 倍", "变为 4 倍"],
              answer: 2,
              explain: "分子更密，单位时间撞击器壁的次数加倍。pV = C。把体积滑块拖到 1.5 L 看看。",
              verify: () => sim.current?.go({ mode: "gas", T: 300, vol: 0.5 }),
            },
            {
              q: "体积不变，温度从 300 K 升到 600 K，压强？",
              options: ["不变", "变为 2 倍", "变为 4 倍", "增大 300 Pa"],
              answer: 1,
              explain: "p/T = C，热力学温度加倍，压强加倍：分子撞得更快更猛。",
              verify: () => sim.current?.go({ mode: "gas", T: 600, vol: 1 }),
            },
            {
              q: "同时把体积压到一半、温度降到一半，压强？",
              options: ["变为 2 倍", "变为一半", "不变", "变为 4 倍"],
              answer: 2,
              explain: "pV/T = C：V 减半使 p 加倍，T 减半使 p 减半，抵消了。",
              verify: () => sim.current?.go({ mode: "gas", T: 150, vol: 0.5 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：气体实验定律</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一定质量的理想气体，初态压强 {p.p1}×10⁵ Pa、体积 {p.V1} L、温度 {p.T1} K。下面每一问都从这个初态出发。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="qiti" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
