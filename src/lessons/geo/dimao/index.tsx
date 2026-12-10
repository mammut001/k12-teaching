"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";

import { ChoicePractice } from "../_kit";
import { DimaoSim, type DmHandle } from "./sim";

/** A cliff where n contour lines merge; the highest of them is A m; contour interval d m. */
type Ex = { n: number; d: number; A: number };
const EX: Ex[] = [
  { n: 4, d: 50, A: 600 },
  { n: 5, d: 100, A: 1200 },
  { n: 3, d: 200, A: 1800 },
  { n: 6, d: 20, A: 380 },
];
const low = (e: Ex) => e.A - (e.n - 1) * e.d;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lo",
    label: () => "重合的等高线中，最低一条的海拔",
    unit: "m",
    answer: low,
    check: (a, w) => Math.abs(a - w) < 0.5,
    hints: (e) => [`${e.n} 条等高线，相邻两条差 ${e.d} m。`, `最高与最低之间隔了 ${e.n - 1} 个等高距。`],
    solution: (e) => `${e.A} − (${e.n} − 1) × ${e.d} = ${low(e)} m。`,
    diagnose: (x, e) => (Math.abs(x - (e.A - e.n * e.d)) < 0.5 ? `${e.n} 条线之间只有 ${e.n - 1} 个间隔。` : null),
  },
  {
    key: "min",
    label: () => "陡崖的相对高度至少是",
    unit: "m",
    answer: (e) => (e.n - 1) * e.d,
    check: (a, w) => Math.abs(a - w) < 0.5,
    hints: (e) => [`崖顶海拔 ≥ ${e.A} m，崖底海拔 ≤ ${low(e)} m。`, "相对高度 = 崖顶海拔 − 崖底海拔，取两者最接近的情况。"],
    solution: (e) => `至少 ${e.A} − ${low(e)} = ${(e.n - 1) * e.d} m，即 (n − 1)d。`,
  },
  {
    key: "max",
    label: () => "陡崖的相对高度一定小于",
    unit: "m",
    answer: (e) => (e.n + 1) * e.d,
    check: (a, w) => Math.abs(a - w) < 0.5,
    hints: (e) => [`崖顶在 ${e.A} m 与 ${e.A + e.d} m 之间（取不到 ${e.A + e.d}）。`, `崖底在 ${low(e) - e.d} m 与 ${low(e)} m 之间（取不到 ${low(e) - e.d}）。`, "两个极端相减。"],
    solution: (e) => `小于 (${e.A} + ${e.d}) − (${low(e)} − ${e.d}) = ${(e.n + 1) * e.d} m，即 (n + 1)d。`,
    diagnose: (x, e) => (near(x, e.n * e.d) ? "崖顶可以比最高那条线高出不到一个等高距，崖底也可以比最低那条线低不到一个等高距，要两头都算上。" : null),
  },
];

