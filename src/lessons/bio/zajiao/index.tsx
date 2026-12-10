"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { cross, fracStr, GENES, ZajiaoSim, type ZjHandle } from "./sim";

/** Two-gene crosses; target = the phenotype asked about in the last part. */
type Ex = { p1: [string, string]; p2: [string, string]; target: string };
const EX: Ex[] = [
  { p1: ["Yy", "Rr"], p2: ["Yy", "rr"], target: "黄色皱粒" },
  { p1: ["Yy", "Rr"], p2: ["yy", "Rr"], target: "黄色皱粒" },
  { p1: ["Yy", "RR"], p2: ["Yy", "Rr"], target: "绿色圆粒" },
  { p1: ["Yy", "Rr"], p2: ["Yy", "Rr"], target: "绿色圆粒" },
  { p1: ["Yy", "Rr"], p2: ["yy", "rr"], target: "绿色皱粒" },
];
const X = (p: Ex) => cross(p.p1, p.p2);
const share = (p: Ex) => {
  const c = X(p);
  return (c.ph.get(p.target) ?? 0) / c.total;
};
/** One gene pair on its own: genotype kinds, phenotype kinds, and the chance (out of 4) of the dominant trait. */
function oneGene(a: string, b: string) {
  const kids = [...a].flatMap((x) => [...b].map((y) => [x, y].sort().join("")));
  const dom = kids.filter((k) => k !== k.toLowerCase()).length;
  return { geno: new Set(kids).size, ph: dom === 0 || dom === 4 ? 1 : 2, dom };
}
const kinds = (p: Ex, gene: number) => oneGene(p.p1[gene], p.p2[gene]);
/** Chance (out of 4) that gene `gene` shows the trait named in the target. */
const part = (p: Ex, gene: number) => {
  const g = kinds(p, gene);
  const want = gene === 0 ? p.target.slice(0, 2) : p.target.slice(2);
  return want === GENES[gene].dom ? g.dom : 4 - g.dom;
};
const isInt = (x: number, w: number) => near(x, w, 0, 0.01);
const both = (p: Ex) => p.p1.join("") === "YyRr" && p.p2.join("") === "YyRr";

const PARTS: PracticePart<Ex>[] = [
  {
    key: "geno",
    label: () => "子代的基因型有几种",
    unit: "种",
    answer: (p) => X(p).geno.size,
    check: isInt,
    hints: () => ["把两对基因拆开，各算一对。", "每对基因的子代基因型种类相乘。"],
    solution: (p) => {
      const a = kinds(p, 0).geno,
        b = kinds(p, 1).geno;
      return (
        <>
          {p.p1[0]} × {p.p2[0]} → {a} 种；{p.p1[1]} × {p.p2[1]} → {b} 种；共 {a} × {b} = {a * b} 种。
        </>
      );
    },
    diagnose: (x, p) => (isInt(x, 9) && !both(p) ? "两个亲本不都是双杂合子，不能直接套 9 种。拆成两对分别算。" : isInt(x, X(p).ph.size) ? "这是表现型的种类数。" : null),
  },
  {
    key: "ph",
    label: () => "子代的表现型有几种",
    unit: "种",
    answer: (p) => X(p).ph.size,
    check: isInt,
    hints: () => ["同样拆开：每对基因各有几种表现型？", "只要含显性基因就表现显性性状。"],
    solution: (p) => {
      const a = kinds(p, 0).ph,
        b = kinds(p, 1).ph;
      return (
        <>
          颜色 {a} 种 × 形状 {b} 种 = {a * b} 种。
        </>
      );
    },
    diagnose: (x, p) => (isInt(x, X(p).geno.size) ? "这是基因型的种类数，表现型要按显隐性合并。" : null),
  },
  {
    key: "share",
    label: (p) => <>子代中{p.target}个体所占的比例（可以填分数）</>,
    unit: "",
    answer: share,
    check: (x, w) => near(x, w, 0.01, 0.002),
    hints: (p) => [<>“{p.target}”拆成颜色和形状两个性状，分别求概率。</>, "两对基因独立遗传，两个概率相乘。"],
    solution: (p) => {
      return (
        <>
          {p.target.slice(0, 2)}：{fracStr(part(p, 0), 4)}；{p.target.slice(2)}：{fracStr(part(p, 1), 4)}；相乘得 {fracStr(X(p).ph.get(p.target) ?? 0, X(p).total)}。
        </>
      );
    },
    diagnose: (x, p) => {
      const nine: Record<string, number> = { 黄色圆粒: 9 / 16, 黄色皱粒: 3 / 16, 绿色圆粒: 3 / 16, 绿色皱粒: 1 / 16 };
      if (!both(p) && near(x, nine[p.target], 0.01, 0.002)) return "这是双杂合子自交的比例，本题亲本不同，要分开算。";
      return null;
    },
  },
];

