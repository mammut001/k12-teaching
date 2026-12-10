"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { sig } from "../_kit";
import { JbSim, type JbHandle } from "./sim";

type Ex = { kind: string; N: number; a: number; M: number; what: string };
const EX: Ex[] = [
  { kind: "面心立方", N: 4, a: 4, M: 60, what: "某金属" },
  { kind: "体心立方", N: 2, a: 3, M: 27, what: "某金属" },
  { kind: "NaCl 型", N: 4, a: 5, M: 60, what: "某离子化合物 AB" },
  { kind: "CsCl 型", N: 1, a: 4, M: 168, what: "某离子化合物 AB" },
];
const rho = (p: Ex) => (p.N * p.M) / (6e23 * (p.a * 1e-8) ** 3);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "N",
    label: (p) => <>一个晶胞中含有的{p.what.includes("AB") ? " AB 粒子（化学式单元）" : "原子"}数</>,
    unit: "",
    answer: (p) => p.N,
    check: (a, w) => a === w,
    hints: () => ["均摊法：顶点 1/8，棱心 1/4，面心 1/2，体心 1。", "面心立方：8 × 1/8 + 6 × 1/2；体心立方：8 × 1/8 + 1。", "NaCl 型每个晶胞 4 个 Na⁺、4 个 Cl⁻；CsCl 型各 1 个。"],
    solution: (p) => <>{p.kind}晶胞含 {p.N} 个{p.what.includes("AB") ? " AB" : "原子"}。</>,
  },
  {
    key: "v",
    label: () => "晶胞体积 a³（单位 10⁻²⁴ cm³，只填数字）",
    unit: "×10⁻²⁴ cm³",
    answer: (p) => p.a ** 3,
    hints: (p) => [<>a = {fm(p.a)}×10⁻⁸ cm。</>, "a³ = (数字)³ × (10⁻⁸)³ = (数字)³ × 10⁻²⁴。", <>{fm(p.a)}³ = ?</>],
    solution: (p) => <>a³ = {fm(p.a)}³ × 10⁻²⁴ = {p.a ** 3} × 10⁻²⁴ cm³。</>,
    diagnose: (x, p) => (near(x, p.a * 3) ? "是立方，不是乘 3。" : near(x, p.a ** 2) ? "体积是边长的三次方。" : null),
  },
  {
    key: "rho",
    label: () => "晶体的密度",
    unit: "g·cm⁻³",
    answer: rho,
    hints: () => ["ρ = 一个晶胞的质量 ÷ 一个晶胞的体积。", <>一个晶胞的质量 = N × M ÷ N<sub>A</sub>。</>, <>ρ = N·M / (N<sub>A</sub>·a³)，N<sub>A</sub> 取 6.0×10²³。</>],
    solution: (p) => (
      <>
        ρ = {p.N} × {p.M} ÷ (6.0×10²³ × {p.a ** 3}×10⁻²⁴) = {sig(p.N * p.M)} ÷ {sig(0.6 * p.a ** 3)} = {sig(rho(p))} g·cm⁻³。
      </>
    ),
    diagnose: (x, p) => (near(x, p.M / (6e23 * (p.a * 1e-8) ** 3)) ? "忘了乘晶胞里的粒子数 N。" : null),
  },
];

export default function JbLesson() {
  const sim = React.useRef<JbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="晶胞与均摊法"
        where={
          <>
            人教版 选择性必修 2 · 第三章 晶体结构与性质
            <br />第一节 物质的聚集状态与晶体的常识 · 第三节 金属晶体与离子晶体
          </>
        }
        lede="晶胞是晶体中最小的重复单元。转动三维晶胞，看顶点、棱上、面上和体心的粒子各有几分之几属于这个晶胞，再用它算化学式和密度。"
      />
      <Band className="pt-0">
        <JbSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="均摊法" sub="一个粒子被几个晶胞共用，就只算 1/几。" />
        <ConceptCards
          items={[
            { title: "四种位置", body: (<><Fx>顶点 1/8，棱 1/4</Fx><Fx>面心 1/2，体内 1</Fx><p>顶点被 8 个晶胞共用，棱被 4 个共用，面被 2 个共用。</p></>) },
            { title: "三种金属堆积", body: (<><p>简单立方 1 个，体心立方 2 个，面心立方 4 个原子。</p><p>配位数分别为 6、8、12。</p></>) },
            { title: "离子晶体", body: (<><p>NaCl：每个晶胞 4 个 Na⁺、4 个 Cl⁻，配位数 6。</p><p>CsCl：每个晶胞 1 个 Cs⁺、1 个 Cl⁻，配位数 8。</p></>) },
            { title: "密度计算", body: (<><Fx>ρ = N·M / (N<sub>A</sub>·a³)</Fx><p>a 的单位要换成 cm：1 pm = 10⁻¹⁰ cm，1 nm = 10⁻⁷ cm。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再数一数" sub="先选一个答案，再按“看晶胞”。" />
        <PredictQuiz
          verifyLabel="看晶胞"
          items={[
            {
              q: "面心立方晶胞中含有几个原子？",
              options: ["14", "8", "4", "2"],
              answer: 2,
              explain: "顶点 8 × 1/8 = 1，面心 6 × 1/2 = 3，共 4 个。直接数出来的 14 个原子大多和相邻晶胞共用。",
              verify: () => sim.current?.show("fcc", true),
            },
            {
              q: "NaCl 晶胞中，每个 Na⁺ 周围距离最近的 Cl⁻ 有几个？",
              options: ["4", "6", "8", "12"],
              answer: 1,
              explain: "体心的 Cl⁻ 周围是 6 个面心的 Na⁺（上下左右前后），反过来每个 Na⁺ 周围也是 6 个 Cl⁻。配位数 6。",
              verify: () => sim.current?.show("nacl", false),
            },
            {
              q: "金刚石晶胞中含有几个碳原子？",
              options: ["4", "6", "8", "18"],
              answer: 2,
              explain: "顶点 8 × 1/8 = 1，面心 6 × 1/2 = 3，体内 4 个，共 8 个。每个碳原子与 4 个碳原子形成正四面体。",
              verify: () => sim.current?.show("dia", true),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：由晶胞求密度</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.what}的晶胞为{p.kind}，晶胞边长 a = {fm(p.a)}×10⁻⁸ cm，摩尔质量 M = {p.M} g·mol⁻¹，N<sub>A</sub> 取 6.0×10²³ mol⁻¹。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先用均摊法数粒子，再算质量和体积。</li>
              <li>10⁻⁸ 的三次方是 10⁻²⁴。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="jingbao" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
