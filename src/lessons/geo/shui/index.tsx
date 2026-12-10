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
import { ShuiSim, type SwHandle } from "./sim";

/** Long-term mean annual precipitation P and evaporation E (mm) over a drainage basin of area A (km²). */
type Ex = { name: string; P: number; E: number; A: number };
const EX: Ex[] = [
  { name: "某河流域", P: 800, E: 500, A: 2000 },
  { name: "某南方河流流域", P: 1600, E: 900, A: 5000 },
  { name: "某半干旱区河流流域", P: 400, E: 340, A: 10000 },
  { name: "某山区小流域", P: 1200, E: 700, A: 800 },
];
const R = (e: Ex) => e.P - e.E;
const vol = (e: Ex) => (R(e) * e.A) / 1e5; // 亿 m³

const PARTS: PracticePart<Ex>[] = [
  {
    key: "r",
    label: () => "多年平均径流深度",
    unit: "mm",
    answer: R,
    hints: () => ["多年平均来看，流域里储存的水量基本不变。", "降水的去向只有两条：蒸发回到大气，或者成为径流流走。", "径流 = 降水 − 蒸发。"],
    solution: (e) => `径流深度 = ${e.P} − ${e.E} = ${R(e)} mm。`,
    diagnose: (x, e) => (near(x, e.P + e.E) ? "蒸发是“支出”，要从降水里减去。" : null),
  },
  {
    key: "k",
    label: () => "径流系数（径流量占降水量的比例，用小数表示）",
    unit: "",
    answer: (e) => R(e) / e.P,
    check: (x, w) => near(x, w, 0.02, 0.005) || near(x / 100, w, 0.02, 0.005),
    hints: () => ["径流系数 = 径流深度 ÷ 降水量。", "地面越硬、坡度越大、植被越少，径流系数越大。"],
    solution: (e) => `${R(e)} ÷ ${e.P} ≈ ${fm(R(e) / e.P)}。`,
    diagnose: (x, e) => (near(x, e.E / e.P, 0.02, 0.005) ? "这是蒸发量占降水量的比例。" : null),
  },
  {
    key: "v",
    label: () => "流域多年平均年径流总量",
    unit: "亿 m³",
    answer: vol,
    hints: (e) => ["体积 = 径流深度 × 流域面积，先统一成米和平方米。", `${R(e)} mm = ${R(e) / 1000} m，${e.A} km² = ${e.A}×10⁶ m²。`, "1 亿 m³ = 10⁸ m³。"],
    solution: (e) => `${R(e) / 1000} m × ${e.A}×10⁶ m² = ${fm(vol(e))}×10⁸ m³，即 ${fm(vol(e))} 亿 m³。`,
    diagnose: (x, e) => (near(x, vol(e) * 1000) || near(x, vol(e) / 1000) ? "单位换算差了 1000 倍：mm → m 要除以 1000，km² → m² 要乘以 10⁶。" : near(x, (e.P * e.A) / 1e5) ? "用了降水量。流走的只是径流那一部分。" : null),
  },
];

