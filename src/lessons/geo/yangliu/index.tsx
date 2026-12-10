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
import { YangliuSim, type YlHandle } from "./sim";

/** A ship with still-water speed V (km/h) on a route of D km along a current of c m/s. */
type Ex = { c: number; V: number; D: number };
const EX: Ex[] = [
  { c: 0.5, V: 30, D: 1000 },
  { c: 1.5, V: 36, D: 1200 },
  { c: 1.0, V: 40, D: 1500 },
  { c: 0.8, V: 25, D: 900 },
];
const kmh = (e: Ex) => e.c * 3.6;
const tWith = (e: Ex) => e.D / (e.V + kmh(e));
const tAgainst = (e: Ex) => e.D / (e.V - kmh(e));
const extra = (e: Ex) => tAgainst(e) - tWith(e);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "洋流的流速合多少 km/h",
    unit: "km/h",
    answer: kmh,
    hints: () => ["1 小时 = 3600 秒，1 千米 = 1000 米。", "1 m/s = 3600 m ÷ 1000 = 3.6 km/h。"],
    solution: (e) => `${e.c} × 3.6 = ${fm(kmh(e))} km/h。`,
    diagnose: (x, e) => (near(x, e.c / 3.6) ? "换算方向反了：m/s 变 km/h 要乘以 3.6。" : near(x, e.c) ? "还没有换算单位。" : null),
  },
  {
    key: "t1",
    label: () => "去程（顺着洋流）要航行多少小时",
    unit: "h",
    answer: tWith,
    hints: (e) => ["顺流时，船对地的速度 = 船速 + 洋流流速。", `${e.V} + ${fm(kmh(e))} = ${fm(e.V + kmh(e))} km/h。`, "时间 = 路程 ÷ 速度。"],
    solution: (e) => `${e.D} ÷ ${fm(e.V + kmh(e))} ≈ ${fm(tWith(e))} h。`,
    diagnose: (x, e) => (near(x, e.D / e.V) ? "这是没有洋流时的时间，顺流要加上洋流流速。" : near(x, tAgainst(e)) ? "这是逆流的时间：顺流时两个速度相加。" : null),
  },
  {
    key: "dt",
    label: () => "返程（逆着洋流）比去程多用多少小时",
    unit: "h",
    answer: extra,
    hints: (e) => ["逆流时，船对地的速度 = 船速 − 洋流流速。", `返程用时 = ${e.D} ÷ ${fm(e.V - kmh(e))} ≈ ${fm(tAgainst(e))} h。`, "再减去去程用时。"],
    solution: (e) => `返程 ${fm(tAgainst(e))} h − 去程 ${fm(tWith(e))} h ≈ ${fm(extra(e))} h。`,
    diagnose: (x, e) => (near(x, tAgainst(e)) ? "这是返程的总时间，题目问的是多用了多少。" : null),
  },
];

