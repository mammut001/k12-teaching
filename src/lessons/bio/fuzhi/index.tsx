"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { FuzhiSim, type FzHandle } from "./sim";

/** bp base pairs, A adenines, k rounds of replication. */
type Ex = { bp: number; A: number; k: number };
const EX: Ex[] = [
  { bp: 1000, A: 300, k: 3 },
  { bp: 600, A: 200, k: 4 },
  { bp: 800, A: 350, k: 3 },
  { bp: 400, A: 100, k: 5 },
];
const Cn = (p: Ex) => p.bp - p.A;
const isInt = (x: number, w: number) => near(x, w, 0, 0.01);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c",
    label: () => "这个 DNA 分子中胞嘧啶（C）的数目",
    unit: "个",
    answer: Cn,
    check: isInt,
    hints: (p) => ["碱基互补配对：A = T，G = C。", <>A + C 等于碱基总数的一半，也就是碱基对数 {p.bp}。</>],
    solution: (p) => (
      <>
        C = {p.bp} − {p.A} = {Cn(p)} 个。
      </>
    ),
    diagnose: (x, p) => (isInt(x, 2 * p.bp - p.A) ? "碱基总数是 2 × 碱基对数，但 A + C 只占一半。" : isInt(x, 2 * (p.bp - p.A)) ? "这是 G + C 的总数，C 只占一半。" : null),
  },
  {
    key: "all",
    label: (p) => <>复制 {p.k} 次，共需要游离的胞嘧啶脱氧核苷酸</>,
    unit: "个",
    answer: (p) => (2 ** p.k - 1) * Cn(p),
    check: isInt,
    hints: (p) => [<>复制 {p.k} 次后共有 2<sup>{p.k}</sup> = {2 ** p.k} 个 DNA 分子。</>, "其中相当于 1 个 DNA 分子的两条链是亲代留下的，不需要新原料。"],
    solution: (p) => (
      <>
        (2<sup>{p.k}</sup> − 1) × {Cn(p)} = {2 ** p.k - 1} × {Cn(p)} = {(2 ** p.k - 1) * Cn(p)} 个。
      </>
    ),
    diagnose: (x, p) => (isInt(x, 2 ** p.k * Cn(p)) ? "亲代 DNA 的两条链被保留下来，要减去 1 个 DNA 分子的量。" : isInt(x, 2 ** (p.k - 1) * Cn(p)) ? `这是第 ${p.k} 次复制所需的量，题目问的是一共。` : null),
  },
  {
    key: "last",
    label: (p) => <>第 {p.k} 次复制需要游离的胞嘧啶脱氧核苷酸</>,
    unit: "个",
    answer: (p) => 2 ** (p.k - 1) * Cn(p),
    check: isInt,
    hints: (p) => [<>第 {p.k} 次复制开始前有 2<sup>{p.k - 1}</sup> = {2 ** (p.k - 1)} 个 DNA 分子。</>, "每个 DNA 分子复制一次，新合成的链相当于一个 DNA 分子。"],
    solution: (p) => (
      <>
        2<sup>{p.k - 1}</sup> × {Cn(p)} = {2 ** (p.k - 1) * Cn(p)} 个。
      </>
    ),
    diagnose: (x, p) => (isInt(x, (2 ** p.k - 1) * Cn(p)) ? `这是复制 ${p.k} 次一共需要的量。` : isInt(x, 2 ** p.k * Cn(p)) ? `第 ${p.k} 次复制前只有 ${2 ** (p.k - 1)} 个 DNA 分子。` : null),
  },
];

