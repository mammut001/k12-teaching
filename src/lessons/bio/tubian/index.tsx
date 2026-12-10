"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { SICKLE, TubianSim, type TbHandle } from "./sim";

/** A species with `sets` chromosome sets and 2n… = `chr` chromosomes in body cells. */
type Ex = { who: string; sets: number; chr: number };
const EX: Ex[] = [
  { who: "普通小麦是六倍体", sets: 6, chr: 42 },
  { who: "马铃薯（栽培种）是四倍体", sets: 4, chr: 48 },
  { who: "玉米是二倍体", sets: 2, chr: 20 },
  { who: "八倍体小黑麦", sets: 8, chr: 56 },
];
const isInt = (x: number, w: number) => near(x, w, 0, 0.01);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "per",
    label: () => "一个染色体组含几条染色体",
    unit: "条",
    answer: (p) => p.chr / p.sets,
    check: isInt,
    hints: (p) => [<>体细胞中有 {p.sets} 个染色体组。</>, "每个染色体组的染色体数相同：总数 ÷ 组数。"],
    solution: (p) => (
      <>
        {p.chr} ÷ {p.sets} = {p.chr / p.sets} 条。
      </>
    ),
    diagnose: (x, p) => (isInt(x, p.chr / 2) && p.sets !== 2 ? "这是配子中的染色体数，不一定是一个染色体组。" : null),
  },
  {
    key: "hap",
    label: () => "由它的配子直接发育成的单倍体，体细胞中有几条染色体",
    unit: "条",
    answer: (p) => p.chr / 2,
    check: isInt,
    hints: () => ["单倍体：体细胞中染色体数目与本物种配子染色体数目相同的个体。", "配子中的染色体数是体细胞的一半。"],
    solution: (p) => (
      <>
        {p.chr} ÷ 2 = {p.chr / 2} 条。
      </>
    ),
    diagnose: (x, p) => (isInt(x, p.chr / p.sets) && p.sets !== 2 ? "单倍体不一定只有一个染色体组，它的染色体数等于配子的染色体数。" : null),
  },
  {
    key: "sets",
    label: () => "这个单倍体的体细胞中含几个染色体组",
    unit: "个",
    answer: (p) => p.sets / 2,
    check: isInt,
    hints: () => ["配子中的染色体组数是体细胞的一半。"],
    solution: (p) => (
      <>
        {p.sets} ÷ 2 = {p.sets / 2} 个。{p.sets > 2 ? "所以单倍体可以含不止一个染色体组。" : ""}
      </>
    ),
    diagnose: (x, p) => (isInt(x, 1) && p.sets > 2 ? "单倍体不等于一倍体：多倍体的单倍体含多个染色体组。" : null),
  },
];

