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
import { DaqiSim, type DqHandle } from "./sim";

/** T0: temperature at the foot (℃); h: height of the summit above the foot (m); Tx: a reading somewhere on the slope; Ttop: temperature at the tropopause. */
type Ex = { T0: number; h: number; Tx: number; Ttop: number; where: string };
const EX: Ex[] = [
  { T0: 24, h: 3500, Tx: 12, Ttop: -54, where: "某山地" },
  { T0: 18, h: 2500, Tx: -6, Ttop: -48, where: "某中纬度山地" },
  { T0: 30, h: 1800, Tx: 9, Ttop: -72, where: "某热带山地" },
  { T0: 6, h: 1200, Tx: -9, Ttop: -42, where: "某高纬度山地" },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "top",
    label: (e) => `山顶比山麓高 ${e.h} m，山顶的气温`,
    unit: "℃",
    answer: (e) => e.T0 - (0.6 * e.h) / 100,
    hints: () => ["对流层中，海拔每升高 100 m，气温约降低 0.6 ℃。", "先算高差里有几个 100 m，再乘 0.6。", "山顶气温 = 山麓气温 − 降低的度数。"],
    solution: (e) => `降低 ${e.h / 100} × 0.6 = ${fm((0.6 * e.h) / 100)} ℃，山顶气温 ${e.T0} − ${fm((0.6 * e.h) / 100)} = ${fm(e.T0 - (0.6 * e.h) / 100)} ℃。`,
    diagnose: (x, e) => (near(x, e.T0 + (0.6 * e.h) / 100) ? "方向反了：对流层中越高越冷。" : near(x, e.T0 - 0.6 * e.h) ? "0.6 ℃ 是每 100 m 降低的量，不是每 1 m。" : near(x, e.T0 - (6 * e.h) / 100) ? "每 100 m 降低 0.6 ℃，不是 6 ℃。" : null),
  },
  {
    key: "hx",
    label: (e) => `坡上某处测得气温 ${e.Tx} ℃，该处比山麓高`,
    unit: "m",
    answer: (e) => ((e.T0 - e.Tx) / 0.6) * 100,
    hints: () => ["反过来用同一条规律。", "温差 ÷ 0.6 = 有几个 100 m。"],
    solution: (e) => `温差 ${e.T0} − (${e.Tx}) = ${e.T0 - e.Tx} ℃，高差 ${e.T0 - e.Tx} ÷ 0.6 × 100 = ${fm(((e.T0 - e.Tx) / 0.6) * 100)} m。`,
    diagnose: (x, e) => (near(x, (e.T0 - e.Tx) * 0.6 * 100) ? "要用温差除以 0.6，不是乘以 0.6。" : near(x, ((e.T0 + e.Tx) / 0.6) * 100) ? "温差算错了：注意负温度，" + e.T0 + " − (" + e.Tx + ")。" : null),
  },
  {
    key: "trop",
    label: (e) => `若当地对流层顶的气温为 ${e.Ttop} ℃，估算对流层的厚度（按山麓近似为地面）`,
    unit: "km",
    answer: (e) => (e.T0 - e.Ttop) / 6,
    hints: () => ["每升高 1 km，气温约降低 6 ℃。", "厚度 = 地面与对流层顶的温差 ÷ 6。"],
    solution: (e) => `(${e.T0} − (${e.Ttop})) ÷ 6 = ${fm((e.T0 - e.Ttop) / 6)} km。低纬度对流层厚（约 17～18 km），高纬度薄（约 8～9 km）。`,
  },
];

