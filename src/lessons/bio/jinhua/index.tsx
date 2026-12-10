"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { JinhuaSim, type JhHandle } from "./sim";

/** Year-1 genotype percentages and the yearly change a (black up, light down). */
type Ex = { SS: number; Ss: number; ss: number; a: number };
const EX: Ex[] = [
  { SS: 10, Ss: 20, ss: 70, a: 10 },
  { SS: 4, Ss: 32, ss: 64, a: 10 },
  { SS: 25, Ss: 50, ss: 25, a: 20 },
  { SS: 1, Ss: 18, ss: 81, a: 10 },
];
const y2 = (p: Ex) => {
  const k = 1 + p.a / 100,
    m = 1 - p.a / 100;
  const X = p.SS * k,
    Y = p.Ss * k,
    Z = p.ss * m;
  const T = X + Y + Z;
  return { X, Y, Z, T, SS: (X / T) * 100, S: ((X + Y / 2) / T) * 100 };
};
const r2 = (x: number) => Math.round(x * 100) / 100;
const pc = (x: number, w: number) => near(x, w, 0, 0.15);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "s1",
    label: () => "第 1 年 S 的基因频率",
    unit: "%",
    answer: (p) => p.SS + p.Ss / 2,
    check: pc,
    hints: () => ["每个 SS 个体含 2 个 S，每个 Ss 个体含 1 个 S。", "S 基因频率 = SS 的频率 + 1/2 × Ss 的频率。"],
    solution: (p) => (
      <>
        {p.SS}% + {p.Ss}% ÷ 2 = {p.SS + p.Ss / 2}%。
      </>
    ),
    diagnose: (x, p) => (pc(x, p.SS + p.Ss) ? "Ss 个体只有一半的基因是 S，要乘 1/2。" : null),
  },
  {
    key: "ss2",
    label: () => "第 2 年 SS 的基因型频率（保留两位小数）",
    unit: "%",
    answer: (p) => y2(p).SS,
    check: pc,
    hints: (p) => [<>设第 1 年共 100 个个体：SS {p.SS}、Ss {p.Ss}、ss {p.ss} 个。</>, <>第 2 年黑色个体 × {1 + p.a / 100}，浅色个体 × {1 - p.a / 100}，再算 SS 占总数的比例。</>],
    solution: (p) => {
      const v = y2(p);
      return (
        <>
          SS {r2(v.X)}、Ss {r2(v.Y)}、ss {r2(v.Z)}，共 {r2(v.T)}；SS 占 {r2(v.X)} ÷ {r2(v.T)} = {r2(v.SS)}%。
        </>
      );
    },
    diagnose: (x, p) => (pc(x, p.SS * (1 + p.a / 100)) ? "总数也变了，不再是 100，要用新的总数去除。" : null),
  },
  {
    key: "s2",
    label: () => "第 2 年 S 的基因频率（保留两位小数）",
    unit: "%",
    answer: (p) => y2(p).S,
    check: pc,
    hints: () => ["先算出第 2 年三种基因型的频率。", "S 基因频率 = SS + 1/2 × Ss。"],
    solution: (p) => {
      const v = y2(p);
      return (
        <>
          ({r2(v.X)} + {r2(v.Y)} ÷ 2) ÷ {r2(v.T)} = {r2(v.S)}%。
        </>
      );
    },
    diagnose: (x, p) => (pc(x, (p.SS + p.Ss / 2) * (1 + p.a / 100)) ? "个体总数变了，要用第 2 年的总数去除。" : null),
  },
];

