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
import { ChengzhenSim, type CzHandle } from "./sim";

/** Bid-rent lines R = a − b·d for commerce (c), housing (r) and industry (i). */
type Ex = { name: string; ac: number; bc: number; ar: number; br: number; ai: number; bi: number };
const EX: Ex[] = [
  { name: "某城市", ac: 100, bc: 25, ar: 60, br: 10, ai: 40, bi: 5 },
  { name: "某省会城市", ac: 120, bc: 30, ar: 70, br: 10, ai: 45, bi: 5 },
  { name: "某中等城市", ac: 90, bc: 20, ar: 60, br: 10, ai: 36, bi: 4 },
  { name: "某大城市", ac: 150, bc: 40, ar: 80, br: 15, ai: 50, bi: 6 },
];
const d1 = (e: Ex) => (e.ac - e.ar) / (e.bc - e.br);
const d2 = (e: Ex) => (e.ar - e.ai) / (e.br - e.bi);
const ring = (e: Ex) => Math.PI * (d2(e) ** 2 - d1(e) ** 2);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "d1",
    label: () => "商业区与住宅区的分界离市中心多远",
    unit: "km",
    answer: d1,
    hints: (e) => ["分界处两种用途愿意付的地租相等。", `${e.ac} − ${e.bc}d = ${e.ar} − ${e.br}d。`],
    solution: (e) => `d = (${e.ac} − ${e.ar}) ÷ (${e.bc} − ${e.br}) ≈ ${fm(d1(e))} km。`,
    diagnose: (x, e) => (near(x, (e.ac + e.ar) / (e.bc + e.br)) ? "移项时符号错了：两边的 a 相减，b 也相减。" : null),
  },
  {
    key: "d2",
    label: () => "住宅区与工业区的分界离市中心多远",
    unit: "km",
    answer: d2,
    hints: (e) => [`${e.ar} − ${e.br}d = ${e.ai} − ${e.bi}d。`],
    solution: (e) => `d = (${e.ar} − ${e.ai}) ÷ (${e.br} − ${e.bi}) ≈ ${fm(d2(e))} km。`,
  },
  {
    key: "a",
    label: () => "住宅区（一个圆环）的面积",
    unit: "km²",
    answer: ring,
    hints: () => ["圆环面积 = 外圆面积 − 内圆面积。", "π × (外半径² − 内半径²)。"],
    solution: (e) => `π × (${fm(d2(e))}² − ${fm(d1(e))}²) ≈ ${fm(ring(e))} km²。`,
    diagnose: (x, e) => (near(x, Math.PI * (d2(e) - d1(e)) ** 2) ? "要先平方再相减，不是半径相减后再平方。" : null),
  },
];

