"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { XuetangSim, type XtHandle } from "./sim";

/** c: blood glucose (mmol/L); V: plasma volume (L); m: glucose used per minute (mg). Illustrative numbers. */
type Ex = { c: number; V: number; m: number };
const EX: Ex[] = [
  { c: 5.0, V: 3, m: 120 },
  { c: 5.5, V: 2.8, m: 140 },
  { c: 4.5, V: 3.2, m: 100 },
  { c: 6.0, V: 2.5, m: 150 },
];
const mass = (p: Ex) => (p.c * p.V * 180) / 1000; // g
const r2 = (x: number) => Math.round(x * 100) / 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "mgdl",
    label: () => "把血糖浓度换算成 mg/dL",
    unit: "mg/dL",
    answer: (p) => p.c * 18,
    check: (x, w) => near(x, w, 0.005, 0.2),
    hints: () => ["1 mmol 葡萄糖的质量是 180 mg。", "1 L = 10 dL，所以 mmol/L × 180 ÷ 10 = mg/dL。"],
    solution: (p) => (
      <>
        {p.c} × 180 ÷ 10 = {r2(p.c * 18)} mg/dL。
      </>
    ),
    diagnose: (x, p) => (near(x, p.c * 180, 0.005, 0.5) ? "这是 mg/L，还要换算成每分升（÷ 10）。" : null),
  },
  {
    key: "mass",
    label: () => "血浆中葡萄糖的总质量",
    unit: "g",
    answer: mass,
    check: (x, w) => near(x, w, 0.01, 0.02),
    hints: (p) => [<>物质的量 = {p.c} mmol/L × {p.V} L。</>, "质量 = 物质的量 × 180 g/mol，注意 mmol 换成 mol。"],
    solution: (p) => (
      <>
        {p.c} × {p.V} = {r2(p.c * p.V)} mmol；{r2(p.c * p.V)} × 180 mg = {r2(mass(p) * 1000)} mg = {r2(mass(p))} g。
      </>
    ),
    diagnose: (x, p) => (near(x, mass(p) * 1000, 0.01, 1) ? "这是毫克数，换算成克。" : null),
  },
  {
    key: "min",
    label: () => "如果没有任何补充，这些葡萄糖够组织细胞用多少分钟",
    unit: "min",
    answer: (p) => (mass(p) * 1000) / p.m,
    check: (x, w) => near(x, w, 0.01, 0.1),
    hints: () => ["时间 = 葡萄糖总量 ÷ 每分钟消耗量，单位要统一成 mg。"],
    solution: (p) => (
      <>
        {r2(mass(p) * 1000)} ÷ {p.m} = {r2((mass(p) * 1000) / p.m)} min。血液里的葡萄糖只够用很短时间，所以要靠肝糖原分解和非糖物质转化不断补充。
      </>
    ),
    diagnose: (x, p) => (near(x, mass(p) / p.m, 0.01, 0.001) ? "单位要统一：克换成毫克。" : null),
  },
];

