"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { JianshuSim, midOf, type JsHandle } from "./sim";

/**
 * Red–green colour blindness (X^b recessive). m = chance the mother passes on X^b;
 * fb = whether the father is colour-blind (X^bY).
 */
type Ex = { story: React.ReactNode; m: number; fb: boolean; mWhy: string };
const EX: Ex[] = [
  { story: "一位色觉正常的女性，她的父亲是红绿色盲；她与一位色觉正常的男性结婚。", m: 1 / 2, fb: false, mWhy: "她的父亲是 XᵇY，一定传给她 Xᵇ，所以她是 XᴮXᵇ，传出 Xᵇ 的概率为 1/2。" },
  { story: "一位色觉正常的女性，父母色觉都正常，但她的弟弟是红绿色盲；她与一位色觉正常的男性结婚。", m: 1 / 4, fb: false, mWhy: "弟弟的 Xᵇ 来自母亲，母亲是 XᴮXᵇ；这位女性是携带者的概率为 1/2，传出 Xᵇ 的概率为 1/2 × 1/2 = 1/4。" },
  { story: "一位红绿色盲女性与一位色觉正常的男性结婚。", m: 1, fb: false, mWhy: "她是 XᵇXᵇ，一定传出 Xᵇ。" },
  { story: "一位色觉正常的女性，她的父亲是红绿色盲；她与一位红绿色盲男性结婚。", m: 1 / 2, fb: true, mWhy: "她是 XᴮXᵇ，传出 Xᵇ 的概率为 1/2；丈夫是 XᵇY。" },
];
const child = (p: Ex) => 0.5 * p.m + 0.5 * p.m * (p.fb ? 1 : 0);
const sonSick = (p: Ex) => 0.5 * p.m;
const amongSons = (p: Ex) => p.m;
const fr = (x: number) => {
  for (const d of [1, 2, 4, 8, 16]) if (Math.abs(x * d - Math.round(x * d)) < 1e-9) return d === 1 ? String(Math.round(x)) : `${Math.round(x * d)}/${d}`;
  return x.toFixed(3);
};
const ok = (x: number, w: number) => near(x, w, 0.01, 0.002);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "child",
    label: () => "他们生一个孩子，患红绿色盲的概率",
    unit: "",
    answer: child,
    check: ok,
    hints: (p) => [p.mWhy, "孩子是儿子的概率 1/2：儿子的 X 只来自母亲。孩子是女儿的概率 1/2：女儿要患病，父母都要传出 Xᵇ。"],
    solution: (p) => (
      <>
        儿子患病：1/2 × {fr(p.m)}；女儿患病：1/2 × {fr(p.m)} × {p.fb ? 1 : 0}。合计 {fr(child(p))}。
      </>
    ),
    diagnose: (x, p) => (ok(x, amongSons(p)) && !ok(amongSons(p), child(p)) ? "这是“男孩中患病”的概率，题目问的是所有孩子。" : null),
  },
  {
    key: "son",
    label: () => "生一个患红绿色盲男孩的概率",
    unit: "",
    answer: sonSick,
    check: ok,
    hints: () => ["“患病男孩”：既要是男孩，又要患病，两个概率相乘。", "是男孩的概率为 1/2。"],
    solution: (p) => (
      <>
        1/2 × {fr(p.m)} = {fr(sonSick(p))}。
      </>
    ),
    diagnose: (x, p) => (ok(x, amongSons(p)) && !ok(amongSons(p), sonSick(p)) ? "这是“男孩中患病”的概率。“患病男孩”还要乘以生男孩的概率 1/2。" : null),
  },
  {
    key: "among",
    label: () => "所生的男孩中，患红绿色盲的概率",
    unit: "",
    answer: amongSons,
    check: ok,
    hints: () => ["已经知道是男孩，只看他从母亲那里得到哪条 X。", "父亲给儿子的是 Y，和色盲无关。"],
    solution: (p) => <>男孩患病只取决于母亲传出 Xᵇ 的概率：{fr(p.m)}。</>,
    diagnose: (x, p) => (ok(x, sonSick(p)) && !ok(amongSons(p), sonSick(p)) ? "已经确定是男孩，不用再乘 1/2。" : null),
  },
];

