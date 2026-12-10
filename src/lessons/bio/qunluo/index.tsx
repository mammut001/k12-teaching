"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { QunluoSim, type QlHandle } from "./sim";

/** Quadrat survey: plants counted in 5 quadrats of s m² each, in a plot of A m². Illustrative data. */
type Ex = { counts: number[]; s: number; A: number; what: string };
const EX: Ex[] = [
  { counts: [5, 7, 6, 4, 8], s: 1, A: 500, what: "蒲公英" },
  { counts: [12, 9, 11, 14, 9], s: 4, A: 2000, what: "车前草" },
  { counts: [3, 2, 5, 4, 1], s: 1, A: 800, what: "狗尾草" },
  { counts: [18, 22, 20, 17, 23], s: 9, A: 3600, what: "白三叶草" },
];
const mean = (p: Ex) => p.counts.reduce((a, b) => a + b, 0) / p.counts.length;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "mean",
    label: () => "平均每个样方中的株数",
    unit: "株",
    answer: mean,
    check: (x, w) => near(x, w, 0, 0.01),
    hints: () => ["把各样方的数目加起来，再除以样方数。"],
    solution: (p) => (
      <>
        ({p.counts.join(" + ")}) ÷ {p.counts.length} = {mean(p)} 株。
      </>
    ),
  },
  {
    key: "d",
    label: () => "种群密度",
    unit: "株/m²",
    answer: (p) => mean(p) / p.s,
    check: (x, w) => near(x, w, 0.01, 0.01),
    hints: (p) => [<>每个样方面积 {p.s} m²。</>, "种群密度 = 平均每个样方的株数 ÷ 样方面积。"],
    solution: (p) => (
      <>
        {mean(p)} ÷ {p.s} = {Math.round((mean(p) / p.s) * 100) / 100} 株/m²。
      </>
    ),
    diagnose: (x, p) => (p.s !== 1 && near(x, mean(p), 0, 0.01) ? "这是每个样方的株数，样方面积不是 1 m²，还要除以面积。" : null),
  },
  {
    key: "tot",
    label: (p) => <>整块地（{p.A} m²）中{p.what}的总数约为</>,
    unit: "株",
    answer: (p) => (mean(p) / p.s) * p.A,
    check: (x, w) => near(x, w, 0.01, 1),
    hints: () => ["总数 = 种群密度 × 总面积。"],
    solution: (p) => (
      <>
        {Math.round((mean(p) / p.s) * 100) / 100} × {p.A} = {Math.round((mean(p) / p.s) * p.A)} 株。
      </>
    ),
  },
];

export default function QunluoLesson() {
  const sim = React.useRef<QlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="群落的种间关系：捕食、竞争与互利共生"
        where={
          <>
            人教版 选择性必修 2 · 第二章 群落及其演替
            <br />第一节 群落的结构 · 第二节 群落的主要类型 · 第三节 群落的演替
          </>
        }
        lede="选一种种间关系，看两个种群的数量怎样一起变化：捕食者与被捕食者此起彼伏、交替波动；两种草履虫混合培养，竞争中一方被淘汰；豆科植物和根瘤菌在一起都长得更好。拖动强度滑块，看看竞争弱到什么程度两者能共存。"
      />
      <Band className="pt-0">
        <QunluoSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="群落的结构与演替" sub="群落是同一时间内聚集在一定区域中各种生物种群的集合。" />
        <ConceptCards
          items={[
            {
              title: "物种组成与种间关系",
              body: (
                <>
                  <p>物种组成是区别不同群落的重要特征，群落中物种数目的多少称为丰富度。</p>
                  <p>种间关系：原始合作、互利共生、种间竞争、捕食、寄生。</p>
                </>
              ),
            },
            {
              title: "空间结构与生态位",
              body: (
                <>
                  <p>垂直结构：植物分层主要与光照有关；动物分层与栖息空间和食物条件有关。水平结构：常呈镶嵌分布。</p>
                  <p>生态位：一个物种在群落中的地位或作用，包括所处的空间位置、占用资源的情况以及与其他物种的关系等。</p>
                </>
              ),
            },
            {
              title: "演替",
              body: (
                <>
                  <Fx>裸岩 → 地衣 → 苔藓 → 草本植物 → 灌木 → 乔木</Fx>
                  <p>初生演替从没有被植物覆盖或原有植被被彻底消灭的地方开始；次生演替（如弃耕农田、火灾后的草原）保留了原有土壤条件甚至种子，速度较快。</p>
                </>
              ),
            },
            {
              title: "人类活动的影响",
              body: (
                <>
                  <p>人类活动往往会使群落演替按照不同于自然演替的速度和方向进行，如退耕还林、还草、还湖。</p>
                  <p>群落的主要类型：荒漠、草原、森林等陆地群落，还有湿地等。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看曲线" sub="先选一个答案，再按“看曲线”。" />
        <PredictQuiz
          verifyLabel="看曲线"
          items={[
            {
              q: "捕食关系的两条曲线中，先增加先减少的是？",
              options: ["被捕食者", "捕食者", "同时变化"],
              answer: 0,
              explain: "被捕食者增多后，捕食者食物充足才跟着增多；捕食者多了，被捕食者减少，接着捕食者也减少。所以被捕食者的峰值在前。",
              verify: () => sim.current?.set({ rel: "pred" }),
            },
            {
              q: "双小核草履虫和大草履虫混合培养，结果是？",
              options: ["两者都呈“S”形增长并共存", "大草履虫逐渐消失", "双小核草履虫逐渐消失", "两者交替波动"],
              answer: 1,
              explain: "两者以同样的细菌为食，生态位重叠大，竞争中双小核草履虫占优势，大草履虫被淘汰（高斯的实验）。",
              verify: () => sim.current?.set({ rel: "comp", together: true, c: 1 }),
            },
            {
              q: "如果两种生物的生态位重叠很少，竞争较弱，它们会？",
              options: ["一方一定被淘汰", "可以共存", "数量交替波动"],
              answer: 1,
              explain: "竞争弱时，两者都能维持一定数量。群落中生态位分化，有利于不同生物充分利用环境资源。",
              verify: () => sim.current?.set({ rel: "comp", together: true, c: 0.3 }),
            },
            {
              q: "豆科植物与根瘤菌是互利共生关系。数量曲线的特点是？",
              options: ["此起彼伏", "一方消失", "大体同步变化，在一起时都更多"],
              answer: 2,
              explain: "双方相互依存、彼此有利：在一起时，两者都能达到更高的数量。",
              verify: () => sim.current?.set({ rel: "mutual", together: true, c: 1 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：用样方法调查植物</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：用五点取样法调查一块地中的{p.what}，每个样方面积为 {p.s} m²，各样方计数分别为 {p.counts.join("、")} 株（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>随机取样；方形地块常用五点取样法，狭长地块用等距取样法。</li>
              <li>压在样方边线上的个体：计数相邻两边及其夹角上的（常说“计上不计下，计左不计右”）。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="qunluo" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
