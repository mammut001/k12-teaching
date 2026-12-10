"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ChoicePractice } from "../_kit";
import { ChengzaiSim, type CzHandle } from "./sim";

/** Proven reserves R, yearly use c, a k-fold rise of use, and new discoveries a per year. */
type Ex = { name: string; R: number; c: number; k: number; a: number; unit: string };
const EX: Ex[] = [
  { name: "某国的煤炭", R: 200, c: 4, k: 1.5, a: 1, unit: "亿 t" },
  { name: "某地区的铁矿", R: 90, c: 3, k: 2, a: 0.5, unit: "亿 t" },
  { name: "某国的天然气", R: 450, c: 15, k: 1.2, a: 5, unit: "亿 m³" },
  { name: "某矿区的铜矿", R: 60, c: 1.2, k: 2.5, a: 0.4, unit: "万 t" },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "s",
    label: () => "按现在的开采速度，还能开采多少年（静态储采比）",
    unit: "年",
    answer: (e) => e.R / e.c,
    hints: () => ["储采比 = 剩余探明储量 ÷ 年开采量。"],
    solution: (e) => `${e.R} ÷ ${e.c} = ${fm(e.R / e.c)} 年。`,
  },
  {
    key: "k",
    label: (e) => `如果年开采量增加到现在的 ${e.k} 倍，还能开采多少年`,
    unit: "年",
    answer: (e) => e.R / (e.k * e.c),
    hints: (e) => [`新的年开采量 = ${e.c} × ${e.k}。`],
    solution: (e) => `${e.R} ÷ ${fm(e.k * e.c)} ≈ ${fm(e.R / (e.k * e.c))} 年。`,
    diagnose: (x, e) => (near(x, (e.R / e.c) * e.k) ? "开采得更快，年限应该缩短。" : null),
  },
  {
    key: "a",
    label: (e) => `如果年开采量保持不变，每年又能新探明 ${e.a} ${e.unit}，还能开采多少年`,
    unit: "年",
    answer: (e) => e.R / (e.c - e.a),
    hints: (e) => ["每年净减少的储量 = 开采量 − 新探明量。", `${e.c} − ${e.a}。`],
    solution: (e) => `${e.R} ÷ (${e.c} − ${e.a}) ≈ ${fm(e.R / (e.c - e.a))} 年。`,
    diagnose: (x, e) => (near(x, e.R / (e.c + e.a)) ? "新探明的储量会增加剩余储量，应该从开采量中减去。" : null),
  },
];

