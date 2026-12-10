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
import { capacity, RenkouSim, type RkHandle } from "./sim";

/** Farmland A (万 ha), yield y (t/ha), food need n then n2 (kg per person per year). */
type Ex = { name: string; A: number; y: number; n: number; n2: number };
const EX: Ex[] = [
  { name: "某地区", A: 50, y: 6, n: 400, n2: 500 },
  { name: "某山区县", A: 20, y: 7.5, n: 300, n2: 400 },
  { name: "某平原省", A: 120, y: 5, n: 450, n2: 600 },
  { name: "某海岛", A: 8, y: 9, n: 360, n2: 480 },
];
const food = (e: Ex) => e.A * e.y; // 万 t

const PARTS: PracticePart<Ex>[] = [
  {
    key: "f",
    label: () => "粮食年产量",
    unit: "万 t",
    answer: food,
    hints: (e) => ["产量 = 面积 × 单产。", `${e.A} 万公顷 × ${e.y} 吨/公顷。`],
    solution: (e) => `${e.A} × ${e.y} = ${fm(food(e))} 万 t。`,
  },
  {
    key: "p",
    label: () => "只靠本地粮食，最多能养活多少万人",
    unit: "万人",
    answer: (e) => capacity(e.A, e.y, e.n),
    hints: (e) => ["人数 = 粮食总量 ÷ 每人需求。", `${fm(food(e))} 万 t = ${fm(food(e))} × 10⁷ kg。`, `再除以 ${e.n} kg/人，结果换成“万人”。`],
    solution: (e) => `${fm(food(e))} × 10⁷ ÷ ${e.n} ≈ ${fm(capacity(e.A, e.y, e.n) * 1e4)} 人，即约 ${fm(capacity(e.A, e.y, e.n))} 万人。`,
    diagnose: (x, e) => (near(x, capacity(e.A, e.y, e.n) * 10) || near(x, capacity(e.A, e.y, e.n) / 10) ? "单位差了 10 倍：1 万 t = 10⁷ kg。" : null),
  },
  {
    key: "p2",
    label: (e) => `如果生活水平提高，人均需求增加到 ${e.n2} kg，最多能养活多少万人`,
    unit: "万人",
    answer: (e) => capacity(e.A, e.y, e.n2),
    hints: () => ["粮食总量不变，每人需要更多，能养活的人就少了。"],
    solution: (e) => `${fm(food(e))} × 10⁷ ÷ ${e.n2} ≈ ${fm(capacity(e.A, e.y, e.n2))} 万人。`,
    diagnose: (x, e) => (x > capacity(e.A, e.y, e.n) ? "消费水平提高，人口容量应该变小。" : null),
  },
];

