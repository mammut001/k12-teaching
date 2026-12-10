"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { NengliangSim, type NlHandle } from "./sim";

/** A top consumer gains x kg; the chain has L levels; in the food web, share s of its food comes via the short chain. */
type Ex = { x: number; L: number; chain: string; y: number; s: number };
const EX: Ex[] = [
  { x: 1, L: 3, chain: "草 → 兔 → 狐", y: 2, s: 1 / 2 },
  { x: 2, L: 4, chain: "草 → 昆虫 → 青蛙 → 蛇", y: 4, s: 3 / 4 },
  { x: 5, L: 3, chain: "草 → 鼠 → 猫头鹰", y: 10, s: 1 / 2 },
  { x: 1, L: 4, chain: "水草 → 虾 → 小鱼 → 大鱼", y: 6, s: 2 / 3 },
];
const minP = (p: Ex) => p.x / 0.2 ** (p.L - 1);
const maxP = (p: Ex) => p.x / 0.1 ** (p.L - 1);
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const web = (p: Ex) => (p.y * p.s) / 0.04 + (p.y * (1 - p.s)) / 0.008;
const fr = (s: number) => (s === 0.5 ? "1/2" : s === 0.75 ? "3/4" : s > 0.66 && s < 0.67 ? "2/3" : String(s));
const fr2 = (s: number) => (s === 0.5 ? "1/2" : s === 0.75 ? "1/4" : s > 0.66 && s < 0.67 ? "1/3" : String(1 - s));

const PARTS: PracticePart<Ex>[] = [
  {
    key: "min",
    label: (p) => <>食物链“{p.chain}”中，最高营养级增重 {p.x} kg，至少需要消耗生产者多少</>,
    unit: "kg",
    answer: minP,
    check: (x, w) => near(x, w, 0.001, 0.01),
    hints: () => ["“至少”：按最高传递效率 20% 计算。", "从最高营养级往回推，每往下一级除以 20%。"],
    solution: (p) => (
      <>
        {p.x} ÷ 20%<sup>{p.L - 1}</sup> = {r3(minP(p))} kg。
      </>
    ),
    diagnose: (x, p) => (near(x, maxP(p), 0.001, 0.01) ? "这是“最多”的情况（按 10% 算）。“至少”要用 20%。" : near(x, p.x / 0.2 ** p.L, 0.001, 0.01) ? `${p.L} 个营养级之间只传递 ${p.L - 1} 次。` : null),
  },
  {
    key: "max",
    label: () => "最多需要消耗生产者多少",
    unit: "kg",
    answer: maxP,
    check: (x, w) => near(x, w, 0.001, 0.01),
    hints: () => ["“最多”：按最低传递效率 10% 计算。"],
    solution: (p) => (
      <>
        {p.x} ÷ 10%<sup>{p.L - 1}</sup> = {r3(maxP(p))} kg。
      </>
    ),
  },
  {
    key: "web",
    label: (p) => (
      <>
        食物网中，鹰增重 {p.y} kg：其中 {fr(p.s)} 来自“草 → 兔 → 鹰”，{fr2(p.s)} 来自“草 → 鼠 → 蛇 → 鹰”。按 20% 计算，至少消耗草多少
      </>
    ),
    unit: "kg",
    answer: web,
    check: (x, w) => near(x, w, 0.001, 0.05),
    hints: () => ["两条食物链分开算，再相加。", "短链传递 2 次（÷ 0.2²），长链传递 3 次（÷ 0.2³）。"],
    solution: (p) => (
      <>
        {r3(p.y * p.s)} ÷ 0.04 + {r3(p.y * (1 - p.s))} ÷ 0.008 = {r3((p.y * p.s) / 0.04)} + {r3((p.y * (1 - p.s)) / 0.008)} = {r3(web(p))} kg。
      </>
    ),
  },
];

