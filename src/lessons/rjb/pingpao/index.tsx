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

import { ProjectileSim, type ProjSimHandle } from "./sim";

type Ex = { h: number; v0: number };
const EX: Ex[] = [
  { h: 20, v0: 15 },
  { h: 5, v0: 10 },
  { h: 45, v0: 40 },
  { h: 7.2, v0: 9 },
  { h: 1.8, v0: 8 },
  { h: 20, v0: 20 },
];
const ans = (p: Ex) => {
  const t = Math.sqrt(p.h / 5),
    vy = 10 * t;
  return { t, vy, x: p.v0 * t, v: Math.hypot(p.v0, vy), th: (Math.atan2(vy, p.v0) * 180) / Math.PI };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "t",
    label: () => (
      <>
        落地所用的时间 <i>t</i>
      </>
    ),
    unit: "s",
    answer: (p) => ans(p).t,
    hints: (p) => [
      "竖直方向是什么运动？它和水平初速度有没有关系？",
      <>
        竖直方向是自由落体，满足 <i>h</i> = ½<i>gt</i>²。
      </>,
      <>
        <i>t</i> = √(2<i>h</i>/<i>g</i>) = √(2 × {fm(p.h)} ÷ 10)，算一下。
      </>,
    ],
    solution: (p) => (
      <>
        由 <i>h</i> = ½<i>gt</i>² 得 <i>t</i> = √(2<i>h</i>/<i>g</i>) = {fm(ans(p).t)} s。
      </>
    ),
    diagnose: (a, p) =>
      near(a, (2 * p.h) / 10)
        ? "像是忘了开根号：从 h = ½gt² 解出来的是 t²。"
        : near(a, p.h / p.v0)
          ? "竖直方向的运动和 v₀ 无关，不能用 h ÷ v₀。"
          : null,
  },
  {
    key: "x",
    label: () => (
      <>
        水平位移 <i>x</i>
      </>
    ),
    unit: "m",
    answer: (p) => ans(p).x,
    hints: (p) => [
      "水平方向受力吗？是什么运动？",
      <>
        水平方向是匀速直线运动：<i>x</i> = <i>v</i>
        <sub>0</sub>
        <i>t</i>。
      </>,
      <>
        <i>x</i> = {fm(p.v0)} × <i>t</i>，<i>t</i> 用第 (1) 问的结果。
      </>,
    ],
    solution: (p) => (
      <>
        <i>x</i> = <i>v</i>
        <sub>0</sub>
        <i>t</i> = {fm(p.v0)} × {fm(ans(p).t)} = {fm(ans(p).x)} m。
      </>
    ),
    diagnose: (a, p) => (near(a, Math.hypot(ans(p).x, p.h)) ? "这是位移的大小（斜线长度），题目问的是水平位移。" : null),
  },
  {
    key: "v",
    label: () => (
      <>
        落地速度的大小 <i>v</i>
      </>
    ),
    unit: "m/s",
    answer: (p) => ans(p).v,
    hints: (p) => [
      <>
        落地时速度有两个分量：水平分量是 <i>v</i>
        <sub>0</sub>，竖直分量是多少？
      </>,
      <>
        竖直分速度 <i>v</i>
        <sub>y</sub> = <i>gt</i>，再合成：<i>v</i> = √(<i>v</i>
        <sub>0</sub>² + <i>v</i>
        <sub>y</sub>²)。
      </>,
      <>
        <i>v</i> = √({fm(p.v0)}² + (10 × <i>t</i>)²)。
      </>,
    ],
    solution: (p) => {
      const A = ans(p);
      return (
        <>
          <i>v</i>
          <sub>y</sub> = <i>gt</i> = {fm(A.vy)} m/s，<i>v</i> = √({fm(p.v0)}² + {fm(A.vy)}²) = {fm(A.v)} m/s。
        </>
      );
    },
    diagnose: (a, p) => {
      const A = ans(p);
      if (near(a, p.v0 + A.vy)) return "速度是矢量，两个分速度要用勾股定理合成，不能直接相加。";
      if (near(a, A.vy)) return "这只是竖直分速度，还要和水平速度 v₀ 合成。";
      return null;
    },
  },
  {
    key: "th",
    label: () => (
      <>
        落地速度与水平方向的夹角 <i>θ</i>
      </>
    ),
    unit: "°",
    answer: (p) => ans(p).th,
    check: (a, want) => Math.abs(a - want) <= 1,
    hints: () => [
      <>
        <i>θ</i> 是速度和水平方向的夹角。哪两个分速度能组成它的正切？
      </>,
      <>
        tan<i>θ</i> = <i>v</i>
        <sub>y</sub> / <i>v</i>
        <sub>0</sub>。
      </>,
      "常用值：tan37° = 3/4，tan45° = 1，tan53° = 4/3。",
    ],
    solution: (p) => {
      const A = ans(p);
      return (
        <>
          tan<i>θ</i> = <i>v</i>
          <sub>y</sub>/<i>v</i>
          <sub>0</sub> = {fm(A.vy)}/{fm(p.v0)}，<i>θ</i> ≈ {Math.round(A.th)}°。
        </>
      );
    },
    diagnose: (a, p) => {
      const A = ans(p);
      if (Math.abs(a - (90 - A.th)) < 1.5) return "这是和竖直方向的夹角，题目问的是和水平方向的夹角。";
      const alpha = (Math.atan(Math.tan((A.th * Math.PI) / 180) / 2) * 180) / Math.PI;
      if (Math.abs(a - alpha) < 1.5) return "这是位移方向的角 α。速度方向满足 tanθ = 2tanα。";
      return null;
    },
  },
];