export default function ChengzaiLesson() {
  const sim = React.useRef<CzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="自然环境与人类社会：自然资源与资源环境承载力"
        where={
          <>
            人教版 选择性必修 3 · 第一章 自然环境与人类社会
            <br />
            自然资源及其利用 · 自然环境与人类活动 · 资源环境承载力
          </>
        }
        lede="煤、石油用一点少一点，鱼和森林却能再生——但再生也有上限。拖动消费增长率，看一种矿产会提前多少年用完；再拖动捕捞量，找出鱼群“能捕而不会捕光”的那条线。"
      />
      <Band className="pt-0">
        <ChengzaiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "自然资源的类型",
              body: (
                <>
                  <p>可再生资源：在较短时间内可以更新、再生或循环使用的资源，如土地、水、生物、太阳能、风能。</p>
                  <p>非可再生资源：形成需要漫长地质年代，短期内无法再生的资源，如矿产、化石燃料。</p>
                </>
              ),
            },
            {
              title: "自然资源的特征",
              body: (
                <>
                  <p>有限性（数量和再生能力都有限）、区域性（分布不均）、整体性（各种资源相互联系）、多用性（一种资源可以有多种用途）。</p>
                  <Fx>静态储采比 = 剩余探明储量 ÷ 年开采量</Fx>
                </>
              ),
            },
            {
              title: "自然资源与人类活动",
              body: (
                <>
                  <p>自然资源的数量、质量和组合影响人类活动的类型和地区经济的发展方向；人类利用资源的方式也在改变自然环境。</p>
                  <p>随着科技进步，资源的利用范围不断扩大（如页岩气、可燃冰），利用效率不断提高。</p>
                </>
              ),
            },
            {
              title: "资源环境承载力",
              body: (
                <>
                  <p>一定时期、一定区域内，在维持资源环境系统不受破坏的前提下，所能承载的人口和经济活动的规模。</p>
                  <p>它是有限的、相对的、可变的：资源丰富程度、科技水平、消费水平、对外开放程度都会影响它。超过承载力会造成资源枯竭和环境恶化。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看" sub="先选一个答案，再按“在模拟里看”。" />
        <PredictQuiz
          verifyLabel="在模拟里看"
          items={[
            {
              q: "一种矿产按现在的速度还能开采 50 年。如果消费量每年增长 3%，实际能用多少年？",
              options: ["明显少于 50 年", "正好 50 年", "多于 50 年", "永远用不完"],
              answer: 0,
              explain: "消费量逐年增加，每年消耗的越来越多，储量会提前耗尽，大约 30 多年就用完了。",
              verify: () => sim.current?.go({ mode: "non", g: 0.03, a: 0 }),
            },
            {
              q: "鱼群每年最多能自然增加 10，如果每年捕 12，结果会怎样？",
              options: ["鱼群慢慢减少，最终崩溃", "鱼群保持稳定", "鱼群会增加", "没有影响"],
              answer: 0,
              explain: "捕捞量超过了再生能力，每年都“透支”，鱼群越来越少，繁殖能力也越来越弱，最终崩溃。",
              verify: () => sim.current?.go({ mode: "fish", H: 12 }),
            },
            {
              q: "鱼群数量为环境最大容纳量的一半左右时，它的增长",
              options: ["最快", "最慢", "为零", "为负"],
              answer: 0,
              explain: "数量太少时繁殖个体少，数量接近上限时空间和食物不足；数量在一半左右时增长最快，此时可以获得最大的持续捕捞量。",
              verify: () => sim.current?.go({ mode: "fish", H: 10 }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">判断题练习</h2>}
          sub="选错了会告诉你错在哪，可以再选；也可以先看提示。"
          items={[
            {
              q: "下列属于非可再生资源的是",
              options: ["石油", "森林", "淡水", "太阳能"],
              answer: 0,
              why: "石油是古代生物遗体经过漫长地质年代形成的，短期内无法再生。",
            },
            {
              q: "“一水多用”（灌溉、发电、航运、养殖）体现了自然资源的",
              options: ["多用性", "有限性", "区域性", "不可再生性"],
              answer: 0,
              why: "同一种资源可以有多种用途，叫多用性。开发时要统筹兼顾，避免顾此失彼。",
            },
            {
              q: "我国煤炭资源主要分布在北方，体现了自然资源的",
              options: ["区域性", "多用性", "整体性", "可再生性"],
              answer: 0,
              why: "自然资源在空间上分布不均，叫区域性，这也是资源跨区域调配的原因。",
            },
            {
              q: "下列措施中，能提高资源环境承载力的是",
              options: ["发展科技、提高资源利用效率", "提高人均消费水平", "过度开采资源", "限制对外交流"],
              answer: 0,
              why: "科技进步可以开发新资源、提高利用效率，扩大承载力。消费水平提高会降低承载力。",
            },
            {
              q: "实行伏季休渔、划定禁渔区的主要目的是",
              options: ["让鱼类有时间繁殖生长，实现可持续利用", "提高当年的捕捞量", "保护渔船", "减少海水污染"],
              answer: 0,
              why: "可再生资源的利用不能超过它的再生能力。休渔让鱼类在繁殖期免受捕捞，保证资源再生。",
              show: () => sim.current?.go({ mode: "fish", H: 6 }),
            },
            {
              q: "延长非可再生资源使用年限，最有效的组合是",
              options: ["节约使用、循环利用、勘探新储量、开发替代资源", "加快开采", "提高消费", "只依靠进口"],
              answer: 0,
              why: "减少消耗、回收再利用、增加探明储量和寻找替代品，都能延长使用年限。",
              show: () => sim.current?.go({ mode: "non", g: 0, a: 1 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：资源还能用多少年</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}剩余探明储量约 {e.R} {e.unit}，目前每年开采 {e.c} {e.unit}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>储采比是一个“快照”：开采速度、新发现、技术进步都会改变它。</li>
              <li>储采比不是“资源会在那一年突然用完”，而是提醒我们要提前准备替代。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="chengzai" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