export default function JinhuaLesson() {
  const sim = React.useRef<JhHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="自然选择下基因频率的变化"
        where={
          <>
            人教版 必修 2 · 第六章 生物的进化
            <br />第一节 生物有共同祖先的证据 · 第二节 自然选择与适应的形成 · 第三节 种群基因组成的变化与物种的形成 · 第四节 协同进化与生物多样性的形成
          </>
        }
        lede="用教材里的桦尺蛾例子算一算：树干被熏黑后，浅色蛾更容易被鸟发现吃掉，黑色蛾留下的后代更多。一年一年往下推，看种群中 S 和 s 的基因频率怎样变化。种群没有产生新基因，但基因频率在定向改变，这就是进化。"
      />
      <Band className="pt-0">
        <JinhuaSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="现代生物进化理论" sub="以自然选择学说为核心，从种群和基因的水平解释进化。" />
        <ConceptCards
          items={[
            {
              title: "共同祖先的证据",
              body: (
                <>
                  <p>化石是研究生物进化最直接、最重要的证据。</p>
                  <p>比较解剖学、胚胎学以及细胞和分子水平的证据，也都支持生物有共同的祖先。</p>
                </>
              ),
            },
            {
              title: "自然选择",
              body: (
                <>
                  <p>达尔文：群体中存在可遗传的有利变异，在生存斗争中适应环境的个体更多地生存并留下后代，适应是自然选择的结果。</p>
                  <p>自然选择直接作用于个体的表型，使种群基因频率定向改变，决定进化的方向。</p>
                </>
              ),
            },
            {
              title: "种群与物种",
              body: (
                <>
                  <Fx>基因频率 = 纯合子频率 + 1/2 × 杂合子频率</Fx>
                  <p>种群是生物进化的基本单位；突变和基因重组提供进化的原材料；隔离是物种形成的必要条件，新物种形成的标志是生殖隔离。</p>
                </>
              ),
            },
            {
              title: "协同进化",
              body: (
                <>
                  <p>不同物种之间、生物与无机环境之间在相互影响中不断进化和发展。</p>
                  <p>协同进化形成了生物多样性：遗传多样性、物种多样性、生态系统多样性。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再推几年" sub="先选一个答案，再按“推演看看”。" />
        <PredictQuiz
          verifyLabel="推演看看"
          items={[
            {
              q: "树干变黑后的 10 年里，桦尺蛾种群中 S 的基因频率会？",
              options: ["升高", "降低", "不变", "先升后降"],
              answer: 0,
              explain: "黑色个体（SS、Ss）留下更多后代，携带 S 的个体比例增加，S 基因频率逐年升高，s 逐年降低。",
              verify: () => sim.current?.set({ env: "dark", a: 0.1, year: 10 }),
            },
            {
              q: "这 10 年里，种群有没有产生新的基因？有没有发生进化？",
              options: ["没有新基因，也没有进化", "没有新基因，但发生了进化", "产生了新基因，发生了进化", "产生了新基因，没有进化"],
              answer: 1,
              explain: "S 和 s 一开始就存在。进化的实质是种群基因频率的改变，这里基因频率明显改变了，所以种群发生了进化（但还没有形成新物种）。",
              verify: () => sim.current?.set({ env: "dark", a: 0.1, year: 6 }),
            },
            {
              q: "如果每年的增减幅度从 10% 加大到 20%，S 基因频率上升得？",
              options: ["更快", "更慢", "一样快", "不再上升"],
              answer: 0,
              explain: "选择作用越强，不利体色淘汰得越快，基因频率变化越快。拖动滑块还可以看到 0% 时基因频率保持不变。",
              verify: () => sim.current?.set({ env: "dark", a: 0.2, year: 10 }),
            },
            {
              q: "后来污染治理、树干恢复浅色，浅色蛾又占优势。这说明？",
              options: ["变异是定向的", "自然选择决定了进化的方向", "黑色蛾发生了退化", "环境使蛾产生了浅色变异"],
              answer: 1,
              explain: "变异是不定向的，两种体色一直都有；环境改变后，被选择保留的方向随之改变。自然选择决定了基因频率改变的方向。",
              verify: () => sim.current?.set({ env: "light", a: 0.1, year: 10 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：一年一年算基因频率</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：第 1 年某桦尺蛾种群中 SS、Ss、ss 分别占 {p.SS}%、{p.Ss}%、{p.ss}%。树干变黑后，黑色个体每年增加 {p.a}%，浅色个体每年减少 {p.a}%。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>设个体总数为 100，算出下一年各基因型的个体数，再除以新的总数。</li>
              <li>答案填百分数里的数字，比如 22.92。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="jinhua" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
