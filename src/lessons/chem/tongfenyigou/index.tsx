"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { TfygSim, type TfygHandle } from "./sim";

type Ex = { M: number; c: number; h: number; C: number; H: number; O: number; name: string };
const mk = (C: number, H: number, O: number, name: string): Ex => {
  const M = 12 * C + H + 16 * O;
  return { M, c: +((1200 * C) / M).toFixed(1), h: +((100 * H) / M).toFixed(1), C, H, O, name };
};
const EX: Ex[] = [mk(2, 6, 1, "乙醇或二甲醚"), mk(2, 4, 2, "乙酸或甲酸甲酯"), mk(4, 8, 2, "乙酸乙酯等"), mk(1, 2, 1, "甲醛")];
const int = (a: number, w: number) => a === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "C",
    label: () => "分子中碳原子数",
    unit: "",
    answer: (p) => p.C,
    check: int,
    hints: (p) => ["质谱图中最大质荷比就是相对分子质量。", <>一个分子中碳的质量 = {p.M} × {p.c}%。</>, "再除以 C 的相对原子质量 12，四舍五入到整数。"],
    solution: (p) => <>{p.M} × {p.c}% ÷ 12 ≈ {p.C}。</>,
  },
  {
    key: "H",
    label: () => "分子中氢原子数",
    unit: "",
    answer: (p) => p.H,
    check: int,
    hints: (p) => [<>一个分子中氢的质量 = {p.M} × {p.h}%。</>, "H 的相对原子质量是 1。", "四舍五入到整数。"],
    solution: (p) => <>{p.M} × {p.h}% ≈ {p.H}。</>,
  },
  {
    key: "O",
    label: () => "分子中氧原子数",
    unit: "",
    answer: (p) => p.O,
    check: int,
    hints: () => ["氧的质量 = 相对分子质量 − 碳的质量 − 氢的质量。", "再除以 16。", "得到分子式后检查：12C + H + 16O 应等于 M。"],
    solution: (p) => <>({p.M} − {12 * p.C} − {p.H}) ÷ 16 = {p.O}，分子式 C{p.C}H{p.H}O{p.O}（{p.name}）。</>,
  },
  {
    key: "omega",
    label: () => "该分子的不饱和度 Ω",
    unit: "",
    answer: (p) => (2 * p.C + 2 - p.H) / 2,
    check: int,
    hints: () => ["CₓHᵧOₙ 的不饱和度 Ω = (2x + 2 − y) / 2，氧原子不影响。", "一个双键或一个环，Ω 加 1。", "代入第 (1)、(2) 问的结果。"],
    solution: (p) => <>Ω = (2 × {p.C} + 2 − {p.H}) ÷ 2 = {(2 * p.C + 2 - p.H) / 2}。{(2 * p.C + 2 - p.H) / 2 === 0 ? "分子中没有双键和环。" : "分子中可能有一个 C=O 双键。"}</>,
  },
];

export default function TfygLesson() {
  const sim = React.useRef<TfygHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="同分异构体与等效氢"
        where={
          <>
            人教版 选择性必修 3 · 第一章 有机化合物的结构特点与研究方法
            <br />第一节 有机化合物的结构特点 · 第二节 研究有机化合物的一般方法
          </>
        }
        lede="同一个分子式可以搭出不同的碳骨架。选 C₄ 到 C₆ 的烷烃，看每种结构有几种等效氢、核磁共振氢谱有几组峰。"
      />
      <Band className="pt-0">
        <TfygSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="结构与研究方法" sub="先确定分子式，再确定结构。" />
        <ConceptCards
          items={[
            { title: "同分异构", body: (<><p>分子式相同、结构不同。烷烃只有碳链异构：C₄H₁₀ 2 种，C₅H₁₂ 3 种，C₆H₁₄ 5 种。</p></>) },
            { title: "等效氢", body: (<><p>同一碳原子上的氢等效；同一碳上所连甲基的氢等效；处于对称位置的氢等效。</p><p>一氯代物的种数 = 等效氢的种数。</p></>) },
            { title: "确定分子式", body: (<><p>元素分析得到各元素质量分数，质谱得到相对分子质量（最大质荷比）。</p><Fx>原子数 = M × w ÷ Ar</Fx></>) },
            { title: "确定结构", body: (<><p>红外光谱：有哪些化学键和官能团。</p><p>核磁共振氢谱：峰的组数 = 氢的种类，峰面积之比 = 各种氢的个数之比。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看骨架" sub="先选一个答案，再按“看结构”。" />
        <PredictQuiz
          verifyLabel="看结构"
          items={[
            {
              q: "C₅H₁₂ 有几种同分异构体？",
              options: ["2 种", "3 种", "4 种", "5 种"],
              answer: 1,
              explain: "正戊烷、异戊烷（2-甲基丁烷）、新戊烷（2,2-二甲基丙烷），共 3 种。",
              verify: () => sim.current?.show("c5a"),
            },
            {
              q: "2-甲基丁烷的一氯代物有几种？",
              options: ["2 种", "3 种", "4 种", "5 种"],
              answer: 2,
              explain: "两个连在 C2 上的甲基等效，加上 CH、CH₂、末端 CH₃，共 4 种等效氢，所以一氯代物 4 种。",
              verify: () => sim.current?.show("c5b"),
            },
            {
              q: "新戊烷 C(CH₃)₄ 的核磁共振氢谱有几组峰？",
              options: ["1 组", "2 组", "4 组", "12 组"],
              answer: 0,
              explain: "四个甲基完全对称，12 个氢全部等效，只有 1 组峰。",
              verify: () => sim.current?.show("c5c"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由元素分析和质谱求分子式</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某有机物只含 C、H、O 三种元素，经元素分析，碳的质量分数为 {p.c}%，氢为 {p.h}%；质谱图中最大质荷比为 {p.M}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>原子个数算出来接近整数，四舍五入即可。</li>
              <li>同一个分子式可能对应几种结构，还要靠红外和核磁来区分。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="tongfenyigou" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
