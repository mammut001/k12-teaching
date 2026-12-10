"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { HC, QuantumSim, type QuantumHandle } from "@/sims/quantum/sim";

type Ex = { phi: number; metal: string; lam: number; nu: number; nl: number };
const EX: Ex[] = [
  { phi: 2.29, metal: "钠", lam: 400, nu: 3, nl: 2 },
  { phi: 4.3, metal: "锌", lam: 200, nu: 2, nl: 1 },
  { phi: 1.9, metal: "铯", lam: 500, nu: 4, nl: 2 },
  { phi: 3.2, metal: "钙", lam: 310, nu: 5, nl: 2 },
];
const E = (p: Ex) => HC / p.lam;
const dE = (p: Ex) => 13.6 * (1 / p.nl ** 2 - 1 / p.nu ** 2);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "E",
    label: () => "入射光子的能量（单位 eV）",
    unit: "eV",
    answer: E,
    hints: () => ["ε = hν = hc/λ。", "hc ≈ 1240 eV·nm（由 h = 6.63×10⁻³⁴ J·s、c = 3×10⁸ m/s 得到）。", "ε = 1240/λ(nm) eV。"],
    solution: (p) => `ε = 1240 ÷ ${p.lam} = ${fm(E(p))} eV。`,
  },
  {
    key: "Ek",
    label: (p) => `照射${p.metal}（逸出功 ${p.phi} eV），光电子的最大初动能`,
    unit: "eV",
    answer: (p) => E(p) - p.phi,
    hints: () => ["爱因斯坦光电效应方程。", "E_k = hν − W₀。", "单位都用 eV。"],
    solution: (p) => `E_k = ${fm(E(p))} − ${p.phi} = ${fm(E(p) - p.phi)} eV。`,
    diagnose: (a, p) => (near(a, E(p) + p.phi) ? "逸出功要减去。" : null),
  },
  {
    key: "Uc",
    label: () => "遏止电压",
    unit: "V",
    answer: (p) => E(p) - p.phi,
    hints: () => ["反向电压把最快的电子也拉回来时，电流为零。", "eU_c = E_k。", "E_k 用 eV 表示时，数值上 U_c = E_k。"],
    solution: (p) => `U_c = E_k/e = ${fm(E(p) - p.phi)} V。`,
  },
  {
    key: "dE",
    label: (p) => `氢原子从 n = ${p.nu} 能级跃迁到 n = ${p.nl} 能级，放出的光子能量（Eₙ = −13.6/n² eV）`,
    unit: "eV",
    answer: dE,
    hints: () => ["玻尔理论：hν = E_m − E_n。", "先算两个能级的能量。", "高能级的能量是负的、但绝对值小。"],
    solution: (p) => `ΔE = ${fm(-13.6 / p.nu ** 2)} − (${fm(-13.6 / p.nl ** 2)}) = ${fm(dE(p))} eV。`,
    diagnose: (a, p) => (near(a, 13.6 / p.nl ** 2) ? "要用两个能级之差。" : null),
  },
];

export default function YuanziLesson() {
  const sim = React.useRef<QuantumHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="原子结构和波粒二象性"
        where={
          <>
            人教版 选择性必修第三册 · 第四章
            <br />
            光电效应、玻尔模型、氢原子光谱、物质波
          </>
        }
        lede="用不同颜色的光照射金属：红光再强也打不出电子，紫光一照就有。调反向电压，找到电流刚好为零的那一点——遏止电压。再看氢原子的能级怎样决定光谱线。"
      />
      <Band className="pt-0">
        <QuantumSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="光既有波动性，又有粒子性；原子的能量是量子化的。" />
        <ConceptCards
          items={[
            {
              title: "光电效应方程",
              body: (
                <>
                  <Fx>
                    <i>E</i>
                    <sub>k</sub> = <i>hν</i> − <i>W</i>
                    <sub>0</sub>
                  </Fx>
                  <p>存在截止频率 ν_c = W₀/h；最大初动能与光强无关；光电子几乎瞬时发射。</p>
                </>
              ),
            },
            {
              title: "遏止电压",
              body: (
                <>
                  <Fx>
                    <i>eU</i>
                    <sub>c</sub> = <i>E</i>
                    <sub>k</sub>
                  </Fx>
                  <p>U_c–ν 图像的斜率是 h/e，与横轴交点是截止频率。</p>
                </>
              ),
            },
            {
              title: "玻尔模型",
              body: (
                <>
                  <Fx>
                    <i>hν</i> = <i>E</i>
                    <sub>m</sub> − <i>E</i>
                    <sub>n</sub>
                  </Fx>
                  <p>氢原子能级 Eₙ = −13.6/n² eV。跃迁到 n = 2 的谱线是巴耳末系，有四条在可见光区。</p>
                </>
              ),
            },
            {
              title: "物质波",
              body: (
                <>
                  <Fx>
                    <i>λ</i> = <i>h</i>/<i>p</i>
                  </Fx>
                  <p>德布罗意：实物粒子也有波动性；电子衍射实验证实了这一点。α 粒子散射实验确立了原子的核式结构。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" />
        <PredictQuiz
          items={[
            {
              q: "用红光（650 nm）照射锌板不能发生光电效应。把光强调到最大，会怎样？",
              options: ["有光电子飞出", "仍然没有光电子", "光电子速度变小", "锌板熔化"],
              answer: 1,
              explain: "每个光子的能量只有约 1.9 eV，小于锌的逸出功 4.3 eV。能不能发生只看频率。",
              verify: () => sim.current?.go({ mode: "photo", lam: 650, I: 1, metal: "zn", Vs: 0 }),
            },
            {
              q: "照射钠的光从 450 nm 换成 300 nm，遏止电压？",
              options: ["变大", "变小", "不变", "变为零"],
              answer: 0,
              explain: "频率变大，光子能量变大，最大初动能变大，需要更大的反向电压才能挡住。",
              verify: () => sim.current?.go({ mode: "photo", lam: 300, I: 0.6, metal: "na", Vs: 0 }),
            },
            {
              q: "氢原子从 n = 3 跃迁到 n = 2，发出的光是？",
              options: ["紫外线", "红光", "紫光", "红外线"],
              answer: 1,
              explain: "ΔE = 1.89 eV，λ ≈ 656 nm，巴耳末系中的红线（Hα）。",
              verify: () => sim.current?.go({ mode: "levels", up: 3, low: 2 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：光电效应与能级跃迁</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：用波长 {p.lam} nm 的光照射{p.metal}板。（hc 取 1240 eV·nm）
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="yuanzi" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
