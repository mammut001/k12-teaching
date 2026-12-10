"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { EFieldSim, type FieldHandle } from "@/sims/efield/sim";

const K = 9e9;
type Ex = { Q: number; r: number; q: number; d: number }; // Q in μC, q in nC
const EX: Ex[] = [
  { Q: 2, r: 0.3, q: 10, d: 0.6 },
  { Q: 4, r: 0.2, q: 5, d: 0.4 },
  { Q: 1, r: 0.1, q: 2, d: 0.2 },
  { Q: 8, r: 0.6, q: 20, d: 0.3 },
];
const sci = (x: number) => {
  const e = Math.floor(Math.log10(Math.abs(x)));
  return `${+(x / 10 ** e).toFixed(2)}×10${String(e).replace(/-/g, "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])}`;
};
const ans = (p: Ex) => {
  const E = (K * p.Q * 1e-6) / (p.r * p.r);
  return { E, F: E * p.q * 1e-9, E2: E / 4, Em: (8 * K * p.Q * 1e-6) / (p.d * p.d) };
};
const rel = (a: number, b: number) => near(a, b, 0.02, 0);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "E",
    label: (p) => `A 点（距 Q ${p.r} m）的电场强度大小`,
    unit: "N/C",
    answer: (p) => ans(p).E,
    check: rel,
    hints: (p) => ["点电荷的场强：E = kQ/r²，k = 9.0×10⁹ N·m²/C²。", `Q = ${p.Q}×10⁻⁶ C，r = ${p.r} m。`, "可以输入 2e5 或 2×10⁵ 这样的科学计数法。"],
    solution: (p) => `E = kQ/r² = 9×10⁹ × ${p.Q}×10⁻⁶ ÷ ${p.r}² = ${sci(ans(p).E)} N/C。`,
    diagnose: (a, p) => (rel(a, ans(p).E * p.r) ? "r 要平方：E = kQ/r²。" : rel(a, ans(p).E * 1e6) || rel(a, ans(p).E / 1e6) ? "注意单位换算：1 μC = 10⁻⁶ C。" : null),
  },
  {
    key: "F",
    label: (p) => `在 A 点放一个 q = ${p.q} nC 的试探电荷，它受到的电场力大小`,
    unit: "N",
    answer: (p) => ans(p).F,
    check: rel,
    hints: () => ["F = qE。", "1 nC = 10⁻⁹ C。", "用 (1) 的场强乘以 q。"],
    solution: (p) => `F = qE = ${p.q}×10⁻⁹ × ${sci(ans(p).E)} = ${sci(ans(p).F)} N。`,
    diagnose: (a, p) => (rel(a, ans(p).F * 1000) || rel(a, ans(p).F / 1000) ? "检查 nC 的换算：1 nC = 10⁻⁹ C。" : null),
  },
  {
    key: "E2",
    label: () => "若 A 点到 Q 的距离变为原来的 2 倍，该点场强变为多少",
    unit: "N/C",
    answer: (p) => ans(p).E2,
    check: rel,
    hints: () => ["场强由场源电荷 Q 和位置决定，与试探电荷无关：拿走 q，E 不变。", "距离变为 2 倍，r² 变为 4 倍。", "E 变为原来的 1/4。"],
    solution: (p) => `拿走 q 后场强仍为 ${sci(ans(p).E)} N/C；距离加倍后 E = ${sci(ans(p).E2)} N/C，是原来的 1/4。`,
    diagnose: (a, p) => (rel(a, ans(p).E / 2) ? "场强与距离的平方成反比，不是反比。" : rel(a, ans(p).E) ? "距离变了，场强也会变：E 与 r² 成反比。" : null),
  },
  {
    key: "Em",
    label: (p) => `另有等量异种电荷 +Q 和 −Q 相距 ${p.d} m，它们连线中点的场强大小`,
    unit: "N/C",
    answer: (p) => ans(p).Em,
    check: rel,
    hints: (p) => [`中点到每个电荷的距离都是 ${p.d / 2} m。`, "两个电荷在中点产生的场强方向相同（都由 +Q 指向 −Q），直接相加。", "E = 2 × kQ/(d/2)²。"],
    solution: (p) => `每个电荷产生 kQ/(d/2)²，方向相同，合场强 = 8kQ/d² = ${sci(ans(p).Em)} N/C，方向由 +Q 指向 −Q。`,
    diagnose: (a, p) => (Math.abs(a) < 1e-6 ? "等量同种电荷的中点场强才为零。异种电荷在中点的场强方向相同，要相加。" : rel(a, ans(p).Em / 2) ? "两个电荷都在中点产生场强，要乘以 2。" : null),
  },
];

