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
import { StretchSim, type StretchHandle } from "@/sims/stretch/sim";

type Ex = { k: number; F: number };
const EX: Ex[] = [
  { k: 25, F: 5 },
  { k: 40, F: 6 },
  { k: 120, F: 9 },
  { k: 60, F: 4.5 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "x",
    label: () => "Calculate the extension of the spring.",
    unit: "m",
    answer: (p) => p.F / p.k,
    hints: () => ["Hooke’s law：ΔF = kΔx。", "Δx = F/k。", "单位：N ÷ N m⁻¹ = m。"],
    solution: (p) => `Δx = ${p.F} ÷ ${p.k} = ${fm(p.F / p.k)} m。`,
    diagnose: (a, p) => (near(a, p.F * p.k) ? "Δx = F/k，是相除。" : null),
  },
  {
    key: "E",
    label: () => "Calculate the elastic strain energy stored in the spring.",
    unit: "J",
    answer: (p) => (0.5 * p.F * p.F) / p.k,
    hints: () => ["F–x 图线下的面积。", "E = ½FΔx。", "也可以写成 ½kΔx²。"],
    solution: (p) => `E = ½ × ${p.F} × ${fm(p.F / p.k)} = ${fm((0.5 * p.F * p.F) / p.k)} J。`,
    diagnose: (a, p) => (near(a, (p.F * p.F) / p.k) ? "别漏了 ½：面积是三角形。" : null),
  },
  {
    key: "s",
    label: () => "Two of these springs are joined in series and the same force is applied. Calculate the total extension.",
    unit: "m",
    answer: (p) => (2 * p.F) / p.k,
    hints: () => ["串联：每根弹簧都受到同样的力 F。", "每根伸长 F/k。", "总伸长加倍，等效 k 减半。"],
    solution: (p) => `Δx = 2 × ${fm(p.F / p.k)} = ${fm((2 * p.F) / p.k)} m。`,
    diagnose: (a, p) => (near(a, p.F / (2 * p.k)) ? "那是并联：串联时每根都受全部的力。" : null),
  },
  {
    key: "kp",
    label: () => "Two of these springs are side by side (in parallel). Calculate the effective spring constant.",
    unit: "N m⁻¹",
    answer: (p) => 2 * p.k,
    hints: () => ["并联：力由两根弹簧分担。", "每根只受 F/2，伸长减半。", "k_eff = k₁ + k₂。"],
    solution: (p) => `k = 2 × ${p.k} = ${2 * p.k} N m⁻¹。`,
    diagnose: (a, p) => (near(a, p.k / 2) ? "那是串联：并联更“硬”，k 变大。" : null),
  },
];

export default function Ial2B1Lesson() {
  const sim = React.useRef<StretchHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2B.1 胡克定律"
        en="Hooke’s law"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2B Solid material properties
            <br />
            Student Book 1 第 76–78 页
          </>
        }
        lede="在弹簧下挂重物：在弹性限度内，伸长与拉力成正比。试试两根弹簧串联、并联，图线的斜率怎样变；再加过头，看图线弯掉。"
      />
      <Band className="pt-0">
        <StretchSim ref={sim} modes={["spring"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="ΔF = kΔx, up to the limit of proportionality." />
        <ConceptCards
          items={[
            {
              title: "胡克定律",
              en: "Hooke’s law",
              body: (
                <>
                  <Fx>ΔF = kΔx</Fx>
                  <p>k 是劲度系数（stiffness），单位 N m⁻¹，越大越“硬”。</p>
                </>
              ),
            },
            {
              title: "弹性与塑性",
              en: "elastic / plastic",
              body: <p>弹性形变：撤去外力后恢复原长。超过弹性限度后发生塑性形变，撤去外力仍有永久伸长。</p>,
            },
            {
              title: "弹性势能",
              en: "elastic strain energy",
              body: (
                <>
                  <Fx>E = ½FΔx = ½kΔx²</Fx>
                  <p>F–x 图线下的面积。</p>
                </>
              ),
            },
            {
              title: "串联与并联",
              en: "series / parallel",
              body: <p>两根相同弹簧串联：k/2；并联：2k。注意这和电阻的规律正好相反。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Two identical springs in series. Compared with one spring, the extension for the same load is…",
              options: ["half", "the same", "double", "four times"],
              answer: 2,
              explain: "每根都受到全部的力，各伸长 x，总共 2x。",
              verify: () => sim.current?.go({ mode: "spring", arr: "series", F: 4 }),
            },
            {
              q: "Two identical springs in parallel. The effective spring constant is…",
              options: ["k/2", "k", "2k", "4k"],
              answer: 2,
              explain: "力分给两根弹簧，每根伸长一半：k_eff = 2k。",
              verify: () => sim.current?.go({ mode: "spring", arr: "parallel", F: 4 }),
            },
            {
              q: "Beyond the elastic limit, the extension–force graph…",
              options: ["stays straight", "curves: extension increases faster", "stops", "goes back to zero"],
              answer: 1,
              explain: "超过弹性限度，弹簧变“软”，图线弯曲；卸载后不能恢复原长。",
              verify: () => sim.current?.go({ mode: "spring", arr: "one", F: 9 }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。都在比例极限以内。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A spring has a spring constant of {p.k} N m⁻¹. A force of {p.F} N is applied to it.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                劲度系数 {p.k} N m⁻¹ 的弹簧，受到 {p.F} N 的拉力。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2b-1" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
