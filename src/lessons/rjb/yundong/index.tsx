"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm, minus } from "@/lib/utils";
import { MotionGraphsSim, type MotionSimHandle } from "@/sims/motion-graphs/sim";

type Ex = { v1: number; t1: number; v2: number; t2: number };
const EX: Ex[] = [
  { v1: 4, t1: 5, v2: 2, t2: 5 },
  { v1: 6, t1: 10, v2: 3, t2: 10 },
  { v1: 5, t1: 8, v2: 4, t2: 4 },
  { v1: 3, t1: 10, v2: 5, t2: 10 },
  { v1: 10, t1: 6, v2: 4, t2: 9 },
];
const ans = (p: Ex) => {
  const disp = p.v1 * p.t1 - p.v2 * p.t2,
    dist = p.v1 * p.t1 + p.v2 * p.t2,
    T = p.t1 + p.t2;
  return { disp, dist, T, avgv: disp / T, avgs: dist / T };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "disp",
    label: () => "全程的位移（向东为正）",
    unit: "m",
    answer: (p) => ans(p).disp,
    hints: (p) => [
      "位移只看起点和终点，不看中间怎么走。向东为正，向西的位移记为负。",
      `向东走了 ${p.v1} × ${p.t1} m，向西走了 ${p.v2} × ${p.t2} m。`,
      `位移 = ${p.v1 * p.t1} − ${p.v2 * p.t2} = ?`,
    ],
    solution: (p) => `位移 = ${p.v1 * p.t1} − ${p.v2 * p.t2} = ${minus(fm(ans(p).disp))} m${ans(p).disp < 0 ? "，负号表示终点在起点西边" : ""}。`,
    diagnose: (a, p) => {
      const A = ans(p);
      if (near(a, A.dist)) return "这是路程（两段长度相加）。位移要用末位置减初位置，向西的一段要减掉。";
      if (A.disp < 0 && near(a, -A.disp)) return "大小对了，但终点在起点西边，向东为正时位移应为负。";
      return null;
    },
  },
  {
    key: "dist",
    label: () => "全程的路程",
    unit: "m",
    answer: (p) => ans(p).dist,
    hints: () => ["路程是实际走过的轨迹长度，不分方向，只会越加越多。", "两段的长度直接相加。", "路程 = 第一段长度 + 第二段长度。"],
    solution: (p) => `路程 = ${p.v1 * p.t1} + ${p.v2 * p.t2} = ${fm(ans(p).dist)} m。`,
    diagnose: (a, p) => (near(Math.abs(a), Math.abs(ans(p).disp)) ? "这是位移的大小。路程不能抵消，要把两段都加上。" : null),
  },
  {
    key: "avgv",
    label: () => "全程的平均速度（向东为正）",
    unit: "m/s",
    answer: (p) => ans(p).avgv,
    hints: (p) => [
      <>
        平均速度 = 位移 ÷ 时间：<i>v</i> = Δ<i>x</i> / Δ<i>t</i>。
      </>,
      `总时间是 ${p.t1} + ${p.t2} = ${p.t1 + p.t2} s。`,
      "用第 (1) 问的位移除以总时间，注意正负号。",
    ],
    solution: (p) => `平均速度 = ${minus(fm(ans(p).disp))} ÷ ${ans(p).T} = ${minus(fm(ans(p).avgv))} m/s。`,
    diagnose: (a, p) => {
      const A = ans(p);
      if (near(a, A.avgs)) return "这是平均速率（路程 ÷ 时间）。平均速度要用位移。";
      if (near(a, (p.v1 - p.v2) / 2) || near(a, (p.v1 + p.v2) / 2)) return "平均速度不是把两段速度取平均，要用总位移除以总时间。";
      if (A.avgv < 0 && near(a, -A.avgv)) return "大小对了，方向向西，应为负值。";
      return null;
    },
  },
  {
    key: "avgs",
    label: () => "全程的平均速率",
    unit: "m/s",
    answer: (p) => ans(p).avgs,
    hints: () => ["平均速率 = 路程 ÷ 时间。", "用第 (2) 问的路程。", "它一般不等于平均速度的大小。"],
    solution: (p) => `平均速率 = ${fm(ans(p).dist)} ÷ ${ans(p).T} = ${fm(ans(p).avgs)} m/s，比平均速度的大小 ${fm(Math.abs(ans(p).avgv))} m/s 大。`,
    diagnose: (a, p) => (near(Math.abs(a), Math.abs(ans(p).avgv)) ? "这是平均速度的大小。平均速率要用路程除以时间。" : null),
  },
];

