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
import { LiziSim, type LiziHandle } from "./sim";

type Ex = { na: number; mg: number; cl: number; V: number; ba: number };
const EX: Ex[] = [
  { na: 0.2, mg: 0.25, cl: 0.4, V: 100, ba: 0.5 },
  { na: 0.1, mg: 0.15, cl: 0.2, V: 200, ba: 1 },
  { na: 0.3, mg: 0.1, cl: 0.3, V: 50, ba: 0.25 },
  { na: 0.4, mg: 0.3, cl: 0.6, V: 100, ba: 0.4 },
];
const so4 = (p: Ex) => (p.na + 2 * p.mg - p.cl) / 2;
const nS = (p: Ex) => (so4(p) * p.V) / 1000;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "s",
    label: () => "c(SO₄²⁻)",
    unit: "mol·L⁻¹",
    answer: so4,
    hints: (p) => [
      "溶液呈电中性：阳离子带的正电荷总数 = 阴离子带的负电荷总数。",
      "每种离子的电荷数要乘上去：c(Na⁺) + 2c(Mg²⁺) = c(Cl⁻) + 2c(SO₄²⁻)。",
      <>
        {fm(p.na)} + 2 × {fm(p.mg)} = {fm(p.cl)} + 2c(SO₄²⁻)，解出 c(SO₄²⁻)。
      </>,
    ],
    solution: (p) => (
      <>
        {fm(p.na)} + 2 × {fm(p.mg)} = {fm(p.cl)} + 2c(SO₄²⁻)，c(SO₄²⁻) = {sig(so4(p))} mol·L⁻¹。
      </>
    ),
    diagnose: (a, p) => {
      if (near(a, (p.na + p.mg - p.cl) / 2)) return "Mg²⁺ 带 2 个正电荷，它的浓度要乘 2。";
      if (near(a, p.na + 2 * p.mg - p.cl)) return "SO₄²⁻ 带 2 个负电荷，最后还要除以 2。";
      if (near(a, (p.na + 2 * p.mg + p.cl) / 2)) return "Cl⁻ 是负电荷，应该和 SO₄²⁻ 放在等式同一边。";
      return null;
    },
  },
  {
    key: "m",
    label: (p) => <>取 {fm(p.V)} mL 该溶液，加入足量 BaCl₂ 溶液，生成 BaSO₄ 沉淀的质量</>,
    unit: "g",
    answer: (p) => nS(p) * 233,
    hints: (p) => [
      "离子方程式：Ba²⁺ + SO₄²⁻ = BaSO₄↓，SO₄²⁻ 全部变成沉淀。",
      <>n(SO₄²⁻) = c × V，体积要换成升：{fm(p.V)} mL = {fm(p.V / 1000)} L。</>,
      "M(BaSO₄) = 137 + 32 + 4 × 16 = 233 g·mol⁻¹。",
    ],
    solution: (p) => (
      <>
        n(BaSO₄) = n(SO₄²⁻) = {sig(so4(p))} × {fm(p.V / 1000)} = {sig(nS(p))} mol，m = {sig(nS(p))} × 233 = {sig(nS(p) * 233, 4)} g。
      </>
    ),
    diagnose: (a, p) => {
      if (near(a, nS(p) * 96)) return "这是 SO₄²⁻ 的质量。沉淀是 BaSO₄，摩尔质量 233 g·mol⁻¹。";
      if (near(a, so4(p) * p.V * 233)) return "体积要先换成升（除以 1000）。";
      return null;
    },
  },
  {
    key: "v",
    label: (p) => <>至少需要 {fm(p.ba)} mol·L⁻¹ 的 BaCl₂ 溶液多少毫升，才能使 SO₄²⁻ 恰好沉淀完全</>,
    unit: "mL",
    answer: (p) => (nS(p) / p.ba) * 1000,
    hints: (p) => [
      "Ba²⁺ 和 SO₄²⁻ 按 1 : 1 反应，所需 n(BaCl₂) = n(SO₄²⁻)。",
      "V = n ÷ c，算出来是升，再换成毫升。",
      <>V = {sig(nS(p))} ÷ {fm(p.ba)} L</>,
    ],
    solution: (p) => (
      <>
        n(BaCl₂) = {sig(nS(p))} mol，V = {sig(nS(p))} ÷ {fm(p.ba)} = {sig(nS(p) / p.ba)} L = {sig((nS(p) / p.ba) * 1000)} mL。
      </>
    ),
    diagnose: (a, p) => {
      if (near(a, nS(p) / p.ba)) return "这是以升为单位的结果，题目要毫升。";
      if (near(a, (nS(p) / p.ba) * 2000) || near(a, (nS(p) / p.ba) * 500)) return "Ba²⁺ 与 SO₄²⁻ 是 1 : 1，不用乘 2 或除以 2。";
      return null;
    },
  },
];

