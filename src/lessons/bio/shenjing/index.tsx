"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ShenjingSim, type SjHandle } from "./sim";

/** Nerve–muscle preparation: stimulate at d1 and d2 cm from the muscle, contraction starts after t1, t2 ms. */
type Ex = { d1: number; t1: number; d2: number; t2: number };
const EX: Ex[] = [
  { d1: 2, t1: 3.5, d2: 8, t2: 5.0 },
  { d1: 3, t1: 4.0, d2: 12, t2: 5.5 },
  { d1: 1, t1: 2.5, d2: 6, t2: 4.5 },
  { d1: 2, t1: 3.0, d2: 10, t2: 4.0 },
];
const v = (p: Ex) => ((p.d2 - p.d1) / 100 / ((p.t2 - p.t1) / 1000)); // m/s
const tNerve = (p: Ex) => (p.d1 / 100 / v(p)) * 1000; // ms
const r3 = (x: number) => Math.round(x * 1000) / 1000;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "兴奋在神经纤维上的传导速度",
    unit: "m/s",
    answer: v,
    check: (x, w) => near(x, w, 0.01, 0.05),
    hints: () => ["两次刺激中，兴奋通过神经—肌肉接头、引起肌肉收缩的那段时间相同。", "两次的时间差，只是兴奋多走了 (d₂ − d₁) 这段神经纤维所用的时间。"],
    solution: (p) => (
      <>
        ({p.d2} − {p.d1}) cm ÷ ({p.t2} − {p.t1}) ms = {r3((p.d2 - p.d1) / 100)} m ÷ {r3((p.t2 - p.t1) / 1000)} s = {r3(v(p))} m/s。
      </>
    ),
    diagnose: (x, p) => (near(x, p.d1 / 100 / (p.t1 / 1000), 0.02, 0.05) || near(x, p.d2 / 100 / (p.t2 / 1000), 0.02, 0.05) ? "不能用一次的距离除以时间：这段时间里还包括兴奋在神经—肌肉接头处传递和肌肉收缩前的时间。" : near(x, v(p) / 10, 0.02, 0.05) || near(x, v(p) * 10, 0.02, 0.05) ? "注意单位：cm 换成 m，ms 换成 s。" : null),
  },
  {
    key: "tn",
    label: (p) => <>在距肌肉 {p.d1} cm 处刺激时，兴奋在神经纤维上传导所用的时间</>,
    unit: "ms",
    answer: tNerve,
    check: (x, w) => near(x, w, 0.01, 0.02),
    hints: () => ["时间 = 距离 ÷ 速度。"],
    solution: (p) => (
      <>
        {r3(p.d1 / 100)} m ÷ {r3(v(p))} m/s = {r3(tNerve(p) / 1000)} s = {r3(tNerve(p))} ms。
      </>
    ),
  },
  {
    key: "syn",
    label: () => "兴奋通过神经—肌肉接头并引起肌肉收缩所需的时间",
    unit: "ms",
    answer: (p) => p.t1 - tNerve(p),
    check: (x, w) => near(x, w, 0.01, 0.02),
    hints: (p) => [<>总时间 {p.t1} ms = 神经纤维上的传导时间 + 接头处的时间。</>],
    solution: (p) => (
      <>
        {p.t1} − {r3(tNerve(p))} = {r3(p.t1 - tNerve(p))} ms。比神经纤维上的传导慢得多，这就是“突触延搁”。
      </>
    ),
  },
];

