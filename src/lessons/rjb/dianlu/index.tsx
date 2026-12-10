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
import { BoardSim, type BoardHandle } from "@/sims/board/sim";
import { CircuitSim, type CircuitHandle } from "@/sims/circuit/sim";
import { ResistivitySim, type WireHandle } from "@/sims/resistivity/sim";

type Ex = { E: number; R1: number; R2: number; R3: number };
const EX: Ex[] = [
  { E: 12, R1: 2, R2: 6, R3: 3 },
  { E: 9, R1: 4, R2: 10, R3: 10 },
  { E: 6, R1: 1, R2: 4, R3: 12 },
  { E: 24, R1: 5, R2: 20, R3: 30 },
];
const ans = (p: Ex) => {
  const R23 = (p.R2 * p.R3) / (p.R2 + p.R3),
    R = p.R1 + R23,
    I = p.E / R;
  return { R23, R, I, U1: I * p.R1 };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "R23",
    label: () => "R₂ 与 R₃ 并联后的等效电阻",
    unit: "Ω",
    answer: (p) => ans(p).R23,
    hints: () => ["并联：1/R = 1/R₂ + 1/R₃。", "两个电阻并联可以直接用 R = R₂R₃/(R₂ + R₃)。", "并联后的电阻比其中任何一个都小。"],
    solution: (p) => `R₂₃ = ${p.R2} × ${p.R3} ÷ (${p.R2} + ${p.R3}) = ${fm(ans(p).R23)} Ω。`,
    diagnose: (a, p) => (near(a, p.R2 + p.R3) ? "这是串联的算法。并联后电阻变小。" : null),
  },
  {
    key: "R",
    label: () => "电路的总电阻",
    unit: "Ω",
    answer: (p) => ans(p).R,
    hints: () => ["R₁ 与并联部分是串联关系。", "串联电阻直接相加。", "R = R₁ + R₂₃。"],
    solution: (p) => `R = ${p.R1} + ${fm(ans(p).R23)} = ${fm(ans(p).R)} Ω。`,
  },
  {
    key: "I",
    label: () => "干路电流",
    unit: "A",
    answer: (p) => ans(p).I,
    hints: () => ["电源内阻不计，整个电路两端电压就是 E。", "I = E / R。", "用 (2) 的总电阻。"],
    solution: (p) => `I = ${p.E} ÷ ${fm(ans(p).R)} = ${fm(ans(p).I)} A。`,
    diagnose: (a, p) => (near(a, p.E / (p.R1 + p.R2 + p.R3)) ? "R₂ 和 R₃ 是并联，不能三个直接相加。" : null),
  },
  {
    key: "U1",
    label: () => "R₁ 两端的电压",
    unit: "V",
    answer: (p) => ans(p).U1,
    hints: () => ["串联电路中电流处处相等。", "U₁ = IR₁。", "也可以用串联分压：U₁ : U₂₃ = R₁ : R₂₃。"],
    solution: (p) => `U₁ = IR₁ = ${fm(ans(p).I)} × ${p.R1} = ${fm(ans(p).U1)} V，并联部分两端电压为 ${fm(p.E - ans(p).U1)} V。`,
  },
];