export default function RenkouLesson() {
  const sim = React.useRef<RkHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="人口：增长模式、年龄结构与人口容量"
        where={
          <>
            人教版 必修第二册 · 第一章 人口
            <br />
            人口分布 · 人口迁移 · 人口容量
          </>
        }
        lede="随着社会经济发展，出生率和死亡率先后下降，人口增长模式从原始型走向现代型；年龄金字塔也随之从“底宽顶尖”变成“上下差不多”。最后算一算：一块土地能养活多少人，消费水平和科技水平又怎样改变这个数。"
      />
      <Band className="pt-0">
        <RenkouSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "人口分布",
              body: (
                <>
                  <p>世界人口主要分布在中低纬度的近海平原地区；高纬度寒冷地区、干旱沙漠、高山高原和热带雨林地区人口稀少。</p>
                  <p>影响因素：自然因素（气候、地形、水源）和社会经济因素（生产力水平、交通、历史、政策）。我国人口分布以“黑河—腾冲”一线为界，东南多、西北少。</p>
                </>
              ),
            },
            {
              title: "人口迁移",
              body: (
                <>
                  <p>人口迁移是人口在地区之间的移动，并改变了长期居住地。影响因素有经济（最主要）、政治、社会文化、生态环境等。</p>
                  <p>对迁入地：补充劳动力、促进经济发展，也可能增加资源环境和公共服务压力；对迁出地：缓解人地矛盾、增加收入，也可能造成人才流失、“空心村”。</p>
                </>
              ),
            },
            {
              title: "人口增长模式",
              body: (
                <>
                  <Fx>自然增长率 = 出生率 − 死亡率</Fx>
                  <p>原始型：高出生率、高死亡率、低自然增长率；传统型：高出生率、低死亡率、高自然增长率；现代型：低出生率、低死亡率、低自然增长率。</p>
                </>
              ),
            },
            {
              title: "资源环境承载力与人口合理容量",
              body: (
                <>
                  <p>资源环境承载力是一定时期、一定区域内资源环境能够支撑的最大人口数量。影响因素：资源（最主要）、科技水平、消费水平、对外开放程度。</p>
                  <p>人口合理容量是在保证合理生活水平、不妨碍未来发展的前提下的人口数量，小于最大承载量。</p>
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
              q: "一个国家刚开始现代化时，人口通常会快速增长，主要是因为",
              options: ["出生率先下降", "死亡率先下降，出生率还没降下来", "出生率和死亡率同时下降", "大量人口迁入"],
              answer: 1,
              explain: "医疗卫生条件改善后死亡率很快下降，而生育观念、教育和社会保障的改变需要时间，出生率滞后下降，自然增长率就变得很高。",
              verify: () => sim.current?.go({ mode: "trans", s: 0.45 }),
            },
            {
              q: "现代型人口增长模式的国家，年龄金字塔最可能",
              options: ["底部很宽、顶部很尖", "底部收缩，老年人口比重大", "只有中间宽", "和原始型一样"],
              answer: 1,
              explain: "出生率低，少儿人口比重小，塔底收缩；预期寿命长，老年人口比重大，面临人口老龄化问题。",
              verify: () => sim.current?.go({ mode: "pyr", s: 0.95 }),
            },
            {
              q: "其他条件不变，人均粮食消费量提高，一个地区的人口容量会",
              options: ["变大", "变小", "不变", "先大后小"],
              answer: 1,
              explain: "粮食总量不变，每个人消耗得更多，能供养的人数就变少了。",
              verify: () => sim.current?.go({ mode: "cap", need: 600 }),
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
              q: "影响人口迁移最主要、最常见的因素是",
              options: ["经济因素", "气候因素", "宗教因素", "战争"],
              answer: 0,
              why: "大多数人口迁移是为了获得更好的就业机会和更高的收入，经济因素是最主要的。战争、政策等政治因素也会引起迁移，但不是最常见的。",
            },
            {
              q: "资源环境承载力的大小，首先取决于",
              options: ["资源", "人口数量", "消费水平", "城市化水平"],
              answer: 0,
              why: "资源是承载力的基础；科技水平和对外开放程度可以提高它，消费水平越高则越小。",
              show: () => sim.current?.go({ mode: "cap" }),
            },
            {
              q: "我国人口分布的地理界线“黑河—腾冲”一线，东南半壁的特点是",
              options: ["面积约占四成多，人口占九成以上", "面积和人口各占一半", "面积大、人口少", "以高原山地为主"],
              answer: 0,
              why: "东南半壁平原多、气候湿润、经济发达，以较小的面积集中了绝大部分人口；西北半壁面积大，但以干旱区和高原为主，人口稀少。",
            },
            {
              q: "大量青壮年劳动力外出务工，对农村迁出地可能带来的不利影响是",
              options: ["农村“空心化”，留守老人和儿童增多", "人地矛盾加剧", "劳动力过剩", "农民收入下降"],
              answer: 0,
              why: "青壮年外出，留下老人和儿童，部分耕地撂荒，农村出现“空心化”。务工收入寄回家乡，反而增加了收入。",
              wrong: { 1: "人口迁出会缓解迁出地的人地矛盾。", 3: "外出务工一般会增加家庭收入。" },
            },
            {
              q: "65 岁及以上人口占总人口的比重达到多少，一般认为进入老龄化社会？",
              options: ["7%", "20%", "30%", "50%"],
              answer: 0,
              why: "国际上通常把 65 岁及以上人口占比超过 7%（或 60 岁及以上超过 10%）作为进入老龄化社会的标准。",
              show: () => sim.current?.go({ mode: "pyr", s: 0.7 }),
            },
            {
              q: "下列措施中，能提高一个地区资源环境承载力的是",
              options: ["发展科技、提高资源利用率", "提高人均消费水平", "大量开垦草原", "限制与外地的贸易"],
              answer: 0,
              why: "科技进步可以提高单产和资源利用率，加强对外交流可以从区外获得资源，都能提高承载力。",
              wrong: { 2: "开垦草原会造成土地退化，长远看会降低承载力。", 3: "对外开放程度越高，承载力越大。" },
              show: () => sim.current?.go({ mode: "cap", yld: 9 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：一块土地能养活多少人</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}有耕地 {e.A} 万公顷，粮食单产 {e.y} 吨/公顷，目前人均年粮食需求 {e.n} kg。不考虑区外调入，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>这里只看粮食这一种资源，真实的承载力还要考虑水、能源、生态环境等。</li>
              <li>能养活的最多人数不等于合理的人口容量。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="renkou" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