export default function JianshuLesson() {
  const sim = React.useRef<JsHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="减数分裂与伴性遗传"
        where={
          <>
            人教版 必修 2 · 第二章 基因和染色体的关系
            <br />第一节 减数分裂和受精作用 · 第二节 基因在染色体上 · 第三节 伴性遗传
          </>
        }
        lede="播放一个带基因标记的精原细胞（或卵原细胞）的减数分裂：同源染色体联会成四分体，减Ⅰ后期同源染色体分离、非同源染色体自由组合，减Ⅱ后期姐妹染色单体分开。换一种排列、打开交叉互换，看最后得到的配子有什么不同。"
      />
      <Band className="pt-0">
        <JianshuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="基因和染色体的关系" sub="基因在染色体上，所以基因的行为和染色体的行为一致：这就是遗传定律的细胞学基础。" />
        <ConceptCards
          items={[
            {
              title: "减数分裂",
              body: (
                <>
                  <p>染色体复制一次，细胞连续分裂两次，结果染色体数目减半。</p>
                  <p>减Ⅰ：联会、四分体，可能发生非姐妹染色单体间的交叉互换；同源染色体分离，非同源染色体自由组合。减Ⅱ：着丝粒分裂，与有丝分裂相似，但细胞中没有同源染色体。</p>
                </>
              ),
            },
            {
              title: "精子与卵细胞",
              body: (
                <>
                  <p>1 个精原细胞 → 4 个精细胞 → 变形为精子。1 个卵原细胞 → 1 个卵细胞 + 3 个极体。</p>
                  <p>初级卵母细胞、次级卵母细胞的细胞质不均等分裂；第一极体均等分裂。</p>
                  <Fx>受精作用：维持前后代体细胞中染色体数目恒定</Fx>
                </>
              ),
            },
            {
              title: "基因在染色体上",
              body: (
                <>
                  <p>萨顿用类比推理提出：基因在染色体上。</p>
                  <p>摩尔根用果蝇杂交实验（假说—演绎法）证明控制白眼的基因在 X 染色体上。一条染色体上有许多基因，基因在染色体上呈线性排列。</p>
                </>
              ),
            },
            {
              title: "伴性遗传",
              body: (
                <>
                  <p>伴 X 隐性（红绿色盲、血友病）：男性患者多于女性；女患者的父亲和儿子一定患病。</p>
                  <p>伴 X 显性（抗维生素 D 佝偻病）：女性患者多于男性；男患者的母亲和女儿一定患病。</p>
                  <p>伴 Y：只在男性中传递。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再拖一拖" sub="先选一个答案，再按“看过程”。" />
        <PredictQuiz
          verifyLabel="看过程"
          items={[
            {
              q: "四分体出现在什么时期？",
              options: ["减Ⅰ前期", "减Ⅰ后期", "减Ⅱ前期", "有丝分裂前期"],
              answer: 0,
              explain: "减Ⅰ前期同源染色体联会，每对含 4 条染色单体，叫一个四分体。有丝分裂中同源染色体不联会，没有四分体。",
              verify: () => sim.current?.at(0.2),
            },
            {
              q: "基因型为 AaBb（两对基因位于两对同源染色体上）的一个精原细胞，不考虑交叉互换，能产生几种精子？",
              options: ["1 种", "2 种", "4 种", "无法确定"],
              answer: 1,
              explain: "一个精原细胞减Ⅰ中期只能有一种排列，产生 4 个精子、两两相同：AB 和 ab，或 Ab 和 aB。整个个体有许多精原细胞，两种排列都有，所以个体能产生 4 种精子。",
              verify: () => sim.current?.at(midOf("形成配子"), { sex: "male", cross: false }),
            },
            {
              q: "如果 A/a 所在的一对同源染色体发生了交叉互换，这一个精原细胞能产生几种精子？",
              options: ["1 种", "2 种", "4 种", "8 种"],
              answer: 2,
              explain: "交叉互换后，同一条染色体的两条姐妹染色单体一条带 A、一条带 a，减Ⅱ后期分开，4 个精细胞各不相同。",
              verify: () => sim.current?.at(midOf("形成配子"), { sex: "male", cross: true }),
            },
            {
              q: "卵细胞形成过程中，哪些细胞的细胞质是不均等分裂的？",
              options: ["只有初级卵母细胞", "初级卵母细胞和次级卵母细胞", "次级卵母细胞和第一极体", "都是均等分裂"],
              answer: 1,
              explain: "初级卵母细胞（减Ⅰ）和次级卵母细胞（减Ⅱ）都不均等分裂，保证卵细胞得到大部分细胞质；第一极体的分裂是均等的。看到“细胞质不均等分裂”的图，就能判断是卵细胞的形成过程。",
              verify: () => sim.current?.at(0.8, { sex: "female" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：红绿色盲的概率</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.story}
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>红绿色盲是伴 X 隐性遗传：男性 XᴮY 正常、XᵇY 患病；女性 XᵇXᵇ 才患病，XᴮXᵇ 是携带者。</li>
              <li>“患病男孩”= 生男孩的概率 × 男孩患病的概率；“男孩中患病”只看男孩。</li>
              <li>可以填分数，如 1/8。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="jianshu" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
