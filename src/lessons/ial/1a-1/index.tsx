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

import { AccelSign } from "./accel-sign";
import { ScalarVectorSorter } from "./sorter";
import { TrackSim, type TrackSimHandle } from "./track-sim";

type Ex = { V: number; t: number; e: number; n: number; T: number };
const EX: Ex[] = [
  { V: 27, t: 3, e: 120, n: 160, T: 40 },
  { V: 36, t: 2.5, e: 50, n: 120, T: 40 },
  { V: 54, t: 5, e: 240, n: 70, T: 50 },
  { V: 18, t: 2, e: 150, n: 80, T: 46 },
];
const ans = (p: Ex) => {
  const v = p.V / 3.6;
  const s = Math.hypot(p.e, p.n);
  return { v, a: -v / p.t, sp: (p.e + p.n) / p.T, vel: s / p.T, s, th: (Math.atan2(p.n, p.e) * 180) / Math.PI };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "Convert her speed into m s⁻¹.",
    unit: "m s⁻¹",
    answer: (p) => ans(p).v,
    hints: (p) => [
      "1 h = 3600 s，1 km = 1000 m。",
      "km h⁻¹ 换成 m s⁻¹：先乘 1000，再除以 3600，合起来就是除以 3.6。",
      `${p.V} ÷ 3.6 = ?`,
    ],
    solution: (p) => `${p.V} km h⁻¹ = ${p.V} × 1000 ÷ 3600 = ${fm(ans(p).v)} m s⁻¹。`,
    diagnose: (a, p) =>
      near(a, p.V * 3.6)
        ? "乘反了：km h⁻¹ → m s⁻¹ 是除以 3.6。"
        : near(a, p.V / 60)
          ? "1 小时是 3600 秒，不是 60 秒。"
          : near(a, (p.V * 1000) / 60)
            ? "这是 m min⁻¹，还要再除以 60。"
            : null,
  },
  {
    key: "a",
    label: (p) => `She brakes and comes to rest in ${fm(p.t)} s. Calculate her acceleration.`,
    unit: "m s⁻²",
    answer: (p) => ans(p).a,
    hints: (p) => [
      <>
        加速度 <i>a</i> = (<i>v</i> − <i>u</i>) / <i>t</i>。这里 <i>u</i> 和 <i>v</i> 各是多少？
      </>,
      <>
        <i>u</i> 是刹车前的速度（第 (a) 问的答案），<i>v</i> = 0，因为她停下来了。
      </>,
      <>
        <i>a</i> = (0 − <i>u</i>) ÷ {fm(p.t)}，注意正负号。
      </>,
    ],
    solution: (p) => (
      <>
        <i>a</i> = (0 − {fm(ans(p).v)}) ÷ {fm(p.t)} = {fm(ans(p).a)} m s⁻²。负号表示加速度方向与运动方向相反（减速）。
      </>
    ),
    diagnose: (a, p) =>
      near(a, -ans(p).a)
        ? "大小对了，但方向错了：停下来是减速，加速度和运动方向相反，应为负值。"
        : near(Math.abs(a), p.V / p.t)
          ? "速度要先换成 m s⁻¹ 再算。"
          : null,
  },
  {
    key: "sp",
    label: (p) =>
      `Earlier, she rode ${p.e} m due east and then ${p.n} m due north, taking ${p.T} s in total. Calculate her average speed for this part of the journey.`,
    unit: "m s⁻¹",
    answer: (p) => ans(p).sp,
    hints: (p) => ["平均速率 = 总路程 ÷ 总时间。", `总路程是两段加起来：${p.e} m + ${p.n} m。`, `(${p.e} + ${p.n}) ÷ ${p.T} = ?`],
    solution: (p) => `平均速率 = (${p.e} + ${p.n}) ÷ ${p.T} = ${fm(ans(p).sp)} m s⁻¹。`,
    diagnose: (a, p) => (near(a, ans(p).vel) ? "这是位移除以时间，算的是平均速度的大小。平均速率要用总路程。" : null),
  },
  {
    key: "vel",
    label: () => "Calculate the magnitude of her average velocity for this part of the journey.",
    unit: "m s⁻¹",
    answer: (p) => ans(p).vel,
    hints: (p) => [
      "平均速度 = 位移 ÷ 时间。位移是从起点到终点的直线距离。",
      "向东和向北互相垂直，用勾股定理求位移的大小。",
      `√(${p.e}² + ${p.n}²) ÷ ${p.T} = ?`,
    ],
    solution: (p) => {
      const A = ans(p);
      return `位移 = √(${p.e}² + ${p.n}²) = ${fm(A.s)} m，平均速度 = ${fm(A.s)} ÷ ${p.T} = ${fm(A.vel)} m s⁻¹，方向东偏北 ${A.th.toFixed(1)}°（tanθ = ${p.n}/${p.e}）。考试中最好把方向也写上。`;
    },
    diagnose: (a, p) =>
      near(a, ans(p).sp)
        ? "这是总路程除以时间（平均速率）。位移是起点到终点的直线，不是两段相加。"
        : near(a, Math.abs(p.e - p.n) / p.T)
          ? "两段互相垂直，不能直接相减，要用勾股定理。"
          : null,
  },
];

