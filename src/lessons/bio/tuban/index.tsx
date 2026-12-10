"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { sci, TubanSim, type TbHandle } from "./sim";

/** e: dilution exponent; v: volume spread (mL); counts on three plates. Illustrative data. */
type Ex = { e: number; v: number; counts: number[] };
const EX: Ex[] = [
  { e: 5, v: 0.1, counts: [156, 178, 191] },
  { e: 6, v: 0.2, counts: [42, 38, 55] },
  { e: 4, v: 0.1, counts: [230, 251, 269] },
  { e: 5, v: 0.1, counts: [84, 79, 92] },
];
const mean = (p: Ex) => p.counts.reduce((a, b) => a + b, 0) / p.counts.length;
const per = (p: Ex) => (mean(p) / p.v) * 10 ** p.e;
const sup = (n: number) => String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c",
    label: () => "平均每个平板的菌落数",
    unit: "个",
    answer: mean,
    check: (x, w) => near(x, w, 0, 0.01),
    hints: () => ["三个平板求平均。"],
    solution: (p) => (
      <>
        ({p.counts.join(" + ")}) ÷ 3 = {mean(p)} 个。
      </>
    ),
  },
  {
    key: "n",
    label: () => "每毫升样品中的活菌数",
    unit: "个",
    answer: per,
    check: (x, w) => near(x, w, 0.01, 0),
    hints: (p) => [<>(C ÷ V) × M：C = {mean(p)}，V = {p.v} mL，M = 10{sup(p.e)}。</>, "可以填 1.75e8 或 1.75×10^8 这样的写法。"],
    solution: (p) => (
      <>
        {mean(p)} ÷ {p.v} × 10{sup(p.e)} = {sci(per(p))} 个。
      </>
    ),
    diagnose: (x, p) => (near(x, mean(p) * 10 ** p.e, 0.01, 0) ? `还要除以涂布的体积 ${p.v} mL。` : near(x, (mean(p) * p.v) * 10 ** p.e, 0.01, 0) ? "是除以体积，不是乘以体积。" : null),
  },
  {
    key: "next",
    label: (p) => <>如果改用稀释 10{sup(p.e + 1)} 倍的菌液，每个平板涂布 {p.v} mL，理论上平均菌落数约为</>,
    unit: "个",
    answer: (p) => mean(p) / 10,
    check: (x, w) => near(x, w, 0.01, 0.05),
    hints: () => ["稀释倍数增大 10 倍，菌液中的菌数变为原来的 1/10。"],
    solution: (p) => (
      <>
        {mean(p)} ÷ 10 = {mean(p) / 10} 个。{mean(p) / 10 < 30 ? "少于 30，误差较大，不适合用来计数。" : ""}
      </>
    ),
  },
];

export default function TubanLesson() {
  const sim = React.useRef<TbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="稀释涂布平板法计数"
        where={
          <>
            人教版 选择性必修 3 · 第一章 发酵工程
            <br />第一节 传统发酵技术的应用 · 第二节 微生物的培养技术及应用 · 第三节 发酵工程及其应用
          </>
        }
        lede="把菌液一级一级稀释 10 倍，选一支试管的菌液涂布到三个平板上，培养后数菌落。稀释度太低，菌落连成一片数不清；太高，菌落太少误差大。找到菌落数在 30~300 之间的那一组，再用公式算出原液中的活菌数，和实际值比一比。"
      />
      <Band className="pt-0">
        <TubanSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="发酵工程与微生物培养" sub="无菌技术是获得纯净培养物的关键。" />
        <ConceptCards
          items={[
            {
              title: "传统发酵",
              body: (
                <>
                  <p>腐乳（毛霉等）、泡菜（乳酸菌，无氧）、果酒（酵母菌，先通气后密封，18~30 ℃）、果醋（醋酸菌，需氧，30~35 ℃）。</p>
                  <p>泡菜制作中要注意控制亚硝酸盐的含量。</p>
                </>
              ),
            },
            {
              title: "培养基与无菌技术",
              body: (
                <>
                  <p>培养基一般含水、碳源、氮源、无机盐；按物理状态分液体、固体培养基；按功能有选择培养基（如以尿素为唯一氮源的培养基）。</p>
                  <p>灭菌：培养基用高压蒸汽灭菌，接种环用灼烧灭菌；消毒：煮沸、巴氏消毒、紫外线等。</p>
                </>
              ),
            },
            {
              title: "纯培养与计数",
              body: (
                <>
                  <p>平板划线法和稀释涂布平板法都能得到单菌落，只有稀释涂布平板法可以用来计数。</p>
                  <Fx>每克（每毫升）样品中的菌数 = (C ÷ V) × M</Fx>
                  <p>一般选择菌落数在 30~300 的平板计数；也可以用显微镜直接计数（统计的是活菌和死菌的总数）。</p>
                </>
              ),
            },
            {
              title: "发酵工程",
              body: (
                <>
                  <p>选育菌种 → 扩大培养 → 配制培养基 → 灭菌 → 接种 → 发酵罐内发酵 → 分离、提纯产物。</p>
                  <p>发酵过程中要随时检测，及时添加营养物质，严格控制温度、pH 和溶解氧等条件。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再涂布" sub="先选一个答案，再按“涂布看看”。" />
        <PredictQuiz
          verifyLabel="涂布看看"
          items={[
            {
              q: "用稀释 10³ 倍的菌液涂布，平板上会怎样？",
              options: ["菌落数正好在 30~300", "菌落太多、连成一片，无法计数", "没有菌落"],
              answer: 1,
              explain: "菌液太浓，每个平板上有上万个细菌，菌落挤在一起连成片，不能计数。要继续稀释。",
              verify: () => sim.current?.run(3),
            },
            {
              q: "稀释多少倍最适合计数？（每个平板涂布 0.1 mL）",
              options: ["10⁴ 倍", "10⁵ 倍", "10⁶ 倍", "10⁷ 倍"],
              answer: 1,
              explain: "10⁵ 倍时每个平板约有一两百个菌落，落在 30~300 之内；10⁴ 倍时多于 300，10⁶、10⁷ 倍时太少。",
              verify: () => sim.current?.run(5),
            },
            {
              q: "稀释涂布平板法统计的结果，通常比实际活菌数？",
              options: ["偏高", "偏低", "完全相同"],
              answer: 1,
              explain: "当两个或多个细胞连在一起时，平板上观察到的只是一个菌落，所以统计值往往偏低。多次重复看看估算值和实际值的差别。",
              verify: () => sim.current?.run(5),
            },
            {
              q: "用 10⁶ 倍稀释液涂布，平均菌落数约 18 个。这一组数据？",
              options: ["可以直接用", "菌落太少、误差较大，一般不用来计数"],
              answer: 1,
              explain: "菌落数太少时偶然性大，一般选择 30~300 之间的平板计数。",
              verify: () => sim.current?.run(6),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：计算样品中的活菌数</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：将某样品稀释 10{sup(p.e)} 倍，取 {p.v} mL 涂布到三个平板上，培养后菌落数分别为 {p.counts.join("、")}（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>(C ÷ V) × M：C 平均菌落数，V 涂布体积（mL），M 稀释倍数。</li>
              <li>同一稀释度至少涂布 3 个平板，取平均值。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="tuban" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