export default function ShenjingLesson() {
  const sim = React.useRef<SjHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="兴奋的传导与传递：电表怎么偏转"
        where={
          <>
            人教版 选择性必修 1 · 第二章 神经调节
            <br />第一节 神经调节的结构基础 · 第二节 神经调节的基本方式 · 第三节 神经冲动的产生和传导 · 第四节 神经系统的分级调节 · 第五节 人脑的高级功能
          </>
        }
        lede="在神经纤维上选一个点刺激，看兴奋（膜电位“外负内正”的部位）向两边传导，电表指针跟着偏转。换成两个神经元，看兴奋为什么只能从突触前传到突触后；再把一个电极插进膜内，记录动作电位，降低膜外 Na⁺ 浓度看峰值怎么变。"
      />
      <Band className="pt-0">
        <ShenjingSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="神经冲动的产生、传导和传递" sub="兴奋在神经纤维上以电信号传导，在神经元之间通过突触以化学信号传递。" />
        <ConceptCards
          items={[
            {
              title: "反射与反射弧",
              body: (
                <>
                  <p>反射是神经调节的基本方式，结构基础是反射弧：感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器。</p>
                  <p>反射弧不完整，就不能完成反射。</p>
                </>
              ),
            },
            {
              title: "静息电位与动作电位",
              body: (
                <>
                  <p>静息时 K⁺ 外流，膜电位外正内负；受刺激时 Na⁺ 内流（协助扩散），变为外负内正，形成动作电位。</p>
                  <p>兴奋部位与未兴奋部位之间形成局部电流。膜外 Na⁺ 浓度降低，动作电位峰值降低。</p>
                  <Fx>兴奋在神经纤维上可以双向传导</Fx>
                </>
              ),
            },
            {
              title: "突触传递",
              body: (
                <>
                  <p>突触由突触前膜、突触间隙、突触后膜组成。电信号 → 化学信号 → 电信号。</p>
                  <p>神经递质只存在于突触小泡中，只能由突触前膜释放，作用于突触后膜，所以兴奋在神经元之间单向传递，而且有延搁。</p>
                </>
              ),
            },
            {
              title: "分级调节与高级功能",
              body: (
                <>
                  <p>脊髓等低级中枢受脑中相应高级中枢的调控，如成年人能有意识地控制排尿。</p>
                  <p>大脑皮层言语区：W 区（写）、V 区（看）、S 区（讲）、H 区（听）。学习和记忆涉及神经递质和某些蛋白质的合成。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再刺激一下" sub="先选一个答案，再按“刺激看看”。" />
        <PredictQuiz
          verifyLabel="刺激看看"
          items={[
            {
              q: "电表两极都接在神经纤维膜外的 a、b 两点。在 a 左侧给一个刺激，指针偏转几次？",
              options: ["0 次", "1 次", "2 次，方向相反", "2 次，方向相同"],
              answer: 2,
              explain: "兴奋先到 a，a 处膜外变负，指针偏向 a；兴奋离开 a、到达 b，b 处膜外变负，指针偏向 b。共两次，方向相反。",
              verify: () => sim.current?.run({ mode: "fiber", elec: "out", stim: "left" }),
            },
            {
              q: "刺激 a、b 的正中间，指针会？",
              options: ["不偏转", "偏转 1 次", "偏转 2 次"],
              answer: 0,
              explain: "兴奋向两边传导的速度相同，同时到达 a 和 b，两点之间没有电位差，指针不偏转。",
              verify: () => sim.current?.run({ mode: "fiber", elec: "out", stim: "mid" }),
            },
            {
              q: "a 在神经元甲上、b 在神经元乙上，两者通过突触相连（甲 → 乙）。刺激神经元乙，指针偏转几次？",
              options: ["0 次", "1 次", "2 次"],
              answer: 1,
              explain: "兴奋能传到 b，但不能经突触逆向传到神经元甲，a 处不兴奋，所以只偏转 1 次。若刺激甲，则偏转 2 次，而且第二次要等突触延搁之后。",
              verify: () => sim.current?.run({ mode: "synapse", elec: "out", stim: "right" }),
            },
            {
              q: "把神经纤维放在 Na⁺ 浓度较低的溶液中，动作电位的峰值会？",
              options: ["升高", "降低", "不变"],
              answer: 1,
              explain: "动作电位由 Na⁺ 内流形成。膜外 Na⁺ 浓度降低，内外浓度差变小，内流的 Na⁺ 减少，峰值降低；静息电位主要由 K⁺ 决定，基本不变。",
              verify: () => sim.current?.run({ mode: "fiber", elec: "inout", stim: "left", na: 0.5 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：用神经—肌肉标本测传导速度</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在蛙的坐骨神经—腓肠肌标本上，分别在距肌肉 {p.d1} cm 和 {p.d2} cm 的神经上给予刺激，肌肉开始收缩的时间分别是刺激后 {p.t1} ms 和 {p.t2} ms。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>两次刺激的时间差只来自多出的那段神经纤维。</li>
              <li>1 cm = 0.01 m，1 ms = 0.001 s。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="shenjing" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