export default function XuetangLesson() {
  const sim = React.useRef<XtHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="血糖调节：胰岛素与胰高血糖素"
        where={
          <>
            人教版 选择性必修 1 · 第三章 体液调节
            <br />第一节 激素与内分泌系统 · 第二节 激素调节的过程 · 第三节 体液调节与神经调节的关系
          </>
        }
        lede="时间一分一秒往前走：安排一顿饭、一次运动，或者注射激素，看血糖怎样偏离又怎样回到正常范围，胰岛素和胰高血糖素怎样此消彼长、肝糖原怎样储存和分解。把这个人换成胰岛 B 细胞受损的患者，再吃同样一顿饭比较。"
      />
      <Band className="pt-0">
        <XuetangSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="激素调节" sub="内分泌器官或细胞分泌的激素，经体液运输，作用于靶器官、靶细胞。" />
        <ConceptCards
          items={[
            {
              title: "激素调节的特点",
              body: (
                <>
                  <p>促胰液素是人们发现的第一种激素，由小肠黏膜分泌。</p>
                  <p>特点：通过体液进行运输；作用于靶器官、靶细胞；作为信使传递信息；微量和高效。激素一经靶细胞接受并起作用后就失活。</p>
                </>
              ),
            },
            {
              title: "血糖的来源和去路",
              body: (
                <>
                  <p>来源：食物中糖类的消化吸收、肝糖原分解、非糖物质转化。去路：氧化分解、合成肝糖原和肌糖原、转变为甘油三酯等。</p>
                  <Fx>正常人空腹血糖：3.9~6.1 mmol/L</Fx>
                </>
              ),
            },
            {
              title: "两种激素相抗衡",
              body: (
                <>
                  <p>胰岛素（胰岛 B 细胞）：促进组织细胞摄取、利用和储存葡萄糖，抑制肝糖原分解和非糖物质转化，是唯一能降低血糖的激素。</p>
                  <p>胰高血糖素（胰岛 A 细胞）：促进肝糖原分解和非糖物质转化，升高血糖。肾上腺素也能升高血糖。</p>
                </>
              ),
            },
            {
              title: "分级调节与反馈调节",
              body: (
                <>
                  <Fx>下丘脑 →（TRH）垂体 →（TSH）甲状腺 → 甲状腺激素</Fx>
                  <p>甲状腺激素过多时，抑制下丘脑和垂体的分泌（负反馈）。抗利尿激素由下丘脑合成、垂体释放，促进肾小管和集合管重吸收水。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再过一天看看" sub="先选一个答案，再按“演示一遍”。" />
        <PredictQuiz
          verifyLabel="演示一遍"
          items={[
            {
              q: "饭后半小时左右，胰岛素和胰高血糖素的分泌怎样变化？",
              options: ["胰岛素增加，胰高血糖素减少", "都增加", "胰岛素减少，胰高血糖素增加", "都不变"],
              answer: 0,
              explain: "血糖升高刺激胰岛 B 细胞分泌胰岛素，同时胰高血糖素分泌减少，血糖逐渐回落，多余的葡萄糖合成肝糖原储存起来。",
              verify: () => sim.current?.run({ diabetic: false, events: [{ kind: "meal", t: 30 }] }),
            },
            {
              q: "长时间运动中血糖下降，这时哪种激素分泌增加，促进什么？",
              options: ["胰岛素，促进葡萄糖进入细胞", "胰高血糖素，促进肝糖原分解", "胰高血糖素，促进肌糖原分解为葡萄糖", "都减少"],
              answer: 1,
              explain: "胰高血糖素（以及肾上腺素）分泌增加，促进肝糖原分解和非糖物质转化。肌糖原不能直接分解成葡萄糖补充血糖。",
              verify: () => sim.current?.run({ diabetic: false, events: [{ kind: "ex", t: 60 }] }),
            },
            {
              q: "胰岛 B 细胞受损的患者吃了同样一顿饭，血糖会？",
              options: ["和健康人一样", "升得更高、回落很慢", "不升高", "迅速降低"],
              answer: 1,
              explain: "胰岛素分泌不足，组织细胞摄取、利用、储存葡萄糖的能力弱，血糖升得高、下降慢，空腹时也偏高（1 型糖尿病）。",
              verify: () => sim.current?.run({ diabetic: true, events: [{ kind: "meal", t: 30 }] }),
            },
            {
              q: "给健康人注射较多胰岛素，接下来会出现？",
              options: ["血糖升高", "血糖降低，胰高血糖素分泌随后增加", "胰岛素分泌增加", "没有变化"],
              answer: 1,
              explain: "血糖快速下降，可能出现头晕、心慌等低血糖症状；低血糖又刺激胰高血糖素分泌，把血糖拉回来。",
              verify: () => sim.current?.run({ diabetic: false, events: [{ kind: "ins", t: 30 }] }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：血液里有多少葡萄糖</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某人空腹血糖为 {p.c} mmol/L，血浆约 {p.V} L，组织细胞每分钟从血浆中摄取约 {p.m} mg 葡萄糖（数据为示意）。葡萄糖的摩尔质量为 180 g/mol。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>1 mmol/L 葡萄糖 = 180 mg/L = 18 mg/dL。</li>
              <li>算出来就能理解：血糖必须不断补充，肝糖原是最直接的“仓库”。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="xuetang" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