function Figure({ p, solved }: { p: Ex; solved: Record<string, boolean> }) {
  const A = ans(p);
  const q = (k: string) => (solved[k] ? "" : "fill-carmine font-bold");
  return (
    <svg
      viewBox="0 0 360 285"
      role="img"
      aria-label="例题示意图：平台、抛出的小球、落地速度与水平位移"
      className="block w-full max-w-[440px] fill-foreground text-[14px]"
    >
      <rect x="0" y="48" width="70" height="152" fill="var(--bg)" stroke="var(--ink)" strokeWidth="1.5" />
      <line x1="0" y1="200" x2="360" y2="200" stroke="var(--ink)" strokeWidth="2" />
      <path d="M70 40 Q175 40 280 200" fill="none" stroke="var(--red)" strokeWidth="2" strokeDasharray="6 5" />
      <path d="M50 46V196M44 46h12M44 196h12" fill="none" stroke="var(--mute)" />
      <text transform="translate(32 124) rotate(-90)" textAnchor="middle">
        h = {fm(p.h)} m
      </text>
      <line x1="80" y1="40" x2="126" y2="40" stroke="var(--blue)" strokeWidth="2" />
      <path d="M136 40l-11-5v10z" fill="var(--blue)" />
      <text x="80" y="26">v₀ = {fm(p.v0)} m/s</text>
      <line x1="280" y1="200" x2="301" y2="232" stroke="var(--red)" strokeWidth="2" />
      <path d="M306.3 240.1l-10.7-6.1l8.6-5.2z" fill="var(--red)" />
      <path d="M302 200A22 22 0 0 1 292.1 218.4" fill="none" stroke="var(--mute)" />
      <text x="308" y="222" className={q("th")}>
        θ = {solved.th ? `${Math.round(A.th)}°` : "?"}
      </text>
      <text x="314" y="250" className={q("v")}>
        v = {solved.v ? `${fm(A.v)} m/s` : "?"}
      </text>
      <path d="M70 256v12M280 256v12M70 262H280" fill="none" stroke="var(--mute)" />
      <text x="175" y="280" textAnchor="middle" className={q("x")}>
        x = {solved.x ? `${fm(A.x)} m` : "?"}
      </text>
      <circle cx="70" cy="40" r="8" fill="var(--red)" />
      <text x="352" y="22" textAnchor="end" className={q("t")}>
        落地用时 t = {solved.t ? `${fm(A.t)} s` : "?"}
      </text>
    </svg>
  );
}

