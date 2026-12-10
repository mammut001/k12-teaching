"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { XibaoSim, type XbHandle } from "./sim";

/** A molecule's route and the membranes it crosses on the way. */
type Ex = { path: string; parts: string; m: number };
const EX: Ex[] = [
  { path: "线粒体基质中产生的 CO₂，扩散进入同一个细胞的叶绿体基质中被利用", parts: "出线粒体 2 层 + 进叶绿体 2 层", m: 4 },
  { path: "线粒体基质中产生的 CO₂，扩散进入相邻细胞的叶绿体基质中被利用", parts: "出线粒体 2 层 + 出本细胞 1 层 + 进相邻细胞 1 层 + 进叶绿体 2 层", m: 6 },
  { path: "线粒体基质中产生的 CO₂，扩散到细胞外", parts: "出线粒体 2 层 + 出细胞膜 1 层", m: 3 },
  { path: "细胞外的 O₂ 进入细胞，到线粒体中被利用", parts: "细胞膜 1 层 + 线粒体 2 层", m: 3 },
  { path: "核糖体上合成的分泌蛋白，被分泌到细胞外", parts: "在内质网、高尔基体之间和出细胞都靠囊泡与膜融合（胞吐），不穿过膜", m: 0 },
];
const int = (x: number, w: number) => x === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "m",
    label: () => "至少穿过几层生物膜",
    unit: "层",
    answer: (p) => p.m,
    check: int,
    hints: (p) => [
      "先把路线上经过的结构按顺序写出来，再数每个结构有几层膜。",
      "线粒体、叶绿体是双层膜；细胞膜是单层膜。",
      p.m === 0 ? "分泌蛋白是装在囊泡里运走的，囊泡与膜融合，蛋白质本身没有“穿过”膜。" : "出一个细胞要过一层细胞膜，进另一个细胞还要再过一层。",
    ],
    solution: (p) => <>{p.parts}，共 {p.m} 层。</>,
    diagnose: (x, p) => (p.m === 0 && x > 0 ? "分泌蛋白靠囊泡运输和胞吐出细胞，穿过的膜是 0 层。" : null),
  },
  {
    key: "lipid",
    label: () => "至少穿过几层磷脂分子",
    unit: "层",
    answer: (p) => 2 * p.m,
    check: int,
    hints: () => ["每一层生物膜都以磷脂双分子层为基本支架。", "所以磷脂分子层数是生物膜层数的 2 倍。"],
    solution: (p) => <>{p.m} × 2 = {2 * p.m} 层磷脂分子。</>,
    diagnose: (x, p) => (x === p.m && p.m > 0 ? "一层生物膜是磷脂“双”分子层，要乘 2。" : null),
  },
];

export default function XibaoLesson() {
  const sim = React.useRef<XbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="细胞的基本结构"
        where={
          <>
            人教版 必修 1 · 第三章 细胞的基本结构
            <br />第一节 细胞膜 · 第二节 细胞器之间的分工合作 · 第三节 细胞核
          </>
        }
        lede="点一点植物细胞和动物细胞里的每个结构，看它有几层膜、分布在哪里、干什么。再按“双层膜”“含 DNA”“能产生 ATP”分类高亮，这正是选择题最爱考的归类。"
      />
      <Band className="pt-0">
        <XibaoSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="结构与功能相适应" sub="膜把细胞分成一个个小区室，各种细胞器分工合作。" />
        <ConceptCards
          items={[
            {
              title: "细胞膜",
              body: (
                <>
                  <p>流动镶嵌模型：磷脂双分子层是基本支架，蛋白质镶在、嵌入或贯穿其中；外侧的糖被与识别有关。</p>
                  <p>结构特点：一定的流动性；功能特性：选择透过性。</p>
                </>
              ),
            },
            {
              title: "细胞器的归类",
              body: (
                <>
                  <p>双层膜：线粒体、叶绿体（细胞核的核膜也是双层）。</p>
                  <p>单层膜：内质网、高尔基体、溶酶体、液泡。无膜：核糖体、中心体。</p>
                  <p>含 DNA：细胞核、线粒体、叶绿体。</p>
                </>
              ),
            },
            {
              title: "分泌蛋白的合成和运输",
              body: (
                <>
                  <Fx>核糖体 → 内质网 → 囊泡 → 高尔基体 → 囊泡 → 细胞膜</Fx>
                  <p>全过程由线粒体供能。用 ³H 标记的亮氨酸可以追踪这条路线。内质网膜面积减少，细胞膜面积增加，高尔基体膜面积基本不变。</p>
                </>
              ),
            },
            {
              title: "细胞核",
              body: (
                <>
                  <p>核孔实现核质之间频繁的物质交换和信息交流；核仁与某种 RNA 的合成以及核糖体的形成有关。</p>
                  <p>染色质和染色体是同一种物质在不同时期的两种存在状态。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再到细胞里找" sub="先选一个答案，再按“在细胞里找”。" />
        <PredictQuiz
          verifyLabel="在细胞里找"
          items={[
            {
              q: "下列细胞器中，含有 DNA 的是？",
              options: ["核糖体", "线粒体", "高尔基体", "内质网"],
              answer: 1,
              explain: "含 DNA 的结构有细胞核、线粒体和叶绿体。线粒体和叶绿体能半自主地合成一部分自己的蛋白质。",
              verify: () => sim.current?.show({ kind: "plant", filter: "dna" }),
            },
            {
              q: "动物细胞有、而高等植物细胞没有的细胞器是？",
              options: ["中心体", "叶绿体", "液泡", "高尔基体"],
              answer: 0,
              explain: "中心体分布在动物和某些低等植物细胞中，与有丝分裂有关。高等植物细胞由细胞两极发出纺锤丝形成纺锤体。",
              verify: () => sim.current?.show({ kind: "animal", sel: "centro" }),
            },
            {
              q: "没有膜结构的细胞器是？",
              options: ["核糖体和中心体", "线粒体和叶绿体", "内质网和高尔基体", "溶酶体和液泡"],
              answer: 0,
              explain: "核糖体由 rRNA 和蛋白质组成，中心体由两个中心粒组成，都没有膜。所以它们不含磷脂。",
              verify: () => sim.current?.show({ kind: "animal", filter: "m0" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：数一数穿过了几层膜</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.path}。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>线粒体、叶绿体、核膜：2 层；细胞膜和其他具膜细胞器：1 层。</li>
              <li>1 层生物膜 = 2 层磷脂分子。</li>
              <li>胞吞、胞吐和囊泡运输不穿过膜；经核孔进出细胞核也不穿过膜。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="xibao" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