export default function YangliuLesson() {
  const sim = React.useRef<YlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="水的运动：洋流与海—气相互作用"
        where={
          <>
            人教版 选择性必修 1 · 第四章 水的运动
            <br />
            陆地水体及其相互关系 · 洋流 · 海—气相互作用
          </>
        }
        lede="洋流的分布看起来很乱，其实有一个简单的“理想模式”：几个大环流。选一段海岸、拖动纬度，看这里是寒流还是暖流、对气候和渔业有什么影响；再看北印度洋的洋流怎样随季风掉头；最后看厄尔尼诺发生时，赤道太平洋的风、暖水和降水怎样一起变。"
      />
      <Band className="pt-0">
        <YangliuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "陆地水体的相互关系",
              body: (
                <>
                  <p>河流的补给有雨水、季节性积雪融水、冰川融水、湖泊水和地下水等。我国东部季风区的河流以雨水补给为主，西北干旱区的河流以冰川融水补给为主。</p>
                  <p>河流水与湖泊水、地下水常常互相补给：丰水期河流补给湖泊和地下水，枯水期反过来。湖泊对河流径流有调节作用。</p>
                </>
              ),
            },
            {
              title: "洋流的分布规律",
              body: (
                <>
                  <Fx>北半球中低纬：顺时针；南半球中低纬：逆时针</Fx>
                  <Fx>北半球中高纬：逆时针；南半球 40°～60°：西风漂流</Fx>
                  <p>判断寒暖：由水温高的海区流向水温低的海区是暖流，一般由低纬流向高纬；反之是寒流。北印度洋是季风洋流：夏顺冬逆。</p>
                </>
              ),
            },
            {
              title: "洋流对地理环境的影响",
              body: (
                <>
                  <p>气候：暖流增温增湿，寒流降温减湿（如秘鲁、纳米布沿海的荒漠）。</p>
                  <p>渔场：寒暖流交汇处（北海道、纽芬兰、北海渔场）和上升流海区（秘鲁渔场）。</p>
                  <p>航行：顺流省时省油；寒暖流交汇处多海雾，寒流还可能带来冰山。污染：洋流加快污染物扩散、稀释，但也扩大了污染范围。</p>
                </>
              ),
            },
            {
              title: "海—气相互作用",
              body: (
                <>
                  <p>海洋通过蒸发向大气输送水汽和热量，大气通过风推动海水运动。热量和水分的交换维持着全球的热量平衡和水量平衡。</p>
                  <p>厄尔尼诺：赤道中东太平洋表层水温异常升高；拉尼娜：异常降低。两者都会引起全球许多地区的气候异常。</p>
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
              q: "中低纬度大陆西岸（大洋东岸）的洋流一般是",
              options: ["暖流", "寒流", "没有洋流", "季风洋流"],
              answer: 1,
              explain: "中低纬大洋环流在大洋东岸由较高纬度流向较低纬度，水温比流经海区低，是寒流，如加利福尼亚寒流、秘鲁寒流。",
              verify: () => sim.current?.go({ mode: "map", side: "W", lat: 25 }),
            },
            {
              q: "北印度洋夏季的洋流呈",
              options: ["顺时针方向", "逆时针方向", "自东向西的直线", "没有固定方向"],
              answer: 0,
              explain: "夏季吹西南季风，推动海水形成顺时针环流；冬季吹东北季风，洋流呈逆时针。",
              verify: () => sim.current?.go({ mode: "monsoon", summer: true }),
            },
            {
              q: "厄尔尼诺发生时，秘鲁沿岸最可能",
              options: ["更加干旱，鱼获更多", "降水增多，鱼获减少", "气温下降，降雪增多", "没有明显变化"],
              answer: 1,
              explain: "暖水东移，东太平洋水温升高，空气上升带来暴雨；上升流减弱，营养盐减少，鱼类大量减少。",
              verify: () => sim.current?.go({ mode: "enso", enso: "nino" }),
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
              q: "北海道渔场形成的主要原因是",
              options: ["日本暖流与千岛寒流交汇", "上升流", "河流带来大量营养物质", "海水盐度高"],
              answer: 0,
              why: "寒暖流交汇使海水受到扰动，下层营养盐上泛，浮游生物繁盛，鱼类饵料丰富；同时寒暖流交汇处易形成“水障”，鱼群集中。",
              wrong: { 1: "上升流形成的是秘鲁渔场。" },
              show: () => sim.current?.go({ mode: "map", side: "E", lat: 42 }),
            },
            {
              q: "非洲西南部沿海的纳米布沙漠一直延伸到海边，与哪支洋流有关？",
              options: ["本格拉寒流", "巴西暖流", "莫桑比克暖流", "北大西洋暖流"],
              answer: 0,
              hint: "非洲西南部是南半球中低纬的大陆西岸。",
              why: "本格拉寒流沿非洲西南海岸北流，对沿岸降温减湿，使空气稳定、难以成云致雨，加剧了荒漠化。",
              wrong: { 2: "莫桑比克暖流在非洲东南岸，是暖流，增温增湿。" },
              show: () => sim.current?.go({ mode: "map", side: "W", lat: -23 }),
            },
            {
              q: "摩尔曼斯克（约 69°N）是俄罗斯北部的不冻港，主要原因是",
              options: ["受北大西洋暖流影响", "受拉布拉多寒流影响", "纬度低", "地处内陆"],
              answer: 0,
              why: "北大西洋暖流一直流到北冰洋沿岸，带来大量热量，使港口冬季也不结冰。",
              wrong: { 1: "拉布拉多寒流在北美东北岸，是寒流，只会让沿岸更冷。" },
              show: () => sim.current?.go({ mode: "map", side: "W", lat: 60 }),
            },
            {
              q: "海上石油泄漏后，洋流对污染的影响是",
              options: ["加快净化，但扩大了污染范围", "减慢净化，缩小污染范围", "使污染物全部沉到海底", "没有影响"],
              answer: 0,
              why: "洋流把污染物带走、稀释，加快了局部海区的净化，但同时把污染带到更大的范围。",
            },
            {
              q: "北印度洋冬季的洋流呈",
              options: ["顺时针方向", "逆时针方向", "与夏季相同", "自西向东流"],
              answer: 1,
              why: "冬季吹东北季风，北印度洋的洋流呈逆时针方向，与夏季相反。",
              wrong: { 0: "顺时针是夏季（西南季风）。" },
              show: () => sim.current?.go({ mode: "monsoon", summer: false }),
            },
            {
              q: "拉尼娜现象发生时，下列说法正确的是",
              options: ["赤道东太平洋表层水温异常降低", "东南信风减弱", "秘鲁沿岸降水明显增多", "印度尼西亚一带更加干旱"],
              answer: 0,
              why: "拉尼娜时信风增强，更多暖水被吹到西太平洋，东太平洋上升流增强、水温异常降低；西太平洋降水偏多，东太平洋更干。",
              wrong: { 1: "信风减弱对应厄尔尼诺；拉尼娜时信风比常年强。", 2: "这是厄尔尼诺时秘鲁的情况。", 3: "这是厄尔尼诺时的情况，拉尼娜时印尼一带降水偏多。" },
              show: () => sim.current?.go({ mode: "enso", enso: "nina" }),
            },
            {
              q: "我国东部季风区河流的主要补给水源是",
              options: ["雨水", "冰川融水", "地下水", "季节性积雪融水"],
              answer: 0,
              why: "东部季风区降水丰富且集中在夏季，河流以雨水补给为主，所以夏季是汛期。西北干旱区的河流才以冰川融水补给为主。",
              wrong: { 1: "冰川融水补给为主的是西北干旱区的河流，如塔里木河。", 3: "季节性积雪融水是东北地区河流春汛的来源，但不是主要补给。" },
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：顺着洋流走能省多少时间</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一艘货轮往返于两个相距 {e.D} km 的港口。去程航线与一支流速为 {e.c} m/s 的洋流方向一致，返程逆着这支洋流。货轮在静水中的航速为 {e.V} km/h。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>大洋表层洋流的流速多在 0.5～2 m/s 之间，日本暖流、墨西哥湾暖流等可以更快。</li>
              <li>真实航线还要考虑风浪、海雾和冰山，寒暖流交汇处多海雾。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="yangliu" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
