"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { FenlieSim, mid, type FlHandle } from "./sim";

/** n2: chromosomes in a body cell; T: cell-cycle length (h); N cells counted, m of them in the division phase. Illustrative numbers. */
type Ex = { who: string; n2: number; T: number; N: number; m: number };
const EX: Ex[] = [
  { who: "某植物根尖分生区细胞", n2: 16, T: 12, N: 300, m: 30 },
  { who: "某动物体细胞", n2: 8, T: 20, N: 400, m: 50 },
  { who: "某种动物的体细胞", n2: 46, T: 24, N: 600, m: 50 },
  { who: "某植物茎尖分生组织细胞", n2: 24, T: 15, N: 500, m: 60 },
];
const isInt = (x: number, w: number) => near(x, w, 0, 0.01);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "chr",
    label: () => "有丝分裂后期，一个细胞中的染色体数",
    unit: "条",
    answer: (p) => 2 * p.n2,
    check: isInt,
    hints: () => ["数染色体就数着丝粒。", "后期着丝粒分裂，一条染色体变成两条。"],
    solution: (p) => <>后期着丝粒分裂，染色体数加倍：2 × {p.n2} = {2 * p.n2} 条。</>,
    diagnose: (x, p) => (isInt(x, p.n2) ? "这是前期、中期的数目。后期着丝粒已经分裂。" : isInt(x, 4 * p.n2) ? "染色体没有加倍两次，后期是 2 × 2n。" : null),
  },
  {
    key: "cht",
    label: () => "同一时期（后期），一个细胞中的染色单体数",
    unit: "条",
    answer: () => 0,
    check: isInt,
    hints: () => ["染色单体是靠着丝粒连在一起的姐妹两条。", "着丝粒分裂后，姐妹染色单体各自成为一条染色体。"],
    solution: () => <>着丝粒分裂后姐妹染色单体分开，各成为一条染色体，染色单体数为 0。</>,
    diagnose: (x, p) => (isInt(x, 2 * p.n2) || isInt(x, 4 * p.n2) ? "这是前期、中期的染色单体数。后期着丝粒分裂，单体就不存在了。" : null),
  },
  {
    key: "time",
    label: (p) => (
      <>
        细胞周期为 {p.T} h。随机观察 {p.N} 个细胞，其中 {p.m} 个处于分裂期，估算分裂期持续的时间
      </>
    ),
    unit: "h",
    answer: (p) => (p.T * p.m) / p.N,
    check: (x, w) => near(x, w, 0.01, 0.02),
    hints: () => ["细胞分裂不同步，某一时期的细胞所占比例 ≈ 这一时期占细胞周期的比例。", "分裂期时长 = 细胞周期 × 分裂期细胞数 / 观察的细胞总数。"],
    solution: (p) => (
      <>
        {p.T} × {p.m} ÷ {p.N} = {(p.T * p.m) / p.N} h。
      </>
    ),
    diagnose: (x, p) => (near(x, (p.T * (p.N - p.m)) / p.N, 0.01, 0.02) ? "这是间期的时长。" : near(x, p.m / p.N, 0.01, 0.005) ? "这是比例，还要乘以细胞周期。" : null),
  },
];

