"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { fmt } from "../_kit";
import { bisect, FNS, ZhishuSim, type Fn, type ZhishuHandle } from "./sim";

type Ex = { fn: Fn; consts: string };
const EX: Ex[] = [
  { fn: "cube", consts: "" },
  { fn: "ln", consts: "（参考数据：ln 2 ≈ 0.693，ln 2.5 ≈ 0.916）" },
  { fn: "exp2", consts: "（参考数据：2^1.5 ≈ 2.828）" },
  { fn: "sq", consts: "" },
];
const A = (p: Ex) => FNS[p.fn].a;
const B = (p: Ex) => FNS[p.fn].b;
const M = (p: Ex) => (A(p) + B(p)) / 2;
const f = (p: Ex, x: number) => FNS[p.fn].f(x);
const next = (p: Ex) => bisect(p.fn, 1);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "fa",
    label: (p) => <>f({A(p)}) 的值</>,
    unit: "",
    answer: (p) => f(p, A(p)),
    hints: () => ["直接代入。"],
    solution: (p) => <>f({A(p)}) ≈ {fmt(f(p, A(p)), 3)}，f({B(p)}) ≈ {fmt(f(p, B(p)), 3)}，两者异号，区间内有零点。</>,
  },
  {
    key: "fm",
    label: (p) => <>区间中点 {fmt(M(p))} 处的函数值</>,
    unit: "",
    answer: (p) => f(p, M(p)),
    hints: (p) => [<>中点 m = ({A(p)} + {B(p)}) ÷ 2 = {fmt(M(p))}。</>, "代入 f(x)，保留三位小数。"],
    solution: (p) => <>f({fmt(M(p))}) ≈ {fmt(f(p, M(p)), 3)}。</>,
  },
  {
    key: "lo",
    label: () => "二分一次后，零点所在区间的左端点",
    unit: "",
    answer: (p) => next(p).a,
    hints: (p) => ["保留端点函数值异号的那一半。", <>f({A(p)}) {f(p, A(p)) < 0 ? "< 0" : "> 0"}，f({fmt(M(p))}) {f(p, M(p)) < 0 ? "< 0" : "> 0"}。</>],
    solution: (p) => <>零点在 ({fmt(next(p).a)}, {fmt(next(p).b)}) 内。</>,
  },
  {
    key: "hi",
    label: () => "右端点",
    unit: "",
    answer: (p) => next(p).b,
    hints: () => ["新区间的长度是原来的一半。"],
    solution: (p) => <>右端点 {fmt(next(p).b)}，区间长度 {fmt(next(p).b - next(p).a)}。</>,
  },
];

export default function ZhishuLesson() {
  const sim = React.useRef<ZhishuHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="指数函数与对数函数"
        where={
          <>
            人教 A 版 必修第一册 · 第四章
            <br />指数 · 指数函数 · 对数 · 对数函数 · 函数的应用（二）
          </>
        }
        lede="调底数 a，看 y = aˣ 和 y = logₐ x 一起变：一条过 (0, 1)，一条过 (1, 0)，始终关于 y = x 对称。再用二分法一步步逼近方程的根。"
      />
      <Band className="pt-0">
        <ZhishuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="指数与对数" sub="对数是指数的逆运算。" />
        <ConceptCards
          items={[
            { title: "对数的定义", body: (<><Fx>aˣ = N ⇔ x = logₐ N</Fx><p>a &gt; 0 且 a ≠ 1，N &gt; 0。logₐ 1 = 0，logₐ a = 1。</p></>) },
            { title: "运算性质", body: (<><p>logₐ(MN) = logₐ M + logₐ N，logₐ(M/N) = logₐ M − logₐ N，logₐ Mⁿ = n logₐ M。</p><Fx>换底：logₐ b = lg b / lg a</Fx></>) },
            { title: "图像与性质", body: (<><p>a &gt; 1 时两者都递增；0 &lt; a &lt; 1 时都递减。</p><p>比较大小：同底看单调性，不同底找中间值 0 或 1。</p></>) },
            { title: "零点与二分法", body: (<><p>f(a)·f(b) &lt; 0 且图像连续，则 (a, b) 内有零点。</p><p>不断取中点、保留异号的一半，直到区间长度小于精确度。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看图像" sub="先选一个答案，再按“看图像”。" />
        <PredictQuiz
          verifyLabel="看图像"
          items={[
            {
              q: "y = 0.5ˣ 在 R 上是？",
              options: ["增函数", "减函数", "先减后增", "常数函数"],
              answer: 1,
              explain: "底数 0 < a < 1 的指数函数是减函数。x 每增加 1，函数值变为原来的一半。",
              verify: () => sim.current?.base(0.5),
            },
            {
              q: "y = 2ˣ 与 y = log₂ x 的图像关于什么对称？",
              options: ["x 轴", "y 轴", "直线 y = x", "原点"],
              answer: 2,
              explain: "它们互为反函数：把 (x, y) 换成 (y, x)，一个图像就变成另一个。",
              verify: () => sim.current?.base(2),
            },
            {
              q: "f(x) = ln x + 2x − 6 的零点在哪个区间内？",
              options: ["(0, 1)", "(1, 2)", "(2, 3)", "(3, 4)"],
              answer: 2,
              explain: "f(2) = ln 2 − 2 < 0，f(3) = ln 3 > 0，且 f 在 (0, +∞) 上递增，所以唯一的零点在 (2, 3) 内。",
              verify: () => sim.current?.bis("ln"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：二分法的第一步</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：用二分法求函数 f(x) = {FNS[p.fn].label} 在区间 ({A(p)}, {B(p)}) 内的零点{p.consts}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>每一步只看端点和中点的函数值的符号。</li>
              <li>上面的模拟里选同一个函数，可以继续往下二分。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={MATH} current="zhishu" title="整套数学讲义：每章一个能动手的模拟" sub="章节按人教 A 版（2019）五册教材排。" />
    </>
  );
}
