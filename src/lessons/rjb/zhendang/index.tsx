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
import { LCSim, period, type LCHandle } from "@/sims/lc/sim";

type Ex = { L: number; C: number; lam2: number };
const EX: Ex[] = [
  { L: 0.2, C: 200, lam2: 300 },
  { L: 0.5, C: 50, lam2: 400 },
  { L: 1.0, C: 100, lam2: 500 },
  { L: 0.1, C: 400, lam2: 150 },
];
const T = (p: Ex) => period(p.L, p.C);
const lam = (p: Ex) => 3e8 * T(p);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "T",
    label: () => "振荡周期（单位 μs）",
    unit: "μs",
    answer: (p) => T(p) * 1e6,
    hints: () => ["T = 2π√(LC)。", "统一单位：1 mH = 10⁻³ H，1 pF = 10⁻¹² F。", "结果乘 10⁶ 换成微秒。"],
    solution: (p) => `T = 2π√(${p.L}×10⁻³ × ${p.C}×10⁻¹²) = ${fm(T(p) * 1e6)} μs。`,
    diagnose: (a, p) => (near(a, Math.sqrt(p.L * 1e-3 * p.C * 1e-12) * 1e6) ? "别漏了 2π。" : null),
  },
  {
    key: "f",
    label: () => "振荡频率（单位 kHz）",
    unit: "kHz",
    answer: (p) => 1 / T(p) / 1e3,
    hints: () => ["f = 1/T。", "T 用秒。", "结果除以 1000 换成 kHz。"],
    solution: (p) => `f = 1/T = ${fm(1 / T(p) / 1e3)} kHz。`,
  },
  {
    key: "lam",
    label: () => "这个电路发射的电磁波在真空中的波长",
    unit: "m",
    answer: lam,
    hints: () => ["c = λf。", "λ = c/f = cT。", "c = 3×10⁸ m/s。"],
    solution: (p) => `λ = cT = 3×10⁸ × ${fm(T(p) * 1e6)}×10⁻⁶ = ${fm(lam(p))} m。`,
  },
  {
    key: "C2",
    label: (p) => `L 不变，要接收波长 ${p.lam2} m 的电台，电容应调为多少（单位 pF）`,
    unit: "pF",
    answer: (p) => p.C * (p.lam2 / lam(p)) ** 2,
    hints: () => ["λ = c·2π√(LC)，所以 λ ∝ √C。", "C₂/C₁ = (λ₂/λ₁)²。", "用上一问的波长。"],
    solution: (p) => `C₂ = ${p.C} × (${p.lam2}/${fm(lam(p))})² = ${fm(p.C * (p.lam2 / lam(p)) ** 2)} pF。`,
    diagnose: (a, p) => (near(a, (p.C * p.lam2) / lam(p)) ? "λ ∝ √C，电容要按波长之比的平方变化。" : null),
  },
];

export default function ZhendangLesson() {
  const sim = React.useRef<LCHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="电磁振荡与电磁波"
        where={
          <>
            人教版 选择性必修第二册 · 第四章
            <br />
            LC 振荡电路、电磁场与电磁波、无线电波的发射与接收
          </>
        }
        lede="充好电的电容器接上线圈：电容器放电，线圈中电流逐渐变大；电容器放完电时电流最大，接着又反向充电……电场能和磁场能来回转化，就像弹簧振子。"
      />
      <Band className="pt-0">
        <LCSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="变化的电场产生磁场，变化的磁场产生电场（麦克斯韦）。" />
        <ConceptCards
          items={[
            {
              title: "LC 振荡",
              body: (
                <>
                  <Fx>
                    <i>T</i> = 2π√(<i>LC</i>)
                  </Fx>
                  <p>电容器电荷量最大时电流为零（电场能最大）；电荷量为零时电流最大（磁场能最大）。</p>
                </>
              ),
            },
            {
              title: "电磁波",
              body: (
                <>
                  <Fx>
                    <i>c</i> = <i>λf</i>
                  </Fx>
                  <p>横波，传播不需要介质，真空中速度 c = 3×10⁸ m/s。赫兹用实验证实。</p>
                </>
              ),
            },
            {
              title: "发射与接收",
              body: <p>发射：开放电路、调制（调幅 AM、调频 FM）。接收：调谐（改变电容，使接收电路的固有频率等于电台频率，发生电谐振）、解调。</p>,
            },
            {
              title: "电磁波谱",
              body: <p>按波长从长到短：无线电波、红外线、可见光、紫外线、X 射线、γ 射线。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "电容器所带电荷量为零的瞬间，电路中的电流？",
              options: ["为零", "最大", "等于一半", "正在减小到零"],
              answer: 1,
              explain: "电场能全部转化为磁场能，电流最大。看两张图：q 过零时 i 在峰值。",
              verify: () => sim.current?.go({ L: 0.2, C: 200 }),
            },
            {
              q: "电容 C 变为原来的 4 倍，振荡周期变为？",
              options: ["4 倍", "2 倍", "1/2", "不变"],
              answer: 1,
              explain: "T = 2π√(LC) ∝ √C：电容变为 4 倍，周期变为 2 倍。比较 100 pF 和 400 pF 时的周期读数。",
              verify: () => sim.current?.go({ L: 0.2, C: 400 }),
            },
            {
              q: "要让收音机接收波长更长的电台，应该把可变电容器的电容？",
              options: ["调大", "调小", "不变", "去掉"],
              answer: 0,
              explain: "λ = c·2π√(LC)：电容大，固有频率低，对应的波长长。",
              verify: () => sim.current?.go({ L: 0.2, C: 450 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：LC 振荡与调谐</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：LC 振荡电路中，线圈自感 L = {p.L} mH，电容 C = {p.C} pF。
            </p>
          )}
          onComplete={(p) => sim.current?.go({ L: p.L, C: p.C })}
          completeLabel="在模拟里看这个电路"
        />
      </Band>

      <ChapterMap course={RJB} current="zhendang" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
