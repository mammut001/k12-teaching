"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ChoicePractice } from "../_kit";
import { QujiSim, type QjHandle } from "./sim";

/** Demand D, local supply S, transfer T (亿 m³) with a loss of l % on the way. */
type Ex = { name: string; D: number; S: number; T: number; l: number };
const EX: Ex[] = [
  { name: "某缺水平原", D: 300, S: 220, T: 60, l: 10 },
  { name: "某城市群", D: 150, S: 100, T: 45, l: 20 },
  { name: "某工业区", D: 500, S: 380, T: 95, l: 12 },
  { name: "某半干旱盆地", D: 80, S: 50, T: 30, l: 15 },
];
const gap = (e: Ex) => e.D - e.S;
const got = (e: Ex) => e.T * (1 - e.l / 100);
const rate = (e: Ex) => ((gap(e) - got(e)) / e.D) * 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "g",
    label: () => "调水以前，每年缺水多少",
    unit: "亿 m³",
    answer: gap,
    hints: () => ["缺水量 = 需水量 − 本地可供水量。"],
    solution: (e) => `${e.D} − ${e.S} = ${gap(e)} 亿 m³。`,
  },
  {
    key: "t",
    label: () => "调水工程每年实际送达多少水",
    unit: "亿 m³",
    answer: got,
    hints: (e) => [`途中损失 ${e.l}%，只有 ${100 - e.l}% 能送到。`],
    solution: (e) => `${e.T} × ${(100 - e.l) / 100} = ${fm(got(e))} 亿 m³。`,
    diagnose: (x, e) => (near(x, e.T) ? "调水途中有蒸发、渗漏损失，要扣除。" : near(x, e.T * (e.l / 100)) ? "这是损失的水量。" : null),
  },
  {
    key: "r",
    label: () => "调水以后，缺水量占需水量的百分之几",
    unit: "%",
    answer: rate,
    check: (a, w) => near(a, w, 0.02, 0.1) || near(a * 100, w, 0.02, 0.1),
    hints: () => ["调水后缺水 = 原来的缺水量 − 实际送达量。", "再除以需水量。"],
    solution: (e) => `(${gap(e)} − ${fm(got(e))}) ÷ ${e.D} × 100% ≈ ${fm(rate(e))}%。`,
  },
];