export default function Ial1A1Lesson() {
  const sim = React.useRef<TrackSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/ial", label: "IAL 目录" }}
        title="1A.1 速度与加速度"
        en="Velocity and acceleration"
        where={
          <>
            Edexcel IAL Physics · Unit 1 · 1A Motion
            <br />
            Student Book 1 第 10–11 页 · 考纲 1.3.1、1.3.4
          </>
        }
        lede="跑一圈 400 m，你跑了多远？离起点有多远？这两个问题答案不一样，这一节就讲为什么。拖动时间或按“播放”，看路程（distance）和位移（displacement）怎样分开。"
      />
      <Band className="pt-0">
        <TrackSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四组要分清的概念" sub="这一节的考点几乎都在“标量还是矢量”上。每一组左边是标量，右边是对应的矢量。" />
        <ConceptCards
          items={[
            {
              title: "标量 vs 矢量",
              en: "scalar vs vector",
              body: (
                <>
                  <p>
                    标量只有大小（magnitude）。矢量既有大小又有方向（direction），书写时用粗体，如{" "}
                    <b>
                      <i>v</i>
                    </b>
                    。
                  </p>
                  <p>标量：路程、速率、质量、时间、能量。矢量：位移、速度、加速度、力、动量。</p>
                </>
              ),
            },
            {
              title: "路程 vs 位移",
              en: "distance vs displacement",
              body: (
                <>
                  <p>路程是实际走过的路径长度。位移是从起点指向终点的直线，带方向。</p>
                  <Fx>
                    跑一圈：<i>d</i> = 400 m，<i>s</i> = 0
                  </Fx>
                </>
              ),
            },
            {
              title: "速率 vs 速度",
              en: "speed vs velocity",
              body: (
                <>
                  <Fx>
                    speed = <i>d</i> / <i>t</i>
                  </Fx>
                  <Fx>
                    <b>
                      <i>v</i>
                    </b>{" "}
                    = <i>s</i> / <i>t</i> = Δ<i>s</i> / Δ<i>t</i>
                  </Fx>
                  <p>
                    平均速率 = 总路程 ÷ 总时间（average speed）。某一时刻的速率叫瞬时速率（instantaneous speed），1A.2
                    会用路程–时间图像的切线斜率来求。
                  </p>
                </>
              ),
            },
            {
              title: "加速度",
              en: "acceleration",
              body: (
                <>
                  <Fx>
                    <b>
                      <i>a</i>
                    </b>{" "}
                    = (<i>v</i> − <i>u</i>) / <i>t</i> = Δ<i>v</i> / Δ<i>t</i>
                  </Fx>
                  <p>
                    <i>u</i> 是初速度，<i>v</i> 是末速度，单位 m s⁻²。加速度是矢量：只改变方向、速率不变，也是在加速。减速（deceleration）就是负的加速度。
                  </p>
                </>
              ),
            },
          ]}
        />
        <p className="mt-5 max-w-[60em] rounded-md bg-panel px-4 py-3 text-[15px]">
          <b>中文和英文对不上的地方：</b>中文课本里的“速度”指 velocity（矢量），“速率”才是 speed（标量）。IAL 考试里两个词不能混用，写
          speed 的地方不要求方向，写 velocity 的地方要写方向。单位写法也不同：IAL 写 m s⁻¹、m s⁻²，不写 m/s。
        </p>
      </Band>

      <Band ruled>
        <BandTitle title="两个小练习" />
        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="text-[22px] font-semibold">标量还是矢量？</h3>
            <p className="mt-2 text-muted-foreground">每个量点一下你的判断，马上给反馈。</p>
            <ScalarVectorSorter />
          </div>
          <div>
            <h3 className="text-[22px] font-semibold">加速度的正负</h3>
            <p className="mt-2 text-muted-foreground">
              取向右为正方向。拖动初速度 <i>u</i>、末速度 <i>v</i> 和时间 <i>t</i>，看 Δ<i>v</i> 指向哪边。
            </p>
            <AccelSign />
          </div>
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再到跑道上验证" sub="先选一个答案，再按“到跑道上看”，模拟会跳到对应时刻，然后告诉你为什么。" />
        <PredictQuiz
          verifyLabel="到跑道上看"
          items={[
            {
              q: "以 8 m s⁻¹ 跑完整整一圈 400 m，平均速度（average velocity）是多少？",
              options: ["8 m s⁻¹", "400 m ÷ 50 s", "0", "无法确定"],
              answer: 2,
              explain:
                "回到起点，位移为 0，所以平均速度为 0。8 m s⁻¹ 是平均速率：400 m ÷ 50 s。这正是 speed 和 velocity 的区别。",
              verify: () => sim.current?.go(400, { s: true }, 8),
            },
            {
              q: "在弯道上保持速率不变地跑，有没有加速度？",
              options: ["没有，速率没变", "有，速度方向在变", "只有起跑时有", "取决于跑得多快"],
              answer: 1,
              explain:
                "加速度是速度的变化率，速度是矢量。弯道上方向一直在变，Δv 不为零，所以有加速度（这里约 2 m s⁻²）。跑者身上的黑色箭头就是 2 s 内的 Δv。",
              verify: () => sim.current?.go(150, { dv: true, v: true }),
            },
            {
              q: "跑到 300 m（第二条直道的终点），位移的方向是？",
              options: ["正东", "正北", "西偏北", "正西"],
              answer: 1,
              explain: "300 m 处正好在起点的正北方，位移约 63.7 m，方向正北。路程是 300 m，比位移大得多。",
              verify: () => sim.current?.go(300, { s: true, c: true }),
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
              <p className="mt-2 text-muted-foreground">题目用英文，和考试一样；提示用中文。每问最多 3 条提示，用完可以看解析。</p>
            </>
          }
          stem={(p, i, n) => (
            <p>
              <b>
                Question {i + 1} of {n}.
              </b>{" "}
              A cyclist is riding along a straight road at {p.V} km h⁻¹.
              <span className="mt-2 block text-[15px] text-muted-foreground">一名骑自行车的人以 {p.V} km h⁻¹ 沿直路骑行。</span>
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>答案保留 2–3 位有效数字，写上单位 m s⁻¹ 或 m s⁻²。</li>
              <li>问 velocity 或 acceleration 时，最好写出方向或正负号。</li>
              <li>平均速率要用总路程除以总时间，不是把几段速率取平均。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap
        course={IAL}
        current="1a-1"
        only={["1a"]}
        title="1A Motion 这一章"
        sub="章节顺序按 Student Book 1。每节配一个能动手的模拟，结构和本页一样。"
      />
    </>
  );
}
