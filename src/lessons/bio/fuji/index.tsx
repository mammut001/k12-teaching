"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { FujiSim, sci, type FjHandle } from "./sim";

/** Water concentration c0 (ppm), factor f per level, safe limit for the top predator. Illustrative numbers. */
type Ex = { c0: number; f: number; lim: number };
const EX: Ex[] = [
  { c0: 2e-5, f: 10, lim: 5 },
  { c0: 1e-4, f: 5, lim: 2.5 },
  { c0: 5e-6, f: 12, lim: 10 },
  { c0: 3e-5, f: 6, lim: 3 },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "fish",
    label: () => "小鱼体内这种物质的浓度",
    unit: "ppm",
    answer: (p) => p.c0 * p.f ** 3,
    check: (x, w) => near(x, w, 0.01, 0),
    hints: () => ["水 → 浮游植物 → 浮游动物 → 小鱼，浓度放大了 3 次。", "可以填科学计数法，如 2e-2 或 2×10^-2。"],
    solution: (p) => (
      <>
        {sci(p.c0)} × {p.f}³ = {sci(p.c0 * p.f ** 3)} ppm。
      </>
    ),
    diagnose: (x, p) => (near(x, p.c0 * p.f ** 2, 0.01, 0) ? "从水到小鱼经过浮游植物、浮游动物、小鱼三步，放大 3 次。" : near(x, p.c0 * p.f ** 4, 0.01, 0) ? "多乘了一次：这是大鱼的浓度。" : null),
  },
  {
    key: "ratio",
    label: () => "鱼鹰体内的浓度是湖水中的多少倍",
    unit: "倍",
    answer: (p) => p.f ** 5,
    check: (x, w) => near(x, w, 0.001, 0),
    hints: () => ["从水到鱼鹰共放大 5 次。"],
    solution: (p) => (
      <>
        {p.f}⁵ = {p.f ** 5} 倍。
      </>
    ),
  },
  {
    key: "max",
    label: (p) => <>要让鱼鹰体内浓度不超过 {p.lim} ppm，湖水中浓度最高不能超过</>,
    unit: "ppm",
    answer: (p) => p.lim / p.f ** 5,
    check: (x, w) => near(x, w, 0.01, 0),
    hints: () => ["反过来，用鱼鹰的限值除以放大倍数。"],
    solution: (p) => (
      <>
        {p.lim} ÷ {p.f ** 5} = {sci(p.lim / p.f ** 5)} ppm。
      </>
    ),
  },
];

export default function FujiLesson() {
  const sim = React.useRef<FjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物富集与生态足迹"
        where={
          <>
            人教版 选择性必修 2 · 第四章 人与环境
            <br />第一节 人类活动对生态环境的影响 · 第二节 生物多样性及其保护 · 第三节 生态工程
          </>
        }
        lede="湖水里一点点难以降解的有害物质，沿着食物链一级一级积累，到鱼鹰体内可能高出成千上万倍。再算一算自己的生态足迹：饮食、出行、用能和消费方式不同，需要的地球个数也不同。"
      />
      <Band className="pt-0">
        <FujiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="人与环境" sub="人类活动影响着生态环境，保护生物多样性、走可持续发展道路是必然选择。" />
        <ConceptCards
          items={[
            {
              title: "生态足迹",
              body: (
                <>
                  <p>在现有技术条件下，维持某一人口单位（一个人、一个城市、一个国家或全人类）生存所需的生产资源和吸纳废物的土地及水域的面积。</p>
                  <p>生态足迹越大，代表人类所需的资源越多，对生态和环境的影响越大。食用肉类比食用蔬菜的生态足迹大。</p>
                </>
              ),
            },
            {
              title: "全球性生态环境问题",
              body: (
                <>
                  <p>全球气候变化、水资源短缺、臭氧层破坏、土地荒漠化、生物多样性丧失、环境污染等。</p>
                  <Fx>生物富集：难降解的物质沿食物链在高营养级中积累，具有全球性</Fx>
                </>
              ),
            },
            {
              title: "生物多样性及其保护",
              body: (
                <>
                  <p>包括遗传多样性、物种多样性、生态系统多样性。价值有直接价值、间接价值（生态功能，明显大于直接价值）和潜在价值。</p>
                  <p>保护：就地保护（建立自然保护区等，最有效）、易地保护、利用生物技术保护、加强立法执法和宣传教育。</p>
                </>
              ),
            },
            {
              title: "生态工程",
              body: (
                <>
                  <p>遵循自生、循环、协调、整体等生态学基本原理。</p>
                  <p>例如：农村综合发展型生态工程中，作物秸秆喂牲畜、粪便进沼气池，沼渣肥田，实现物质循环利用、能量多级利用。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看看" sub="先选一个答案，再按“看看”。" />
        <PredictQuiz
          verifyLabel="看看"
          items={[
            {
              q: "沿食物链“浮游植物 → 浮游动物 → 小鱼 → 大鱼 → 鱼鹰”，DDT 在生物体内的浓度？",
              options: ["逐级降低", "逐级升高", "各级相同"],
              answer: 1,
              explain: "DDT 难以分解、不易排出，每一级都吃进大量的下一级生物，有害物质就在体内越积越多。",
              verify: () => sim.current?.set({ mode: "bio", f: 10 }),
            },
            {
              q: "沿食物链往上，能量和难降解的有害物质分别怎样变化？",
              options: ["都逐级递减", "能量逐级递减，有害物质浓度逐级升高", "都逐级升高"],
              answer: 1,
              explain: "能量大部分在每一级通过呼吸作用散失，所以逐级递减；而有害物质不会被“消耗”掉，反而积累起来。",
              verify: () => sim.current?.set({ mode: "bio", f: 15 }),
            },
            {
              q: "其他不变，从“荤素搭配”改为“肉食为主”，生态足迹会？",
              options: ["变小", "变大", "不变"],
              answer: 1,
              explain: "肉类来自更高的营养级，能量在食物链中逐级递减，生产同样多能量的肉需要更多的耕地和草地。",
              verify: () => sim.current?.set({ mode: "foot", foot: { diet: 2 } }),
            },
            {
              q: "全部选择较节约的生活方式，生态足迹能否不超过人均生态承载力？",
              options: ["能", "不能"],
              answer: 0,
              explain: "素食为主、步行公交、节约用能、少消费，合计约 1.4 全球公顷，低于约 1.6 的人均承载力（示意数据）。减少生态足迹需要每个人改变生活方式，也需要技术进步。",
              verify: () => sim.current?.set({ mode: "foot", foot: { diet: 0, move: 0, home: 0, goods: 0 } }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：沿食物链的生物富集</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某湖水中一种难降解的有害物质浓度为 {sci(p.c0)} ppm。食物链为“浮游植物 → 浮游动物 → 小鱼 → 大鱼 → 鱼鹰”，从水到浮游植物以及之后每升高一个营养级，浓度都变为原来的 {p.f} 倍（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>从水到第 n 个营养级，浓度放大 n 次。</li>
              <li>输入科学计数法：2e-5、2×10^-5 都可以。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="fuji" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