export default function LiziLesson() {
  const sim = React.useRef<LiziHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="离子反应"
        where={
          <>
            人教版 必修第一册 · 第一章 物质及其变化
            <br />第二节 离子反应
          </>
        }
        lede="溶液能导电，是因为里面有自由移动的离子。往烧杯里一滴一滴加入另一种溶液，看灯泡的亮暗和电导率曲线，判断离子是不是真的“反应掉了”。"
      />
      <Band className="pt-0">
        <LiziSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="离子反应四件事" sub="电解质在水中电离出离子；离子之间结合成沉淀、气体或水，离子数目减少，反应就发生了。" />
        <ConceptCards
          items={[
            {
              title: "电解质为什么导电",
              body: (
                <>
                  <p>导电靠自由移动的离子。离子浓度越大、所带电荷越多，导电能力越强。</p>
                  <p>强电解质（强酸、强碱、大多数盐）完全电离；弱电解质（醋酸、氨水、水）只部分电离。</p>
                </>
              ),
            },
            {
              title: "离子反应发生的条件",
              body: (
                <>
                  <p>生成沉淀、气体或水（难电离的物质），溶液中某些离子浓度明显减小。</p>
                  <Fx>Ba²⁺ + SO₄²⁻ = BaSO₄↓</Fx>
                  <p>NaCl 和 KNO₃ 混合，四种离子都还在，没有发生离子反应。</p>
                </>
              ),
            },
            {
              title: "离子方程式怎么写",
              body: (
                <>
                  <p>写出化学方程式，把易溶的强电解质拆成离子，删去两边相同的离子，最后检查原子和电荷是否守恒。</p>
                  <p>沉淀、气体、水、弱电解质（CH₃COOH、NH₃·H₂O）和氧化物写化学式，不拆。</p>
                </>
              ),
            },
            {
              title: "电荷守恒",
              body: (
                <>
                  <p>溶液整体不带电：正电荷总数 = 负电荷总数。离子浓度要乘上它带的电荷数。</p>
                  <Fx>
                    c(Na⁺) + 2c(Mg²⁺) = c(Cl⁻) + 2c(SO₄²⁻)
                  </Fx>
                  <p>离子方程式两边的电荷总数也必须相等。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再做实验" sub="先选一个答案，再按“做实验看看”，模拟会从头滴加到对应位置。" />
        <PredictQuiz
          verifyLabel="做实验看看"
          items={[
            {
              q: "向 Ba(OH)₂ 溶液中滴加等浓度的稀硫酸，恰好完全反应时灯泡会？",
              options: ["比开始更亮", "亮度不变", "几乎熄灭", "先暗后亮再暗"],
              answer: 2,
              explain:
                "H⁺ 与 OH⁻ 结合成水，Ba²⁺ 与 SO₄²⁻ 结合成 BaSO₄ 沉淀，四种离子同时被消耗。恰好反应时溶液里几乎没有自由移动的离子，灯几乎熄灭；继续滴加，硫酸过量，灯又亮起来。",
              verify: () => sim.current?.demo("ba", 20),
            },
            {
              q: "向 NaOH 溶液中滴加等浓度的盐酸，恰好中和时灯泡会？",
              options: ["完全熄灭", "仍然亮着", "比开始更亮", "闪烁"],
              answer: 1,
              explain: "H⁺ 与 OH⁻ 结合成水，但 Na⁺ 和 Cl⁻ 没有参加反应，仍在溶液里自由移动，所以灯还亮，只是比开始暗一些。",
              verify: () => sim.current?.demo("na", 20),
            },
            {
              q: "向醋酸溶液中逐滴加入氨水，灯泡的亮度会？",
              options: ["逐渐变暗", "逐渐变亮", "一直不亮", "不变"],
              answer: 1,
              explain:
                "醋酸和氨水都是弱电解质，电离出的离子很少，开始灯很暗。两者反应生成的醋酸铵是强电解质，完全电离，所以灯逐渐变亮。",
              verify: () => sim.current?.demo("hac", 20),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：电荷守恒</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某溶液中只含 Na⁺、Mg²⁺、Cl⁻、SO₄²⁻ 四种离子，测得 c(Na⁺) = {fm(p.na)} mol·L⁻¹，c(Mg²⁺) ={" "}
              {fm(p.mg)} mol·L⁻¹，c(Cl⁻) = {fm(p.cl)} mol·L⁻¹。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>电荷守恒要乘电荷数：Mg²⁺、SO₄²⁻ 前面是 2。</li>
              <li>毫升换成升再算物质的量。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="lizi" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
