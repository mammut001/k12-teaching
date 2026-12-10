"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { vsepr, VseprSim, type Species, type VseprHandle } from "./sim";

const EX: Species[] = [
  { id: "so3_2", f: "SO₃²⁻", center: "S", a: 6, charge: -2, ligs: [["O", 2, 1], ["O", 2, 1], ["O", 2, 1]], angle: "" },
  { id: "no3", f: "NO₃⁻", center: "N", a: 5, charge: -1, ligs: [["O", 2, 1], ["O", 2, 1], ["O", 2, 1]], angle: "" },
  { id: "pcl3", f: "PCl₃", center: "P", a: 5, charge: 0, ligs: [["Cl", 1, 1], ["Cl", 1, 1], ["Cl", 1, 1]], angle: "" },
  { id: "h2s", f: "H₂S", center: "S", a: 6, charge: 0, ligs: [["H", 1, 1], ["H", 1, 1]], angle: "" },
  { id: "clo3", f: "ClO₃⁻", center: "Cl", a: 7, charge: -1, ligs: [["O", 2, 1], ["O", 2, 1], ["O", 2, 1]], angle: "" },
];
const eq = (a: number, w: number) => a === w;

const PARTS: PracticePart<Species>[] = [
  {
    key: "lp",
    label: (s) => <>中心原子 {s.center} 上的孤电子对数</>,
    unit: "",
    answer: (s) => vsepr(s).lp,
    check: eq,
    hints: (s) => [
      "孤电子对数 = ½(a − xb)。a 是中心原子价电子数（阴离子加电荷数，阳离子减），x 是配位原子数，b 是配位原子最多能接受的电子数（H、Cl 为 1，O、S 为 2）。",
      <>a = {s.a}{s.charge ? ` ${s.charge < 0 ? "+" : "−"} ${Math.abs(s.charge)} = ${vsepr(s).aEff}` : ""}。</>,
      <>½({vsepr(s).aEff} − {s.ligs.length} × {s.ligs[0][1]})</>,
    ],
    solution: (s) => <>½({vsepr(s).aEff} − {vsepr(s).used}) = {vsepr(s).lp}。</>,
  },
  {
    key: "vp",
    label: () => "价层电子对数",
    unit: "",
    answer: (s) => vsepr(s).pairs,
    check: eq,
    hints: () => ["价层电子对数 = σ 键电子对数 + 孤电子对数。", "σ 键电子对数 = 配位原子数（双键也只算 1 个 σ 键）。", "再加上第 (1) 问的结果。"],
    solution: (s) => <>{vsepr(s).sigma} + {vsepr(s).lp} = {vsepr(s).pairs}，VSEPR 模型为{vsepr(s).model}，分子（离子）构型为{vsepr(s).shape}，中心原子 {vsepr(s).hyb} 杂化。</>,
  },
  {
    key: "ang",
    label: () => "VSEPR 模型中电子对之间的理想夹角（度）",
    unit: "°",
    answer: (s) => [0, 0, 180, 120, 109.5][vsepr(s).pairs],
    check: (a, w) => Math.abs(a - w) <= 0.6,
    hints: () => ["2 对：直线形。", "3 对：平面三角形。", "4 对：正四面体，夹角 109°28′ ≈ 109.5°。"],
    solution: (s) => <>{vsepr(s).pairs} 对电子对采取{vsepr(s).model}，理想夹角 {[0, 0, "180°", "120°", "109°28′"][vsepr(s).pairs]}。有孤电子对时实际键角会被压小一些。</>,
  },
];

export default function VseprLesson() {
  const sim = React.useRef<VseprHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="分子的空间结构"
        where={
          <>
            人教版 选择性必修 2 · 第二章 分子结构与性质
            <br />第二节 分子的空间结构
          </>
        }
        lede="中心原子周围的电子对互相排斥，尽量离得远。算出孤电子对数和价层电子对数，就能预测分子的形状。拖动模型，对照孤电子对开和关的区别。"
      />
      <Band className="pt-0">
        <VseprSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="价层电子对互斥模型" sub="先数电子对，再定模型，最后去掉孤电子对看分子构型。" />
        <ConceptCards
          items={[
            { title: "算孤电子对", body: (<><Fx>孤电子对数 = ½(a − xb)</Fx><p>a：中心原子价电子数（阴离子加、阳离子减电荷数）；x：配位原子个数；b：配位原子最多接受的电子数。</p></>) },
            { title: "定 VSEPR 模型", body: (<><Fx>价层电子对 = σ 键 + 孤电子对</Fx><p>2 对直线形，3 对平面三角形，4 对四面体形。</p></>) },
            { title: "得分子构型", body: (<><p>略去孤电子对：4 对中 1 对孤对 → 三角锥（NH₃）；2 对孤对 → V 形（H₂O）；3 对中 1 对孤对 → V 形（SO₂）。</p></>) },
            { title: "杂化与键角", body: (<><p>2、3、4 对分别对应 sp、sp²、sp³ 杂化。</p><p>孤电子对排斥力更大，键角：CH₄ 109°28′ &gt; NH₃ 107° &gt; H₂O 105°。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再转模型" sub="先选一个答案，再按“看模型”。" />
        <PredictQuiz
          verifyLabel="看模型"
          items={[
            {
              q: "NH₃ 分子的空间构型是？",
              options: ["平面三角形", "三角锥形", "正四面体形", "V 形"],
              answer: 1,
              explain: "N 有 1 对孤电子对，价层电子对数 4，VSEPR 模型是四面体；去掉孤电子对，三个 H 和 N 构成三角锥形。",
              verify: () => sim.current?.show("nh3", true),
            },
            {
              q: "SO₂ 分子是直线形吗？",
              options: ["是，和 CO₂ 一样", "不是，是 V 形", "不是，是三角锥形", "不是，是平面三角形"],
              answer: 1,
              explain: "S 的孤电子对数 ½(6 − 2×2) = 1，价层电子对数 3，VSEPR 模型平面三角形，去掉孤对是 V 形。CO₂ 中 C 没有孤电子对，所以是直线形。",
              verify: () => sim.current?.show("so2", true),
            },
            {
              q: "H₂O、NH₃、CH₄ 的键角由大到小是？",
              options: ["H₂O > NH₃ > CH₄", "CH₄ > NH₃ > H₂O", "三者相等", "NH₃ > CH₄ > H₂O"],
              answer: 1,
              explain: "三者 VSEPR 模型都是四面体，但孤电子对对成键电子对的排斥更强，孤对越多键角越小：109°28′ > 107° > 105°。",
              verify: () => sim.current?.show("h2o", true),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：预测空间构型</h2>}
          stem={(s, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：对于 {s.f}，用价层电子对互斥模型分析：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>价电子数：S、O 为 6，N、P 为 5，Cl 为 7，C 为 4。</li>
              <li>配位原子是 O 时 b = 2，是 H 或 Cl 时 b = 1。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="vsepr" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
