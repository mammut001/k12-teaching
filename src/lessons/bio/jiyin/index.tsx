"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { JiyinSim, type JyHandle } from "./sim";

/** A circular plasmid of P bp cut at the given positions; a linear DNA with k sites for the same enzyme. Illustrative. */
type Ex = { P: number; sites: number[]; k: number };
const EX: Ex[] = [
  { P: 4000, sites: [1200, 3000], k: 2 },
  { P: 5400, sites: [800, 2600, 4100], k: 4 },
  { P: 3000, sites: [500], k: 1 },
  { P: 6000, sites: [1000, 4500], k: 3 },
];
const frags = (p: Ex) => p.sites.map((s, i) => (i < p.sites.length - 1 ? p.sites[i + 1] - s : p.P - s + p.sites[0]));
const ok = (x: number, w: number) => near(x, w, 0, 0.01);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "n",
    label: () => "质粒被切成几个片段",
    unit: "个",
    answer: (p) => p.sites.length,
    check: ok,
    hints: () => ["环状 DNA：切 1 刀变成 1 条线性 DNA，切 n 刀得到 n 个片段。"],
    solution: (p) => <>{p.sites.length} 个切点，得到 {p.sites.length} 个片段。</>,
    diagnose: (x, p) => (ok(x, p.sites.length + 1) ? "这是线性 DNA 的算法。环状 DNA 首尾相连，片段数等于切点数。" : null),
  },
  {
    key: "max",
    label: () => "最长的片段有多少碱基对",
    unit: "bp",
    answer: (p) => Math.max(...frags(p)),
    check: ok,
    hints: () => ["相邻两个切点之间是一个片段；别忘了最后一个切点绕回第一个切点的那一段。"],
    solution: (p) => (
      <>
        各片段：{frags(p).join("、")} bp，最长 {Math.max(...frags(p))} bp。
      </>
    ),
    diagnose: (x, p) => (ok(x, p.P - p.sites[p.sites.length - 1]) ? "绕回的那一段还要加上第一个切点之前的长度。" : null),
  },
  {
    key: "lin",
    label: (p) => <>另一条线性 DNA 上有 {p.k} 个这种酶的识别序列，被完全切开后得到几个片段</>,
    unit: "个",
    answer: (p) => p.k + 1,
    check: ok,
    hints: () => ["线性 DNA：切 n 刀得到 n + 1 段。"],
    solution: (p) => <>{p.k} + 1 = {p.k + 1} 个。</>,
    diagnose: (x, p) => (ok(x, p.k) ? "线性 DNA 两端是开放的，切 n 刀得到 n + 1 段。" : null),
  },
];

export default function JiyinLesson() {
  const sim = React.useRef<JyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="基因工程：限制酶切割与重组质粒"
        where={
          <>
            人教版 选择性必修 3 · 第三章 基因工程
            <br />第一节 重组 DNA 技术的基本工具 · 第二节 基因工程的基本操作程序 · 第三节 基因工程的应用 · 第四节 蛋白质工程的原理和应用
          </>
        }
        lede="选一种（或两种）限制酶，同时切割质粒和含目的基因的 DNA，看能不能构建出重组质粒；再看导入大肠杆菌后，哪种菌能在含氨苄青霉素或含四环素的培养基上生长——这就是用标记基因筛选的原理。"
      />
      <Band className="pt-0">
        <JiyinSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="重组 DNA 技术" sub="按照人们的愿望，进行严格的设计，通过体外 DNA 重组和转基因等技术，赋予生物新的遗传特性。" />
        <ConceptCards
          items={[
            {
              title: "三种工具",
              body: (
                <>
                  <p>限制酶：识别特定的核苷酸序列，并在特定位点切开磷酸二酯键，产生黏性末端或平末端。</p>
                  <p>DNA 连接酶：E. coli DNA 连接酶只能连接黏性末端，T4 DNA 连接酶两种末端都能连接。载体：常用质粒，要有复制原点、限制酶切点和标记基因。</p>
                </>
              ),
            },
            {
              title: "基本操作程序",
              body: (
                <>
                  <p>① 目的基因的筛选与获取 → ② 基因表达载体的构建（核心）→ ③ 将目的基因导入受体细胞 → ④ 目的基因的检测与鉴定。</p>
                  <p>表达载体包括启动子、终止子、目的基因、标记基因等。导入植物常用农杆菌转化法，导入动物常用显微注射法，导入大肠杆菌常用 Ca²⁺ 处理。</p>
                </>
              ),
            },
            {
              title: "PCR",
              body: (
                <>
                  <p>变性（90 ℃ 以上）→ 复性（50 ℃ 左右，引物结合）→ 延伸（72 ℃ 左右，耐高温的 DNA 聚合酶）。</p>
                  <Fx>n 次循环后，DNA 数目为 2ⁿ</Fx>
                </>
              ),
            },
            {
              title: "蛋白质工程",
              body: (
                <>
                  <p>从预期的蛋白质功能出发 → 设计预期的蛋白质结构 → 推测应有的氨基酸序列 → 找到并改造（或合成）相对应的基因。</p>
                  <p>蛋白质工程改造的是基因，而不是直接改造蛋白质。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再切一切" sub="先选一个答案，再按“切切看”。" />
        <PredictQuiz
          verifyLabel="切切看"
          items={[
            {
              q: "只用 BamHⅠ 构建重组质粒，含重组质粒的大肠杆菌能在哪种培养基上生长？",
              options: ["含氨苄青霉素的能，含四环素的不能", "两种都能", "两种都不能", "含四环素的能，含氨苄青霉素的不能"],
              answer: 0,
              explain: "目的基因插在四环素抗性基因中，破坏了它；氨苄青霉素抗性基因完好。所以先在含氨苄青霉素的培养基上筛选出含质粒的菌，再看哪些在含四环素的培养基上不长。",
              verify: () => sim.current?.set("bam"),
            },
            {
              q: "用 EcoRⅠ 和 BamHⅠ 两种酶同时切割，主要好处是？",
              options: ["切得更快", "防止质粒和目的基因自身环化，保证目的基因正向插入", "不需要 DNA 连接酶", "可以不用标记基因"],
              answer: 1,
              explain: "两端是不同的黏性末端，同一 DNA 片段的两端不能相互连接，目的基因也只能按一个方向与质粒连接。",
              verify: () => sim.current?.set("double"),
            },
            {
              q: "能不能用 HindⅢ 来切割？",
              options: ["能", "不能，它会切断目的基因"],
              answer: 1,
              explain: "HindⅢ 的识别序列在目的基因内部。选择限制酶时，既不能破坏目的基因，也不能把质粒上所有的标记基因都破坏。",
              verify: () => sim.current?.set("hind"),
            },
            {
              q: "只用 EcoRⅠ 行不行？",
              options: ["行", "不行，目的基因两侧没有都切开"],
              answer: 1,
              explain: "目的基因只有一侧有 EcoRⅠ 切点，得不到两端都有黏性末端的目的基因片段。",
              verify: () => sim.current?.set("eco"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：酶切片段</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某环状质粒长 {p.P} bp，某限制酶在它上面的切点位于 {p.sites.join("、")} bp 处（数据为示意），完全酶切。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>环状 DNA：切点数 = 片段数；线性 DNA：片段数 = 切点数 + 1。</li>
              <li>每切开一个切点，断开 2 个磷酸二酯键。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="jiyin" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
