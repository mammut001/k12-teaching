"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { sig } from "../_kit";
import { LiudanSim, type LiudanHandle } from "./sim";

type Ex = { V: number; a: number; b: number };
const EX: Ex[] = [
  { V: 40, a: 5, b: 5 },
  { V: 50, a: 10, b: 5 },
  { V: 30, a: 5, b: 5 },
  { V: 60, a: 10, b: 10 },
];
const no2A = (p: Ex) => (4 * (p.V - p.a)) / 5;
const o2B = (p: Ex) => (p.V - 3 * p.b) / 5;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "n",
    label: (p) => <>若剩余气体是 {fm(p.a)} mL O₂，原混合气体中 NO₂ 的体积</>,
    unit: "mL",
    answer: no2A,
    hints: (p) => [
      "剩余 O₂，说明 NO₂ 全部被吸收：4NO₂ + O₂ + 2H₂O = 4HNO₃。",
      <>被吸收的气体共 {fm(p.V)} − {fm(p.a)} = {fm(p.V - p.a)} mL，其中 NO₂ : O₂ = 4 : 1。</>,
      <>V(NO₂) = {fm(p.V - p.a)} × 4/5</>,
    ],
    solution: (p) => <>参加反应的气体 {fm(p.V - p.a)} mL，按 4 : 1 分配，V(NO₂) = {sig(no2A(p))} mL，V(O₂) = {sig(p.V - no2A(p))} mL。</>,
    diagnose: (x, p) => (near(x, (4 * p.V) / 5) ? "剩余的 O₂ 没有参加反应，要先从总体积里减掉。" : near(x, p.V - p.a) ? "被吸收的是 NO₂ 和 O₂ 两种气体，要按 4 : 1 分。" : null),
  },
  {
    key: "o",
    label: () => "这种情况下原混合气体中 O₂ 的体积",
    unit: "mL",
    answer: (p) => p.V - no2A(p),
    hints: (p) => ["O₂ 包括参加反应的和剩余的两部分。", "参加反应的 O₂ 是 NO₂ 的 1/4。", <>V(O₂) = {fm(p.V)} − V(NO₂)</>],
    solution: (p) => <>V(O₂) = {fm(p.V)} − {sig(no2A(p))} = {sig(p.V - no2A(p))} mL（其中 {fm(p.a)} mL 剩余）。</>,
    diagnose: (x, p) => (near(x, no2A(p) / 4) ? "这只是参加反应的 O₂，还要加上剩余的。" : null),
  },
  {
    key: "b",
    label: (p) => <>若同样是 {fm(p.V)} mL 混合气体，最后剩余 {fm(p.b)} mL NO，原混合气体中 O₂ 的体积</>,
    unit: "mL",
    answer: o2B,
    hints: (p) => [
      "剩余 NO，说明 O₂ 用完了，NO₂ 过量。",
      <>过量的 NO₂ 再和水反应：3NO₂ + H₂O = 2HNO₃ + NO，{fm(p.b)} mL NO 来自 {fm(3 * p.b)} mL NO₂。</>,
      <>其余 {fm(p.V)} − {fm(3 * p.b)} mL 按 4 : 1 吸收，O₂ 占 1/5。</>,
    ],
    solution: (p) => (
      <>
        过量 NO₂ = 3 × {fm(p.b)} = {fm(3 * p.b)} mL；其余 {fm(p.V - 3 * p.b)} mL 按 4 : 1 吸收，V(O₂) = {fm(p.V - 3 * p.b)} ÷ 5 = {sig(o2B(p))} mL。
      </>
    ),
    diagnose: (x, p) => (near(x, (p.V - p.b) / 5) ? "剩余的 NO 不是原来的气体，它是过量 NO₂ 与水反应生成的，对应 3 倍体积的 NO₂。" : null),
  },
];

