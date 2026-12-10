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
import { RaySim, type RayHandle } from "@/sims/ray/sim";
import { RippleSim, type RippleHandle } from "@/sims/ripple/sim";

type Ex = { n: number; nt: string; th: number; d: number; l: number; lam: number };
const EX: Ex[] = [
  { n: 1.5, nt: "1.5", th: 60, d: 0.2, l: 1.0, lam: 600 },
  { n: Math.SQRT2, nt: "√2", th: 45, d: 0.25, l: 1.5, lam: 500 },
  { n: 1.33, nt: "1.33", th: 45, d: 0.5, l: 2.0, lam: 500 },
  { n: 1.6, nt: "1.6", th: 30, d: 0.4, l: 1.2, lam: 640 },
];
const D = Math.PI / 180;
const r2 = (p: Ex) => Math.asin(Math.sin(p.th * D) / p.n) / D;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "r",
    label: (p) => `光从空气以 ${p.th}° 的入射角射入该介质，折射角是多少度`,
    unit: "°",
    answer: r2,
    check: (a, w) => near(a, w, 0.01, 0.3),
    hints: () => ["折射定律：n = sinθ₁/sinθ₂（θ₁ 在空气中）。", "sinθ₂ = sinθ₁/n。", "再用反正弦求角度。"],
    solution: (p) => `sinθ₂ = sin${p.th}° ÷ ${p.nt} = ${fm(Math.sin(p.th * D) / p.n)}，θ₂ = ${fm(r2(p))}°。`,
    diagnose: (a, p) => (near(a, Math.asin(Math.min(1, Math.sin(p.th * D) * p.n)) / D, 0.01, 0.3) ? "光从空气进入介质，折射角比入射角小：sinθ₂ = sinθ₁/n。" : null),
  },
  {
    key: "v",
    label: () => "光在该介质中的传播速度（单位：10⁸ m/s）",
    unit: "×10⁸ m/s",
    answer: (p) => 3 / p.n,
    hints: () => ["折射率 n = c/v。", "c = 3.0 × 10⁸ m/s。", "v = c/n。"],
    solution: (p) => `v = c/n = 3.0 ÷ ${p.nt} = ${fm(3 / p.n)} × 10⁸ m/s。`,
    diagnose: (a, p) => (near(a, 3 * p.n) ? "介质中光速比真空中小：v = c/n。" : null),
  },
  {
    key: "C",
    label: () => "光从该介质射向空气时的临界角",
    unit: "°",
    answer: (p) => Math.asin(1 / p.n) / D,
    check: (a, w) => near(a, w, 0.01, 0.3),
    hints: () => ["发生全反射的条件：光从光密介质射向光疏介质，入射角 ≥ 临界角。", "sin C = 1/n。", "再用反正弦。"],
    solution: (p) => `sin C = 1/${p.nt}，C = ${fm(Math.asin(1 / p.n) / D)}°。`,
  },
  {
    key: "dx",
    label: (p) => `用波长 ${p.lam} nm 的光做双缝干涉实验，双缝间距 ${p.d} mm，双缝到屏的距离 ${p.l} m，相邻亮条纹的间距（单位：mm）`,
    unit: "mm",
    answer: (p) => ((p.l * p.lam * 1e-9) / (p.d * 1e-3)) * 1000,
    hints: () => ["Δx = lλ/d。", "统一成米：1 nm = 10⁻⁹ m，1 mm = 10⁻³ m。", "最后把结果换回毫米。"],
    solution: (p) => `Δx = ${p.l} × ${p.lam}×10⁻⁹ ÷ (${p.d}×10⁻³) = ${fm(((p.l * p.lam * 1e-9) / (p.d * 1e-3)) * 1000)} mm。`,
    diagnose: (a, p) => {
      const w = ((p.l * p.lam * 1e-9) / (p.d * 1e-3)) * 1000;
      return near(a, w / 1000, 0.02, 0) ? "这是米，题目要毫米。" : near(a, (p.d * 1e-3 * p.l) / (p.lam * 1e-9)) ? "公式是 Δx = lλ/d。" : null;
    },
  },
];