export default function YundongLesson() {
  const sim = React.useRef<MotionSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="运动的描述"
        where={
          <>
            人教版 必修第一册 · 第一章
            <br />
            质点、位移、速度、加速度
          </>
        }
        lede="同一段运动可以用三种方式看：小车在路上怎么走，位置随时间怎么变，速度随时间怎么变。选一个情景按“播放”，看三者怎样同步。"
      />
      <Band className="pt-0">
        <MotionGraphsSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="四个要分清的概念" sub="这一章的题几乎都在考：矢量还是标量，平均还是瞬时，图像的斜率和面积代表什么。" />
        <ConceptCards
          items={[
            {
              title: "质点和参考系",
              body: (
                <>
                  <p>物体的大小和形状对问题影响可以忽略时，就把它看成一个有质量的点，叫质点。</p>
                  <p>说一个物体在动，总要选另一个物体当参照，这个物体叫参考系。没有特别说明时，通常选地面。</p>
                </>
              ),
            },
            {
              title: "位移和路程",
              body: (
                <>
                  <p>位移是从初位置指向末位置的有向线段，是矢量；路程是运动轨迹的长度，是标量。</p>
                  <Fx>
                    Δ<i>x</i> = <i>x</i>
                    <sub>2</sub> − <i>x</i>
                    <sub>1</sub>
                  </Fx>
                  <p>只有单向直线运动时，位移的大小才等于路程。</p>
                </>
              ),
            },
            {
              title: "速度",
              body: (
                <>
                  <Fx>
                    <i>v</i> = Δ<i>x</i> / Δ<i>t</i>
                  </Fx>
                  <p>
                    这是 Δ<i>t</i> 内的平均速度，在 <i>x</i>–<i>t</i> 图像上是割线的斜率。Δ<i>t</i>{" "}
                    取得越来越小，割线变成切线，得到瞬时速度。
                  </p>
                  <p>速率是瞬时速度的大小；平均速率 = 路程 ÷ 时间，一般不等于平均速度的大小。</p>
                </>
              ),
            },
            {
              title: "加速度",
              body: (
                <>
                  <Fx>
                    <i>a</i> = Δ<i>v</i> / Δ<i>t</i>
                  </Fx>
                  <p>
                    描述速度变化的快慢，是矢量，等于 <i>v</i>–<i>t</i> 图像的斜率。<i>a</i> 与 <i>v</i> 同向时加速，反向时减速。
                  </p>
                  <p>速度大不代表加速度大；速度为零的瞬间，加速度不一定为零。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再用模拟验证" sub="先选一个答案，再按“用模拟验证”，模拟会跳到对应的情景和时刻。" />
        <PredictQuiz
          items={[
            {
              q: "小车以 4 m/s 向右走 5 s，再以 4 m/s 向左走 5 s。全程的位移和路程是？",
              options: ["位移 40 m，路程 40 m", "位移 0，路程 40 m", "位移 0，路程 0", "位移 20 m，路程 40 m"],
              answer: 1,
              explain: "回到了起点，位移为 0；路程是两段长度之和 40 m。看读数区：位移 0.0 m，路程 40.0 m。",
              verify: () => sim.current?.go({ preset: "back", t: 10, t1: 0, opt: { sec: true, tan: false } }),
            },
            {
              q: "x–t 图像是一条倾斜的直线，说明物体在做什么运动？",
              options: ["匀加速直线运动", "匀速直线运动", "静止", "沿斜面向上运动"],
              answer: 1,
              explain: "斜率就是速度。直线的斜率处处相同，所以速度不变，是匀速直线运动。图像是倾斜的，不代表物体在斜面上。",
              verify: () => sim.current?.go({ preset: "uniform", t: 6, t1: 2, opt: { sec: true, tan: true } }),
            },
            {
              q: "速度为零的那一瞬间，加速度一定为零吗？",
              options: ["一定为零", "不一定为零", "一定最大", "无法判断"],
              answer: 1,
              explain: "匀加速起步的 t = 0 时刻，速度为 0，加速度却是 0.6 m/s²。看 v–t 图像：那一点的斜率不为零。",
              verify: () => sim.current?.go({ preset: "accel", t: 0, opt: { tan: true }, play: true }),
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
              第 {i + 1} 题（共 {n} 题）：一辆车先以 {p.v1} m/s 的速度向东匀速行驶 {p.t1} s，紧接着以 {p.v2} m/s 的速度向西匀速行驶 {p.t2}{" "}
              s。取向东为正方向，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>位移和平均速度是矢量，要带正负号（或写明方向）。</li>
              <li>路程和平均速率是标量，只有大小。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={RJB} current="yundong" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
