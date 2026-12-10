"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm, sci } from "@/lib/utils";
import { StretchSim, type StretchHandle } from "@/sims/stretch/sim";

type Ex = { sig: number; eps: number; A: number; uts: number; L: number };
const EX: Ex[] = [
  { sig: 200, eps: 0.001, A: 0.5, uts: 400, L: 2.0 },
  { sig: 120, eps: 0.001, A: 0.8, uts: 220, L: 1.5 },
  { sig: 300, eps: 0.0015, A: 0.2, uts: 500, L: 3.0 },
  { sig: 35, eps: 0.0005, A: 1.0, uts: 50, L: 1.0 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const dens = (p: Ex) => 0.5 * p.sig * 1e6 * p.eps;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "E",
    label: (p) => `The straight part of the graph passes through (${p.eps}, ${p.sig} MPa). Calculate the Young modulus.`,
    unit: "Pa",
    answer: (p) => (p.sig * 1e6) / p.eps,
    check: rel,
    hints: () => ["E = 直线段的斜率 = σ/ε。", "1 MPa = 10⁶ Pa。", "答案约 10¹¹ Pa 量级。"],
    solution: (p) => `E = ${p.sig}×10⁶ ÷ ${p.eps} = ${sci((p.sig * 1e6) / p.eps, 3)} Pa。`,
    diagnose: (a, p) => (rel(a, p.sig / p.eps) ? "应力要换成 Pa（×10⁶）。" : null),
  },
  {
    key: "F",
    label: (p) => `The ultimate tensile strength is ${p.uts} MPa. Calculate the maximum tension a wire of cross-sectional area ${p.A} mm² can take.`,
    unit: "N",
    answer: (p) => p.uts * 1e6 * p.A * 1e-6,
    hints: () => ["UTS 是材料能承受的最大应力。", "F = σA。", "1 mm² = 10⁻⁶ m²。"],
    solution: (p) => `F = ${p.uts}×10⁶ × ${p.A}×10⁻⁶ = ${fm(p.uts * p.A)} N。`,
  },
  {
    key: "u",
    label: () => "Calculate the elastic strain energy per unit volume stored at that point on the straight part.",
    unit: "J m⁻³",
    answer: dens,
    check: rel,
    hints: () => ["应力–应变图线下的面积 = 单位体积储存的能量。", "直线段：面积 = ½σε。", "σ 用 Pa。"],
    solution: (p) => `½ × ${p.sig}×10⁶ × ${p.eps} = ${sci(dens(p), 3)} J m⁻³。`,
    diagnose: (a, p) => (rel(a, 2 * dens(p)) ? "三角形面积，别漏了 ½。" : null),
  },
  {
    key: "Es",
    label: (p) => `The wire is ${p.L} m long with area ${p.A} mm². Calculate the total elastic energy stored.`,
    unit: "J",
    answer: (p) => dens(p) * p.A * 1e-6 * p.L,
    check: rel,
    hints: () => ["总能量 = 单位体积的能量 × 体积。", "体积 = A × L。", "面积换成 m²。"],
    solution: (p) => `E = ${sci(dens(p), 3)} × ${p.A}×10⁻⁶ × ${p.L} = ${sci(dens(p) * p.A * 1e-6 * p.L, 3)} J。`,
  },
];

export default function Ial2B3Lesson() {
  const sim = React.useRef<StretchHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="2B.3 应力–应变图"
        en="Stress–strain graphs"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 2B Solid material properties
            <br />
            Student Book 1 第 81–83 页
          </>
        }
        lede="把金属丝一直拉到断：先是直线（弹性），然后屈服、变软（塑性），到最高点（极限强度）后出现颈缩，最后断裂。中途放手，看它回不到原长。换玻璃和橡皮筋比一比。"
      />
      <Band className="pt-0">
        <StretchSim ref={sim} modes={["wire"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="The shape of the stress–strain graph tells you how a material behaves." />
        <ConceptCards
          items={[
            {
              title: "关键点",
              en: "key points",
              body: <p>比例极限（limit of proportionality）→ 弹性极限 → 屈服点（yield point）→ 极限抗拉强度（UTS）→ 断裂点（breaking stress）。</p>,
            },
            {
              title: "延展性材料",
              en: "ductile",
              body: <p>铜、低碳钢：能产生很大的塑性形变，可以拉成丝。卸载时沿与原直线平行的线回去，留下永久应变。</p>,
            },
            {
              title: "脆性材料",
              en: "brittle",
              body: <p>玻璃、陶瓷：几乎没有塑性形变，到某个应力突然断裂。强（strong）不等于不脆。</p>,
            },
            {
              title: "橡胶",
              en: "polymeric",
              body: <p>应变可以很大，图线不是直线；加载和卸载曲线不重合（滞后），围成的面积是转化成内能的能量。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Copper is stretched past its yield point and then the load is removed. The wire…",
              options: ["returns to its original length", "stays permanently longer", "breaks", "gets shorter"],
              answer: 1,
              explain: "卸载沿蓝线（与直线段平行）回到应力为零，横轴上还剩一段永久应变。拖动滑块先拉到塑性区再往回拖。",
              verify: () => sim.current?.go({ mode: "wire", mat: "copper", u: 0.55 }),
            },
            {
              q: "Glass is…",
              options: ["ductile", "brittle", "plastic", "elastic only up to large strains"],
              answer: 1,
              explain: "玻璃到断裂前一直是直线，没有塑性区。",
              verify: () => sim.current?.go({ mode: "wire", mat: "glass", u: 0.6 }),
            },
            {
              q: "For rubber, the unloading curve lies below the loading curve. The area between them is…",
              options: ["zero", "energy converted to heat in the rubber", "the Young modulus", "the breaking stress"],
              answer: 1,
              explain: "滞后回线围成的面积是每单位体积转化为内能的能量：反复拉伸的橡皮筋会变热。",
              verify: () => sim.current?.go({ mode: "wire", mat: "rubber", u: 0.7 }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。1 MPa = 10⁶ Pa。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A stress–strain graph is plotted for a metal wire.
              <span className="mt-2 block text-[15px] text-muted-foreground">一根金属丝的应力–应变图。</span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="2b-3" only={["2"]} title="Topic 2 Materials 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