export default function DianluLesson() {
  const sim = React.useRef<CircuitHandle>(null);
  const board = React.useRef<BoardHandle>(null);
  const wire = React.useRef<WireHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="电路及其应用"
        where={
          <>
            人教版 必修第三册 · 第十一章
            <br />
            电流、电阻定律、串联和并联
          </>
        }
        lede="先自己接电路：选一种元件点到虚线格上，选「导线」可以按住拖动连线。红点代表电流，流得越快电流越大；灯越亮功率越大。"
      />
      <Band className="pt-0">
        <BoardSim ref={board} initial="series" />
      </Band>

      <Band ruled>
        <BandTitle title="串联分压、并联分流" sub="把两个电阻换成可以连续调节的，看电压、电流怎样分配。" />
        <div className="mt-5">
          <CircuitSim ref={sim} modes={["series", "parallel"]} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="导体的电阻" sub="同种材料，电阻与长度成正比、与横截面积成反比。" />
        <div className="mt-5">
          <ResistivitySim ref={wire} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="四个要点" sub="分析电路先看连接方式：电流只有一条路是串联，有分叉是并联。" />
        <ConceptCards
          items={[
            {
              title: "电流和电阻",
              body: (
                <>
                  <Fx>
                    <i>I</i> = <i>q</i>/<i>t</i>，<i>R</i> = <i>U</i>/<i>I</i>
                  </Fx>
                  <p>电流方向规定为正电荷定向移动的方向。R = U/I 是定义式，电阻由导体本身决定。</p>
                </>
              ),
            },
            {
              title: "电阻定律",
              body: (
                <>
                  <Fx>
                    <i>R</i> = <i>ρl</i>/<i>S</i>
                  </Fx>
                  <p>ρ 是电阻率，由材料和温度决定。金属的电阻率随温度升高而增大。</p>
                </>
              ),
            },
            {
              title: "串联",
              body: (
                <>
                  <Fx>
                    <i>R</i> = <i>R</i>
                    <sub>1</sub> + <i>R</i>
                    <sub>2</sub>
                  </Fx>
                  <p>电流处处相等，电压按电阻成正比分配：电阻大的分得电压多。</p>
                </>
              ),
            },
            {
              title: "并联",
              body: (
                <>
                  <Fx>
                    1/<i>R</i> = 1/<i>R</i>
                    <sub>1</sub> + 1/<i>R</i>
                    <sub>2</sub>
                  </Fx>
                  <p>各支路电压相等，电流按电阻成反比分配。并联的支路越多，总电阻越小。</p>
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
              q: "两灯串联，闭合开关用导线把 L₁ 两端连起来，L₂ 会？",
              options: ["熄灭", "变亮", "亮度不变", "变暗"],
              answer: 1,
              explain: "L₁ 被短路，电流几乎都从导线走，L₁ 熄灭；电路总电阻减半，电流变大，L₂ 两端电压变为整个电源电压，变亮。",
              verify: () => board.current?.go({ preset: "shorted", patch: { "h-0-2": { closed: true } }, select: "h-1-3" }),
            },
            {
              q: "串联电路中把 R₁ 调大，R₂ 两端的电压会？",
              options: ["变大", "变小", "不变", "先变大后变小"],
              answer: 1,
              explain: "总电阻变大，电流变小，R₂ 两端电压 IR₂ 变小；R₁ 分得的电压变多。",
              verify: () => sim.current?.go({ mode: "series", c: { E: 6, R1: 80, R2: 20 } }),
            },
            {
              q: "并联电路中把 R₂ 调小，干路电流会？",
              options: ["变大", "变小", "不变", "无法判断"],
              answer: 0,
              explain: "R₂ 支路电流 E/R₂ 变大，R₁ 支路不受影响，干路电流变大。看下面那条支路的红点流得更快了。",
              verify: () => sim.current?.go({ mode: "parallel", c: { E: 6, R1: 20, R2: 5 } }),
            },
            {
              q: "同种材料的导线，长度加倍、直径也加倍，电阻变为原来的？",
              options: ["2 倍", "4 倍", "1/2", "不变"],
              answer: 2,
              explain: "R ∝ l/S，S ∝ d²。长度 ×2，面积 ×4，电阻变为 2/4 = 1/2。",
              verify: () => wire.current?.go({ L: 1, d: 0.6, mat: "con" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：混联电路</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：电源电动势 E = {p.E} V，内阻不计。R₁ = {p.R1} Ω 与“R₂ = {p.R2} Ω 和 R₃ = {p.R3} Ω 的并联部分”串联。求：
            </p>
          )}
        />
      </Band>

      <ChapterMap course={RJB} current="dianlu" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
