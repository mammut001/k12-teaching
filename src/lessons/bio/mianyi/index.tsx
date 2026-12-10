"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { MianyiSim, type MyHandle } from "./sim";

/** Injected antibody: half-life T days, starting level c0, protective level cmin, look at day n. Illustrative numbers. */
type Ex = { T: number; c0: number; n: number; cmin: number };
const EX: Ex[] = [
  { T: 20, c0: 80, n: 40, cmin: 5 },
  { T: 14, c0: 64, n: 28, cmin: 4 },
  { T: 25, c0: 96, n: 50, cmin: 6 },
  { T: 10, c0: 40, n: 30, cmin: 2.5 },
];
const lvl = (p: Ex) => p.c0 * 0.5 ** (p.n / p.T);
const days = (p: Ex) => p.T * Math.log2(p.c0 / p.cmin);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lvl",
    label: (p) => <>注射后第 {p.n} 天，血液中这种抗体的浓度</>,
    unit: "单位",
    answer: lvl,
    check: (x, w) => near(x, w, 0.01, 0.05),
    hints: (p) => [<>{p.n} 天是 {p.n / p.T} 个半衰期。</>, "每过一个半衰期，浓度变为原来的一半。"],
    solution: (p) => (
      <>
        {p.c0} × (1/2)<sup>{p.n / p.T}</sup> = {lvl(p)} 单位。
      </>
    ),
    diagnose: (x, p) => (near(x, p.c0 / (p.n / p.T) / 2, 0.01, 0.05) ? "不是除以半衰期个数，而是每个半衰期减半一次。" : null),
  },
  {
    key: "eighth",
    label: () => "浓度降到最初的 1/8，需要多少天",
    unit: "天",
    answer: (p) => 3 * p.T,
    check: (x, w) => near(x, w, 0, 0.01),
    hints: () => ["1/8 = (1/2)³。"],
    solution: (p) => (
      <>
        3 个半衰期：3 × {p.T} = {3 * p.T} 天。
      </>
    ),
    diagnose: (x, p) => (near(x, 8 * p.T, 0, 0.01) ? "降到 1/8 是减半 3 次，不是 8 次。" : null),
  },
  {
    key: "prot",
    label: (p) => <>浓度不低于 {p.cmin} 单位时有保护作用，能保护多少天</>,
    unit: "天",
    answer: days,
    check: (x, w) => near(x, w, 0.01, 0.1),
    hints: (p) => [<>从 {p.c0} 降到 {p.cmin}，是原来的 1/{p.c0 / p.cmin}。</>, "1/16 = (1/2)⁴，需要几个半衰期？"],
    solution: (p) => (
      <>
        {p.c0} ÷ {p.cmin} = {p.c0 / p.cmin} = 2<sup>{Math.log2(p.c0 / p.cmin)}</sup>，需要 {Math.log2(p.c0 / p.cmin)} 个半衰期：{days(p)} 天。之后就没有保护了，因为被动免疫不产生记忆细胞。
      </>
    ),
  },
];