export default function DimaoLesson() {
  const sim = React.useRef<DmHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地貌：等高线地形图与常见地貌"
        where={
          <>
            人教版 必修第一册 · 第四章 地貌
            <br />
            常见地貌类型 · 地貌的观察
          </>
        }
        lede="等高线地形图是读懂地貌的工具。拖动剖面线，看平面上一圈圈的线怎样变成起伏的剖面，认出山峰、鞍部、山脊、山谷；再看石灰岩怎样被流水溶出溶洞、长出石钟乳，风怎样把沙子堆成新月形沙丘。"
      />
      <Band className="pt-0">
        <DimaoSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "喀斯特地貌",
              body: (
                <>
                  <p>可溶性岩石（主要是石灰岩）受含二氧化碳的流水溶蚀而成。地表有溶沟、石芽、峰丛、峰林、孤峰、天坑；地下有溶洞、地下河，以及溶洞中的石钟乳、石笋、石柱。</p>
                  <p>我国主要分布在云南、贵州、广西等地。</p>
                </>
              ),
            },
            {
              title: "河流、风沙和海岸地貌",
              body: (
                <>
                  <p>河流地貌：峡谷、冲积扇、河漫滩、三角洲。</p>
                  <p>风沙地貌：风蚀蘑菇、雅丹（风力侵蚀）；新月形沙丘、沙垄（风力堆积）。</p>
                  <p>海岸地貌：海蚀崖、海蚀柱、海蚀拱桥（海浪侵蚀）；沙滩、沙坝（海浪堆积）。</p>
                </>
              ),
            },
            {
              title: "读等高线地形图",
              body: (
                <>
                  <p>同一条等高线上各点海拔相等；等高线越密，坡越陡。闭合且中间高为山峰（中间低为洼地）；两山峰之间为鞍部；等高线向低处凸出为山脊，向高处凸出为山谷；多条等高线重合处为陡崖。</p>
                  <Fx>陡崖相对高度：(n − 1)d ≤ ΔH &lt; (n + 1)d</Fx>
                </>
              ),
            },
            {
              title: "地貌的观察",
              body: (
                <>
                  <p>观察顺序一般是从宏观到微观：先看高山、平原、丘陵等大的地貌类型，再看山峰、山谷、坡度、坡向等细部。</p>
                  <p>野外观察要注意安全，记录位置、高度、形态，并配合地形图和照片。</p>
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
              q: "等高线向海拔高的方向凸出，这里是",
              options: ["山脊", "山谷", "鞍部", "陡崖"],
              answer: 1,
              explain: "等高线向高处凸出，说明谷底两侧高、中间低，是山谷，常有河流发育。向低处凸出的是山脊，是分水岭。",
              verify: () => sim.current?.go({ mode: "contour", sec: 0.82 }),
            },
            {
              q: "刮西北风的沙漠里，新月形沙丘的缓坡在",
              options: ["西北侧", "东南侧", "东北侧", "西南侧"],
              answer: 0,
              explain: "缓坡是迎风坡，面向风吹来的方向（西北）；陡坡是背风坡，在东南侧。沙丘的两个“角”指向东南。",
              verify: () => sim.current?.go({ mode: "dune", wind: "nw" }),
            },
            {
              q: "溶洞里的石钟乳、石笋是怎样形成的？",
              options: ["流水溶蚀", "碳酸钙淀积", "风力堆积", "岩浆冷却"],
              answer: 1,
              explain: "溶有碳酸氢钙的水从洞顶滴下，压力和温度变化使二氧化碳逸出，碳酸钙析出、一点点堆积：向下长成石钟乳，向上长成石笋，连在一起成为石柱。",
              verify: () => sim.current?.go({ mode: "karst", t: 1 }),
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
              q: "在同一幅等高线地形图上，等高线越密集的地方",
              options: ["海拔越高", "坡度越陡", "坡度越缓", "越可能是鞍部"],
              answer: 1,
              why: "等高线密，说明水平距离很短内高度变化大，坡陡。",
              wrong: { 0: "疏密反映坡度，不反映海拔高低。" },
              show: () => sim.current?.go({ mode: "contour", sec: 0.34 }),
            },
            {
              q: "两座山峰之间相对低洼的部位叫",
              options: ["山谷", "鞍部", "盆地", "陡崖"],
              answer: 1,
              why: "鞍部位于两个山顶之间，像马鞍，常是翻越山岭的通道（如山间公路常经过鞍部）。",
              show: () => sim.current?.go({ mode: "contour", sec: 0.4 }),
            },
            {
              q: "选择修建水库的坝址，一般应选在",
              options: ["山谷的口袋形（口小肚大）处", "山脊上", "山顶", "鞍部"],
              answer: 0,
              why: "坝建在山谷中等高线密集的峡谷口处，工程量小；库区在口袋形的开阔谷地，蓄水量大。",
              wrong: { 1: "山脊是分水岭，不能汇集水流。" },
            },
            {
              q: "我国喀斯特地貌分布最集中的地区是",
              options: ["云南、贵州、广西", "新疆、甘肃", "东北平原", "青藏高原"],
              answer: 0,
              why: "这里石灰岩广布，气候湿热、降水多，流水溶蚀作用强，喀斯特地貌发育典型。",
              show: () => sim.current?.go({ mode: "karst", t: 0.8 }),
            },
            {
              q: "雅丹地貌主要由哪种外力作用形成？",
              options: ["风力侵蚀", "风力堆积", "流水堆积", "冰川侵蚀"],
              answer: 0,
              why: "干旱区的河湖沉积物被风长期吹蚀，形成相间排列的土墩和沟槽，就是雅丹，如新疆罗布泊一带。",
              wrong: { 1: "风力堆积形成的是沙丘、沙垄。" },
            },
            {
              q: "海边的海蚀柱、海蚀拱桥是怎样形成的？",
              options: ["海浪侵蚀", "海浪堆积", "风力堆积", "珊瑚生长"],
              answer: 0,
              why: "海浪不断拍打、冲刷岸边岩石，形成海蚀崖、海蚀洞，海蚀洞被打穿成海蚀拱桥，顶部塌落后剩下海蚀柱。",
              wrong: { 1: "海浪堆积形成的是沙滩、沙坝。" },
            },
            {
              q: "野外观察地貌，合理的顺序是",
              options: ["从宏观到微观", "从微观到宏观", "只看最高的山峰", "只拍照，不用记录"],
              answer: 0,
              why: "先识别大的地貌类型（山地、平原、丘陵等），再观察山峰、山谷、坡度、坡向等细节。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：陡崖的相对高度</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某等高线地形图的等高距为 {e.d} m，图上一处陡崖有 {e.n} 条等高线重合，其中数值最大的一条是 {e.A} m。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>崖顶不低于最高那条线，但高出不到一个等高距；崖底不高于最低那条线，但低不到一个等高距。</li>
              <li>所以相对高度 ΔH 满足 (n − 1)d ≤ ΔH &lt; (n + 1)d。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="dimao" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