export default function ChengzhenLesson() {
  const sim = React.useRef<CzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="乡村和城镇：城市功能区与城镇化"
        where={
          <>
            人教版 必修第二册 · 第二章 乡村和城镇
            <br />
            乡村和城镇空间结构 · 城镇化 · 地域文化与城乡景观
          </>
        }
        lede="同一块地，商场、住宅、工厂都想要，谁出得起价就归谁。用地租曲线看城市为什么会形成“中心商业区—住宅区—工业区”的圈层，交通改善后城市怎样向外扩展；再看城镇化为什么呈“S”形发展。"
      />
      <Band className="pt-0">
        <ChengzhenSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "城乡土地利用和功能区",
              body: (
                <>
                  <p>城市主要功能区有住宅区、商业区、工业区等。住宅区面积最大；商业区多在市中心、交通干线两侧，形成中心商务区（CBD）；工业区多在城市外缘、交通干线附近，并位于下风向和河流下游。</p>
                  <p>乡村的土地利用以农业用地为主，聚落规模小。</p>
                </>
              ),
            },
            {
              title: "影响城乡空间结构的因素",
              body: (
                <>
                  <p>经济因素（地租）是主要因素：距市中心越近、交通越便利，地租越高。此外还有历史、社会（收入、知名度）、政策等因素。</p>
                  <Fx>两种用途的分界：a₁ − b₁d = a₂ − b₂d</Fx>
                </>
              ),
            },
            {
              title: "城镇化",
              body: (
                <>
                  <p>城镇化是人口向城镇集聚、城镇规模扩大以及由此引起的一系列经济社会变化的过程。标志是城镇人口占总人口比重（城镇化率）的提高。</p>
                  <p>进程呈“S”形：初期缓慢，中期加速，后期放缓；后期可能出现逆城镇化。</p>
                </>
              ),
            },
            {
              title: "城镇化的问题和地域文化",
              body: (
                <>
                  <p>过快的城镇化可能带来交通拥堵、住房紧张、环境污染等问题，需要合理规划、发展公共交通、建设卫星城、推进新型城镇化。</p>
                  <p>地域文化体现在城乡景观上：如江南水乡的粉墙黛瓦、北京的四合院、黄土高原的窑洞。</p>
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
              q: "市中心的土地通常被商业占据，主要因为商业",
              options: ["需要的面积最大", "付租能力最强，最看重通达度", "污染小", "需要安静的环境"],
              answer: 1,
              explain: "商业靠顾客多、通达度高赚钱，愿意在市中心付最高的地租；但离开市中心后它的收益下降最快，所以只占中心一小块。",
              verify: () => sim.current?.go({ mode: "rent", f: 0 }),
            },
            {
              q: "城市修建了地铁和快速路，交通大大改善，城市用地会",
              options: ["收缩", "向外扩展", "不变", "全部变成商业区"],
              answer: 1,
              explain: "通达度提高后，远处的土地也更有价值，地租曲线变平缓，各功能区的边界向外推移，城市扩大。",
              verify: () => sim.current?.go({ mode: "rent", f: 1 }),
            },
            {
              q: "城镇化率从 30% 增长到 70% 的阶段，城镇化速度",
              options: ["最慢", "最快", "停止", "下降"],
              answer: 1,
              explain: "这是城镇化的中期阶段，工业化带动大量农村人口进入城市，城镇化加速。",
              verify: () => sim.current?.go({ mode: "urban", t: 100 }),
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
              q: "城市中占地面积最大的功能区一般是",
              options: ["住宅区", "商业区", "工业区", "文化区"],
              answer: 0,
              why: "住宅区是城市最基本、占地最广的功能区，一般占城市用地的 40%～60%。",
            },
            {
              q: "某城市盛行西北风，河流自西向东流，布局有大气污染和水污染的工业区，最合理的是城市的",
              options: ["东南方向，河流下游", "西北方向，河流上游", "东北方向，河流上游", "市中心"],
              answer: 0,
              hint: "大气污染工业放在最小风频的上风向或盛行风的下风向，水污染工业放在河流下游。",
              why: "盛行西北风，下风向是东南；河流自西向东流，下游在东。东南方向同时满足两个条件。",
            },
            {
              q: "城市中高级住宅区一般布局在",
              options: ["环境优美、交通便利的城市外缘或上风向", "工业区附近", "火车站旁", "市中心商业区内"],
              answer: 0,
              why: "高级住宅区看重环境质量，多在城市外缘、靠近公园绿地、地势较高、位于上风向的地方；低级住宅区多靠近工业区，方便就业。",
            },
            {
              q: "衡量一个地区城镇化水平最重要的指标是",
              options: ["城镇人口占总人口的比重", "城市面积", "高楼数量", "城市道路长度"],
              answer: 0,
              why: "城镇化率（城镇人口占总人口的比重）是衡量城镇化水平的主要指标。",
              show: () => sim.current?.go({ mode: "urban", t: 140 }),
            },
            {
              q: "一些发达国家城市中心区人口外迁、乡村人口增加，这种现象叫",
              options: ["逆城镇化", "城镇化加速", "郊区化以前的现象", "人口老龄化"],
              answer: 0,
              why: "城镇化后期，交通和通信发达，人们为了更好的环境迁往乡村和小城镇，城市中心区人口减少，叫逆城镇化。",
              show: () => sim.current?.go({ mode: "urban", t: 190 }),
            },
            {
              q: "黄土高原传统民居窑洞，主要利用了当地的",
              options: ["黄土层深厚、直立性好", "降水丰富", "森林资源", "石材丰富"],
              answer: 0,
              why: "黄土层深厚、土质紧密、直立性好，便于挖掘；窑洞冬暖夏凉，适应当地温差大、冬季寒冷的气候。这是地域文化与自然环境相适应的例子。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：功能区的边界</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}位于均质平原上。距市中心 d km 处，商业、住宅、工业愿意支付的地租（相对值）分别为 {e.ac} − {e.bc}d、{e.ar} − {e.br}d、{e.ai} − {e.bi}d。每块地给出价最高的用途。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>斜率越大，说明这种用途越依赖市中心的通达度。</li>
              <li>真实城市还受河流、交通干线、历史和政策影响，功能区不会是完美的圆环。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="chengzhen" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