export default function NengliangLesson() {
  const sim = React.useRef<NlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="能量流动与能量金字塔"
        where={
          <>
            人教版 选择性必修 2 · 第三章 生态系统及其稳定性
            <br />第一节 生态系统的结构 · 第二节 生态系统的能量流动 · 第三节 生态系统的物质循环 · 第四节 生态系统的信息传递 · 第五节 生态系统的稳定性
          </>
        }
        lede="生产者固定的太阳能沿食物链一级一级往上流：每一级都有一大部分通过呼吸作用以热能散失，一部分流向分解者，只有 10%~20% 进入下一营养级。调节传递效率，看最高营养级还能得到多少；再对比能量、数量、生物量三种金字塔。"
      />
      <Band className="pt-0">
        <NengliangSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="生态系统的功能" sub="能量流动、物质循环和信息传递，把生态系统的各组分联系成一个统一的整体。" />
        <ConceptCards
          items={[
            {
              title: "结构",
              body: (
                <>
                  <p>组成成分：非生物的物质和能量、生产者、消费者、分解者。</p>
                  <p>营养结构：食物链和食物网。食物链的第一营养级是生产者，分解者不参与构成食物链。</p>
                </>
              ),
            },
            {
              title: "能量流动",
              body: (
                <>
                  <Fx>单向流动、逐级递减，传递效率约 10%~20%</Fx>
                  <p>摄入量 = 同化量 + 粪便量；同化量 = 呼吸散失 + 用于生长、发育和繁殖。某营养级粪便中的能量属于上一营养级的同化量。</p>
                </>
              ),
            },
            {
              title: "物质循环与信息传递",
              body: (
                <>
                  <p>物质循环：组成生物体的元素在生物群落与非生物环境之间循环往返，具有全球性。碳在群落与非生物环境之间主要以 CO₂ 形式循环，在群落内部以含碳有机物形式传递。</p>
                  <p>信息有物理信息、化学信息、行为信息，可以调节种间关系，维持生态系统的稳定。</p>
                </>
              ),
            },
            {
              title: "稳定性",
              body: (
                <>
                  <p>生态系统具有一定的自我调节能力，基础是负反馈调节。</p>
                  <p>抵抗力稳定性：组分越多、食物网越复杂，一般越高；恢复力稳定性往往与之相反。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再调一调" sub="先选一个答案，再按“看图验证”。" />
        <PredictQuiz
          verifyLabel="看图验证"
          items={[
            {
              q: "生产者固定 10000 kJ，传递效率都按 10%，三级消费者大约能得到？",
              options: ["1000 kJ", "100 kJ", "10 kJ", "1 kJ"],
              answer: 2,
              explain: "生产者 → 初级 → 次级 → 三级，传递 3 次：10000 × 10% × 10% × 10% = 10 kJ。所以食物链一般不超过 4~5 个营养级。",
              verify: () => sim.current?.set({ eff: 0.1, sel: 3, pyr: "energy" }),
            },
            {
              q: "兔子粪便中的能量，属于哪个营养级的同化量？",
              options: ["兔（初级消费者）", "草（生产者）", "分解者"],
              answer: 1,
              explain: "粪便是兔子吃进去但没有同化的部分，它的能量仍然属于草的同化量，最终流向分解者。",
              verify: () => sim.current?.set({ sel: 1 }),
            },
            {
              q: "数量金字塔和能量金字塔，哪个可能出现倒置？",
              options: ["只有能量金字塔", "只有数量金字塔", "都不会"],
              answer: 1,
              explain: "一棵树上可以有成千上万只昆虫，数量金字塔会倒置；能量逐级递减，能量金字塔永远是正的。生物量金字塔在某些水域的某个时刻也可能倒置。",
              verify: () => sim.current?.set({ pyr: "number" }),
            },
            {
              q: "传递效率从 10% 提高到 20%，次级消费者得到的能量变为原来的？",
              options: ["2 倍", "4 倍", "8 倍"],
              answer: 1,
              explain: "传递了 2 次，每次都翻倍：2 × 2 = 4 倍。",
              verify: () => sim.current?.set({ eff: 0.2, sel: 2, pyr: "energy" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：至少、最多需要多少生产者</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：能量传递效率按 10%~20% 计算。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>已知高营养级求低营养级：“至少”用 20%，“最多”用 10%。</li>
              <li>已知低营养级求高营养级：“最多”用 20%，“至少”用 10%。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="nengliang" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
