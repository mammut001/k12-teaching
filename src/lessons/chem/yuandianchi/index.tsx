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
import { YdcSim, type YdcHandle } from "./sim";

type Ex = { m: number };
const EX: Ex[] = [{ m: 6.5 }, { m: 13 }, { m: 3.25 }, { m: 19.5 }];
const nZn = (p: Ex) => p.m / 65;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "e",
    label: () => "导线中通过电子的物质的量",
    unit: "mol",
    answer: (p) => 2 * nZn(p),
    hints: (p) => ["负极：Zn − 2e⁻ = Zn²⁺。", <>n(Zn) = {fm(p.m)} ÷ 65。</>, "1 mol Zn 失去 2 mol 电子。"],
    solution: (p) => <>n(Zn) = {sig(nZn(p))} mol，n(e⁻) = 2 × {sig(nZn(p))} = {sig(2 * nZn(p))} mol。</>,
    diagnose: (a, p) => (near(a, nZn(p)) ? "每个 Zn 原子失去 2 个电子，要乘 2。" : null),
  },
  {
    key: "h2",
    label: () => "正极产生 H₂ 的体积（标准状况）",
    unit: "L",
    answer: (p) => nZn(p) * 22.4,
    hints: () => ["正极：2H⁺ + 2e⁻ = H₂↑。", "得失电子相等：生成 1 mol H₂ 需要 2 mol 电子，和 1 mol Zn 对应。", "V = n × 22.4 L·mol⁻¹"],
    solution: (p) => <>n(H₂) = n(Zn) = {sig(nZn(p))} mol，V = {sig(nZn(p))} × 22.4 = {sig(nZn(p) * 22.4)} L。</>,
    diagnose: (a, p) => (near(a, 2 * nZn(p) * 22.4) ? "2 mol 电子才生成 1 mol H₂，H₂ 和 Zn 的物质的量相等。" : null),
  },
  {
    key: "cu",
    label: () => "若把稀硫酸换成 CuSO₄ 溶液，负极溶解同样多的锌，正极增加的质量",
    unit: "g",
    answer: (p) => nZn(p) * 64,
    hints: () => ["正极：Cu²⁺ + 2e⁻ = Cu，铜析出在正极上。", "转移电子数和上面一样。", "m(Cu) = n(Cu) × 64"],
    solution: (p) => <>n(Cu) = n(Zn) = {sig(nZn(p))} mol，正极增重 {sig(nZn(p))} × 64 = {sig(nZn(p) * 64)} g。</>,
    diagnose: (a, p) => (near(a, p.m) ? "正极增加的是铜的质量，摩尔质量是 64 而不是 65。" : near(a, 2 * nZn(p) * 64) ? "1 mol Cu²⁺ 得 2 mol 电子，Cu 与 Zn 的物质的量相等。" : null),
  },
];

export default function YdcLesson() {
  const sim = React.useRef<YdcHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="原电池"
        where={
          <>
            人教版 必修第二册 · 第六章 化学反应与能量
            <br />第一节 化学反应与能量变化
          </>
        }
        lede="把化学能变成电能。换不同的电极和溶液，看电流表偏不偏、电子往哪走、哪一极冒气泡或长出铜。"
      />
      <Band className="pt-0">
        <YdcSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="原电池怎么判断" sub="负极失电子、发生氧化反应；正极得电子、发生还原反应。" />
        <ConceptCards
          items={[
            { title: "构成条件", body: (<><p>两种活泼性不同的电极，电解质溶液，形成闭合回路，有一个能自发进行的氧化还原反应。</p></>) },
            { title: "正负极", body: (<><p>一般较活泼的金属作负极，失去电子、质量减小。</p><p>较不活泼的金属或石墨作正极，溶液中的阳离子在这里得电子。</p></>) },
            { title: "三个“流向”", body: (<><Fx>电子：负极 → 导线 → 正极</Fx><p>电流方向与电子相反。溶液中阳离子移向正极，阴离子移向负极，电子不经过溶液。</p></>) },
            { title: "铜锌原电池", body: (<><Fx>负极：Zn − 2e⁻ = Zn²⁺</Fx><Fx>正极：2H⁺ + 2e⁻ = H₂↑</Fx><p>锌片溶解，铜片上冒气泡；铜本身不参加反应。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再连电路" sub="先选一个答案，再按“连上看看”。" />
        <PredictQuiz
          verifyLabel="连上看看"
          items={[
            {
              q: "锌片和铜片插入稀硫酸，用导线连接，气泡在哪里产生？",
              options: ["锌片上", "铜片上", "两片上都有", "都没有"],
              answer: 1,
              explain: "锌作负极失去电子，电子经导线流到铜片，溶液中的 H⁺ 在铜片上得电子生成 H₂。所以气泡出现在铜片（正极）上，锌片在溶解。",
              verify: () => sim.current?.set("Zn", "Cu", "h2so4"),
            },
            {
              q: "两极都用锌片，插入稀硫酸并用导线连接，电流表会？",
              options: ["偏转", "不偏转", "来回摆动", "先偏转后停止"],
              answer: 1,
              explain: "两极材料相同，没有电势差，构不成原电池。锌会直接和硫酸反应冒气泡，但导线中没有电流。",
              verify: () => sim.current?.set("Zn", "Zn", "h2so4"),
            },
            {
              q: "铁片和铜片插入 CuSO₄ 溶液组成原电池，铜片的质量会？",
              options: ["减小", "增大", "不变", "先减后增"],
              answer: 1,
              explain: "铁比铜活泼，作负极：Fe − 2e⁻ = Fe²⁺。铜片作正极，溶液中的 Cu²⁺ 在铜片上得电子析出铜，铜片质量增大，溶液蓝色变浅。",
              verify: () => sim.current?.set("Fe", "Cu", "cuso4"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：得失电子守恒</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：铜锌原电池（电解质为稀硫酸）工作一段时间后，锌片质量减少了 {fm(p.m)} g。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>负极失去的电子 = 正极得到的电子 = 导线中通过的电子。</li>
              <li>Zn 的摩尔质量 65 g·mol⁻¹，Cu 64 g·mol⁻¹。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="yuandianchi" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
