"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { CENTER, ScopeSim, type ScopeHandle } from "./sim";

/** Low power eye×obj, high power eye×obj, n cells seen at low power. */
type Ex = { e1: number; o1: number; e2: number; o2: number; n: number };
const EX: Ex[] = [
  { e1: 10, o1: 10, e2: 10, o2: 40, n: 64 },
  { e1: 5, o1: 10, e2: 5, o2: 40, n: 96 },
  { e1: 10, o1: 10, e2: 5, o2: 40, n: 48 },
  { e1: 16, o1: 10, e2: 16, o2: 40, n: 80 },
];
const M1 = (p: Ex) => p.e1 * p.o1;
const M2 = (p: Ex) => p.e2 * p.o2;
const k = (p: Ex) => M2(p) / M1(p);
const int = (x: number, w: number) => x === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "M",
    label: () => "高倍镜下的放大倍数",
    unit: "倍",
    answer: M2,
    check: int,
    hints: () => ["放大倍数 = 目镜倍数 × 物镜倍数。", "看高倍镜那一组镜头。"],
    solution: (p) => <>{p.e2} × {p.o2} = {M2(p)} 倍，是低倍镜的 {k(p)} 倍。</>,
  },
  {
    key: "row",
    label: (p) => <>若低倍镜下视野直径上排着一行 {p.n} 个细胞，换高倍镜后这一行能看到几个</>,
    unit: "个",
    answer: (p) => p.n / k(p),
    check: int,
    hints: (p) => ["放大倍数指的是物像长度（或宽度）放大的倍数。", <>长度放大到原来的 {k(p)} 倍，视野直径上能容纳的细胞就是原来的 1/{k(p)}。</>],
    solution: (p) => <>{p.n} ÷ {k(p)} = {p.n / k(p)} 个。</>,
    diagnose: (x, p) => (x === p.n / k(p) ** 2 ? "这是细胞充满整个视野时的算法。一行细胞只看长度，除以倍数本身。" : null),
  },
  {
    key: "full",
    label: (p) => <>若低倍镜下视野中均匀充满 {p.n} 个细胞，换高倍镜后视野中约有几个</>,
    unit: "个",
    answer: (p) => p.n / k(p) ** 2,
    check: int,
    hints: (p) => ["视野是一个圆面，看的是面积。", <>长度放大 {k(p)} 倍，面积放大 {k(p)}² = {k(p) ** 2} 倍。</>],
    solution: (p) => <>{p.n} ÷ {k(p)}² = {p.n} ÷ {k(p) ** 2} = {p.n / k(p) ** 2} 个。</>,
    diagnose: (x, p) => (x === p.n / k(p) ? "充满视野时看的是面积，要除以倍数的平方。" : null),
  },
];

export default function XianweijingLesson() {
  const sim = React.useRef<ScopeHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="用显微镜观察细胞"
        where={
          <>
            人教版 必修 1 · 第一章 走近细胞
            <br />第一节 细胞是生命活动的基本单位 · 第二节 细胞的多样性和统一性
          </>
        }
        lede="换目镜、转物镜、移装片、调亮度、调焦。把视野左上方的目标细胞移到中央，再换高倍镜看清楚：哪一步做错，视野里马上就能看出来。"
      />
      <Band className="pt-0">
        <ScopeSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章的四件事" sub="显微镜是工具，真正要记的是细胞学说、生命系统和两类细胞。" />
        <ConceptCards
          items={[
            {
              title: "细胞学说",
              body: (
                <>
                  <p>施莱登和施旺建立：动植物都由细胞发育而来，并由细胞和细胞产物构成；细胞是相对独立的单位。</p>
                  <p>魏尔肖补充：新细胞是由老细胞分裂产生的。细胞学说揭示了动物和植物的统一性。</p>
                </>
              ),
            },
            {
              title: "生命系统的结构层次",
              body: (
                <>
                  <Fx>细胞 → 组织 → 器官 → 系统 → 个体 → 种群 → 群落 → 生态系统 → 生物圈</Fx>
                  <p>细胞是最基本的层次。植物没有“系统”；单细胞生物一个细胞就是一个个体。病毒没有细胞结构，不属于生命系统。</p>
                </>
              ),
            },
            {
              title: "原核细胞与真核细胞",
              body: (
                <>
                  <p>根本区别：有没有以核膜为界限的细胞核。原核细胞只有核糖体一种细胞器，DNA 在拟核中，不形成染色体。</p>
                  <p>蓝细菌没有叶绿体，但含藻蓝素和叶绿素，能进行光合作用。</p>
                </>
              ),
            },
            {
              title: "高倍镜的使用",
              body: (
                <>
                  <p>低倍镜下找到物像，移到视野中央 → 转动转换器换高倍物镜 → 调大光圈或换凹面镜 → 只调细准焦螺旋。</p>
                  <p>物像偏哪儿，装片就往哪儿移（成倒像）。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再在显微镜里试" sub="先选一个答案，再按“在显微镜里试”。" />
        <PredictQuiz
          verifyLabel="在显微镜里试"
          items={[
            {
              q: "目标细胞在视野的左上方。要把它移到视野中央，装片应向哪个方向移动？",
              options: ["左上方", "右下方", "左下方", "右上方"],
              answer: 0,
              explain: "显微镜成倒像，装片移动的方向和物像移动的方向相反。物像在左上方，要让它往右下方走，装片就向左上方移。口诀：偏哪移哪。",
              verify: () => sim.current?.set({}),
            },
            {
              q: "目标细胞已在视野中央。把 10× 物镜换成 40× 物镜，视野会怎样变化？",
              options: ["变大、变亮", "变小、变暗", "变小、变亮", "变大、变暗"],
              answer: 1,
              explain: "放大倍数变大，看到的实际范围变小，进入的光也变少，所以视野变小、变暗，细胞变大、数目变少。可以调大光圈或换凹面镜。",
              verify: () => sim.current?.set({ ...CENTER, obj: 40, focused: false }),
            },
            {
              q: "换上高倍物镜后物像不清楚，应该调节哪个结构？",
              options: ["粗准焦螺旋", "细准焦螺旋", "反光镜", "光圈"],
              answer: 1,
              explain: "高倍物镜离装片很近，只能用细准焦螺旋微调；调粗准焦螺旋可能压碎装片。反光镜和光圈调的是亮度，不是清晰度。",
              verify: () => sim.current?.set({ ...CENTER, obj: 40, focused: false }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：换高倍镜后能看到几个细胞</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：低倍镜的组合是目镜 {p.e1}×、物镜 {p.o1}×，高倍镜的组合是目镜 {p.e2}×、物镜 {p.o2}×。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>放大倍数指物像长度或宽度放大的倍数，不是面积。</li>
              <li>一行细胞：除以倍数比 k；充满视野：除以 k²。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="xianweijing" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