export default function MianyiLesson() {
  const sim = React.useRef<MyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="初次免疫与二次免疫"
        where={
          <>
            人教版 选择性必修 1 · 第四章 免疫调节
            <br />第一节 免疫系统的组成和功能 · 第二节 特异性免疫 · 第三节 免疫失调 · 第四节 免疫学的应用
          </>
        }
        lede="先接种疫苗、感染病原体，或者直接注射抗体，过一段时间再接触同一种（或另一种）病原体。对比两次的抗体曲线和病原体数量：二次免疫为什么更快、更强，疫苗为什么能预防疾病，注射抗体为什么只能管一阵子。"
      />
      <Band className="pt-0">
        <MianyiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="特异性免疫" sub="体液免疫靠抗体，细胞免疫靠细胞毒性 T 细胞；两者都有记忆细胞，辅助性 T 细胞在两者中都起关键作用。" />
        <ConceptCards
          items={[
            {
              title: "免疫系统的组成和三道防线",
              body: (
                <>
                  <p>免疫器官、免疫细胞（树突状细胞、巨噬细胞、淋巴细胞等）、免疫活性物质（抗体、细胞因子、溶菌酶等）。</p>
                  <p>第一道防线皮肤、黏膜；第二道防线体液中的杀菌物质和吞噬细胞——这两道属于非特异性免疫；第三道防线是特异性免疫。</p>
                </>
              ),
            },
            {
              title: "体液免疫",
              body: (
                <>
                  <p>B 细胞受抗原刺激，加上辅助性 T 细胞表面特定分子变化并与 B 细胞结合、分泌细胞因子，B 细胞增殖分化为浆细胞和记忆 B 细胞。浆细胞分泌抗体。</p>
                  <Fx>浆细胞是唯一能产生抗体的细胞，它不能识别抗原</Fx>
                </>
              ),
            },
            {
              title: "细胞免疫与二次免疫",
              body: (
                <>
                  <p>细胞毒性 T 细胞识别并裂解被病原体感染的靶细胞，病原体暴露后再由抗体结合或被其他细胞吞噬。</p>
                  <p>再次接触同种抗原，记忆细胞迅速增殖分化，二次免疫反应快、强，抗体量大。</p>
                </>
              ),
            },
            {
              title: "免疫失调与应用",
              body: (
                <>
                  <p>过敏反应、自身免疫病（如风湿性心脏病、系统性红斑狼疮）、免疫缺陷病（如艾滋病：HIV 主要攻击辅助性 T 细胞）。</p>
                  <p>疫苗是主动免疫，产生记忆细胞；注射抗体是被动免疫，见效快但维持时间短。器官移植要用免疫抑制剂。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看曲线" sub="先选一个答案，再按“看曲线”。" />
        <PredictQuiz
          verifyLabel="看曲线"
          items={[
            {
              q: "接种疫苗 30 天后感染同种病原体，与第一次相比，抗体的产生？",
              options: ["更慢、更少", "更快、更多", "一样", "不再产生"],
              answer: 1,
              explain: "疫苗刺激机体产生了记忆细胞。再次接触同种抗原时，记忆细胞迅速增殖分化为浆细胞，短时间内产生大量抗体，病原体还没来得及大量增殖就被清除，一般不出现明显症状。",
              verify: () => sim.current?.show({ first: "vaccine", second: "same", day2: 30 }),
            },
            {
              q: "注射抗 X 抗体后第 60 天感染病原体 X，会怎样？",
              options: ["不会患病", "和第一次感染一样，会患病", "症状更轻，因为有记忆细胞"],
              answer: 1,
              explain: "注射的抗体会逐渐被分解，而且被动免疫不产生记忆细胞。60 天后保护已经消失，感染时只能发生初次免疫。把时间改成第 30 天试试：那时剩下的抗体还能提供一些保护。",
              verify: () => sim.current?.show({ first: "serum", second: "same", day2: 60 }),
            },
            {
              q: "接种 X 疫苗后，感染另一种病原体 Y，抗 Y 抗体的产生是？",
              options: ["二次免疫", "初次免疫", "不产生"],
              answer: 1,
              explain: "免疫具有特异性：X 的记忆细胞不能识别 Y。对 Y 来说这是第一次接触，仍然是较慢、较弱的初次免疫。",
              verify: () => sim.current?.show({ first: "vaccine", second: "other", day2: 30 }),
            },
            {
              q: "切除胸腺的个体，接种疫苗后再感染，结果更接近？",
              options: ["正常的二次免疫", "几乎没有抗体，病情严重", "抗体更多"],
              answer: 1,
              explain: "T 细胞在胸腺中成熟。切除胸腺后细胞免疫全部丧失，体液免疫中 B 细胞的活化也缺少辅助性 T 细胞的帮助，绝大部分丧失。",
              verify: () => sim.current?.show({ first: "vaccine", second: "same", day2: 30, thymus: false }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：被动免疫能保护多久</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：给某人注射一种抗体后，血液中抗体浓度为 {p.c0} 单位，半衰期约 {p.T} 天（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>半衰期：浓度降到一半所用的时间。</li>
              <li>注射抗体（如抗毒血清）见效快，适合紧急治疗；接种疫苗见效慢，但能产生记忆细胞，适合预防。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="mianyi" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