export default function JingdianLesson() {
  const sim = React.useRef<FieldHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="静电场及其应用"
        where={
          <>
            人教版 必修第三册 · 第九章
            <br />
            电荷、库仑定律、电场强度、电场线
          </>
        }
        lede="电荷周围存在电场，电场线把看不见的场画了出来。拖动电荷，看电场线怎样重新排列；拖动试探电荷，看它在不同位置受到的力。"
      />
      <Band className="pt-0">
        <EFieldSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="电场强度是电场本身的性质，与放不放试探电荷无关。" />
        <ConceptCards
          items={[
            {
              title: "电荷与库仑定律",
              body: (
                <>
                  <Fx>
                    <i>F</i> = <i>k</i>
                    <i>q</i>
                    <sub>1</sub>
                    <i>q</i>
                    <sub>2</sub>/<i>r</i>²
                  </Fx>
                  <p>k = 9.0×10⁹ N·m²/C²。电荷守恒；任何带电体的电荷量都是元电荷 e = 1.6×10⁻¹⁹ C 的整数倍。</p>
                </>
              ),
            },
            {
              title: "电场强度",
              body: (
                <>
                  <Fx>
                    <i>E</i> = <i>F</i>/<i>q</i>，<i>E</i> = <i>kQ</i>/<i>r</i>²
                  </Fx>
                  <p>前者是定义式，适用于任何电场；后者只适用于点电荷。方向与正电荷受力方向相同。</p>
                </>
              ),
            },
            {
              title: "电场线",
              body: <p>从正电荷出发、终止于负电荷；切线方向是场强方向；越密的地方场强越大；任意两条电场线不相交。</p>,
            },
            {
              title: "场强的叠加",
              body: <p>几个电荷同时存在时，某点的场强是各电荷单独产生的场强的矢量和。等量同种电荷连线中点场强为零，等量异种电荷连线中点场强不为零。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "等量同种正电荷连线的中点，场强是多少？",
              options: ["最大", "为零", "等于一个电荷产生的场强", "方向沿连线指向右"],
              answer: 1,
              explain: "两个电荷在中点产生的场强大小相等、方向相反，合场强为零。把试探电荷放到中点，红色箭头消失。",
              verify: () => sim.current?.go({ preset: "like", test: { x: 0.5, y: 0.5 }, opt: { lines: true } }),
            },
            {
              q: "电场线越密的地方，说明？",
              options: ["电势越高", "场强越大", "电荷越多", "场强越小"],
              answer: 1,
              explain: "电场线的疏密表示场强的大小。靠近电荷处电场线最密，试探电荷受力也最大。",
              verify: () => sim.current?.go({ preset: "dipole", test: { x: 0.36, y: 0.5 } }),
            },
            {
              q: "等势线和电场线的关系是？",
              options: ["互相平行", "处处垂直", "没有关系", "方向相同"],
              answer: 1,
              explain: "沿等势面移动电荷电场力不做功，所以电场线一定与等势面垂直，且从电势高处指向电势低处。打开“等势线”看看。",
              verify: () => sim.current?.go({ preset: "dipole", opt: { equi: true, lines: true } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：点电荷的电场</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：真空中有一个点电荷 Q = +{p.Q} μC，A 点距它 {p.r} m，k = 9.0×10⁹ N·m²/C²。求：
            </p>
          )}
          aside={<p className="mt-4 text-[15px] text-muted-foreground">科学计数法可以输入 2e5、2×10⁵ 或 2*10^5。</p>}
        />
      </Band>

      <ChapterMap course={RJB} current="jingdian" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