export default function FuzhiLesson() {
  const sim = React.useRef<FzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="DNA 半保留复制与密度梯度离心"
        where={
          <>
            人教版 必修 2 · 第三章 基因的本质
            <br />第一节 DNA 是主要的遗传物质 · 第二节 DNA 的结构 · 第三节 DNA 的复制 · 第四节 基因通常是有遗传效应的 DNA 片段
          </>
        }
        lede="把 ¹⁵N 标记的 DNA 放进 ¹⁴N 环境里复制，一代一代离心，看条带出现在哪里。分别按半保留、全保留、分散三种假设预测，再和真实结果对比：只有半保留复制在第一代和第二代都对得上。"
      />
      <Band className="pt-0">
        <FuzhiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="DNA 是什么、怎样复制" sub="DNA 的结构决定了它能准确复制：碱基互补配对保证了复制的准确性。" />
        <ConceptCards
          items={[
            {
              title: "DNA 是主要的遗传物质",
              body: (
                <>
                  <p>艾弗里的肺炎链球菌体外转化实验、赫尔希和蔡斯用 ³⁵S、³²P 分别标记噬菌体蛋白质和 DNA 的实验，都证明 DNA 是遗传物质。</p>
                  <p>绝大多数生物的遗传物质是 DNA，少数病毒（如烟草花叶病毒）的遗传物质是 RNA。</p>
                </>
              ),
            },
            {
              title: "双螺旋结构",
              body: (
                <>
                  <p>两条链反向平行盘旋；脱氧核糖和磷酸交替连接，排在外侧构成基本骨架；碱基在内侧，通过氢键互补配对。</p>
                  <Fx>A = T，G = C，嘌呤数 = 嘧啶数</Fx>
                </>
              ),
            },
            {
              title: "复制",
              body: (
                <>
                  <p>时间：细胞分裂前的间期。条件：模板（亲代两条链）、原料（4 种脱氧核苷酸）、能量、酶（解旋酶、DNA 聚合酶）。</p>
                  <p>特点：边解旋边复制，半保留复制。</p>
                </>
              ),
            },
            {
              title: "复制的计算",
              body: (
                <>
                  <Fx>复制 n 次：DNA 2ⁿ 个，含亲代链的 2 个</Fx>
                  <Fx>共需某种脱氧核苷酸 (2ⁿ − 1)·m 个；第 n 次需 2ⁿ⁻¹·m 个</Fx>
                  <p>m 是一个 DNA 分子中这种碱基的数目。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再离心" sub="先选一个答案，再按“离心看看”。" />
        <PredictQuiz
          verifyLabel="离心看看"
          items={[
            {
              q: "¹⁵N 标记的大肠杆菌转到 ¹⁴N 培养基中繁殖一代，提取 DNA 离心，条带在哪里？",
              options: ["全部是重带", "全部是中带", "一半重带、一半轻带", "全部是轻带"],
              answer: 1,
              explain: "半保留复制：每个子代 DNA 一条链是亲代的 ¹⁵N 链，一条是新合成的 ¹⁴N 链，密度居中。",
              verify: () => sim.current?.set({ model: "semi", gen: 1 }),
            },
            {
              q: "继续繁殖到第二代，离心结果是？",
              options: ["全部中带", "1/2 中带、1/2 轻带", "1/4 中带、3/4 轻带", "1/2 重带、1/2 轻带"],
              answer: 1,
              explain: "4 个 DNA 中，含亲代 ¹⁵N 链的只有 2 个（中带），另外 2 个两条链都是 ¹⁴N（轻带）。",
              verify: () => sim.current?.set({ model: "semi", gen: 2 }),
            },
            {
              q: "如果 DNA 是全保留复制，第一代的离心结果应该是？",
              options: ["全部中带", "1/2 重带、1/2 轻带", "全部重带", "全部轻带"],
              answer: 1,
              explain: "全保留复制时，亲代 DNA 原封不动（重带），新 DNA 两条链都是新的（轻带）。实验第一代没有出现重带，所以否定了全保留复制。",
              verify: () => sim.current?.set({ model: "cons", gen: 1 }),
            },
            {
              q: "只看第一代的结果（全部中带），能否排除“分散复制”？",
              options: ["能", "不能，要看第二代"],
              answer: 1,
              explain: "分散复制第一代也是全部中带。到第二代，分散复制只有一条位于中带和轻带之间的条带，而实验得到的是中带、轻带两条，这才排除了分散复制。",
              verify: () => sim.current?.set({ model: "disp", gen: 2 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：碱基数目与复制所需原料</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某双链 DNA 分子含 {p.bp} 个碱基对，其中腺嘌呤（A）有 {p.A} 个。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>双链 DNA 中 A = T、G = C，所以 A + C = A + G = 碱基总数的一半。</li>
              <li>“复制 n 次共需”和“第 n 次复制需”不同，注意看清题目问的是哪一个。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="fuzhi" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