export default function PingpaoLesson() {
  const sim = React.useRef<ProjSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="平抛运动"
        where={
          <>
            人教版 必修第二册 · 第五章 抛体运动
            <br />第 4 节 抛体运动的规律
          </>
        }
        lede="水平抛出、只受重力的运动。拖动初速度和高度，按“发射”，看小球怎样同时做两种运动。"
      />
      <Band className="pt-0">
        <ProjectileSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle
          title="一个运动，拆成两个"
          sub={
            <>
              水平和竖直两个方向互不影响，各算各的，用同一个时间 <i>t</i> 连起来。
            </>
          }
        />
        <ConceptCards
          items={[
            {
              title: "水平方向：匀速直线",
              body: (
                <>
                  <p>
                    不受力，速度一直是 <i>v</i>
                    <sub>0</sub>。
                  </p>
                  <Fx>
                    <i>x</i> = <i>v</i>
                    <sub>0</sub>
                    <i>t</i>
                  </Fx>
                  <Fx>
                    <i>v</i>
                    <sub>x</sub> = <i>v</i>
                    <sub>0</sub>
                  </Fx>
                  <p>频闪照片里，相邻小球的水平间距都相等。</p>
                </>
              ),
            },
            {
              title: "竖直方向：自由落体",
              body: (
                <>
                  <p>只受重力，竖直初速度为零。</p>
                  <Fx>
                    <i>y</i> = ½<i>gt</i>²
                  </Fx>
                  <Fx>
                    <i>v</i>
                    <sub>y</sub> = <i>gt</i>
                  </Fx>
                  <p>相邻竖直间距之比 1 : 3 : 5 : …，和同时自由下落的小球始终一样高。</p>
                </>
              ),
            },
            {
              title: "落地时间和射程",
              body: (
                <>
                  <p>
                    由 <i>h</i> = ½<i>gt</i>² 解出时间。
                  </p>
                  <Fx>
                    <i>t</i> = √(2<i>h</i>/<i>g</i>)
                  </Fx>
                  <Fx>
                    <i>x</i> = <i>v</i>
                    <sub>0</sub>√(2<i>h</i>/<i>g</i>)
                  </Fx>
                  <p>
                    时间只由高度决定，和 <i>v</i>
                    <sub>0</sub> 无关。消去 <i>t</i> 得 <i>y</i> = <i>gx</i>²/(2<i>v</i>
                    <sub>0</sub>²)，轨迹是抛物线。
                  </p>
                </>
              ),
            },
            {
              title: "速度角和位移角",
              body: (
                <>
                  <p>
                    tan<i>θ</i> = <i>gt</i>/<i>v</i>
                    <sub>0</sub>，tan<i>α</i> = <i>gt</i>/(2<i>v</i>
                    <sub>0</sub>)。
                  </p>
                  <Fx>
                    tan<i>θ</i> = 2tan<i>α</i>
                  </Fx>
                  <p>
                    <i>θ</i> 是速度与水平方向的夹角，<i>α</i>
                    是位移与水平方向的夹角。所以速度的反向延长线一定过水平位移的中点，打开“推论”可以看到。
                  </p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" sub="先选一个答案，再按“用模拟验证”，模拟会替你做这个实验，然后告诉你为什么。" />
        <PredictQuiz
          items={[
            {
              q: "平台高 20 m。把初速度从 6 m/s 加到 12 m/s，落地时间会怎样？",
              options: ["变成 2 倍", "变成一半", "不变", "变成 √2 倍"],
              answer: 2,
              explain:
                "竖直方向是自由落体，t = √(2h/g) 只看高度。初速度加倍，射程加倍，时间不变：对比读数区里两次的用时。",
              verify: () => sim.current?.demo({ v0: 6, h: 20, g: 9.8 }, { v0: 12, h: 20, g: 9.8 }),
            },
            {
              q: "平抛的同时，从同一高度让另一个小球自由下落。哪个先落地？",
              options: ["平抛的先", "自由落体的先", "同时落地", "看初速度大小"],
              answer: 2,
              explain:
                "墙上的蓝色小球就是自由落体，它和平抛的小球任何时刻都一样高，所以同时落地。这正是课本里“探究平抛运动的特点”实验的结论。",
              verify: () => sim.current?.demo(null, { v0: 10, h: 20 }, { proj: true }),
            },
            {
              q: "频闪照片里，从抛出点开始，相邻小球的竖直间距之比是？",
              options: ["1 : 1 : 1", "1 : 2 : 3", "1 : 3 : 5", "1 : 4 : 9"],
              answer: 2,
              explain:
                "竖直方向是初速度为零的匀加速运动，相等时间内的位移之比是 1 : 3 : 5 : …。1 : 4 : 9 是从起点算起的总下落高度之比。读数区下方会给出实测间距。",
              verify: () => sim.current?.demo(null, { v0: 8, h: 20 }, { strobe: true }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：一步一步来</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：从高 {fm(p.h)} m 的平台边缘，以 {fm(p.v0)} m/s 的速度水平抛出一个小球。<i>g</i> 取
              10 m/s²，不计空气阻力。求：
            </p>
          )}
          figure={(p, solved) => (
            <>
              <Figure p={p} solved={solved} />
              <p className="mt-1.5 text-[13px] text-muted-foreground">示意图不按比例。红色的“?”是要求的量，答对后才显示数值。</p>
            </>
          )}
          onComplete={(p) => sim.current?.demo(null, { v0: p.v0, h: p.h, g: 10 }, { vec: true })}
        />
      </Band>

      <ChapterMap
        course={RJB}
        current="pingpao"
        title="整套讲义：每章一个能动手的实验"
        sub="章节按人教版（2019）六册教材排。每章配一个像上面这样的模拟，加先猜后验和分步提示例题。"
      />
    </>
  );
}
