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
import { OrbitSim, type OrbitHandle } from "@/sims/orbit/sim";

// R = 6400 km, g = 10 m/s² at the surface, so GM = gR²
type Ex = { k: number }; // orbit height h = k·R
const EX: Ex[] = [{ k: 1 }, { k: 3 }, { k: 0.5 }, { k: 2 }];
const R = 6.4e6;
const ans = (p: Ex) => {
  const r = (1 + p.k) * R,
    GM = 10 * R * R;
  const v = Math.sqrt(GM / r);
  return { r: r / 1000, a: GM / (r * r), v: v / 1000, T: (2 * Math.PI * r) / v / 3600 };
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "r",
    label: () => "卫星的轨道半径 r",
    unit: "km",
    answer: (p) => ans(p).r,
    hints: () => ["轨道半径是到地心的距离，不是到地面的高度。", "r = R + h。", "R = 6400 km。"],
    solution: (p) => `r = R + h = 6400 + ${fm(6400 * p.k)} = ${fm(ans(p).r)} km。`,
    diagnose: (a, p) => (near(a, 6400 * p.k) ? "这是离地面的高度 h。轨道半径要从地心算起：r = R + h。" : null),
  },
  {
    key: "a",
    label: () => "卫星的向心加速度",
    unit: "m/s²",
    answer: (p) => ans(p).a,
    hints: () => ["万有引力提供向心力：GMm/r² = ma，a = GM/r²。", "地面附近 mg = GMm/R²，所以 GM = gR²（黄金代换）。", "a = g(R/r)²。"],
    solution: (p) => `a = gR²/r² = 10 × (1/${fm(1 + p.k)})² = ${fm(ans(p).a)} m/s²。`,
    diagnose: (a) => (near(a, 10) ? "卫星不在地面上，离地心越远引力越小：a = g(R/r)²。" : null),
  },
  {
    key: "v",
    label: () => "卫星的线速度",
    unit: "km/s",
    answer: (p) => ans(p).v,
    check: (a, w) => near(a, w, 0.02, 0.05),
    hints: () => ["GMm/r² = mv²/r。", "v = √(GM/r) = √(gR²/r)。", "注意单位：先用 m 算出 m/s，再换成 km/s。"],
    solution: (p) => `v = √(gR²/r) = √(10 × (6.4×10⁶)² ÷ ${fm(ans(p).r * 1000)}) ≈ ${fm(ans(p).v)} km/s。`,
    diagnose: (a) => (near(a, 7.9, 0.03) || near(a, 8, 0.03) ? "7.9 km/s 是近地卫星的速度。轨道越高，线速度越小。" : null),
  },
  {
    key: "T",
    label: () => "卫星的运行周期",
    unit: "h",
    answer: (p) => ans(p).T,
    check: (a, w) => near(a, w, 0.03, 0.05),
    hints: () => ["T = 2πr / v。", "r 用米，v 用 m/s，得到秒。", "最后除以 3600 换成小时。"],
    solution: (p) => `T = 2πr/v ≈ ${fm(ans(p).T * 3600)} s ≈ ${fm(ans(p).T)} h。`,
    diagnose: (a, p) => (near(a, ans(p).T * 3600, 0.03) ? "这是以秒为单位的结果，题目要小时。" : null),
  },
];

export default function WanyouLesson() {
  const sim = React.useRef<OrbitHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="万有引力与宇宙航行"
        where={
          <>
            人教版 必修第二册 · 第七章
            <br />
            万有引力定律、卫星运动、宇宙速度
          </>
        }
        lede="牛顿设想：在高山上水平发射炮弹，速度越大落得越远，快到一定程度就再也落不回来了。调一调发射速度，看炮弹从落地、绕地球转圈，到飞离地球。"
      />
      <Band className="pt-0">
        <OrbitSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="一个定律，一条主线" sub="天体运动题几乎都是同一个方程：万有引力 = 向心力。" />
        <ConceptCards
          items={[
            {
              title: "万有引力定律",
              body: (
                <>
                  <Fx>
                    <i>F</i> = <i>G</i>
                    <i>m</i>
                    <sub>1</sub>
                    <i>m</i>
                    <sub>2</sub> / <i>r</i>²
                  </Fx>
                  <p>G = 6.67 × 10⁻¹¹ N·m²/kg²，由卡文迪什用扭秤测出。r 是两个质心之间的距离。</p>
                </>
              ),
            },
            {
              title: "卫星的运动",
              body: (
                <>
                  <Fx>
                    <i>GMm</i>/<i>r</i>² = <i>mv</i>²/<i>r</i>
                  </Fx>
                  <p>
                    得到 <i>v</i> = √(<i>GM</i>/<i>r</i>)，<i>T</i> = 2π√(<i>r</i>³/<i>GM</i>)。轨道越高：线速度、角速度、加速度越小，周期越长（高轨低速长周期）。
                  </p>
                </>
              ),
            },
            {
              title: "黄金代换",
              body: (
                <>
                  <Fx>
                    <i>GM</i> = <i>gR</i>²
                  </Fx>
                  <p>地面上重力约等于万有引力。题目不给 G 和 M、只给 g 和 R 时，用它替换。</p>
                </>
              ),
            },
            {
              title: "三个宇宙速度",
              body: (
                <>
                  <p>第一宇宙速度 7.9 km/s：近地圆轨道速度，最小发射速度、最大环绕速度。</p>
                  <p>第二宇宙速度 11.2 km/s：脱离地球。第三宇宙速度 16.7 km/s：脱离太阳系。</p>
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
              q: "两颗卫星绕地球做圆周运动，轨道高的那颗线速度？",
              options: ["更大", "更小", "一样", "无法比较"],
              answer: 1,
              explain: "v = √(GM/r)，r 越大 v 越小。看读数区：A 在 1.2 R 约 7.2 km/s，B 在 4 R 约 4.0 km/s，B 的周期也长得多。",
              verify: () => sim.current?.go({ mode: "compare", r1: 1.2, r2: 4 }),
            },
            {
              q: "发射速度在 7.9 km/s 和 11.2 km/s 之间，卫星会怎样？",
              options: ["落回地面", "绕地球做椭圆运动", "飞离地球", "绕太阳运动"],
              answer: 1,
              explain: "超过圆轨道速度、又不到逃逸速度，轨道变成椭圆，发射点是近地点。",
              verify: () => sim.current?.go({ mode: "cannon", v: 9500 }),
            },
            {
              q: "地球同步卫星的周期是多少？",
              options: ["1 小时", "约 1.5 小时", "24 小时", "30 天"],
              answer: 2,
              explain: "同步卫星和地球自转同步，周期 24 h，轨道半径约 6.6 R（离地约 36000 km），只能在赤道正上方。",
              verify: () => sim.current?.go({ mode: "compare", r1: 1.05, r2: 6.62 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：卫星的轨道参数</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一颗卫星在离地面高 h = {fm(p.k)}R 处绕地球做匀速圆周运动。地球半径 R = 6400 km，地面重力加速度 g 取 10 m/s²。求：
            </p>
          )}
          onComplete={(p) => sim.current?.go({ mode: "compare", r1: 1.05, r2: 1 + p.k })}
          completeLabel="在模拟里和近地卫星比一比"
        />
      </Band>

      <ChapterMap course={RJB} current="wanyou" title="整套讲义：每章一个能动手的实验" sub="章节按人教版（2019）六册教材排。" />
    </>
  );
}
