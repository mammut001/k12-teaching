"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { Breakdown, Done, Uses } from "../_gk";
import { GkGanyingSim, type GyHandle } from "./sim";

type Ex = { B: number; L: number; R: number; r: number; m: number; F: number };
const EX: Ex[] = [
  { B: 0.5, L: 1, R: 1.6, r: 0.4, m: 0.2, F: 0.25 },
  { B: 2, L: 0.5, R: 0.4, r: 0.1, m: 0.5, F: 4 },
  { B: 0.8, L: 0.5, R: 0.3, r: 0.1, m: 0.4, F: 0.32 },
  { B: 1, L: 0.4, R: 1, r: 0.6, m: 0.2, F: 0.5 },
];
const Rt = (e: Ex) => e.R + e.r;
const vm = (e: Ex) => (e.F * Rt(e)) / (e.B * e.B * e.L * e.L);
const q = (e: Ex) => (e.m * vm(e)) / (e.B * e.L);
const xs = (e: Ex) => (q(e) * Rt(e)) / (e.B * e.L);
const heat = (e: Ex) => 0.5 * e.m * vm(e) ** 2;
const QR = (e: Ex) => (heat(e) * e.R) / Rt(e);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "vm",
    label: () => "棒能达到的最大速度",
    unit: "m/s",
    answer: vm,
    hints: () => ["速度越大，安培力越大，加速度越小；安培力等于 F 时不再加速。", "F_A = BIL = B²L²v/(R + r)。", "F = B²L²v_m/(R + r)，解出 v_m。"],
    solution: (e) => `v_m = F(R + r)/(B²L²) = ${e.F} × ${fm(Rt(e))} ÷ ${fm(e.B ** 2 * e.L ** 2)} = ${fm(vm(e))} m/s。`,
    diagnose: (x, e) => (near(x, (e.F * e.R) / (e.B * e.B * e.L * e.L)) ? "电流由总电阻决定：棒自己的电阻 r 也要算进去，用 R + r。" : null),
  },
  {
    key: "q",
    label: () => "达到最大速度后撤去 F，此后通过电阻的电荷量",
    unit: "C",
    answer: q,
    hints: () => ["撤去 F 后只有安培力，它随速度变小，不能用匀变速公式。", "动量定理：安培力的冲量 = −BL·∑IΔt = −BLq。", "−BLq = 0 − mv_m，q = mv_m/(BL)。"],
    solution: (e) => `q = mv_m/(BL) = ${e.m} × ${fm(vm(e))} ÷ ${fm(e.B * e.L)} = ${fm(q(e))} C。`,
  },
  {
    key: "x",
    label: () => "撤去 F 后棒继续滑行的距离",
    unit: "m",
    answer: xs,
    hints: () => ["电荷量也能用磁通量的变化表示：q = IΔt，I = E/(R + r)，E = ΔΦ/Δt。", "三式合起来 q = ΔΦ/(R + r) = BLx/(R + r)。", "x = q(R + r)/(BL)。"],
    solution: (e) => `x = q(R + r)/(BL) = ${fm(q(e))} × ${fm(Rt(e))} ÷ ${fm(e.B * e.L)} = ${fm(xs(e))} m。`,
    diagnose: (x, e) => {
      if (near(x, (q(e) * e.R) / (e.B * e.L))) return "q = ΔΦ/(R + r)，用总电阻。";
      if (near(x, vm(e) ** 2 / (2 * ((e.B * e.B * e.L * e.L * vm(e)) / Rt(e) / e.m)))) return "这是按撤力瞬间的加速度做匀减速算的。安培力越来越小，不是匀减速。";
      return null;
    },
  },
  {
    key: "QR",
    label: () => "撤去 F 后电阻 R 上产生的焦耳热",
    unit: "J",
    answer: QR,
    hints: () => ["撤去 F 后，棒的动能全部变成整个回路的焦耳热。", "R 和 r 串联，电流相同，热量按电阻分配。", "Q_R = R/(R + r) × ½mv_m²。"],
    solution: (e) => `总热量 ½mv_m² = ${fm(heat(e))} J，Q_R = ${e.R}/${fm(Rt(e))} × ${fm(heat(e))} = ${fm(QR(e))} J。`,
    diagnose: (x, e) => (near(x, heat(e)) ? "这是整个回路的热量。棒也有电阻，R 上只占 R/(R + r)。" : near(x, (heat(e) * e.r) / Rt(e)) ? "这是棒 r 上的热量。" : null),
  },
];