export default function LiudanLesson() {
  const sim = React.useRef<LiudanHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="硫和氮的转化"
        where={
          <>
            人教版 必修第二册 · 第五章 化工生产中的重要非金属元素
            <br />第一节 硫及其化合物 · 第二节 氮及其化合物
          </>
        }
        lede="把含硫、含氮物质按“化合价 × 物质类别”排成一张图，每条箭头就是一个转化。再把 NO₂ 和 O₂ 装进试管倒扣在水里，看剩下多少气体。"
      />
      <Band className="pt-0">
        <LiudanSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个高频考点" sub="上下看化合价（氧化还原），左右看物质类别（酸碱盐）。" />
        <ConceptCards
          items={[
            { title: "SO₂", body: (<><p>酸性氧化物：能和水、碱反应。</p><p>还原性：能被 O₂、氯水、酸性 KMnO₄ 氧化。</p><p>漂白性：使品红褪色，加热又恢复红色（暂时性漂白）。</p></>) },
            { title: "浓硫酸", body: (<><p>吸水性（作干燥剂）、脱水性（使蔗糖变黑）、强氧化性。</p><Fx>Cu + 2H₂SO₄(浓) =△= CuSO₄ + SO₂↑ + 2H₂O</Fx><p>常温下使铁、铝钝化。</p></>) },
            { title: "氮的氧化物", body: (<><p>NO 无色，遇空气立即变红棕色的 NO₂。</p><Fx>3NO₂ + H₂O = 2HNO₃ + NO</Fx><p>NO₂ 和 O₂ 按 4 : 1、NO 和 O₂ 按 4 : 3 可被水完全吸收。</p></>) },
            { title: "硝酸", body: (<><p>强氧化性：浓硝酸被还原成 NO₂，稀硝酸被还原成 NO。</p><p>见光或受热分解，要放在棕色瓶里避光保存。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再做实验" sub="先选一个答案，再按“看一看”。" />
        <PredictQuiz
          verifyLabel="看一看"
          items={[
            {
              q: "把 32 mL NO₂ 和 8 mL O₂ 的混合气体装进试管，倒扣在水中，最后？",
              options: ["剩 8 mL O₂", "剩 NO", "水充满试管", "剩 NO₂"],
              answer: 2,
              explain: "NO₂ : O₂ = 4 : 1，正好按 4NO₂ + O₂ + 2H₂O = 4HNO₃ 完全反应，没有气体剩下，水充满试管。",
              verify: () => sim.current?.tube("no2", 32, 8),
            },
            {
              q: "试管里只有 30 mL NO₂，倒扣在水中，最后剩下？",
              options: ["没有气体", "10 mL NO", "20 mL NO", "10 mL NO₂"],
              answer: 1,
              explain: "3NO₂ + H₂O = 2HNO₃ + NO：3 体积 NO₂ 变成 1 体积 NO，剩 10 mL 无色的 NO，水上升到试管的 2/3。",
              verify: () => sim.current?.tube("no2", 30, 0),
            },
            {
              q: "铜和浓硫酸反应生成 SO₂，硫元素的化合价怎样变化？",
              options: ["+6 → +4，被还原", "+4 → +6，被氧化", "不变", "−2 → +4"],
              answer: 0,
              explain: "H₂SO₄ 中 S 为 +6 价，SO₂ 中为 +4 价，化合价降低，浓硫酸作氧化剂，被还原。这正是浓硫酸强氧化性的体现。",
              verify: () => sim.current?.map("S", 7),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：NO₂ 和 O₂ 混合气体溶于水</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一支试管中装有 {fm(p.V)} mL NO₂ 和 O₂ 的混合气体，倒扣在水槽中，充分反应。气体体积都在同温同压下测定。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先判断剩余的是哪种气体：O₂ 过量剩 O₂，NO₂ 过量最后剩的是 NO。</li>
              <li>剩 NO 时，NO 的体积是过量 NO₂ 的 1/3。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="liudan" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
