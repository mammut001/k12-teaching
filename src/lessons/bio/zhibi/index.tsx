"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ZhibiSim, type ZbHandle } from "./sim";

/** Sucrose concentrations (g/mL) and what each did to the cells. 0 none, 1 just starting, 2 obvious. */
type Ex = { c: number[]; r: (0 | 1 | 2)[] };
const EX: Ex[] = [
  { c: [0.1, 0.15, 0.2, 0.25, 0.3], r: [0, 0, 0, 1, 2] },
  { c: [0.15, 0.2, 0.25, 0.3, 0.35], r: [0, 0, 0, 1, 2] },
  { c: [0.05, 0.1, 0.15, 0.2, 0.25], r: [0, 0, 1, 2, 2] },
  { c: [0.2, 0.22, 0.24, 0.26, 0.28], r: [0, 0, 1, 2, 2] },
];
const RES = ["不发生质壁分离", "刚开始发生质壁分离", "质壁分离明显"];
const lo = (p: Ex) => p.c[p.r.indexOf(1) - 1];
const hi = (p: Ex) => p.c[p.r.indexOf(1)];
const eq = (x: number, w: number) => near(x, w, 0, 0.001);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lo",
    label: () => "细胞液浓度不低于多少",
    unit: "g/mL",
    answer: lo,
    check: eq,
    hints: () => ["不发生质壁分离，说明外界溶液浓度没有超过细胞液浓度。", "找“不发生”里浓度最大的那一组。"],
    solution: (p) => <>{lo(p)} g/mL 时不发生质壁分离，所以细胞液浓度 ≥ {lo(p)} g/mL。</>,
    diagnose: (x, p) => (eq(x, hi(p)) ? "这是刚开始发生质壁分离的浓度，它比细胞液浓度略高，是上限。" : null),
  },
  {
    key: "hi",
    label: () => "细胞液浓度低于多少",
    unit: "g/mL",
    answer: hi,
    check: eq,
    hints: () => ["发生质壁分离，说明外界溶液浓度大于细胞液浓度。", "找“刚开始发生”的那一组，它最接近细胞液浓度。"],
    solution: (p) => <>{hi(p)} g/mL 时刚开始发生质壁分离，所以细胞液浓度 &lt; {hi(p)} g/mL，介于 {lo(p)}～{hi(p)} g/mL 之间。</>,
    diagnose: (x, p) => (x > hi(p) ? "质壁分离明显的那几组浓度更高，离细胞液浓度更远，用“刚开始发生”的那一组。" : null),
  },
];

export default function ZhibiLesson() {
  const sim = React.useRef<ZbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="植物细胞的质壁分离与复原"
        where={
          <>
            人教版 必修 1 · 第四章 细胞的物质输入和输出
            <br />第一节 被动运输 · 第二节 主动运输与胞吞、胞吐
          </>
        }
        lede="给紫色洋葱表皮细胞换外界溶液：蔗糖溶液让它失水，清水让它复原，KNO₃ 溶液让它先分离后自己复原，太浓的溶液则让它再也回不来。体积曲线同步画出来。"
      />
      <Band className="pt-0">
        <ZhibiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="水和物质怎样进出细胞" sub="被动运输顺浓度梯度，不耗能；主动运输逆浓度梯度，要载体蛋白和能量。" />
        <ConceptCards
          items={[
            {
              title: "渗透作用",
              body: (
                <>
                  <p>两个条件：有一层半透膜；膜两侧溶液有浓度差。</p>
                  <p>水分子总体上从溶液浓度低（水多）的一侧流向浓度高（水少）的一侧。</p>
                </>
              ),
            },
            {
              title: "质壁分离的原因",
              body: (
                <>
                  <p>外因：外界溶液浓度大于细胞液浓度，细胞失水。</p>
                  <p>内因：原生质层比细胞壁的伸缩性大；原生质层相当于半透膜。所以“质”（原生质层）和“壁”分开。</p>
                </>
              ),
            },
            {
              title: "被动运输",
              body: (
                <>
                  <p>自由扩散：O₂、CO₂、甘油、乙醇、苯等，不要转运蛋白。</p>
                  <p>协助扩散：要转运蛋白（载体蛋白或通道蛋白），如葡萄糖进入红细胞、水通过水通道蛋白。</p>
                </>
              ),
            },
            {
              title: "主动运输与胞吞、胞吐",
              body: (
                <>
                  <p>主动运输：逆浓度梯度，要载体蛋白和能量，如根细胞吸收 K⁺、NO₃⁻。</p>
                  <p>胞吞、胞吐：大分子进出细胞，消耗能量，依赖细胞膜的流动性。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再滴一滴试试" sub="先选一个答案，再按“滴加试试”。" />
        <PredictQuiz
          verifyLabel="滴加试试"
          items={[
            {
              q: "把紫色洋葱鳞片叶外表皮细胞放进 0.3 g/mL 的蔗糖溶液，液泡的颜色会？",
              options: ["变深", "变浅", "不变", "先变深后变浅"],
              answer: 0,
              explain: "细胞失水，液泡里的水变少而色素不变，细胞液浓度升高，颜色变深；同时细胞的吸水能力增强。",
              verify: () => sim.current?.play(["suc3"]),
            },
            {
              q: "放进 1 mol/L 的 KNO₃ 溶液中，会看到什么？",
              options: ["只发生质壁分离", "质壁分离后自动复原", "不发生质壁分离", "细胞吸水涨破"],
              answer: 1,
              explain: "开始外界浓度高，细胞失水发生质壁分离；细胞主动吸收 K⁺ 和 NO₃⁻，细胞液浓度升高，又开始吸水，自动复原。用尿素、甘油溶液也会这样。",
              verify: () => sim.current?.play(["kno3"]),
            },
            {
              q: "在 0.5 g/mL 的蔗糖溶液中处理较长时间后，再换成清水，会怎样？",
              options: ["质壁分离复原", "不能复原", "细胞涨破", "液泡颜色变深"],
              answer: 1,
              explain: "外界溶液太浓，细胞失水过多而死亡，原生质层失去选择透过性，不再发生渗透吸水，所以不能复原。",
              verify: () => sim.current?.play(["suc5", "water"], 16),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：用质壁分离估测细胞液浓度</h2>}
          stem={(p, i, n) => (
            <div>
              <p>第 {i + 1} 题（共 {n} 题）：把同一植物的表皮细胞分别放入一系列浓度的蔗糖溶液中，一段时间后观察：</p>
              <table className="mt-2 w-full text-left text-[15px]">
                <tbody>
                  {p.c.map((c, j) => (
                    <tr key={c} className="border-t">
                      <td className="py-1 pr-3 tabular-nums">{c.toFixed(2)} g/mL</td>
                      <td className="py-1">{RES[p.r[j]]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>细胞液浓度介于“不发生”的最大浓度和“刚开始发生”的浓度之间。</li>
              <li>想测得更准，就在这两个浓度之间再配一组更密的浓度梯度。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="zhibi" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
