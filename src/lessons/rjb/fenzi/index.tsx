"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { sci } from "@/lib/utils";
import { GasSim, type GasHandle } from "@/sims/gas/sim";

type Ex = { c: number; ct: string; n: number; S: number };
const EX: Ex[] = [
  { c: 6e-4, ct: "10⁴ mL 溶液中含纯油酸 6 mL", n: 75, S: 110 },
  { c: 2e-3, ct: "500 mL 溶液中含纯油酸 1 mL", n: 50, S: 400 },
  { c: 5e-4, ct: "10⁴ mL 溶液中含纯油酸 5 mL", n: 100, S: 80 },
  { c: 1e-3, ct: "1000 mL 溶液中含纯油酸 1 mL", n: 80, S: 150 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const VmL = (p: Ex) => p.c / p.n;
const d = (p: Ex) => (VmL(p) * 1e-6) / (p.S * 1e-4);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "VmL",
    label: () => "一滴溶液中纯油酸的体积（单位 mL）",
    unit: "mL",
    answer: VmL,
    check: rel,
    hints: () => ["先算 1 mL 溶液中有多少纯油酸。", "再除以 1 mL 的滴数。", "很小的数可以写成 8e-6。"],
    solution: (p) => `V = ${sci(p.c, 2)} mL ÷ ${p.n} = ${sci(VmL(p), 3)} mL。`,
  },
  {
    key: "V",
    label: () => "换算成立方米",
    unit: "m³",
    answer: (p) => VmL(p) * 1e-6,
    check: rel,
    hints: () => ["1 mL = 1 cm³。", "1 cm³ = 10⁻⁶ m³。", "乘以 10⁻⁶。"],
    solution: (p) => `V = ${sci(VmL(p) * 1e-6, 3)} m³。`,
    diagnose: (a, p) => (rel(a, VmL(p) * 1e-3) ? "1 mL = 10⁻⁶ m³，不是 10⁻³。" : null),
  },
  {
    key: "d",
    label: (p) => `油膜面积为 ${p.S} cm²，估算油酸分子的直径`,
    unit: "m",
    answer: d,
    check: rel,
    hints: () => ["把油膜看成单分子层，厚度就是分子直径。", "d = V/S。", "面积换成 m²：1 cm² = 10⁻⁴ m²。"],
    solution: (p) => `d = ${sci(VmL(p) * 1e-6, 3)} ÷ ${sci(p.S * 1e-4, 3)} = ${sci(d(p), 3)} m。`,
    diagnose: (a, p) => (rel(a, (VmL(p) * 1e-6) / p.S) ? "面积要换成 m²。" : null),
  },
  {
    key: "N",
    label: () => "按这个直径，1 m 长的距离上能紧挨着排多少个分子",
    unit: "个",
    answer: (p) => 1 / d(p),
    check: rel,
    hints: () => ["个数 = 长度 / 每个分子的直径。", "N = 1/d。", "数量级约 10⁹。"],
    solution: (p) => `N = 1 ÷ ${sci(d(p), 3)} = ${sci(1 / d(p), 3)} 个。`,
  },
];

export default function FenziLesson() {
  const sim = React.useRef<GasHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="分子动理论"
        where={
          <>
            人教版 选择性必修第三册 · 第一章
            <br />
            分子大小、布朗运动、分子速率分布、内能
          </>
        }
        lede="液体里的小颗粒为什么不停地乱动？打开“显示液体分子”看看：是四面八方的分子撞击它，而且撞得并不均匀。"
      />
      <Band className="pt-0">
        <GasSim ref={sim} modes={["brownian", "gas"]} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="物体由大量分子组成；分子永不停息地做无规则运动；分子间有相互作用力。" />
        <ConceptCards
          items={[
            {
              title: "分子的大小",
              body: (
                <>
                  <Fx>
                    <i>d</i> = <i>V</i>/<i>S</i>
                  </Fx>
                  <p>油膜法估测：直径约 10⁻¹⁰ m 数量级。阿伏加德罗常数 N_A = 6.02×10²³ mol⁻¹。</p>
                </>
              ),
            },
            {
              title: "布朗运动",
              body: <p>悬浮小颗粒的无规则运动，是液体分子无规则运动的反映。颗粒越小、温度越高，布朗运动越明显。它本身不是分子运动。</p>,
            },
            {
              title: "分子速率分布",
              body: <p>大量分子的速率呈“中间多、两头少”的分布。温度升高，速率大的分子比例增大，分布峰向右移。</p>,
            },
            {
              title: "内能",
              body: <p>物体中所有分子的动能和势能之和。温度是分子平均动能的标志；分子势能与分子间距离（体积）有关。</p>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "把温度从 300 K 升高到 600 K，小颗粒的布朗运动？",
              options: ["更剧烈", "更缓慢", "不变", "停止"],
              answer: 0,
              explain: "液体分子运动更快，撞击更猛烈，颗粒的无规则运动更明显。看红色轨迹变长变乱。",
              verify: () => sim.current?.go({ mode: "brownian", T: 600, size: 14 }),
            },
            {
              q: "换一个更大的颗粒，布朗运动？",
              options: ["更明显", "更不明显", "不变", "变成直线运动"],
              answer: 1,
              explain: "颗粒越大，同时撞击它的分子越多，各方向的撞击越趋于平衡，质量也越大，运动越不明显。",
              verify: () => sim.current?.go({ mode: "brownian", T: 300, size: 24 }),
            },
            {
              q: "气体温度升高，分子速率分布曲线的峰？",
              options: ["向速率小的方向移", "向速率大的方向移", "不动", "消失"],
              answer: 1,
              explain: "平均动能增大，速率大的分子占比增加。拖动温度滑块看直方图。",
              verify: () => sim.current?.go({ mode: "gas", T: 550, vol: 1 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：油膜法估测分子大小</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：配制的油酸酒精溶液，每 {p.ct}；用注射器测得 1 mL 溶液有 {p.n} 滴。一滴溶液在水面上散开形成单分子油膜。
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="fenzi" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