export default function FenlieLesson() {
  const sim = React.useRef<FlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="有丝分裂：染色体与核 DNA 数目变化"
        where={
          <>
            人教版 必修 1 · 第六章 细胞的生命历程
            <br />第一节 细胞的增殖 · 第二节 细胞的分化 · 第三节 细胞的衰老和死亡
          </>
        }
        lede="播放一个细胞周期：间期 DNA 复制，前期染色体出现，中期排在赤道板，后期姐妹染色单体分开，末期一分为二。旁边的曲线同步画出一个细胞中染色体、染色单体和核 DNA 的数目。可以切换动物细胞和高等植物细胞，对比纺锤体的来源和细胞质的分裂方式。"
      />
      <Band className="pt-0">
        <FenlieSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="细胞的生命历程" sub="增殖让细胞数目增多，分化让细胞种类增多；衰老和凋亡是正常的生命现象。" />
        <ConceptCards
          items={[
            {
              title: "细胞周期",
              body: (
                <>
                  <p>连续分裂的细胞，从一次分裂完成时开始，到下一次分裂完成时为止。</p>
                  <p>分裂间期占细胞周期的大部分时间（约 90%~95%），完成 DNA 复制和有关蛋白质的合成，细胞适度生长。</p>
                </>
              ),
            },
            {
              title: "分裂期四个时期",
              body: (
                <>
                  <p>前期：染色质缩短变粗成染色体，核膜、核仁消失，出现纺锤体。</p>
                  <p>中期：着丝粒排在赤道板上，形态稳定、数目清晰，最便于观察。</p>
                  <p>后期：着丝粒分裂，染色体数目加倍，移向两极。</p>
                  <p>末期：染色体变回染色质，核膜、核仁重新出现，纺锤体消失。</p>
                </>
              ),
            },
            {
              title: "动物与高等植物细胞的区别",
              body: (
                <>
                  <p>前期：动物细胞由中心体（间期已复制）发出星射线形成纺锤体；高等植物细胞由两极发出纺锤丝。</p>
                  <p>末期：动物细胞膜向内凹陷缢裂；植物细胞在赤道板位置出现细胞板，扩展成新的细胞壁。</p>
                  <Fx>有丝分裂前后，子细胞与亲代细胞染色体数目相同</Fx>
                </>
              ),
            },
            {
              title: "分化、衰老与死亡",
              body: (
                <>
                  <p>细胞分化的实质是基因的选择性表达，遗传物质不变。已分化的植物细胞仍具有全能性。</p>
                  <p>细胞凋亡是由基因决定的程序性死亡，对个体有利；细胞坏死是不利因素造成的被动死亡。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“看动画”。" />
        <PredictQuiz
          verifyLabel="看动画"
          items={[
            {
              q: "有丝分裂过程中，一个细胞中的染色体数目在什么时候加倍？",
              options: ["间期", "前期", "中期", "后期"],
              answer: 3,
              explain: "间期复制后，两条姐妹染色单体共用一个着丝粒，仍算一条染色体。后期着丝粒分裂，染色体数才加倍。",
              verify: () => sim.current?.at(mid("后期")),
            },
            {
              q: "一个细胞中的核 DNA 数目在什么时候加倍？",
              options: ["间期", "前期", "后期", "末期"],
              answer: 0,
              explain: "间期（S 期）DNA 复制，核 DNA 从 2n 增加到 4n，一直保持到末期细胞一分为二。曲线在间期是一段斜线，表示复制需要一段时间。",
              verify: () => sim.current?.at(mid("间期 S（DNA 复制）")),
            },
            {
              q: "高等植物细胞的末期和动物细胞的末期最大的不同是？",
              options: ["植物细胞在赤道板位置形成细胞板", "植物细胞的染色体不移向两极", "植物细胞不形成核膜", "植物细胞的核 DNA 不减半"],
              answer: 0,
              explain: "植物细胞有细胞壁，不能缢裂。赤道板位置先出现细胞板，再向四周扩展形成新的细胞壁。动物细胞则是细胞膜从中部向内凹陷，把细胞缢裂成两个。",
              verify: () => sim.current?.at(0.97, "plant"),
            },
            {
              q: "观察洋葱根尖分生区细胞的有丝分裂时，视野中大多数细胞处于？",
              options: ["前期", "中期", "间期", "末期"],
              answer: 2,
              explain: "间期占细胞周期的绝大部分时间，所以随机取样时多数细胞处在间期。也正因为如此，可以用某一时期细胞所占的比例估算这一时期的长短。注意：解离后细胞已死亡，看不到一个细胞连续分裂的过程。",
              verify: () => sim.current?.at(mid("间期 G₁")),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：数目变化与分裂期时长</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.who}的体细胞中有 {p.n2} 条染色体（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>染色体数 = 着丝粒数。</li>
              <li>有染色单体时：核 DNA 数 = 染色单体数 = 2 × 染色体数；没有染色单体时：核 DNA 数 = 染色体数。</li>
              <li>某时期时长 ≈ 细胞周期 × 该时期细胞数 / 观察的细胞总数。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="fenlie" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
