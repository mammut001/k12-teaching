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
import { RaySim, type RayHandle } from "@/sims/ray/sim";

type Ex = { n: number; th: number; what: string };
const EX: Ex[] = [
  { n: 1.5, th: 40, what: "glass" },
  { n: 1.65, th: 55, what: "dense flint glass" },
  { n: 2.42, th: 30, what: "diamond" },
  { n: 1.46, th: 65, what: "fused silica" },
];
const D = Math.PI / 180;
const ang = (a: number, w: number) => near(a, w, 0.01, 0.3);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "r",
    label: (p) => `Light in air strikes the surface at an angle of incidence of ${p.th}°. Calculate the angle of refraction.`,
    unit: "°",
    answer: (p) => Math.asin(Math.sin(p.th * D) / p.n) / D,
    check: ang,
    hints: () => ["Snell’s law：n₁ sinθ₁ = n₂ sinθ₂。", "空气 n₁ = 1.00。", "sinθ₂ = sinθ₁/n。"],
    solution: (p) => `sinθ₂ = sin${p.th}° ÷ ${p.n} = ${fm(Math.sin(p.th * D) / p.n)}，θ₂ = ${fm(Math.asin(Math.sin(p.th * D) / p.n) / D)}°。`,
  },
  {
    key: "v",
    label: () => "Calculate the speed of light in the material, in units of 10⁸ m s⁻¹.",
    unit: "×10⁸ m s⁻¹",
    answer: (p) => 3 / p.n,
    hints: () => ["n = c/v。", "c = 3.00 × 10⁸ m s⁻¹。", "v = c/n。"],
    solution: (p) => `v = 3.00 ÷ ${p.n} = ${fm(3 / p.n)} × 10⁸ m s⁻¹。`,
    diagnose: (a, p) => (near(a, 3 * p.n) ? "材料中光速比真空小：v = c/n。" : null),
  },
  {
    key: "C",
    label: () => "Calculate the critical angle for light going from the material into air.",
    unit: "°",
    answer: (p) => Math.asin(1 / p.n) / D,
    check: ang,
    hints: () => ["临界角：折射角恰好为 90°。", "n sinC = 1 × sin90°。", "sinC = 1/n。"],
    solution: (p) => `sinC = 1/${p.n}，C = ${fm(Math.asin(1 / p.n) / D)}°。`,
  },
  {
    key: "Cw",
    label: () => "Calculate the critical angle for light going from the material into water (n = 1.33).",
    unit: "°",
    answer: (p) => Math.asin(1.33 / p.n) / D,
    check: ang,
    hints: () => ["一般形式：sinC = n₂/n₁（n₁ > n₂）。", "n₂ = 1.33，n₁ 是材料的折射率。", "外面是水时，临界角比外面是空气时大。"],
    solution: (p) => `sinC = 1.33/${p.n}，C = ${fm(Math.asin(1.33 / p.n) / D)}°。`,
    diagnose: (a, p) => (ang(a, Math.asin(1 / p.n) / D) ? "这次外面是水：sinC = 1.33/n。" : null),
  },
];

export default function Ial3CLesson() {
  const sim = React.useRef<RayHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="3C 折射、全反射与偏振"
        en="Refraction · Total internal reflection · Polarisation"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 3C More wave properties of light
            <br />
            Student Book 1 第 120–125 页
          </>
        }
        lede="改变入射角和两种介质，看光线怎样偏折；从光密介质射向光疏介质、角度超过临界角时，折射光消失，全部反射。再看光纤和偏振片。"
      />
      <Band className="pt-0">
        <RaySim ref={sim} lang="ial" />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="Refractive index n = c / v." />
        <ConceptCards
          items={[
            {
              title: "斯涅尔定律",
              en: "Snell’s law",
              body: (
                <>
                  <Fx>n₁ sinθ₁ = n₂ sinθ₂</Fx>
                  <p>角度都从法线量起。进入光密介质时向法线偏折。</p>
                </>
              ),
            },
            {
              title: "临界角",
              en: "critical angle",
              body: (
                <>
                  <Fx>sin C = n₂ / n₁</Fx>
                  <p>只在 n₁ &gt; n₂ 时存在。入射角 &gt; C 时发生全反射（TIR）。</p>
                </>
              ),
            },
            {
              title: "光纤",
              en: "optical fibres",
              body: <p>纤芯折射率略大于包层；光以大于临界角的角度在侧壁不断全反射。包层保护纤芯，也让临界角变大，减少多路径色散。</p>,
            },
            {
              title: "偏振",
              en: "polarisation",
              body: <p>只有横波能被偏振。偏振片只让一个方向的振动通过；两片垂直放置时没有光透过。反射光部分偏振，偏光太阳镜就是利用这一点。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Light goes from glass (n = 1.5) into air at 50° to the normal. It will…",
              options: ["refract towards the normal", "refract away from the normal", "be totally internally reflected", "pass straight through"],
              answer: 2,
              explain: "玻璃到空气的临界角约 41.8°，50° 已经超过，发生全反射。",
              verify: () => sim.current?.go({ mode: "refract", c: { top: "glass", bot: "air", th: 50 } }),
            },
            {
              q: "Replace the air around a glass fibre with water. The critical angle at the wall…",
              options: ["decreases", "increases", "stays the same", "disappears"],
              answer: 1,
              explain: "sinC = n₂/n₁，n₂ 从 1.0 变成 1.33，临界角变大，更容易漏光。",
              verify: () => sim.current?.go({ mode: "fibre", c: { clad: "water", alpha: 50 } }),
            },
            {
              q: "Two polarising filters are crossed (90°). The light transmitted is…",
              options: ["the same as through one filter", "half", "none", "brighter"],
              answer: 2,
              explain: "第二片的透光方向与偏振方向垂直，偏振光被完全挡住。",
              verify: () => sim.current?.go({ mode: "polar", c: { pol: 90 } }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。c = 3.00 × 10⁸ m s⁻¹；角度保留一位小数即可。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A block of {p.what} has a refractive index of {p.n}.
              <span className="mt-2 block text-[15px] text-muted-foreground">一块折射率为 {p.n} 的透明材料。</span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="3c" only={["3"]} title="Topic 3 Waves 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