export default function TubianLesson() {
  const sim = React.useRef<TbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="基因突变：碱基的替换、增添和缺失"
        where={
          <>
            人教版 必修 2 · 第五章 基因突变及其他变异
            <br />第一节 基因突变和基因重组 · 第二节 染色体变异 · 第三节 人类遗传病
          </>
        }
        lede="在一段基因上亲手做突变：替换一个碱基、增添一个碱基或删掉一个碱基，马上看 mRNA 和多肽链怎么变。有的突变一点不影响蛋白质，有的只换一个氨基酸，有的让肽链提前终止，有的让后面全部改变。"
      />
      <Band className="pt-0">
        <TubianSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="可遗传的变异" sub="基因突变、基因重组和染色体变异都改变了遗传物质，属于可遗传的变异。" />
        <ConceptCards
          items={[
            {
              title: "基因突变",
              body: (
                <>
                  <p>DNA 分子中发生碱基的替换、增添或缺失，引起基因碱基序列的改变。</p>
                  <p>特点：普遍性、随机性、不定向性、低频性；多数有害。是新基因产生的途径，是生物变异的根本来源。</p>
                </>
              ),
            },
            {
              title: "基因重组",
              body: (
                <>
                  <p>进行有性生殖时，控制不同性状的基因重新组合：减Ⅰ后期非同源染色体上的非等位基因自由组合；减Ⅰ前期四分体中非姐妹染色单体交叉互换。</p>
                  <p>不产生新基因，但产生新的基因型。</p>
                </>
              ),
            },
            {
              title: "染色体变异",
              body: (
                <>
                  <p>结构变异：缺失、重复、倒位、易位。数目变异：个别染色体增减，或以染色体组的形式成倍增减。</p>
                  <Fx>单倍体：体细胞染色体数 = 本物种配子染色体数</Fx>
                  <p>秋水仙素抑制纺锤体形成，使染色体数目加倍，可培育多倍体。</p>
                </>
              ),
            },
            {
              title: "人类遗传病",
              body: (
                <>
                  <p>单基因遗传病（如镰状细胞贫血、红绿色盲）、多基因遗传病（如原发性高血压）、染色体异常遗传病（如 21 三体综合征）。</p>
                  <p>可以通过遗传咨询、产前诊断等手段预防。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再突变一下" sub="先选一个答案，再按“突变看看”。" />
        <PredictQuiz
          verifyLabel="突变看看"
          items={[
            {
              q: "基因中一个碱基被替换，合成的蛋白质一定会改变吗？",
              options: ["一定会", "不一定"],
              answer: 1,
              explain: "密码子有简并性：示例基因里 TTC 的 C 换成 T，mRNA 由 UUC 变成 UUU，仍然是苯丙氨酸。另外，突变发生在不编码蛋白质的序列中时，蛋白质也不变。",
              verify: () => sim.current?.set({ preset: 0, muts: [{ op: "sub", pos: 5, base: "T" }] }),
            },
            {
              q: "在基因中部，缺失 1 个碱基和缺失相邻的 3 个碱基，哪种对蛋白质的影响通常更大？",
              options: ["缺失 1 个", "缺失 3 个", "一样大"],
              answer: 0,
              explain: "缺失 1 个碱基会使后面的密码子全部错位（移码），影响很大；缺失 3 个相邻碱基通常只少 1 个氨基酸（或附近改变一个）。按钮演示的是删掉 AAA 的第一个 A；在同一位置再点两次“缺失”，删掉整个 AAA，对比一下。",
              verify: () => sim.current?.set({ preset: 0, muts: [{ op: "del", pos: 6 }] }),
            },
            {
              q: "示例基因中，把 TAC 的 C 换成 A，会怎样？",
              options: ["酪氨酸换成另一种氨基酸", "肽链在这里提前终止", "没有影响", "肽链变长"],
              answer: 1,
              explain: "TAC 变成 TAA，mRNA 上是 UAA，终止密码子。肽链从这里提前终止，只剩前 4 个氨基酸。",
              verify: () => sim.current?.set({ preset: 0, muts: [{ op: "sub", pos: 14, base: "A" }] }),
            },
            {
              q: "镰状细胞贫血的根本原因是？",
              options: ["血红蛋白中一个谷氨酸被缬氨酸替换", "控制血红蛋白的基因中一个碱基对被替换", "红细胞形状改变", "缺少铁元素"],
              answer: 1,
              explain: "直接原因是血红蛋白 β 链第 6 位的谷氨酸被缬氨酸替换；根本原因是基因中一个碱基对发生了替换（A–T 替换成 T–A）。",
              verify: () => sim.current?.set({ preset: 1, muts: [SICKLE] }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：染色体组与单倍体</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.who}，体细胞中有 {p.chr} 条染色体。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>染色体组：细胞中一组非同源染色体，形态和功能各不相同，携带着控制生物生长发育的全部遗传信息。</li>
              <li>由受精卵发育而来：含几个染色体组就叫几倍体；由配子直接发育而来：不论含几个染色体组都叫单倍体。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="tubian" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
