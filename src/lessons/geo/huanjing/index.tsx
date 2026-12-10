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
import { HuanjingSim, type HjHandle } from "./sim";

/** Effluent Qe (m³/s) at Ce (mg/L) into a river Qr at Cr; concentration halves every L km; standard S. */
type Ex = { Qe: number; Ce: number; Qr: number; Cr: number; L: number; x: number; S: number };
const EX: Ex[] = [
  { Qe: 2, Ce: 50, Qr: 38, Cr: 1, L: 20, x: 40, S: 3 },
  { Qe: 1, Ce: 80, Qr: 19, Cr: 2, L: 15, x: 30, S: 4 },
  { Qe: 5, Ce: 30, Qr: 45, Cr: 0.5, L: 25, x: 25, S: 2 },
  { Qe: 0.5, Ce: 120, Qr: 9.5, Cr: 1, L: 10, x: 30, S: 5 },
];
const C0 = (e: Ex) => (e.Qe * e.Ce + e.Qr * e.Cr) / (e.Qe + e.Qr);
const Cx = (e: Ex) => C0(e) * Math.pow(0.5, e.x / e.L);
const Cmax = (e: Ex) => (e.S * (e.Qe + e.Qr) - e.Qr * e.Cr) / e.Qe;
const cut = (e: Ex) => (1 - Cmax(e) / e.Ce) * 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c0",
    label: () => "废水与河水混合均匀后，污染物浓度",
    unit: "mg/L",
    answer: C0,
    hints: (e) => ["混合后浓度 = 污染物总量 ÷ 总水量。", `每秒污染物：${e.Qe} × ${e.Ce} + ${e.Qr} × ${e.Cr}（单位 g）。`, `总水量：${e.Qe} + ${e.Qr} m³/s。`],
    solution: (e) => `(${e.Qe} × ${e.Ce} + ${e.Qr} × ${e.Cr}) ÷ (${e.Qe} + ${e.Qr}) ≈ ${fm(C0(e))} mg/L。`,
    diagnose: (x, e) => (near(x, (e.Ce + e.Cr) / 2) ? "不能简单平均，要按水量加权。" : null),
  },
  {
    key: "cx",
    label: (e) => `只考虑河流自净（每流过 ${e.L} km 浓度减半），下游 ${e.x} km 处的浓度`,
    unit: "mg/L",
    answer: Cx,
    hints: (e) => [`${e.x} km 里有 ${fm(e.x / e.L)} 个 ${e.L} km。`, "每过一个，浓度乘以 1/2。"],
    solution: (e) => `${fm(C0(e))} × (1/2)^${fm(e.x / e.L)} ≈ ${fm(Cx(e))} mg/L。`,
  },
  {
    key: "p",
    label: (e) => `要让混合后的浓度不超过 ${e.S} mg/L，工厂至少要去除废水中百分之几的污染物`,
    unit: "%",
    answer: cut,
    check: (a, w) => near(a, w, 0.02, 0.3) || near(a * 100, w, 0.02, 0.3),
    hints: (e) => [`混合后达标：(${e.Qe} × C废 + ${e.Qr} × ${e.Cr}) ÷ ${e.Qe + e.Qr} ≤ ${e.S}。`, "先求出废水允许的最高浓度 C废。", `去除比例 = 1 − C废 ÷ ${e.Ce}。`],
    solution: (e) => `C废 ≤ (${e.S} × ${e.Qe + e.Qr} − ${e.Qr} × ${e.Cr}) ÷ ${e.Qe} = ${fm(Cmax(e))} mg/L，至少去除 1 − ${fm(Cmax(e))}/${e.Ce} ≈ ${fm(cut(e))}%。`,
    diagnose: (x, e) => (near(x, 100 - cut(e), 0.02, 0.3) ? "这是可以保留的比例，题目问要去除多少。" : null),
  },
];

