"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { BiaodaSim, PRESETS, type BdHandle } from "./sim";

/** A protein of n amino acids in m chains. Stop codons and non-coding parts of the gene are ignored. */
type Ex = { what: string; n: number; m: number };
const EX: Ex[] = [
  { what: "某蛋白质由 1 条肽链、150 个氨基酸组成", n: 150, m: 1 },
  { what: "胰岛素由 2 条肽链、共 51 个氨基酸组成", n: 51, m: 2 },
  { what: "某蛋白质由 2 条肽链、共 280 个氨基酸组成", n: 280, m: 2 },
  { what: "某蛋白质由 4 条肽链、共 574 个氨基酸组成", n: 574, m: 4 },
];
const isInt = (x: number, w: number) => near(x, w, 0, 0.01);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "mrna",
    label: () => "控制它合成的 mRNA 至少含多少个碱基",
    unit: "个",
    answer: (p) => 3 * p.n,
    check: isInt,
    hints: () => ["mRNA 上 3 个相邻碱基决定 1 个氨基酸。", "不考虑终止密码子：mRNA 碱基数 = 3 × 氨基酸数。"],
    solution: (p) => (
      <>
        3 × {p.n} = {3 * p.n} 个。
      </>
    ),
    diagnose: (x, p) => (isInt(x, 6 * p.n) ? "这是基因（双链 DNA）中的碱基数，mRNA 是单链。" : null),
  },
  {
    key: "dna",
    label: () => "控制它合成的基因中至少含多少个碱基",
    unit: "个",
    answer: (p) => 6 * p.n,
    check: isInt,
    hints: () => ["mRNA 由基因的一条链转录而来。", "DNA 是双链，碱基数是 mRNA 的 2 倍。"],
    solution: (p) => (
      <>
        6 × {p.n} = {6 * p.n} 个（{3 * p.n} 个碱基对）。
      </>
    ),
    diagnose: (x, p) => (isInt(x, 3 * p.n) ? "这是碱基对数，也是 mRNA 的碱基数。问的是碱基个数。" : null),
  },
  {
    key: "water",
    label: () => "氨基酸脱水缩合形成这个蛋白质时，脱去的水分子数",
    unit: "个",
    answer: (p) => p.n - p.m,
    check: isInt,
    hints: () => ["每形成 1 个肽键脱去 1 分子水。", "肽键数 = 氨基酸数 − 肽链数。"],
    solution: (p) => (
      <>
        {p.n} − {p.m} = {p.n - p.m} 个。
      </>
    ),
    diagnose: (x, p) => (isInt(x, p.n - 1) && p.m > 1 ? "每条肽链都少一个肽键，要减去肽链数。" : isInt(x, p.n) ? "n 个氨基酸连成一条链只有 n − 1 个肽键。" : null),
  },
];

export default function BiaodaLesson() {
  const sim = React.useRef<BdHandle>(null);
  const N = PRESETS[0].dna.length;
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="转录与翻译：查密码子表"
        where={
          <>
            人教版 必修 2 · 第四章 基因的表达
            <br />第一节 基因指导蛋白质的合成 · 第二节 基因表达与性状的关系
          </>
        }
        lede="一步一步看一段基因怎样变成多肽链：细胞核里 RNA 聚合酶以 DNA 的一条链为模板合成 mRNA；到了细胞质，核糖体沿 mRNA 移动，tRNA 用反密码子认出密码子，把氨基酸运来连成肽链。下方密码子表会高亮正在翻译的密码子。"
      />
      <Band className="pt-0">
        <BiaodaSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="遗传信息的传递方向" sub="遗传信息储存在 DNA 的碱基序列中，通过转录和翻译表现为蛋白质的氨基酸序列。" />
        <ConceptCards
          items={[
            {
              title: "转录",
              body: (
                <>
                  <p>场所：主要在细胞核。模板：DNA 的一条链。原料：4 种核糖核苷酸。酶：RNA 聚合酶。</p>
                  <p>配对：A–U、T–A、G–C、C–G。mRNA 的序列与编码链相同，只是 T 换成 U。</p>
                </>
              ),
            },
            {
              title: "翻译",
              body: (
                <>
                  <p>场所：核糖体。模板：mRNA。原料：21 种氨基酸。搬运工具：tRNA（一端携带氨基酸，另一端有反密码子）。</p>
                  <p>一个 mRNA 上可以相继结合多个核糖体，同时合成多条肽链，提高效率。</p>
                </>
              ),
            },
            {
              title: "密码子",
              body: (
                <>
                  <p>mRNA 上决定一个氨基酸的 3 个相邻碱基。64 种密码子中，AUG 是起始密码子（编码甲硫氨酸），UAA、UAG、UGA 通常是终止密码子。</p>
                  <p>一种氨基酸可以有几种密码子（简并），一种密码子只决定一种氨基酸。</p>
                </>
              ),
            },
            {
              title: "中心法则与性状",
              body: (
                <>
                  <Fx>DNA → RNA → 蛋白质（还有 DNA 复制、RNA 复制、逆转录）</Fx>
                  <p>基因通过控制酶的合成控制代谢过程，间接控制性状；也可以通过控制蛋白质的结构直接控制性状。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看一步" sub="先选一个答案，再按“走一步看”。" />
        <PredictQuiz
          verifyLabel="走一步看"
          items={[
            {
              q: "转录得到的 mRNA，碱基序列和 DNA 的哪条链相同（只是 T 换成 U）？",
              options: ["模板链", "编码链（非模板链）", "两条链都不同", "两条链都相同"],
              answer: 1,
              explain: "mRNA 与模板链互补；编码链也与模板链互补，所以 mRNA 和编码链序列相同，只是 T 换成了 U。对比图中最上面一行和最下面一行。",
              verify: () => sim.current?.set({ preset: 0, step: N }),
            },
            {
              q: "反密码子位于哪种分子上？",
              options: ["DNA", "mRNA", "tRNA", "rRNA"],
              answer: 2,
              explain: "密码子在 mRNA 上，反密码子在 tRNA 上，两者碱基互补配对，保证氨基酸按 mRNA 的顺序排列。",
              verify: () => sim.current?.set({ preset: 0, step: N + 1 }),
            },
            {
              q: "终止密码子 UAA 对应的 tRNA 运来什么氨基酸？",
              options: ["甲硫氨酸", "没有对应的 tRNA，翻译停止", "任意一种氨基酸", "亮氨酸"],
              answer: 1,
              explain: "终止密码子通常不编码氨基酸，没有与之配对的 tRNA；核糖体读到它时，多肽链就从核糖体上释放下来。",
              verify: () => sim.current?.set({ preset: 0, step: N + 5 }),
            },
            {
              q: "把基因 1 中密码子 UUC 的第三个碱基 C 换成 U（变成 UUU），合成的氨基酸会改变吗？",
              options: ["会，变成另一种氨基酸", "不会，UUU 和 UUC 都决定苯丙氨酸", "会，翻译提前终止", "无法翻译"],
              answer: 1,
              explain: "查密码子表：UUU、UUC 都是苯丙氨酸。密码子的简并性让一些碱基替换不改变蛋白质，这是下一章“基因突变不一定改变性状”的原因之一。",
              verify: () => sim.current?.set({ preset: 0, step: N + 3 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：基因、mRNA 与蛋白质的数量关系</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.what}（不考虑终止密码子等）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>基因中碱基数 : mRNA 碱基数 : 氨基酸数 = 6 : 3 : 1（都是“至少”）。</li>
              <li>肽键数 = 脱去的水分子数 = 氨基酸数 − 肽链数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="biaoda" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
