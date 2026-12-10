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
import { InductionSim, type InductionHandle } from "@/sims/induction/sim";

type Ex = { B: number; S: number; th: number; f: number };
const EX: Ex[] = [
  { B: 0.5, S: 0.2, th: 60, f: 100 },
  { B: 0.4, S: 0.5, th: 60, f: 300 },
  { B: 0.2, S: 0.3, th: 90, f: 150 },
  { B: 1.2, S: 0.05, th: 60, f: 600 },
];
const ans = (p: Ex) => {
  const P1 = p.B * p.S,
    P2 = P1 * Math.cos((p.th * Math.PI) / 180);
  return { P1, P2: Math.abs(P2) < 1e-12 ? 0 : P2, dP: P1 - P2, lam: 3e8 / (p.f * 1e6) };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "P1",
    label: () => "线圈平面与磁场垂直时，穿过线圈的磁通量",
    unit: "Wb",
    answer: (p) => ans(p).P1,
    hints: () => ["磁通量 Φ = BS，S 是与磁场垂直的面积。", "线圈平面与磁场垂直，整个面积都“正对”磁场。", "单位 Wb（韦伯），1 Wb = 1 T·m²。"],
    solution: (p) => `Φ = BS = ${p.B} × ${p.S} = ${fm(ans(p).P1)} Wb。`,
  },
  {
    key: "P2",
    label: (p) => `线圈绕垂直于磁场的轴转过 ${p.th}° 后的磁通量`,
    unit: "Wb",
    answer: (p) => ans(p).P2,
    check: (a, w) => Math.abs(a - w) <= Math.max(0.02 * Math.abs(w), 1e-4),
    hints: () => ["转过 θ 后，有效面积是线圈面积在垂直磁场方向上的投影。", "Φ = BS cosθ。", "θ = 90° 时线圈平面与磁场平行，没有磁感线穿过。"],
    solution: (p) => `Φ = BS cos${p.th}° = ${fm(ans(p).P2)} Wb。`,
    diagnose: (a, p) => (near(a, p.B * p.S * Math.sin((p.th * Math.PI) / 180)) && p.th !== 45 ? "sin 和 cos 用反了：转过 θ 后，有效面积是 S cosθ。" : null),
  },
  {
    key: "dP",
    label: () => "这一过程中磁通量的变化量大小",
    unit: "Wb",
    answer: (p) => ans(p).dP,
    hints: () => ["ΔΦ = |Φ₂ − Φ₁|。", "用 (1)、(2) 的结果相减。", "只要磁通量变了，闭合线圈中就会产生感应电流。"],
    solution: (p) => `ΔΦ = ${fm(ans(p).P1)} − ${fm(ans(p).P2)} = ${fm(ans(p).dP)} Wb。`,
  },
  {
    key: "lam",
    label: (p) => `某电台发射频率为 ${p.f} MHz 的电磁波，它的波长`,
    unit: "m",
    answer: (p) => ans(p).lam,
    hints: () => ["电磁波在真空中的速度 c = 3.0×10⁸ m/s。", "c = λf。", "1 MHz = 10⁶ Hz。"],
    solution: (p) => `λ = c/f = 3×10⁸ ÷ (${p.f}×10⁶) = ${fm(ans(p).lam)} m。`,
    diagnose: (a, p) => (near(a, ans(p).lam * 1e6) || near(a, ans(p).lam / 1e6) ? "注意 MHz 的换算：1 MHz = 10⁶ Hz。" : null),
  },
];

export default function CichangLesson() {
  const sim = React.useRef<InductionHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="电磁感应与电磁波初步"
        where={
          <>
            人教版 必修第三册 · 第十三章
            <br />
            磁场、磁通量、感应电流、电磁波
          </>
        }
        lede="法拉第的实验：把磁铁插进线圈，电流计的指针动了一下；磁铁停住，指针回零。插一插、拔一拔，找出产生感应电流的条件。"
      />
      <Band className="pt-0">
        <InductionSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="产生感应电流的唯一条件：穿过闭合回路的磁通量发生变化。" />
        <ConceptCards
          items={[
            {
              title: "磁场和磁感线",
              body: <p>磁体和电流周围都有磁场。磁感线是闭合曲线，在磁体外部从 N 极到 S 极。磁感应强度 B 描述磁场的强弱和方向，单位 T。</p>,
            },
            {
              title: "磁通量",
              body: (
                <>
                  <Fx>
                    Φ = <i>BS</i> cos<i>θ</i>
                  </Fx>
                  <p>θ 是线圈平面转过的角度（从与磁场垂直的位置算起）。可以理解为穿过线圈的磁感线条数。</p>
                </>
              ),
            },
            {
              title: "感应电流",
              body: <p>闭合回路中磁通量变化就产生感应电流：磁铁插入、拔出，线圈面积或角度改变都可以。磁通量变化越快，电流越大；插入和拔出时电流方向相反。</p>,
            },
            {
              title: "电磁波和能量子",
              body: (
                <>
                  <Fx>
                    <i>c</i> = <i>λf</i>，<i>ε</i> = <i>hν</i>
                  </Fx>
                  <p>麦克斯韦预言、赫兹证实了电磁波，真空中速度 c = 3.0×10⁸ m/s。普朗克提出能量是一份一份的，h = 6.63×10⁻³⁴ J·s。</p>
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
              q: "磁铁插在线圈里不动，电流计指针？",
              options: ["偏向一边不动", "指在零刻度", "来回摆动", "偏转得最大"],
              answer: 1,
              explain: "磁通量虽然很大，但没有变化，所以没有感应电流。关键是“变化”，不是“有磁场”。",
              verify: () => sim.current?.go({ motion: "still" }),
            },
            {
              q: "把磁铁插入得更快，感应电流会？",
              options: ["更大", "更小", "不变", "方向改变"],
              answer: 0,
              explain: "磁通量变化得越快，感应电流越大。把速度调到 ×3 再插入试试。",
              verify: () => sim.current?.go({ motion: "in", speed: 3 }),
            },
            {
              q: "插入和拔出时，感应电流的方向？",
              options: ["相同", "相反", "插入时没有电流", "拔出时没有电流"],
              answer: 1,
              explain: "插入时磁通量增加，拔出时减少，感应电流方向相反：看指针向两边摆。",
              verify: () => sim.current?.go({ motion: "osc", speed: 1 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：磁通量和电磁波</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：面积为 {p.S} m² 的单匝线圈放在磁感应强度 B = {p.B} T 的匀强磁场中。求：
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="cichang" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