export default function DaqiLesson() {
  const sim = React.useRef<DqHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地球上的大气：分层、受热与热力环流"
        where={
          <>
            人教版 必修第一册 · 第二章 地球上的大气
            <br />
            大气的组成和垂直分层 · 大气受热过程和大气运动
          </>
        }
        lede="同一座山，山顶比山脚冷；晴朗的夜晚比阴天的夜晚冷；白天海边的风从海上吹来，夜里又反过来。这三件事分别对应这一章的三个内容：大气的垂直分层、大气的受热过程、热力环流。上面的模拟有三个视图，都可以拖、可以切换。"
      />
      <Band className="pt-0">
        <DaqiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "大气的组成",
              body: (
                <>
                  <p>干洁空气中氮约占 78%、氧约占 21%。二氧化碳是光合作用的原料，又能吸收地面辐射，对地面有保温作用；臭氧吸收太阳紫外线，保护地球上的生物。</p>
                  <p>水汽和杂质含量很少，却是成云致雨的必要条件。</p>
                </>
              ),
            },
            {
              title: "垂直分层",
              body: (
                <>
                  <p>对流层：气温随高度增加而递减，对流运动显著，天气现象复杂多变。厚度随纬度变化：低纬 17～18 km，中纬 10～12 km，高纬 8～9 km。</p>
                  <p>平流层：气温随高度增加而升高，大气以水平运动为主，有利于高空飞行。高层大气中有电离层，能反射无线电短波。</p>
                </>
              ),
            },
            {
              title: "大气的受热过程",
              body: (
                <>
                  <p>太阳暖大地：太阳辐射（短波）经过大气的削弱，大部分到达地面，地面增温。</p>
                  <p>大地暖大气：地面以长波辐射向外散热，大部分被大气中的水汽和二氧化碳吸收，大气增温。</p>
                  <p>大气还大地：大气逆辐射把热量还给地面，对地面起保温作用。</p>
                </>
              ),
            },
            {
              title: "热力环流",
              body: (
                <>
                  <p>地面冷热不均 → 空气垂直运动（热升冷降）→ 同一水平面上产生气压差 → 空气水平运动。</p>
                  <p>常见实例：海陆风、山谷风、城市热岛环流。</p>
                  <Fx>近地面受热处为低压，其上空为高压；等压面“上凸为高、下凹为低”</Fx>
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
              q: "从地面往上，到 30 千米高处，气温是一直下降的吗？",
              options: ["一直下降", "先降后升", "一直升高", "保持不变"],
              answer: 1,
              explain: "对流层里越高越冷；进入平流层后，臭氧吸收紫外线，气温随高度增加而升高。",
              verify: () => sim.current?.go({ mode: "layers", lat: "mid", z: 30 }),
            },
            {
              q: "阴天和晴天相比，一天中的最低气温",
              options: ["阴天更低", "晴天更低", "一样", "无法比较"],
              answer: 1,
              explain: "晴朗的夜晚大气逆辐射弱，地面散热快，所以最低气温更低。深秋晴夜容易出现霜冻就是这个道理。",
              verify: () => sim.current?.go({ mode: "heat", cloudy: false, night: true }),
            },
            {
              q: "晴朗的白天，海边的近地面风通常",
              options: ["从海洋吹向陆地", "从陆地吹向海洋", "没有风", "沿海岸线吹"],
              answer: 0,
              explain: "白天陆地比海洋升温快，陆地近地面形成低压，风从海洋（高压）吹向陆地（低压），这就是海风。",
              verify: () => sim.current?.go({ mode: "loop", loop: "seaDay" }),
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
              q: "深秋晴朗的夜晚容易出现霜冻，主要原因是",
              options: ["太阳辐射弱", "地面辐射弱", "大气逆辐射弱", "大气对太阳辐射的削弱作用弱"],
              answer: 2,
              hint: "夜里本来就没有太阳辐射。晴天和阴天的夜里差在哪里？",
              why: "晴夜云少，大气逆辐射弱，对地面的保温作用差，地面降温快，容易出现霜冻。",
              wrong: { 0: "夜里没有太阳辐射，晴天、阴天都一样，这不是两者差别的原因。" },
              show: () => sim.current?.go({ mode: "heat", cloudy: false, night: true }),
            },
            {
              q: "农民在寒潮来临前的夜晚燃烧秸秆制造烟雾，防御霜冻，原理是",
              options: ["增强大气逆辐射", "增强太阳辐射", "减弱地面辐射", "增强大气的反射作用"],
              answer: 0,
              hint: "烟雾里有大量水汽和二氧化碳、颗粒物。",
              why: "烟雾能吸收地面辐射，增强大气逆辐射，减少地面热量散失。",
              wrong: { 3: "反射作用是白天削弱太阳辐射的，夜晚防霜冻靠的是保温。" },
            },
            {
              q: "对流层天气现象复杂多变，主要是因为",
              options: ["气温随高度增加而升高", "集中了几乎全部的水汽和杂质，且对流运动显著", "离太阳最近", "有电离层"],
              answer: 1,
              why: "成云致雨需要水汽和凝结核，还需要空气上升冷却，对流层这几个条件都具备。",
              wrong: { 0: "对流层气温随高度增加而降低，升高的是平流层。", 3: "电离层在高层大气中。" },
            },
            {
              q: "民航飞机常在平流层飞行，主要原因是平流层",
              options: ["气温随高度增加而降低", "空气以水平运动为主，天气晴朗，能见度好", "能反射无线电短波", "空气对流运动显著"],
              answer: 1,
              why: "平流层水汽、杂质少，大气以水平运动为主，气流平稳，有利于飞行。",
              wrong: { 3: "对流运动显著是对流层的特点，会造成颠簸。" },
              show: () => sim.current?.go({ mode: "layers", lat: "mid", z: 13 }),
            },
            {
              q: "近地面 A 地受热、B 地冷却。下列说法正确的是",
              options: ["A 地近地面为高压", "A 地上空为低压", "近地面风从 B 吹向 A", "A 地盛行下沉气流"],
              answer: 2,
              hint: "受热处空气怎么运动？近地面的气压会怎样？",
              why: "A 地受热空气上升，近地面形成低压、上空形成高压；近地面风从高压的 B 吹向低压的 A。",
              wrong: { 0: "受热处空气上升，近地面空气减少，形成低压。", 1: "上升的空气在高空堆积，A 地上空是高压。", 3: "受热处盛行上升气流。" },
              show: () => sim.current?.go({ mode: "loop", loop: "basic" }),
            },
            {
              q: "某地近地面的等压面向上凸起，说明该地近地面",
              options: ["为高压，多下沉气流", "为低压，多上升气流", "为高压，多上升气流", "为低压，多下沉气流"],
              answer: 0,
              hint: "口诀“上凸为高、下凹为低”。冷的地方近地面是什么气压？",
              why: "等压面上凸处为高压。近地面高压是空气冷却下沉形成的。",
              show: () => sim.current?.go({ mode: "loop", loop: "basic" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：气温随高度的变化</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.where}山麓的气温为 {e.T0} ℃。按对流层中海拔每升高 100 m 气温降低 0.6 ℃ 计算，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>0.6 ℃/100 m 是对流层的平均值，实际随天气和地点变化。</li>
              <li>做完一题，点“在模拟里看这道题”，看对流层的气温曲线。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ mode: "layers", lat: e.T0 >= 25 ? "low" : e.T0 <= 8 ? "high" : "mid", z: Math.round(e.h / 1000) })}
        />
      </Band>

      <ChapterMap course={GEO} current="daqi" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
