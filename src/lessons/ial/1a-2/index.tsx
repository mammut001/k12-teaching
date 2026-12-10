"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { IAL } from "@/lib/curriculum";
import { fm } from "@/lib/utils";
import { MotionGraphsSim, type MotionSimHandle } from "@/sims/motion-graphs/sim";

type Ex = { V: number; t1: number; t2: number; t3: number };
const EX: Ex[] = [
  { V: 20, t1: 10, t2: 30, t3: 5 },
  { V: 12, t1: 4, t2: 10, t3: 6 },
  { V: 30, t1: 15, t2: 20, t3: 10 },
  { V: 8, t1: 2, t2: 5, t3: 4 },
];
const ans = (p: Ex) => {
  const d = 0.5 * p.V * p.t1 + p.V * p.t2 + 0.5 * p.V * p.t3;
  return { a: p.V / p.t1, dec: p.V / p.t3, d, avg: d / (p.t1 + p.t2 + p.t3) };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "Calculate the acceleration during the first stage.",
    unit: "m s⁻²",
    answer: (p) => ans(p).a,
    hints: (p) => ["加速度 = v–t 图像的斜率（gradient）。", "第一段从 0 加到 V，用时 t₁。", `a = ${p.V} ÷ ${p.t1}`],
    solution: (p) => `a = Δv / Δt = ${p.V} ÷ ${p.t1} = ${fm(ans(p).a)} m s⁻²。`,
    diagnose: (a, p) => (near(a, p.t1 / p.V) ? "除反了：a = Δv ÷ Δt。" : null),
  },
  {
    key: "dec",
    label: () => "Calculate the magnitude of the deceleration during the last stage.",
    unit: "m s⁻²",
    answer: (p) => ans(p).dec,
    hints: (p) => ["最后一段从 V 减到 0。", "问的是 magnitude（大小），不用写负号。", `${p.V} ÷ ${p.t3}`],
    solution: (p) => `deceleration = ${p.V} ÷ ${p.t3} = ${fm(ans(p).dec)} m s⁻²（加速度为 −${fm(ans(p).dec)} m s⁻²）。`,
    check: (a, w) => near(Math.abs(a), w),
  },
  {
    key: "d",
    label: () => "Calculate the total distance travelled.",
    unit: "m",
    answer: (p) => ans(p).d,
    hints: () => ["位移 = v–t 图像下的面积（area under the graph）。", "图像由三块组成：三角形 + 长方形 + 三角形。", "三角形面积 = ½ × 底 × 高。"],
    solution: (p) => `面积 = ½ × ${p.t1} × ${p.V} + ${p.t2} × ${p.V} + ½ × ${p.t3} × ${p.V} = ${fm(ans(p).d)} m。`,
    diagnose: (a, p) => (near(a, p.V * (p.t1 + p.t2 + p.t3)) ? "加速和减速两段不是匀速，要用三角形面积，不是长方形。" : null),
  },
  {
    key: "avg",
    label: () => "Calculate the average speed for the whole journey.",
    unit: "m s⁻¹",
    answer: (p) => ans(p).avg,
    hints: (p) => ["average speed = total distance ÷ total time。", `总时间 = ${p.t1} + ${p.t2} + ${p.t3} s。`, "用 (c) 的答案除以总时间。"],
    solution: (p) => `average speed = ${fm(ans(p).d)} ÷ ${p.t1 + p.t2 + p.t3} = ${fm(ans(p).avg)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, p.V / 2) ? "不能把最大速度除以 2：只有全程匀加速时才这样算。" : null),
  },
];

export default function Ial1A2Lesson() {
  const sim = React.useRef<MotionSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.2 运动图像"
        en="Motion graphs"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 12–14 页
          </>
        }
        lede="同一段运动画成 displacement–time 和 velocity–time 两张图。选一个情景播放，看斜率（gradient）和面积（area）分别代表什么。"
      />
      <Band className="pt-0">
        <MotionGraphsSim ref={sim} lang="ial" />
      </Band>

      <Band ruled>
        <BandTitle title="读图只看两样：斜率和面积" sub="考试里几乎每道运动图像题，都在问某一段的 gradient 或某块 area。" />
        <ConceptCards
          items={[
            {
              title: "位移–时间图",
              en: "displacement–time graph",
              body: (
                <>
                  <Fx>gradient = velocity</Fx>
                  <p>直线表示匀速；水平线表示静止；曲线表示速度在变。某一时刻的瞬时速度，用那一点切线（tangent）的斜率求。</p>
                </>
              ),
            },
            {
              title: "速度–时间图",
              en: "velocity–time graph",
              body: (
                <>
                  <Fx>gradient = acceleration</Fx>
                  <Fx>area = displacement</Fx>
                  <p>时间轴下方的面积表示反方向的位移。求总路程（distance）时取绝对值相加，求位移时带符号相加。</p>
                </>
              ),
            },
            {
              title: "加速度–时间图",
              en: "acceleration–time graph",
              body: (
                <>
                  <Fx>area = change in velocity</Fx>
                  <p>匀加速运动在 a–t 图上是一条水平线。自由落体的 a–t 图是 a = −9.81 m s⁻² 的水平线（取向上为正）。</p>
                </>
              ),
            },
            {
              title: "考试怎么写",
              en: "exam technique",
              body: (
                <>
                  <p>求斜率时在直线上取一个尽量大的三角形，写出 Δv 和 Δt 的读数。求曲线某点的瞬时速度，先画切线再取三角形。</p>
                  <p>“Show that” 的题要把计算过程写全，最后结果多保留一位有效数字。</p>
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
              q: "A horizontal line on a displacement–time graph means the object is…",
              options: ["moving at constant velocity", "stationary", "accelerating", "moving backwards"],
              answer: 1,
              explain: "水平线的斜率为 0，速度为 0，物体静止。看“走走停停”的第 4–7 s：s–t 是水平线，v–t 落在 0。",
              verify: () => sim.current?.go({ preset: "stopgo", t: 5.5, t1: 4, opt: { sec: true, tan: true, area: false } }),
            },
            {
              q: "On a velocity–time graph, area below the time axis represents…",
              options: ["negative acceleration", "displacement in the opposite direction", "nothing", "distance gained"],
              answer: 1,
              explain: "速度为负表示向反方向运动，这段面积就是反方向的位移。看“倒车再前进”：前 3 s 的面积在轴下方，s–t 图先往下走。",
              verify: () => sim.current?.go({ preset: "reverse", opt: { area: true, sec: false, tan: false }, play: true }),
            },
            {
              q: "A car brakes uniformly to rest. Its velocity–time graph is…",
              options: ["a horizontal line", "a straight line sloping down", "a curve getting steeper", "a vertical line"],
              answer: 1,
              explain: "匀减速时加速度恒定且为负，v–t 是一条向下倾斜的直线；s–t 则是一条越来越平的曲线。",
              verify: () => sim.current?.go({ preset: "brake", opt: { tan: true, sec: false, area: false }, play: true }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          labels={["(a)", "(b)", "(c)", "(d)"]}
          heading={
            <>
              <h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">Exam-style 练习</h2>
              <p className="mt-2 text-muted-foreground">题目用英文，提示用中文。先在草稿纸上画出 v–t 图再算。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A car accelerates uniformly from rest to {p.V} m s⁻¹ in {p.t1} s. It then travels at constant velocity for {p.t2} s, and finally decelerates uniformly to rest in {p.t3} s.
              <span className="mt-2 block text-[15px] text-muted-foreground">
                汽车从静止匀加速到 {p.V} m s⁻¹ 用时 {p.t1} s，匀速行驶 {p.t2} s，再匀减速 {p.t3} s 停下。
              </span>
            </p>
          )}
        />
      </Band>

      <ChapterMap course={IAL} current="1a-2" only={["1a"]} title="1A Motion 这一章" sub="章节顺序按 Student Book 1。" />
    </>
  );
}
