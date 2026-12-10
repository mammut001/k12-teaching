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
import { ZhengtiSim, type ZtHandle } from "./sim";

/** A mountain: mean annual temperature T0 at the foot (height h0), peak height H, and a belt boundary at x ℃. */
type Ex = { name: string; T0: number; h0: number; H: number; x: number; belt: string };
const EX: Ex[] = [
  { name: "某热带山地", T0: 26, h0: 500, H: 6000, x: 14, belt: "常绿阔叶林带的上限" },
  { name: "某亚热带山地", T0: 18, h0: 1000, H: 5000, x: 8, belt: "落叶阔叶林带的上限" },
  { name: "某温带山地", T0: 12, h0: 800, H: 4500, x: 2, belt: "针叶林带的上限（林线）" },
  { name: "某山地", T0: 22, h0: 300, H: 5500, x: 14, belt: "常绿阔叶林带的上限" },
];
const top = (e: Ex) => e.T0 - (0.6 * (e.H - e.h0)) / 100;
const lineAt = (e: Ex, T: number) => e.h0 + ((e.T0 - T) / 0.6) * 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "t",
    label: () => "山顶的年平均气温",
    unit: "℃",
    answer: top,
    hints: (e) => ["海拔每升高 100 m，气温约降低 0.6 ℃。", `山顶比山麓高 ${e.H - e.h0} m。`, `降低 ${(e.H - e.h0) / 100} × 0.6 ℃。`],
    solution: (e) => `${e.T0} − ${(e.H - e.h0) / 100} × 0.6 = ${fm(top(e))} ℃。`,
    diagnose: (x, e) => (near(x, e.T0 - (0.6 * e.H) / 100) ? "要用山顶与山麓的高差，不是山顶的海拔。" : null),
  },
  {
    key: "b",
    label: (e) => `${e.belt}大约在年均温 ${e.x} ℃ 处，它的海拔约为`,
    unit: "m",
    answer: (e) => lineAt(e, e.x),
    hints: (e) => [`从山麓的 ${e.T0} ℃ 降到 ${e.x} ℃，降低了 ${e.T0 - e.x} ℃。`, "每降低 0.6 ℃ 对应升高 100 m。", "别忘了加上山麓的海拔。"],
    solution: (e) => `${e.h0} + (${e.T0} − ${e.x}) ÷ 0.6 × 100 ≈ ${fm(lineAt(e, e.x))} m。`,
    diagnose: (x, e) => (near(x, lineAt(e, e.x) - e.h0) ? "这是相对山麓的高度，还要加上山麓海拔。" : null),
  },
  {
    key: "s",
    label: () => "若雪线大致在年均温 −6 ℃ 处，不考虑坡向，理论雪线的海拔约为",
    unit: "m",
    answer: (e) => lineAt(e, -6),
    hints: (e) => [`从 ${e.T0} ℃ 降到 −6 ℃，一共降低 ${e.T0 + 6} ℃。`, "降低的温度 ÷ 0.6 × 100 = 升高的高度。"],
    solution: (e) => `${e.h0} + (${e.T0} + 6) ÷ 0.6 × 100 ≈ ${fm(lineAt(e, -6))} m${lineAt(e, -6) > e.H ? "，比山峰还高，所以这座山没有终年积雪" : ""}。`,
    diagnose: (x, e) => (near(x, lineAt(e, 6)) ? "−6 ℃ 是零下，温度一共要降低 T₀ + 6。" : null),
  },
];

