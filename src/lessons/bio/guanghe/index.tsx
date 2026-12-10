"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { comp, GuangheSim, START, type GhHandle } from "./sim";

/** a: CO₂ released in the dark (mg/h); b: CO₂ taken up in the light (mg/h); h: hours of light per day. */
type Ex = { a: number; b: number; h: number };
const EX: Ex[] = [
  { a: 5, b: 38, h: 12 },
  { a: 6, b: 20, h: 14 },
  { a: 4, b: 44, h: 13 },
  { a: 7, b: 18, h: 12 },
];
const day = (p: Ex) => p.b * p.h - p.a * (24 - p.h);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "gross",
    label: () => "光照下的总光合速率（以 CO₂ 消耗量计）",
    unit: "mg/h",
    answer: (p) => p.a + p.b,
    check: (x, w) => near(x, w, 0, 0.01),
    hints: () => ["光照下测到的 CO₂ 吸收量是净光合速率。", "总光合 = 净光合 + 呼吸。黑暗中放出的 CO₂ 就是呼吸速率。"],
    solution: (p) => <>{p.b} + {p.a} = {p.a + p.b} mg/h。</>,
    diagnose: (x, p) => (near(x, p.b, 0, 0.01) ? "这是净光合速率，还要加上同时进行的呼吸。" : near(x, p.b - p.a, 0, 0.01) ? "呼吸消耗的 CO₂ 要加回去，不是减掉。" : null),
  },
  {
    key: "day",
    label: (p) => <>每天光照 {p.h} h、其余时间黑暗，一昼夜净吸收的 CO₂</>,
    unit: "mg",
    answer: day,
    check: (x, w) => near(x, w, 0, 0.01),
    hints: (p) => ["白天积累 = 净光合速率 × 光照时间。", <>夜里 {24 - p.h} h 只有呼吸，要减去这部分消耗。</>],
    solution: (p) => <>{p.b} × {p.h} − {p.a} × {24 - p.h} = {p.b * p.h} − {p.a * (24 - p.h)} = {day(p)} mg。</>,
    diagnose: (x, p) => (near(x, p.b * p.h, 0, 0.01) ? "还要减去夜间呼吸放出的 CO₂。" : near(x, p.b * p.h - p.a * 24, 0, 0.01) ? "白天的呼吸已经算在净光合里了，只减夜间那几小时。" : null),
  },
  {
    key: "glu",
    label: () => "折合成一昼夜积累的葡萄糖质量",
    unit: "mg",
    answer: (p) => (day(p) * 180) / 264,
    check: (x, w) => near(x, w, 0.005, 0.5),
    hints: () => ["6CO₂ → C₆H₁₂O₆：264 g CO₂ 对应 180 g 葡萄糖。", "葡萄糖质量 = CO₂ 质量 × 180 / 264。"],
    solution: (p) => <>{day(p)} × 180 ÷ 264 = {(day(p) * 180) / 264} mg。</>,
    diagnose: (x, p) => (near(x, (day(p) * 180) / 44, 0.005, 0.5) ? "1 个葡萄糖对应 6 个 CO₂，分母是 6 × 44 = 264。" : null),
  },
];

