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
import { DriftSim, QE, type DriftHandle } from "@/sims/drift/sim";

type Ex = { I: number; n: number; A: number; k: number };
const EX: Ex[] = [
  { I: 2.0, n: 8.5e28, A: 1.0e-6, k: 2 },
  { I: 3.0, n: 8.5e28, A: 2.5e-6, k: 5 },
  { I: 0.5, n: 6.0e28, A: 0.5e-6, k: 2 },
  { I: 5.0, n: 8.5e28, A: 4.0e-6, k: 4 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const v = (p: Ex) => p.I / (p.n * p.A * QE);
const sci = (x: number) => {
  const [m, e] = x.toExponential(1).split("e");
  const sup = e.replace("-", "⁻").replace("+", "").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
  return `${m} × 10${sup}`;
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "N",
    label: () => "Calculate the number of electrons passing a point in the wire each second.",
    unit: "s⁻¹",
    answer: (p) => p.I / QE,
    check: rel,
    hints: () => ["1 A = 每秒通过 1 C 的电荷。", "每秒通过的电子数 = I / e。", "e = 1.6 × 10⁻¹⁹ C。"],
    solution: (p) => `N = I/e = ${p.I} ÷ 1.6×10⁻¹⁹ = ${(p.I / QE).toExponential(2)} s⁻¹。`,
  },
  {
    key: "v",
    label: () => "Calculate the drift velocity of the electrons.",
    unit: "m s⁻¹",
    answer: v,
    check: rel,
    hints: () => ["I = nAvq。", "v = I/(nAq)，q = e。", "答案会非常小，约 10⁻⁴ m s⁻¹ 量级。"],
    solution: (p) => `v = I/(nAq) = ${p.I} ÷ (${sci(p.n)} × ${sci(p.A)} × 1.6×10⁻¹⁹) = ${v(p).toExponential(2)} m s⁻¹。`,
    diagnose: (a, p) => (rel(a, v(p) * 1e6) || rel(a, v(p) / 1e6) ? "注意面积单位：A 已经是 m²。" : null),
  },
  {
    key: "v2",
    label: (p) => `The wire is joined to a wire of the same metal with 1/${p.k} of the cross-sectional area. Calculate the drift velocity in the thinner wire.`,
    unit: "m s⁻¹",
    answer: (p) => v(p) * p.k,
    check: rel,
    hints: () => ["串联：两段导线里的电流相同。", "n、q 相同，I 相同，所以 v ∝ 1/A。", `面积变小几倍，漂移速度就变大几倍。`],
    solution: (p) => `v' = ${p.k} × ${v(p).toExponential(2)} = ${(v(p) * p.k).toExponential(2)} m s⁻¹。`,
    diagnose: (a, p) => (rel(a, v(p) / p.k) ? "面积小了，电子要跑得更快才能维持相同的电流。" : null),
  },
  {
    key: "t",
    label: () => "Calculate the time for an electron to drift 1.0 m along the original wire, in hours.",
    unit: "h",
    answer: (p) => 1 / v(p) / 3600,
    check: rel,
    hints: () => ["t = 距离 / 速度。", "先算出秒，再除以 3600。", "答案说明：电子漂移很慢，但开灯时整条导线里的电子几乎同时开始移动。"],
    solution: (p) => `t = 1.0 ÷ ${v(p).toExponential(2)} = ${fm(1 / v(p))} s = ${fm(1 / v(p) / 3600)} h。`,
    diagnose: (a, p) => (rel(a, 1 / v(p)) ? "这是秒，题目要小时：除以 3600。" : null),
  },
];

export default function Ial4A5Lesson() {
  const sim = React.useRef<DriftHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="4A.5 导电与电阻"
        en="Conduction and resistance"
        where={
          <>
            Edexcel IAL Physics · Unit 2 · 4A Electrical quantities
            <br />
            Student Book 1 第 161–163 页
          </>
        }
        lede="铜导线里的电子漂移速度不到 1 mm 每秒。导线变细，电子就得跑得更快才能让同样多的电荷每秒通过——这就是 I = nAvq。"
      />
      <Band className="pt-0">
        <DriftSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="n 是单位体积内的载流子数，由材料决定。" />
        <ConceptCards
          items={[
            {
              title: "漂移速度公式",
              en: "transport equation",
              body: (
                <>
                  <Fx>I = nAvq</Fx>
                  <p>n：载流子数密度（m⁻³）；A：横截面积；v：漂移速度；q：每个载流子的电荷量。</p>
                </>
              ),
            },
            {
              title: "为什么有电阻",
              en: "resistance",
              body: <p>漂移的电子不断与振动的金属离子碰撞，把能量交给晶格，导线发热。温度越高离子振动越剧烈，金属电阻越大。</p>,
            },
            {
              title: "导体、半导体、绝缘体",
              en: "n values",
              body: <p>金属 n 约 10²⁸–10²⁹ m⁻³；半导体小得多；绝缘体几乎没有自由载流子。同样的电流，n 越小，漂移速度越大。</p>,
            },
            {
              title: "灯为什么一开就亮",
              en: "signal vs drift",
              body: <p>电子漂移很慢，但电场沿导线以接近光速建立，整条导线里的电子几乎同时开始漂移。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "Where the wire becomes thinner, the drift velocity of the electrons…",
              options: ["decreases", "stays the same", "increases", "becomes zero"],
              answer: 2,
              explain: "串联电流相同，I = nAvq，A 变小 v 就变大。看中间那段蓝点跑得更快。",
              verify: () => sim.current?.go({ ratio: 3, mat: "metal" }),
            },
            {
              q: "Same current, but the material has far fewer charge carriers per m³. The drift velocity is…",
              options: ["much smaller", "the same", "much larger", "zero"],
              answer: 2,
              explain: "n 小，每个载流子要跑得更快。半导体里的蓝点少得多，但跑得快得多。",
              verify: () => sim.current?.go({ mat: "semi", ratio: 1 }),
            },
            {
              q: "Double the current in the same copper wire. The drift velocity…",
              options: ["halves", "doubles", "quadruples", "does not change"],
              answer: 1,
              explain: "n、A、q 不变，v ∝ I。",
              verify: () => sim.current?.go({ I: 4, mat: "metal", ratio: 1 }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。e = 1.6 × 10⁻¹⁹ C；可以写成 1.5e-4 或 1.5×10^-4。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A metal wire of cross-sectional area {sci(p.A)} m² carries a current of {p.I} A. The number of free electrons per m³ in the metal is {sci(p.n)} m⁻³.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                金属导线横截面积 {sci(p.A)} m²，电流 {p.I} A，自由电子数密度 {sci(p.n)} m⁻³。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="4a-5" only={["4"]} title="Topic 4 Electric circuits 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