export default function GkGanying() {
  const sim = React.useRef<GyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="高考专题五：电磁感应中的导体棒"
        where={
          <>
            高考大题专题 · 电磁学压轴计算题（约 14–20 分）
            <br />
            <Uses items={[["dianci", "电磁感应"], ["anpei", "安培力与洛伦兹力"], ["niudun", "运动和力的关系"], ["dongliang", "动量守恒定律"], ["dianlu", "电路及其应用"]]} />
          </>
        }
        lede="导体棒题看起来最吓人：速度在变，电流在变，安培力也在变。真要一步步算，是一道微分方程。可高考从来不让你解它，而是用课里学过的三件东西绕过去：最大速度看力的平衡，电荷量和位移用动量定理，热量用能量守恒。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考物理全国卷 第 25 题",
              what: "熟悉的物理模型，考查电磁感应、安培力、牛顿定律、匀变速直线运动、闭合电路欧姆定律、动量和冲量，还用到力随速度变化的图像。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
            },
            {
              title: "2024 年高考全国甲卷 第 21 题",
              what: "线框以不同速度进入磁场，力的大小关系不确定，要从图像里提取信息、分析可能的运动。",
              href: "https://m.thepaper.cn/newsDetail_forward_27674055",
              site: "澎湃新闻：教育部考试院专家评 2024 年理综全国卷",
            },
            {
              title: "2024 年高考新课标卷 第 20 题",
              what: "以电动汽车的能量回收（再生制动）为情境，用简单的物理模型理解实际技术。",
              href: "https://m.thepaper.cn/newsDetail_forward_27674055",
              site: "澎湃新闻：教育部考试院专家评 2024 年理综全国卷",
            },
            {
              title: "2025 年高考物理全国卷 第 21 题",
              what: "导体在磁场中运动，把电磁感应、圆周运动和交变电流综合在一起。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：四级台阶" sub="每一级只比上一级多一件事。" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/dianci", title: "电磁感应" },
              q: (
                <>
                  <Done slug="dianci" title="电磁感应" n="第 3 题" />
                  间距 0.5 m 的光滑平行导轨处在 B = 1 T 的匀强磁场中，左端接 R = 1.5 Ω 的电阻。电阻 r = 0.5 Ω 的导体棒以 4 m/s 向右匀速运动。求感应电动势、电流和安培力。
                </>
              ),
              a: <>E = BLv = 2 V，I = E/(R + r) = 1 A，F_A = BIL = 0.5 N。要保持匀速，外力也是 0.5 N。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/niudun", title: "运动和力的关系" },
              adds: "棒不再匀速：安培力随速度变，F_A = B²L²v/(R + r)，加速度越来越小",
              q: <>改用 F = 0.5 N 的恒力从静止开始拉这根棒（m = 0.1 kg）。速度为 2 m/s 时加速度多大？最终速度是多少？</>,
              a: <>v = 2 m/s 时 F_A = 0.25 N，a = (F − F_A)/m = 2.5 m/s²。F = F_A 时不再加速：v_m = F(R + r)/(B²L²) = 4 m/s，正好是第一级里的速度。</>,
            },
            {
              level: "第三级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/dongliang", title: "动量守恒定律" },
              adds: "撤去 F 后只剩变化的安培力，匀变速公式用不了；改用动量定理，安培力的冲量是 BL·∑IΔt = BLq",
              q: <>棒以 4 m/s 运动时撤去 F。求此后通过电阻的电荷量和棒滑行的距离。</>,
              a: <>−BLq = 0 − mv，q = mv/(BL) = 0.8 C。电荷量也能用磁通量表示：由 E = ΔΦ/Δt、I = E/(R + r)，q = IΔt = ΔΦ/(R + r) = BLx/(R + r)，所以 x = q(R + r)/(BL) = 3.2 m。</>,
            },
            {
              level: "第四级 · 高考",
              kind: "改编",
              adds: "四件事放进一道题：最大速度、某一时刻的加速度、电荷量和位移、电阻上的热量",
              q: <>再问一句：撤去 F 后，电阻 R 上产生了多少热量？</>,
              a: <>见下面的完整大题。动能 ½mv_m² = 0.8 J 全部变成热量，R 和 r 串联，R 上占 1.5/2，Q_R = 0.6 J。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先拉到最大速度，再撤去拉力" sub="下面两条曲线是真正的解（指数函数），高考不要求你写出来。要会的是：v–t 曲线最后变平，就是 F = F_A；I–t 图在撤力后围成的面积，就是电荷量 q。" />
        <div className="mt-6">
          <GkGanyingSim ref={sim} />
        </div>
        <p className="mt-5 rounded-lg border p-3.5 text-[15px] leading-relaxed">
          <b>为什么不用解微分方程：</b>撤去 F 后，m·Δv = −BIL·Δt。把每一小段加起来，左边是 m(0 − v_m)，右边是 −BL·(∑IΔt) = −BLq。电流怎么变不用知道，只要知道它的总量。电荷量又等于 ΔΦ/(R + r) = BLx/(R + r)，位移也就出来了。这两步用的是选择性必修一的动量定理，和由这一章 E = ΔΦ/Δt 推出来的 q = ΔΦ/(R + r)，都是课里的东西。
        </p>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国卷第 25 题的考查组合（导体棒、安培力、牛顿定律、闭合电路欧姆定律、动量与冲量）；情境、设问与数据为本站编写"
          score={14}
          stem={<>如图，间距 L = 0.5 m 的光滑平行金属导轨水平放置，左端接 R = 1.5 Ω 的电阻。质量 m = 0.1 kg、电阻 r = 0.5 Ω 的导体棒垂直导轨放置。整个装置处在垂直导轨平面向下的匀强磁场中，B = 1 T。从 t = 0 起，棒在水平向右的恒力 F = 0.5 N 作用下由静止开始运动。导轨足够长，电阻不计，棒与导轨始终垂直且接触良好。</>}
          parts={[
            { text: "求棒的速度为 2 m/s 时的加速度大小 a，以及棒能达到的最大速度 v_m；", score: 5 },
            { text: "棒达到最大速度后撤去 F，求此后通过电阻 R 的电荷量 q 和棒继续滑行的距离 x；", score: 5 },
            { text: "求撤去 F 后电阻 R 上产生的焦耳热 Q_R。", score: 4 },
          ]}
        />
        <Breakdown
          rows={[
            { part: "（1）", law: "E = BLv，I = E/(R + r)，F_A = BIL", from: [["dianci", "电磁感应"], ["anpei", "安培力与洛伦兹力"]] },
            { part: "（1）", law: "F − F_A = ma；最大速度时合力为零", from: [["niudun", "运动和力的关系"]] },
            { part: "（2）", law: "动量定理：安培力的冲量 = −BLq", from: [["dongliang", "动量守恒定律"]] },
            { part: "（2）", law: "由 E = ΔΦ/Δt 和 I = E/(R + r) 得 q = ΔΦ/(R + r) = BLx/(R + r)", from: [["dianci", "电磁感应"], ["dianneng", "电能 能量守恒定律"]] },
            { part: "（3）", law: "动能全部变成焦耳热；串联电路电流相同，热量按电阻分配", from: [["jixieneng", "机械能守恒定律"], ["dianlu", "电路及其应用"]] },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>E = BLv，I = E/(R + r)，F_A = BIL = B²L²v/(R + r)。</>, why: "第一级台阶的三个式子合成一个。" },
            { part: 1, pts: 1, text: <>v = 2 m/s 时 F_A = 0.25 N，由 F − F_A = ma 得 a = 2.5 m/s²。</> },
            { part: 1, pts: 1, text: <>速度最大时加速度为零：F = B²L²v_m/(R + r)。</>, why: "在模拟的 v–t 图里，曲线变平的那条虚线。" },
            { part: 1, pts: 1, text: <>v_m = F(R + r)/(B²L²) = 4 m/s。</> },
            { part: 2, pts: 2, text: <>撤去 F 后，对棒用动量定理：−BL·∑IΔt = 0 − mv_m，即 −BLq = 0 − mv_m。</>, why: "安培力是变力，不能用匀变速公式。它的冲量正好把电荷量带出来，这是第三级台阶。" },
            { part: 2, pts: 1, text: <>q = mv_m/(BL) = 0.8 C。</> },
            { part: 2, pts: 1, text: <>又 q = ΔΦ/(R + r) = BLx/(R + r)。</> },
            { part: 2, pts: 1, text: <>x = q(R + r)/(BL) = 3.2 m。</> },
            { part: 3, pts: 2, text: <>撤去 F 后，棒的动能全部转化为回路的焦耳热：Q 总 = ½mv_m² = 0.8 J。</> },
            { part: 3, pts: 2, text: <>R 与 r 串联，电流相同，Q_R = R/(R + r) × Q 总 = 0.6 J。</>, why: "最常见的扣分：把 0.8 J 全算到 R 上。棒自己也有电阻。" },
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
              第 {i + 1} 题（共 {n} 题）：同上图，导轨间距 L = {e.L} m，电阻 R = {e.R} Ω；导体棒质量 m = {e.m} kg、电阻 r = {e.r} Ω；B = {e.B} T。棒在恒力 F = {e.F} N 作用下由静止开始运动，达到最大速度后撤去 F。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>做完一题，点“在模拟里看这道题”，上面的模拟会换成这一题的数据：看 I–t 图阴影面积是不是你算的 q。</li>
              <li>结果保留两位小数即可。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ ...e, cut: 6 })}
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "电流用 E/R，漏了导体棒自己的电阻 r。",
            "撤力后按匀减速直线运动算距离。安培力随速度减小，加速度越来越小。",
            "电荷量用 q = It，而电流一直在变。要用动量定理或 q = ΔΦ/(R + r)。",
            "把回路的总热量当成电阻 R 上的热量。",
            "最大速度时写“速度为零”或“加速度最大”。最大速度时加速度为零。",
            "安培力方向判断错。它总是阻碍导体棒相对磁场的运动。",
          ]}
        />
      </Band>

      <ChapterMap course={RJB} current="gk-ganying" only={["wl-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 从课本例题走上去的台阶 → 互动模拟 → 按得分点批改 → 原创练习。" />
    </>
  );
}