export default function GuangheLesson() {
  const sim = React.useRef<GhHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="光照强度、CO₂ 与光合速率"
        where={
          <>
            人教版 必修 1 · 第五章 细胞的能量供应和利用
            <br />第一节 降低化学反应活化能的酶 · 第二节 ATP · 第三节 细胞呼吸 · 第四节 光合作用
          </>
        }
        lede="拖动光照强度，看叶片的 CO₂ 吸收速率沿曲线走：黑暗中只有呼吸，过了光补偿点才开始积累，到光饱和点就不再升高。再改 CO₂ 浓度和温度，看补偿点、饱和点怎么移；右边的叶肉细胞同步显示气体交换。"
      />
      <Band className="pt-0">
        <GuangheSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="细胞怎样获得和利用能量" sub="酶让反应在温和条件下快速进行；ATP 是直接能源；细胞呼吸分解有机物，光合作用合成有机物。" />
        <ConceptCards
          items={[
            {
              title: "酶",
              body: (
                <>
                  <p>本质多数是蛋白质，少数是 RNA。特性：高效性、专一性、作用条件较温和。</p>
                  <p>低温只抑制活性，温度回升可恢复；高温、过酸、过碱破坏空间结构，酶永久失活。</p>
                </>
              ),
            },
            {
              title: "ATP",
              body: (
                <>
                  <Fx>A−P~P~P</Fx>
                  <p>远离 A 的特殊化学键容易水解，释放能量。植物合成 ATP 靠光合作用和细胞呼吸，动物靠细胞呼吸。</p>
                </>
              ),
            },
            {
              title: "细胞呼吸",
              body: (
                <>
                  <p>有氧呼吸三阶段：细胞质基质 → 线粒体基质 → 线粒体内膜，第三阶段释放能量最多。</p>
                  <p>无氧呼吸只在第一阶段释放少量能量，产物是酒精和 CO₂，或乳酸。</p>
                </>
              ),
            },
            {
              title: "光合作用",
              body: (
                <>
                  <p>光反应（类囊体薄膜）：水光解放出 O₂，生成 ATP 和 NADPH。</p>
                  <p>暗反应（叶绿体基质）：CO₂ 固定成 C₃，C₃ 被还原成糖，消耗 ATP 和 NADPH。</p>
                  <Fx>总光合速率 = 净光合速率 + 呼吸速率</Fx>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再调一调" sub="先选一个答案，再按“调一调看”。" />
        <PredictQuiz
          verifyLabel="调一调看"
          items={[
            {
              q: "其他条件不变，把 CO₂ 浓度从 0.04% 提高到 0.08%，光补偿点和光饱和点怎样移动？",
              options: ["补偿点左移，饱和点右移", "都右移", "补偿点右移，饱和点左移", "都不变"],
              answer: 0,
              explain: "CO₂ 多了，同样的光照下暗反应更快，较弱的光就能让光合追上呼吸，补偿点左移；最大光合速率提高，要更强的光才饱和，饱和点右移。",
              verify: () => sim.current?.set({ C: 800 }),
            },
            {
              q: "光合作用最适温度 25 ℃、呼吸作用最适温度 30 ℃。把温度从 25 ℃ 提高到 30 ℃，光补偿点会？",
              options: ["左移", "右移", "不变", "先左移后右移"],
              answer: 1,
              explain: "升温后光合减弱、呼吸增强，要更强的光才能让光合速率追上呼吸速率，所以补偿点右移；曲线与纵轴的交点（呼吸）下移，最大净光合速率也下降。",
              verify: () => sim.current?.set({ T: 30 }),
            },
            {
              q: "整株植物的净光合速率恰好为 0 时，它的叶肉细胞中光合速率与呼吸速率相比？",
              options: ["光合 > 呼吸", "光合 = 呼吸", "光合 < 呼吸", "无法判断"],
              answer: 0,
              explain: "整株植物里还有根、茎等不能进行光合作用的细胞也在呼吸。全株光合 = 全株呼吸时，叶肉细胞的光合必须大于它自己的呼吸，才能补上其他细胞的消耗。图中画的是一个叶肉细胞在光补偿点时的情况。",
              verify: () => sim.current?.set({ I: Math.round(comp(START) * 2) / 2 }, false),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：总光合、净光合与一昼夜积累</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在适宜温度下测得某植物在黑暗中每小时放出 CO₂ {p.a} mg，在一定光照下每小时吸收 CO₂ {p.b} mg（呼吸速率不变）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“吸收 CO₂”“释放 O₂”“积累有机物”都是净光合；“固定 CO₂”“产生 O₂”“制造有机物”是总光合。</li>
              <li>一昼夜积累量 = 白天净光合 × 光照时间 − 呼吸 × 黑暗时间。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="guanghe" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