export default function ZajiaoLesson() {
  const sim = React.useRef<ZjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="杂交棋盘：分离定律与自由组合定律"
        where={
          <>
            人教版 必修 2 · 第一章 遗传因子的发现
            <br />第一节 孟德尔的豌豆杂交实验（一）· 第二节 孟德尔的豌豆杂交实验（二）
          </>
        }
        lede="选两个亲本的基因型，棋盘自动列出配子和后代，算出表现型比例。再按“抓 1 次”做性状分离比的模拟实验：每次从两个亲本各随机取一个配子，看模拟结果怎样慢慢接近 3∶1 或 9∶3∶3∶1。"
      />
      <Band className="pt-0">
        <ZajiaoSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="孟德尔的两大定律" sub="选对材料、先研究一对再研究两对、用统计学分析、用假说—演绎法验证。" />
        <ConceptCards
          items={[
            {
              title: "为什么选豌豆",
              body: (
                <>
                  <p>豌豆自花传粉、闭花受粉，自然状态下一般是纯种；相对性状易于区分。</p>
                  <p>人工异花传粉：去雄（花蕾期）→ 套袋 → 人工授粉 → 套袋。</p>
                </>
              ),
            },
            {
              title: "分离定律",
              body: (
                <>
                  <p>在生物的体细胞中，控制同一性状的遗传因子成对存在；形成配子时，成对的遗传因子发生分离，分别进入不同的配子。</p>
                  <Fx>Aa × Aa → AA : Aa : aa = 1 : 2 : 1，显 : 隐 = 3 : 1</Fx>
                </>
              ),
            },
            {
              title: "自由组合定律",
              body: (
                <>
                  <p>控制不同性状的遗传因子的分离和组合互不干扰；形成配子时，决定同一性状的成对遗传因子彼此分离，决定不同性状的遗传因子自由组合。</p>
                  <Fx>YyRr 自交：9 : 3 : 3 : 1；测交：1 : 1 : 1 : 1</Fx>
                </>
              ),
            },
            {
              title: "假说—演绎法",
              body: (
                <>
                  <p>观察现象、提出问题 → 提出假说 → 演绎推理（设计测交并预测结果）→ 实验验证 → 得出结论。</p>
                  <p>测交后代的比例反映 F₁ 产生的配子种类和比例。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再排一排" sub="先选一个答案，再按“排棋盘看”。" />
        <PredictQuiz
          verifyLabel="排棋盘看"
          items={[
            {
              q: "YyRr 自交，后代中黄色皱粒占多少？",
              options: ["1/16", "3/16", "9/16", "1/4"],
              answer: 1,
              explain: "黄色占 3/4，皱粒占 1/4，相乘得 3/16。棋盘里黄色皱粒有 YYrr 1 格、Yyrr 2 格，共 3 格。",
              verify: () => sim.current?.set({ p1: ["Yy", "Rr"], p2: ["Yy", "Rr"] }),
            },
            {
              q: "YyRr 自交，后代黄色圆粒中能稳定遗传的个体占多少？",
              options: ["1/16", "1/9", "1/3", "4/9"],
              answer: 1,
              explain: "黄色圆粒共 9 格，其中只有 YYRR 1 格是纯合子，占 1/9。注意分母是“黄色圆粒”，不是全部后代。",
              verify: () => sim.current?.set({ p1: ["Yy", "Rr"], p2: ["Yy", "Rr"] }),
            },
            {
              q: "YyRr 与 yyrr 测交，后代表现型比例是？",
              options: ["9 : 3 : 3 : 1", "3 : 1", "1 : 1 : 1 : 1", "1 : 1"],
              answer: 2,
              explain: "yyrr 只产生 yr 一种配子，后代的表现型完全由 F₁ 的配子决定：YR、Yr、yR、yr 各占 1/4。",
              verify: () => sim.current?.set({ p1: ["Yy", "Rr"], p2: ["yy", "rr"] }),
            },
            {
              q: "性状分离比的模拟实验中，下列做法正确的是？",
              options: ["每个小桶内两种小球数量相等，两个小桶的小球总数可以不同", "两个小桶的小球总数必须相等", "抓出的小球不必放回", "抓 10 次一定得到 3 : 1"],
              answer: 0,
              explain: "两个小桶代表雌、雄生殖器官，小球代表配子。每个桶内 D 和 d 必须 1 : 1；雄配子一般远多于雌配子，所以两桶总数可以不同。每次抓后要放回，保证概率不变；次数少时比例会有偏差。按下按钮会抓 100 次。",
              verify: () => sim.current?.set({ p1: ["Yy"], p2: ["Yy"], draw: 100 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：拆分法算两对基因</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：豌豆两对基因独立遗传。亲本 {p.p1.join("")} × {p.p2.join("")}。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>拆分法：每对基因单独按分离定律算，再把种类数、概率相乘。</li>
              <li>Aa × Aa：3 种基因型、2 种表现型；Aa × aa：2 种、2 种；AA × 任意：表现型只有 1 种。</li>
              <li>比例可以填分数，如 3/8。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="zajiao" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
