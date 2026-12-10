"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { NeihuanjingSim, type NhHandle } from "./sim";

/** A route through the body, with the membranes it crosses. */
type Ex = { path: string; parts: string; m: number };
const EX: Ex[] = [
  { path: "肺泡中的 O₂ 进入血液，与红细胞中的血红蛋白结合", parts: "肺泡壁 2 层 + 毛细血管壁 2 层 + 红细胞膜 1 层", m: 5 },
  { path: "红细胞中的 O₂ 进入组织细胞，在线粒体中被利用", parts: "红细胞膜 1 层 + 毛细血管壁 2 层 + 组织细胞膜 1 层 + 线粒体 2 层", m: 6 },
  { path: "肺泡中的 O₂ 进入组织细胞，在线粒体中被利用", parts: "进红细胞前 5 层 + 之后 6 层", m: 11 },
  { path: "小肠肠腔中的葡萄糖被吸收进入血浆", parts: "小肠绒毛上皮细胞 2 层 + 毛细血管壁 2 层", m: 4 },
  { path: "小肠肠腔中的葡萄糖进入肝细胞", parts: "进入血浆 4 层 + 出毛细血管壁 2 层 + 肝细胞膜 1 层", m: 7 },
];
const int = (x: number, w: number) => x === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "m",
    label: () => "穿过几层生物膜",
    unit: "层",
    answer: (p) => p.m,
    check: int,
    hints: () => ["肺泡壁、毛细血管壁、小肠绒毛上皮都只由一层细胞构成，穿过它要进、出这个细胞各一次：2 层膜。", "线粒体是双层膜；红细胞、组织细胞的细胞膜各 1 层。"],
    solution: (p) => (
      <>
        {p.parts} = {p.m} 层。
      </>
    ),
    diagnose: (x, p) => (int(x, p.m / 2) || int(x, Math.ceil(p.m / 2)) ? "单层细胞构成的壁要算 2 层膜：进细胞 1 层，出细胞 1 层。" : null),
  },
  {
    key: "p",
    label: () => "相当于穿过几层磷脂分子",
    unit: "层",
    answer: (p) => 2 * p.m,
    check: int,
    hints: () => ["每层生物膜的基本支架是磷脂双分子层。"],
    solution: (p) => (
      <>
        {p.m} × 2 = {2 * p.m} 层。
      </>
    ),
    diagnose: (x, p) => (int(x, p.m) ? "这是膜的层数；每层膜有 2 层磷脂分子。" : null),
  },
];

export default function NeihuanjingLesson() {
  const sim = React.useRef<NhHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="内环境：血浆、组织液与淋巴液"
        where={
          <>
            人教版 选择性必修 1 · 第一章 人体的内环境与稳态
            <br />第一节 细胞生活的环境 · 第二节 内环境的稳态
          </>
        }
        lede="看一段毛细血管旁的组织：动脉端血浆滤出成为组织液，静脉端大部分回流，少部分进入毛细淋巴管。换成营养不良、过敏、淋巴管堵塞等情况，看组织液为什么会增多，形成组织水肿。"
      />
      <Band className="pt-0">
        <NeihuanjingSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="细胞生活的环境" sub="体内细胞生活在细胞外液中，细胞外液构成内环境；内环境是细胞与外界环境进行物质交换的媒介。" />
        <ConceptCards
          items={[
            {
              title: "内环境的组成",
              body: (
                <>
                  <Fx>血浆 ⇄ 组织液 → 淋巴液 → 血浆</Fx>
                  <p>血浆与组织液、淋巴液的主要区别：血浆中含有较多的蛋白质。</p>
                  <p>血细胞生活在血浆中，淋巴细胞生活在淋巴液和血浆中，绝大多数组织细胞生活在组织液中。</p>
                </>
              ),
            },
            {
              title: "理化性质",
              body: (
                <>
                  <p>渗透压：血浆渗透压主要与无机盐、蛋白质的含量有关，细胞外液渗透压 90% 以上来源于 Na⁺ 和 Cl⁻。</p>
                  <p>酸碱度：正常人血浆 pH 为 7.35~7.45，与 HCO₃⁻、H₂CO₃ 等物质有关。温度一般维持在 37 ℃ 左右。</p>
                </>
              ),
            },
            {
              title: "不属于内环境的",
              body: (
                <>
                  <p>血红蛋白、呼吸酶、DNA 聚合酶等在细胞内；消化液、尿液、泪液等与外界相通，都不属于内环境的成分。</p>
                  <p>细胞呼吸、蛋白质合成发生在细胞内，不发生在内环境中。</p>
                </>
              ),
            },
            {
              title: "稳态",
              body: (
                <>
                  <p>正常机体通过调节作用，使各个器官、系统协调活动，共同维持内环境的相对稳定状态。</p>
                  <Fx>神经—体液—免疫调节网络是机体维持稳态的主要调节机制</Fx>
                  <p>人体维持稳态的调节能力是有一定限度的。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再换一种情况" sub="先选一个答案，再按“看看组织液”。" />
        <PredictQuiz
          verifyLabel="看看组织液"
          items={[
            {
              q: "长期营养不良的人容易出现浮肿，直接原因是？",
              options: ["血浆渗透压降低，组织液回流减少", "血浆渗透压升高", "淋巴液生成减少", "细胞内液增多"],
              answer: 0,
              explain: "蛋白质摄入不足，血浆蛋白减少，血浆渗透压下降，水分更多地留在组织液中。",
              verify: () => sim.current?.set("starve"),
            },
            {
              q: "过敏时局部组织出现红肿，组织液增多的原因是？",
              options: ["毛细血管壁通透性增大，血浆蛋白进入组织液", "血浆蛋白增多", "淋巴管被阻塞", "组织细胞失水"],
              answer: 0,
              explain: "组胺等使毛细血管壁通透性增大，蛋白质漏到组织液中，组织液渗透压升高，吸水增多。",
              verify: () => sim.current?.set("allergy"),
            },
            {
              q: "丝虫寄生阻塞淋巴管，会引起？",
              options: ["组织液减少", "组织液增多，下肢肿胀", "血浆增多", "没有影响"],
              answer: 1,
              explain: "组织液中一部分要经毛细淋巴管回到血液，淋巴管堵塞后这部分无法回流，组织液积累。",
              verify: () => sim.current?.set("lymph"),
            },
            {
              q: "正常情况下，动脉端滤出的组织液，回流到血浆和进入淋巴液的哪部分多？",
              options: ["回流到血浆的多", "进入淋巴液的多", "一样多"],
              answer: 0,
              explain: "大部分组织液在静脉端重新渗回血浆，只有少部分进入毛细淋巴管。三者的量平衡时，组织液的量保持稳定。",
              verify: () => sim.current?.set("normal"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：物质在体内运输穿过的膜</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.path}。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>由一层细胞构成的壁：进、出这个细胞，共 2 层膜。</li>
              <li>1 层生物膜 = 1 层磷脂双分子层 = 2 层磷脂分子。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="neihuanjing" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
