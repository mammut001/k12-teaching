"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { Breakdown, Done, G, Uses } from "../_gk";
import { GkQuxianSim, type QxHandle } from "./sim";

type Ex = { R: number; v0: number; m: number };
const EX: Ex[] = [
  { R: 0.4, v0: 5, m: 0.2 },
  { R: 0.9, v0: 7.5, m: 0.2 },
  { R: 0.1, v0: 2.5, m: 0.1 },
  { R: 0.5, v0: 6, m: 0.5 },
];
const vC = (e: Ex) => Math.sqrt(e.v0 ** 2 - 4 * G * e.R);
const NB = (e: Ex) => e.m * G + (e.m * e.v0 ** 2) / e.R;
const tf = (e: Ex) => Math.sqrt((4 * e.R) / G);
const xL = (e: Ex) => vC(e) * tf(e);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "vC",
    label: () => "小球通过最高点 C 时的速度大小",
    unit: "m/s",
    answer: vC,
    hints: (e) => ["轨道光滑，只有重力做功：机械能守恒。", "从 B 到 C 升高的是直径 2R。", `½mv₀² = ½mv_C² + mg·2R，v_C² = ${fm(e.v0 ** 2)} − ${fm(4 * G * e.R)}。`],
    solution: (e) => `v_C = √(${fm(e.v0 ** 2)} − ${fm(4 * G * e.R)}) = ${fm(vC(e))} m/s；它不小于 √(gR) = ${fm(Math.sqrt(G * e.R))} m/s，所以确实能过 C 点。`,
    diagnose: (x, e) => {
      if (near(x, Math.sqrt(e.v0 ** 2 - 2 * G * e.R))) return "从 B 到 C 升高 2R，不是 R。";
      if (near(x, Math.sqrt(G * e.R))) return "√(gR) 是恰好通过的最小速度。这题初速度更大，要用机械能守恒算。";
      return null;
    },
  },
  {
    key: "NB",
    label: () => "小球刚进入轨道（在 B 点）时对轨道的压力大小",
    unit: "N",
    answer: NB,
    hints: (e) => ["B 点在圆的最低点，圆心在正上方。和汽车过凹形桥的最低点一样。", "合力指向圆心（向上）：N − mg = mv₀²/R。", `N = ${fm(e.m * G)} + ${e.m} × ${fm(e.v0 ** 2)} ÷ ${e.R}；再用牛顿第三定律。`],
    solution: (e) => `N = mg + mv₀²/R = ${fm(e.m * G)} + ${fm((e.m * e.v0 ** 2) / e.R)} = ${fm(NB(e))} N，球对轨道的压力也是 ${fm(NB(e))} N，竖直向下。`,
    diagnose: (x, e) => {
      if (near(x, (e.m * e.v0 ** 2) / e.R)) return "这只是 mv²/R。轨道的弹力还要平衡重力：N − mg = mv²/R。";
      if (near(x, (e.m * e.v0 ** 2) / e.R - e.m * G)) return "最低点合力向上：N − mg = mv²/R，是加 mg，不是减。";
      return null;
    },
  },
  {
    key: "x",
    label: () => "小球从 C 点飞出后，落点到 B 点的距离",
    unit: "m",
    answer: xL,
    hints: (e) => ["离开 C 点时速度水平，只受重力：平抛。", `下落高度是 2R = ${fm(2 * e.R)} m：2R = ½gt²。`, "水平距离 x = v_C·t。"],
    solution: (e) => `t = √(4R/g) = ${fm(tf(e))} s，x = ${fm(vC(e))} × ${fm(tf(e))} = ${fm(xL(e))} m。`,
    diagnose: (x, e) => {
      if (near(x, vC(e) * Math.sqrt((2 * e.R) / G))) return "下落高度是 2R（C 点离地面的高度），不是 R。";
      if (near(x, e.v0 * tf(e))) return "飞出时的速度是 v_C，不是 v₀。";
      return null;
    },
  },
];