export default function GuangLesson() {
  const ray = React.useRef<RayHandle>(null);
  const tank = React.useRef<RippleHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="光"
        where={
          <>
            人教版 选择性必修第一册 · 第四章
            <br />
            折射、全反射、干涉、衍射、偏振
          </>
        }
        lede="改变入射角，看折射光怎样偏折；让光从玻璃射向空气，转过临界角时折射光突然消失——这就是全反射。下面再看光的干涉和偏振。"
      />
      <Band className="pt-0">
        <RaySim ref={ray} />
      </Band>

      <Band ruled>
        <BandTitle title="光的干涉与衍射" sub="用水波模拟光波：双缝后面出现明暗相间的条纹，颜色代表波长（红光长、紫光短）。" />
        <div className="mt-5">
          <RippleSim ref={tank} modes={["double", "slit"]} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="光既能发生干涉、衍射（波动性），也有偏振（横波）。" />
        <ConceptCards
          items={[
            {
              title: "折射定律",
              body: (
                <>
                  <Fx>
                    <i>n</i> = sin<i>θ</i>
                    <sub>1</sub>/sin<i>θ</i>
                    <sub>2</sub> = <i>c</i>/<i>v</i>
                  </Fx>
                  <p>θ₁ 是光在真空（空气）中与法线的夹角。任何介质的折射率都大于 1。</p>
                </>
              ),
            },
            {
              title: "全反射",
              body: (
                <>
                  <Fx>
                    sin<i>C</i> = 1/<i>n</i>
                  </Fx>
                  <p>条件：光从光密介质射向光疏介质，且入射角 ≥ 临界角。应用：光导纤维、全反射棱镜。</p>
                </>
              ),
            },
            {
              title: "双缝干涉",
              body: (
                <>
                  <Fx>
                    Δ<i>x</i> = <i>lλ</i>/<i>d</i>
                  </Fx>
                  <p>相邻亮（暗）条纹间距与波长成正比。白光干涉得到彩色条纹；薄膜干涉是肥皂泡彩色的原因。</p>
                </>
              ),
            },
            {
              title: "衍射与偏振",
              body: <p>缝越窄、波长越长，衍射越明显。偏振说明光是横波：自然光经过偏振片变成偏振光，再转动第二片偏振片，透过的光时亮时暗。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "光从玻璃（n = 1.5）射向空气，入射角 50°，会发生什么？",
              options: ["折射角小于 50°", "折射角大于 50°", "全反射", "光沿界面传播"],
              answer: 2,
              explain: "玻璃的临界角 C = arcsin(1/1.5) ≈ 41.8°，50° 已经超过，折射光消失，全部反射回玻璃。",
              verify: () => ray.current?.go({ mode: "refract", c: { top: "glass", bot: "air", th: 50 } }),
            },
            {
              q: "双缝干涉中，把双缝间距 d 减小，条纹间距？",
              options: ["变大", "变小", "不变", "条纹消失"],
              answer: 0,
              explain: "Δx = lλ/d，d 变小，条纹变宽。看右边光屏上的亮度曲线。",
              verify: () => tank.current?.go({ mode: "double", c: { d: 0.12, view: "int" } }),
            },
            {
              q: "两片偏振片，把第二片转过 90°，透过的光？",
              options: ["最亮", "减半", "几乎全暗", "颜色改变"],
              answer: 2,
              explain: "两片偏振片的透振方向垂直时，偏振光无法通过。",
              verify: () => ray.current?.go({ mode: "polar", c: { pol: 90 } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：折射、全反射与双缝干涉</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某透明介质的折射率 n = {p.nt}，真空中光速 c = 3.0 × 10⁸ m/s。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="guang" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