export default function ShuiLesson() {
  const sim = React.useRef<SwHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地球上的水：水循环与海水的性质"
        where={
          <>
            人教版 必修第一册 · 第三章 地球上的水
            <br />
            水循环 · 海水的性质 · 海水的运动
          </>
        }
        lede="水在海洋、大气、陆地之间不停地转。先看水循环的三种类型和每一个环节；再看一个高考常考的情境：城市把地面硬化以后，同样一场暴雨，河里的洪峰为什么来得更快、更高；最后看表层海水的温度、盐度、密度怎样随纬度变化。"
      />
      <Band className="pt-0">
        <ShuiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "水循环的类型和环节",
              body: (
                <>
                  <p>海陆间循环：蒸发 → 水汽输送 → 降水 → 地表径流、下渗、地下径流 → 回到海洋。陆地内循环和海上内循环只在陆地或海洋与其上空之间进行。</p>
                  <p>人类活动影响最大的环节是地表径流：修建水库、跨流域调水、城市硬化地面等。</p>
                </>
              ),
            },
            {
              title: "水循环的意义",
              body: (
                <>
                  <p>使水资源不断更新、维持全球水量的动态平衡；在各圈层之间输送物质和能量；不断塑造地表形态（流水的侵蚀、搬运、堆积）。</p>
                  <Fx>多年平均：流域降水量 ≈ 蒸发量 + 径流量</Fx>
                </>
              ),
            },
            {
              title: "海水的温度、盐度和密度",
              body: (
                <>
                  <p>表层水温由低纬向高纬递减；海水温度随深度增加而降低，深层水温变化很小。</p>
                  <p>表层盐度从副热带海区向南北两侧降低：影响因素有降水与蒸发、河流淡水注入、洋流、结冰与融冰。</p>
                  <p>密度一般随纬度增加而增大，随深度增加而增大。</p>
                </>
              ),
            },
            {
              title: "海水的运动",
              body: (
                <>
                  <p>波浪：主要由风形成，是海水运动的常见形式。</p>
                  <p>潮汐：在月球和太阳的引力作用下，海水周期性涨落。</p>
                  <p>洋流：海水大规模、比较稳定地沿一定方向流动（选择性必修 1 详细学习）。</p>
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
              q: "内陆湖（内流区）的水主要靠哪种水循环更新？",
              options: ["海陆间循环", "陆地内循环", "海上内循环", "三种都不参与"],
              answer: 1,
              explain: "内流区的河流不流入海洋，水主要在陆地与其上空之间循环，更新慢、补给少，所以多为干旱区。",
              verify: () => sim.current?.go({ mode: "cycle", cycle: "land" }),
            },
            {
              q: "把城市不透水地面从 10% 增加到 80%，同一场暴雨的洪峰会",
              options: ["更低、更晚", "更高、更早", "更高、更晚", "不变"],
              answer: 1,
              explain: "下渗减少、地表径流增加，汇流时间缩短，洪峰流量增大、出现时间提前。",
              verify: () => sim.current?.go({ mode: "city", imp: 80, sponge: false }),
            },
            {
              q: "表层海水盐度最高的地方大约在",
              options: ["赤道", "南北纬 20°～30° 附近", "南北纬 60° 附近", "两极"],
              answer: 1,
              explain: "副热带海区受高气压控制，降水少、蒸发旺盛，盐度最高；赤道附近降水多，盐度反而略低。",
              verify: () => sim.current?.go({ mode: "sea", lat: 23 }),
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
              q: "目前，人类活动对水循环影响最大的环节是",
              options: ["蒸发", "水汽输送", "降水", "地表径流"],
              answer: 3,
              hint: "修水库、调水、硬化地面，改变的是哪一段？",
              why: "修建水库、跨流域调水（如南水北调）、城市硬化地面，主要改变的都是地表径流。人工增雨也能影响降水，但影响范围小得多。",
              wrong: { 2: "人工增雨能影响局部降水，但规模远不如水库和调水工程。" },
            },
            {
              q: "城市大面积硬化地面后，对水循环的影响是",
              options: ["下渗增加，地表径流减少", "下渗减少，地表径流增加", "蒸发增加，降水减少", "地下径流增加"],
              answer: 1,
              why: "不透水地面使雨水难以下渗，地表径流增加，地下径流和地下水补给减少，城市易发生内涝。",
              wrong: { 3: "下渗减少了，补给地下水的水也就少了，地下径流减少。" },
              show: () => sim.current?.go({ mode: "city", imp: 85, sponge: false }),
            },
            {
              q: "“海绵城市”建设（透水铺装、下凹式绿地、雨水花园）的主要作用是",
              options: ["增加下渗，减少地表径流", "增加蒸发，减少降水", "加快地表径流排出", "增加水汽输送"],
              answer: 0,
              hint: "海绵：下雨时吸水，需要时放水。",
              why: "增加下渗和蓄积，削减洪峰、推迟峰现时间，同时补充地下水。",
              wrong: { 2: "加快排水是传统“快排”的思路，海绵城市是“渗、滞、蓄”。" },
              show: () => sim.current?.go({ mode: "city", imp: 85, sponge: true }),
            },
            {
              q: "河流入海口附近的海水盐度一般较低，主要原因是",
              options: ["蒸发旺盛", "有大量河水（淡水）注入", "受暖流影响", "纬度较高"],
              answer: 1,
              why: "大河携带大量淡水入海，稀释海水，使河口附近盐度偏低。",
              wrong: { 0: "蒸发旺盛会使盐度升高，不是降低。", 2: "暖流一般使盐度偏高。" },
            },
            {
              q: "赤道附近海区表层盐度比副热带海区低，主要原因是赤道附近",
              options: ["水温低", "降水多", "受寒流影响", "海冰融化"],
              answer: 1,
              why: "赤道附近终年受低气压控制，盛行上升气流，降水多于蒸发，盐度略低。",
              show: () => sim.current?.go({ mode: "sea", lat: 0 }),
            },
            {
              q: "形成潮汐的主要原因是",
              options: ["风对海面的作用", "月球和太阳对地球的引力", "海水温度和盐度的差异", "地震"],
              answer: 1,
              why: "潮汐是在月球和太阳引力作用下海水的周期性涨落。风主要形成波浪；海底地震可能引发海啸。",
              wrong: { 0: "风主要形成波浪。", 3: "海底地震可能引发海啸，不是潮汐。" },
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：流域的水量平衡</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}面积 {e.A} km²，多年平均年降水量 {e.P} mm，多年平均年蒸发量 {e.E} mm。不考虑跨流域调水，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“径流深度”把一年的径流量平铺在整个流域上，算出的水层厚度。</li>
              <li>径流系数可以写小数（如 0.38），也可以写百分数的数字（如 38）。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="shui" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