export default function QujiLesson() {
  const sim = React.useRef<QjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="区际联系与区域协调发展：调水与流域"
        where={
          <>
            人教版 选择性必修 2 · 第四章 区际联系与区域协调发展
            <br />
            区域合作 · 流域内协调发展 · 资源跨区域调配
          </>
        }
        lede="北方缺水、南方水多，调水能补上多少缺口？拖动调水量和节水比例，看哪个更管用。再看一条河的上中下游：上游多种树、中游修梯田，下游的泥沙和洪峰会怎样变化，为什么上下游要“共同算账”。"
      />
      <Band className="pt-0">
        <QujiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "资源跨区域调配",
              body: (
                <>
                  <p>原因：资源分布与需求地区不一致。我国的例子：南水北调、西气东输、西电东送、北煤南运。</p>
                  <p>对调出区：把资源优势转化为经济优势，增加收入、带动基础设施建设；对调入区：缓解资源短缺，优化能源结构、改善环境。</p>
                </>
              ),
            },
            {
              title: "跨流域调水的问题",
              body: (
                <>
                  <p>工程投资大；可能导致调出区河流水量减少、影响生态和航运，河口海水倒灌；调入区可能出现土地盐碱化、水质问题。</p>
                  <Fx>调水后缺水量 = 需水量 − 本地供水 − 调水量 ×（1 − 损失率）</Fx>
                </>
              ),
            },
            {
              title: "流域内协调发展",
              body: (
                <>
                  <p>流域是以河流为纽带的整体，上中下游的开发相互影响。上游重在生态保护、水源涵养；中游重在水土保持；下游重在防洪、节水、治污。</p>
                  <p>建立流域统一管理和生态补偿机制，协调上下游的利益。</p>
                </>
              ),
            },
            {
              title: "区域合作",
              body: (
                <>
                  <p>区域之间通过产业、交通、资源、市场合作，发挥各自优势、取长补短。如粤港澳大湾区、京津冀协同发展、长江经济带。</p>
                  <p>东西部协作、对口支援，缩小区域发展差距。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看" sub="先选一个答案，再按“在模拟里看”。" />
        <PredictQuiz
          verifyLabel="在模拟里看"
          items={[
            {
              q: "缺水地区每年缺水 80 亿 m³，调入 60 亿 m³（途中损失 10%），缺口还剩",
              options: ["约 26 亿 m³", "20 亿 m³", "0", "140 亿 m³"],
              answer: 0,
              explain: "实际送达 60 × 0.9 = 54 亿 m³，缺口 80 − 54 = 26 亿 m³。调水不能完全解决问题，还要节水。",
              verify: () => sim.current?.go({ mode: "water", T: 60, save: 0 }),
            },
            {
              q: "黄河上游植被恢复、中游修梯田打坝后，下游河道的泥沙会",
              options: ["明显减少", "增加", "不变", "全部消失"],
              answer: 0,
              explain: "植被保持水土，梯田和淤地坝拦截泥沙，进入干流的泥沙减少，下游河床淤积减缓。",
              verify: () => sim.current?.go({ mode: "basin", veg: 0.8, terrace: true, dams: false }),
            },
            {
              q: "上游保护生态，主要受益的是下游，合理的做法是",
              options: ["下游对上游进行生态补偿", "上游自己承担全部成本", "不管上游", "让上游也大力开发"],
              answer: 0,
              explain: "生态保护有成本（如限制开发、退耕还林），受益方给予补偿，才能让上游有动力持续保护，实现流域协调发展。",
              verify: () => sim.current?.go({ mode: "basin", veg: 1 }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">判断题练习</h2>}
          sub="选错了会告诉你错在哪，可以再选；也可以先看提示。"
          items={[
            {
              q: "实施南水北调的根本原因是",
              options: ["我国水资源空间分布不均，南多北少", "南方需水量大", "北方降水太多", "为了发展航运"],
              answer: 0,
              why: "我国南方水资源丰富，北方（尤其华北）人口多、耕地多、经济发达，水资源严重不足，空间分布与需求不匹配。",
            },
            {
              q: "西气东输对西部地区（调出区）的主要意义是",
              options: ["把资源优势转化为经济优势，带动经济发展", "减少西部的大气污染", "增加西部的降水", "使西部人口迁出"],
              answer: 0,
              why: "天然气外输增加了西部的财政收入，带动了相关产业和基础设施建设。",
            },
            {
              q: "西气东输对东部地区（调入区）的环境意义是",
              options: ["优化能源结构，减少燃煤造成的大气污染", "增加水资源", "减少交通拥堵", "增加耕地"],
              answer: 0,
              why: "天然气是较清洁的能源，替代部分煤炭，能减少二氧化硫、烟尘的排放，改善大气质量。",
            },
            {
              q: "跨流域调水可能给调出区带来的不利影响是",
              options: ["河流水量减少，影响生态和航运", "洪涝灾害加剧", "降水增加", "土壤肥力提高"],
              answer: 0,
              why: "调出大量水后，调出区河流下游水量减少，可能影响生态环境、航运，河口地区可能出现海水倒灌。",
            },
            {
              q: "黄河中游最主要的生态问题是",
              options: ["水土流失", "海水倒灌", "冰川退缩", "石漠化"],
              answer: 0,
              why: "黄河中游流经黄土高原，土质疏松、植被少、夏季多暴雨，水土流失严重，是黄河泥沙的主要来源。",
              show: () => sim.current?.go({ mode: "basin", veg: 0.2, terrace: false, dams: false }),
            },
            {
              q: "解决北方缺水问题，下列做法中最根本、最经济的是",
              options: ["节约用水、提高用水效率", "无限制开采地下水", "大量建设高耗水工业", "扩大水稻种植"],
              answer: 0,
              why: "节水是解决缺水最根本、最经济的途径；调水要以节水为前提。过量开采地下水会导致地面沉降、漏斗区。",
              show: () => sim.current?.go({ mode: "water", T: 40, save: 0.15 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：调水能补上多少缺口</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}每年需水 {e.D} 亿 m³，本地可供水 {e.S} 亿 m³。一项调水工程每年从外流域调水 {e.T} 亿 m³，输水途中损失 {e.l}%。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>这里假设需水量不变。如果同时节水，缺口会进一步缩小。</li>
              <li>百分数填数字即可。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="quji" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