export default function GkQuxian() {
  const sim = React.useRef<QxHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="高考专题二：抛体与圆周"
        where={
          <>
            高考大题专题 · 力学计算题（约 12–14 分）
            <br />
            <Uses items={[["pingpao", "抛体运动"], ["yuanzhou", "圆周运动"], ["jixieneng", "机械能守恒定律"], ["niudun", "运动和力的关系"]]} />
          </>
        }
        lede="平抛和圆周在课本里是两章。高考题把它们接成一条轨道：小球先在竖直圆轨道里转半圈，从最高点水平飞出，再做平抛。两段之间靠机械能守恒连起来。这一页从你做过的平抛题和汽车过桥题出发，一步步拼成这道题。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考物理全国卷 第 24 题",
              what: "以投掷石块为情境，考查平抛运动：水平方向匀速、竖直方向自由落体。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
            },
            {
              title: "2026 年高考物理全国卷 第 22 题",
              what: "以课本实验“探究平抛运动竖直分运动的规律”为背景，考查对实验原理的理解。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
            },
            {
              title: "2024 年高考新课标卷 第 22 题",
              what: "平抛实验：要说明为什么能用落点到 O 点的距离代表小球被抛出时的水平速度（下落高度相同，时间就相同）。",
              href: "https://m.thepaper.cn/newsDetail_forward_27674055",
              site: "澎湃新闻：教育部考试院专家评 2024 年理综全国卷",
            },
            {
              title: "2026 年高考物理全国卷 第 19 题",
              what: "以航天员出舱为情境，定性考查万有引力和圆周运动。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
            },
          ]}
        />
        <p className="mt-4 text-[15px]">前三道都在考平抛的分解：水平匀速、竖直自由落体。第四道考圆周运动里谁提供向心力。计算题常把圆周和平抛接在一起，中间用机械能守恒连起来。</p>
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：五级台阶" sub="每一级只比上一级多一件事。" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/pingpao", title: "抛体运动" },
              q: (
                <>
                  <Done slug="pingpao" title="抛体运动" n="第 2 题" />
                  从高 5 m 的平台边缘以 10 m/s 的速度水平抛出小球，求落地时间和水平位移。（g 取 10 m/s²）
                </>
              ),
              a: <>竖直方向自由落体：h = ½gt²，t = 1 s；水平方向匀速：x = v₀t = 10 m。</>,
            },
            {
              level: "第二级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/yuanzhou", title: "圆周运动" },
              adds: "换成圆周运动：合力指向圆心，提供向心力",
              q: (
                <>
                  <Done slug="yuanzhou" title="圆周运动" n="第 1 题" />
                  质量 1000 kg 的汽车以 10 m/s 通过半径 40 m 的拱形桥顶。求桥面对汽车的支持力；车速多大时汽车对桥顶的压力恰好为零？
                </>
              ),
              a: <>mg − N = mv²/R，N = 10000 − 2500 = 7500 N。压力为零时只有重力提供向心力：mg = mv²/R，v = √(gR) = 20 m/s。</>,
            },
            {
              level: "第三级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/yuanzhou", title: "圆周运动" },
              adds: "汽车在桥顶外侧，小球在轨道内侧，弹力方向变成向下；但“恰好”的条件还是弹力为零",
              q: <>小球在半径 R = 0.4 m 的光滑竖直半圆轨道内侧运动，恰好能通过最高点 C。求它在 C 点的速度。</>,
              a: <>最高点轨道弹力为零，只有重力提供向心力：mg = mv_C²/R，v_C = √(gR) = 2 m/s。和汽车“压力恰好为零”是同一个方程。</>,
            },
            {
              level: "第四级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/jixieneng", title: "机械能守恒定律" },
              adds: "问最低点的速度：从 B 到 C 升高 2R，用机械能守恒把两点连起来",
              q: <>要恰好通过 C 点，小球在轨道最低点 B 的速度至少多大？</>,
              a: <>½mv_B² = ½mv_C² + mg·2R，v_B² = gR + 4gR = 5gR，v_B = √(5gR) = 2√5 m/s ≈ 4.47 m/s。</>,
            },
            {
              level: "第五级 · 高考",
              kind: "原创",
              adds: "三段拼起来：最高点的临界条件 + 机械能守恒 + 平抛；还要求最低点对轨道的压力",
              q: <>小球从 C 点飞出后落在哪里？刚进入轨道时对轨道的压力多大？</>,
              a: <>见下面的完整大题。恰好过 C 时 v₀ = 2√5 m/s，B 点压力 12 N；v₀ = 5 m/s 时，v_C = 3 m/s，落点距 B 1.2 m。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="把初速度拖起来" sub="小一点，小球没到顶就滑回或者半路脱轨；正好 √(5gR)，在 C 点轨道弹力刚好为零；再大，它从 C 点水平飞出。" />
        <div className="mt-6">
          <GkQuxianSim ref={sim} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="原创"
          from="本站原创，按高考“圆周＋平抛”力学计算题的常见结构编写"
          score={14}
          stem={<>如图，竖直平面内，光滑水平面 AB 与半径 R = 0.4 m 的光滑半圆轨道 BC 在最低点 B 相切，C 为轨道最高点，B、C 在同一竖直线上。质量 m = 0.2 kg 的小球以初速度 v₀ 沿水平面向右运动，从 B 点进入轨道。g 取 10 m/s²，不计空气阻力。</>}
          parts={[
            { text: "若小球恰好能通过 C 点，求它在 C 点的速度大小 v_C 和初速度 v₀；", score: 5 },
            { text: "在（1）的情况下，求小球刚进入轨道时对轨道的压力；", score: 4 },
            { text: "若 v₀ = 5 m/s，求小球从 C 点飞出后落到水平面上的位置到 B 点的距离。", score: 5 },
          ]}
        />
        <Breakdown
          rows={[
            { part: "（1）", law: "最高点恰好通过：只有重力提供向心力，mg = mv_C²/R", from: [["yuanzhou", "圆周运动"]] },
            { part: "（1）", law: "B 到 C 只有重力做功：½mv₀² = ½mv_C² + mg·2R", from: [["jixieneng", "机械能守恒定律"]] },
            { part: "（2）", law: "最低点 N − mg = mv₀²/R（凹形桥）；再用牛顿第三定律", from: [["yuanzhou", "圆周运动"], ["niudun", "运动和力的关系"]] },
            { part: "（3）", law: "从 C 点水平飞出：2R = ½gt²，x = v_C·t", from: [["pingpao", "抛体运动"]] },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>恰好通过 C 点，轨道弹力为零：mg = mv_C²/R。</>, why: "第三级台阶。写出“弹力为零”这一句，阅卷才知道你用对了临界条件。" },
            { part: 1, pts: 1, text: <>v_C = √(gR) = 2 m/s。</> },
            { part: 1, pts: 1, text: <>B 到 C，机械能守恒：½mv₀² = ½mv_C² + mg·2R。</> },
            { part: 1, pts: 1, text: <>v₀ = √(5gR) = 2√5 m/s ≈ 4.47 m/s。</> },
            { part: 2, pts: 2, text: <>在 B 点：N − mg = mv₀²/R。</>, why: "和汽车过凹形桥最低点一样：弹力向上、重力向下，合力指向圆心。" },
            { part: 2, pts: 1, text: <>N = 2 N + 0.2 × 20 ÷ 0.4 N = 12 N。</> },
            { part: 2, pts: 1, text: <>由牛顿第三定律，小球对轨道的压力为 12 N，方向竖直向下。</>, why: "题目问的是“对轨道的压力”，只写 N = 12 N 而不提牛顿第三定律和方向，常被扣 1 分。" },
            { part: 3, pts: 2, text: <>½mv₀² = ½mv_C′² + mg·2R，v_C′ = 3 m/s。</> },
            { part: 3, pts: 1, text: <>v_C′ = 3 m/s &gt; √(gR) = 2 m/s，小球能通过 C 点。</>, why: "先判断能不能过 C，再谈平抛。速度不够时小球根本不会从 C 飞出（拖慢初速度在模拟里看）。" },
            { part: 3, pts: 1, text: <>从 C 点平抛，下落高度 2R：2R = ½gt²，t = 0.4 s。</> },
            { part: 3, pts: 1, text: <>x = v_C′t = 1.2 m。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一组数据再做一遍 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：同上图，光滑半圆轨道半径 R = {e.R} m，质量 m = {e.m} kg 的小球以 v₀ = {e.v0} m/s 从 B 点进入轨道。g 取 10 m/s²。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>做完一题，点“在模拟里看这道题”，上面的模拟会换成这一题的数据。</li>
              <li>结果保留两位小数即可。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go(e)}
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "把“恰好通过最高点”理解成最高点速度为零。轨道内侧的小球在最高点速度至少是 √(gR)。",
            "从 B 到 C 用机械能守恒时，高度差写成 R。最高点比最低点高 2R。",
            "最低点写成 mg − N = mv²/R。最低点的合力向上，是 N − mg。",
            "问“对轨道的压力”，答的是“轨道对球的支持力”，没有写牛顿第三定律和方向。",
            "没先判断能不能过最高点，就直接按平抛算。",
            "平抛的下落高度用成 R，或者水平速度用成 v₀。",
          ]}
        />
      </Band>

      <ChapterMap course={RJB} current="gk-quxian" only={["wl-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 从课本例题走上去的台阶 → 互动模拟 → 按得分点批改 → 原创练习。" />
    </>
  );
}