export default function ZhengtiLesson() {
  const sim = React.useRef<ZtHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="自然环境的整体性与差异性：自然带与垂直带谱"
        where={
          <>
            人教版 选择性必修 1 · 第五章 自然环境的整体性与差异性
            <br />
            自然环境的整体性 · 自然环境的地域差异性
          </>
        }
        lede="从赤道到两极、从沿海到内陆、从山麓到山顶，自然带都在有规律地更替。先爬一座山，看山麓纬度和山的高度怎样决定垂直带谱，雪线为什么南北两坡不一样高；再在一块理想大陆上走一走，分清哪种更替是热量主导，哪种是水分主导。"
      />
      <Band className="pt-0">
        <ZhengtiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "自然环境的整体性",
              body: (
                <>
                  <p>气候、水文、地形、土壤、生物等要素通过物质迁移和能量交换，相互联系、相互制约，形成一个整体。</p>
                  <p>一个要素变化，会引起其他要素乃至整个环境的变化，即“牵一发而动全身”。例如大量砍伐森林 → 水土流失 → 土壤变贫瘠、河流泥沙增多 → 下游河床抬高、洪涝加剧。</p>
                </>
              ),
            },
            {
              title: "由赤道到两极、从沿海向内陆",
              body: (
                <>
                  <p>由赤道到两极：自然带沿南北方向更替，延伸方向大致与纬线平行，主导因素是热量。</p>
                  <p>从沿海向内陆：中纬度地区自然带沿东西方向更替（森林 → 草原 → 荒漠），主导因素是水分。</p>
                </>
              ),
            },
            {
              title: "垂直地带性",
              body: (
                <>
                  <Fx>海拔每升高 100 m，气温约降低 0.6 ℃</Fx>
                  <p>山地从山麓到山顶，水热状况变化，自然带依次更替。基带与山麓所在地的水平自然带一致；山麓纬度越低、山体越高，带谱越复杂。</p>
                </>
              ),
            },
            {
              title: "非地带性现象和雪线",
              body: (
                <>
                  <p>受海陆分布、地形、洋流等影响，出现与地带性规律不一致的现象，如沙漠中的绿洲、马达加斯加岛东部的热带雨林。</p>
                  <p>雪线是终年积雪的下限。阳坡比阴坡高（热量多），背风坡比迎风坡高（降水少）。</p>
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
              q: "两座山都高 6000 m，一座山麓在热带，一座山麓在温带。哪座山的垂直带谱更复杂？",
              options: ["热带的", "温带的", "一样复杂", "无法比较"],
              answer: 0,
              explain: "山麓纬度越低、气温越高，从山麓到山顶经历的水热变化越大，自然带越多。温带山地从落叶阔叶林开始，热带山地从热带雨林开始。",
              verify: () => sim.current?.go({ mode: "vert", base: "trop", peak: 6000 }),
            },
            {
              q: "喜马拉雅山南坡的雪线比北坡低，主要原因是南坡",
              options: ["是阴坡，热量少", "是迎风坡，降水多", "海拔低", "纬度高"],
              answer: 1,
              explain: "南坡是阳坡，热量本来更多；但它迎着来自印度洋的湿润气流，降水（降雪）多得多，所以雪线反而更低。这里降水的影响超过了热量。",
              verify: () => sim.current?.go({ mode: "vert", base: "sub", peak: 8800, windSouth: true }),
            },
            {
              q: "沿 45°N 从大陆西岸走到大陆内部，自然带由森林变为草原、荒漠，主导因素是",
              options: ["热量", "水分", "地形", "土壤"],
              answer: 1,
              explain: "同一纬度热量相近，离海越远、降水越少，自然带随水分变化而更替，这是从沿海向内陆的地域分异。",
              verify: () => sim.current?.go({ mode: "horz", lat: 45, x: 0.45 }),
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
              q: "黄土高原大规模毁林开荒后，最先、最直接加剧的是",
              options: ["水土流失", "全球变暖", "酸雨", "土地盐碱化"],
              answer: 0,
              why: "植被被破坏后，地表失去保护，降水时坡面侵蚀加剧，水土流失增加；接着土壤变薄变贫瘠，黄河泥沙增多，下游河床抬高。这体现了自然环境的整体性。",
              wrong: { 3: "土地盐碱化主要与不合理灌溉、地下水位上升有关。" },
            },
            {
              q: "山地垂直带谱中，山麓的自然带（基带）",
              options: ["与山麓所在地的水平自然带一致", "一定是热带雨林", "一定是落叶阔叶林", "与山顶的自然带相同"],
              answer: 0,
              why: "山麓的水热条件就是当地的水热条件，所以基带与当地的水平自然带一致。",
              show: () => sim.current?.go({ mode: "vert", base: "temp", peak: 5000 }),
            },
            {
              q: "其他条件相同时，雪线最高的是",
              options: ["阳坡、迎风坡", "阳坡、背风坡", "阴坡、迎风坡", "阴坡、背风坡"],
              answer: 1,
              hint: "雪线高低看两件事：热量多不多，降雪多不多。",
              why: "阳坡热量多，积雪不易保存；背风坡降水少，积雪少。两者叠加，雪线最高。",
              wrong: { 2: "阴坡热量少、迎风坡降雪多，这样的坡雪线最低。" },
              show: () => sim.current?.go({ mode: "vert", base: "sub", peak: 7000, windSouth: false }),
            },
            {
              q: "地中海沿岸的自然带是",
              options: ["亚热带常绿阔叶林带", "亚热带常绿硬叶林带", "温带落叶阔叶林带", "热带荒漠带"],
              answer: 1,
              why: "地中海气候夏季炎热干燥，植物叶片小而坚硬、表面有蜡质，以减少蒸腾，形成亚热带常绿硬叶林带。",
              wrong: { 0: "亚热带常绿阔叶林在大陆东岸（如我国南方），对应亚热带季风气候。" },
              show: () => sim.current?.go({ mode: "horz", lat: 35, x: 0.08 }),
            },
            {
              q: "撒哈拉沙漠中的绿洲属于",
              options: ["纬度地带性现象", "干湿度地带性现象", "垂直地带性现象", "非地带性现象"],
              answer: 3,
              why: "绿洲靠地下水或河水形成，与周围荒漠的水热规律不一致，是非地带性现象。",
            },
            {
              q: "从赤道到两极，自然带的更替主要体现了哪种因素的变化？",
              options: ["热量", "水分", "地形", "洋流"],
              answer: 0,
              why: "太阳辐射从赤道向两极递减，热量变化导致自然带沿南北方向更替。",
              show: () => sim.current?.go({ mode: "horz", lat: 60, x: 0.5 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：林带上限和雪线</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}山麓海拔 {e.h0} m，年平均气温 {e.T0} ℃；山峰海拔 {e.H} m。气温垂直递减率取 0.6 ℃/100 m。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>这里用年平均气温粗略划分林带，真实的林带界线还受降水、坡向、人类活动影响。</li>
              <li>雪线取 −6 ℃ 只是示意，真实雪线主要取决于夏季气温和降雪量。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="zhengti" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