export default function HuanjingLesson() {
  const sim = React.useRef<HjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="环境与发展：环境问题与可持续发展"
        where={
          <>
            人教版 必修第二册 · 第五章 环境与发展
            <br />
            人类面临的主要环境问题 · 走可持续发展之路 · 中国国家发展战略举例
          </>
        }
        lede="一家工厂往河里排污，河流能自己净化多少？丰水期没事，枯水期为什么就超标了？拖动处理率，看从源头减排有多重要。再看循环经济怎样同时减少资源开采和废物排放。"
      />
      <Band className="pt-0">
        <HuanjingSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "主要环境问题",
              body: (
                <>
                  <p>环境污染：大气污染、水污染、固体废弃物污染等，主要因为排放的污染物超过了环境的自净能力。</p>
                  <p>生态破坏：森林减少、水土流失、土地荒漠化、生物多样性减少等，主要因为不合理地开发利用资源。资源短缺：淡水、能源、矿产等。</p>
                </>
              ),
            },
            {
              title: "环境问题的实质",
              body: (
                <>
                  <p>人类从环境中索取资源的速度超过了资源的再生速度，向环境排放的废弃物超过了环境的自净能力。实质是发展问题，要在发展中解决。</p>
                  <Fx>混合浓度 = （Q废 × C废 + Q河 × C河）÷（Q废 + Q河）</Fx>
                </>
              ),
            },
            {
              title: "可持续发展",
              body: (
                <>
                  <p>既满足当代人的需求，又不损害后代人满足其需求的能力的发展。原则：公平性、持续性、共同性。</p>
                  <p>内涵：生态可持续是基础，经济可持续是条件，社会可持续是目的。</p>
                </>
              ),
            },
            {
              title: "我国的实践",
              body: (
                <>
                  <p>建设生态文明，坚持“绿水青山就是金山银山”；发展循环经济（减量化、再利用、再循环）；实施主体功能区战略、乡村振兴等。</p>
                  <p>个人可以做的：节约资源、垃圾分类、绿色出行、减少一次性用品。</p>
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
              q: "同一家工厂排放同样多的污水，河流在哪个时期更容易超标？",
              options: ["丰水期", "枯水期", "两个时期一样", "取决于工厂规模"],
              answer: 1,
              explain: "枯水期河流流量小，稀释能力弱，同样的污染物混合后浓度更高，更容易超过环境的自净能力。",
              verify: () => sim.current?.go({ mode: "river", qr: 13, treat: 0 }),
            },
            {
              q: "离排污口越远，河水中的污染物浓度一般会",
              options: ["越来越高", "逐渐降低", "保持不变", "突然消失"],
              answer: 1,
              explain: "河流的稀释、沉淀和微生物分解作用使污染物浓度沿程降低，这就是河流的自净作用。",
              verify: () => sim.current?.go({ mode: "river", qr: 38, treat: 0 }),
            },
            {
              q: "把 60% 的废弃物回收再利用，生产同样多的产品，需要开采的资源会",
              options: ["增加", "大约减少到原来的四成", "不变", "减少到零"],
              answer: 1,
              explain: "再生资源代替了 60% 的原生资源，新开采的资源只需原来的 40%，排放的废弃物也同样减少。",
              verify: () => sim.current?.go({ mode: "loop", r: 0.6 }),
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
              q: "环境污染产生的根本原因是",
              options: ["排放的污染物超过了环境的自净能力", "人口太少", "科技太发达", "资源太丰富"],
              answer: 0,
              why: "环境有一定的自净能力（环境容量）；排放量超过它，污染物就会积累，造成污染。",
              show: () => sim.current?.go({ mode: "river", qr: 13, treat: 0 }),
            },
            {
              q: "下列属于生态破坏问题的是",
              options: ["土地荒漠化", "酸雨", "白色污染", "噪声污染"],
              answer: 0,
              why: "过度放牧、过度开垦、过度樵采等不合理利用使土地退化，属于生态破坏。酸雨、白色污染、噪声属于环境污染。",
            },
            {
              q: "可持续发展的“公平性”原则，强调的是",
              options: ["当代人之间、当代人与后代人之间公平地利用资源", "每个国家发展速度相同", "所有人收入一样", "只考虑当代人"],
              answer: 0,
              why: "公平性包括同代人之间的公平（代内公平）和当代人与后代人之间的公平（代际公平）。",
            },
            {
              q: "下列做法体现循环经济“再循环”原则的是",
              options: ["废旧纸张回收后造新纸", "少用一次性筷子", "旧衣服送给别人继续穿", "开车出行"],
              answer: 0,
              why: "再循环是把废弃物加工成再生资源。少用一次性用品是“减量化”，旧物继续使用是“再利用”。",
              wrong: { 1: "这是减量化：从源头减少资源消耗。", 2: "这是再利用：物品不加工直接再次使用。" },
              show: () => sim.current?.go({ mode: "loop", r: 0.5 }),
            },
            {
              q: "治理河流污染，最根本的措施是",
              options: ["从源头减少污染物排放", "在下游多建自来水厂", "等丰水期再排放", "把污水排到更远的河流"],
              answer: 0,
              why: "源头控制（清洁生产、污水处理达标排放）才能真正减少进入河流的污染物；其他做法只是转移或推迟问题。",
              show: () => sim.current?.go({ mode: "river", qr: 13, treat: 0.6 }),
            },
            {
              q: "“绿水青山就是金山银山”体现了",
              options: ["保护生态环境就是保护生产力", "经济发展可以不顾环境", "只要环境不要发展", "环境与发展无关"],
              answer: 0,
              why: "良好的生态环境本身就是财富，可以转化为生态农业、生态旅游等经济价值，环境保护和经济发展可以协调。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：排污口下游的水质</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某工厂每秒向河流排放废水 {e.Qe} m³，废水中某污染物浓度为 {e.Ce} mg/L；排污口上游河水流量 {e.Qr} m³/s，该污染物浓度 {e.Cr} mg/L。假设废水与河水立即混合均匀。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>1 mg/L 等于每立方米水中含 1 g 污染物，所以“流量 × 浓度”就是每秒的污染物质量。</li>
              <li>真实河流的自净还受水温、流速、含氧量等影响。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="huanjing" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
