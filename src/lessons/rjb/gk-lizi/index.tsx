"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm, sci } from "@/lib/utils";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { Breakdown, Done, Uses } from "../_gk";
import { E, GkLiziSim, halfT, IONS, radius, speed, type Key, type LzHandle } from "./sim";

type Ex = { ion: Key; U: number; B: number; note?: string };
const EX: Ex[] = [
  { ion: "p", U: 200, B: 0.2 },
  { ion: "d", U: 100, B: 0.1 },
  { ion: "a", U: 100, B: 0.1, note: "做完和上一题比一比落点。" },
  { ion: "li7", U: 300, B: 0.25 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const QM: Record<Key, string> = { p: "q = e，m = 1.67×10⁻²⁷ kg", d: "q = e，m = 2 × 1.67×10⁻²⁷ kg", a: "q = 2e，m = 4 × 1.67×10⁻²⁷ kg", li6: "q = e，m = 6 × 1.67×10⁻²⁷ kg", li7: "q = e，m = 7 × 1.67×10⁻²⁷ kg" };
const ion = (e: Ex) => IONS[e.ion];
const v = (e: Ex) => speed(ion(e), e.U);
const d = (e: Ex) => 2 * radius(ion(e), e.U, e.B) * 100;
const t = (e: Ex) => halfT(ion(e), e.B);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v",
    label: () => "离子进入磁场时的速度大小（可写成 1.4e5 这样）",
    unit: "m/s",
    answer: v,
    check: rel,
    hints: () => ["加速电场里，电场力做的功全部变成动能。", "qU = ½mv²。", "v = √(2qU/m)。注意 α 粒子的电荷量是 2e。"],
    solution: (e) => `v = √(2qU/m) = ${sci(v(e))} m/s。`,
    diagnose: (x, e) => {
      const i = ion(e);
      if (rel(x, Math.sqrt((i.q * e.U) / i.m))) return "½ 用丢了：qU = ½mv²，v = √(2qU/m)。";
      if (e.ion === "a" && rel(x, Math.sqrt((2 * E * e.U) / i.m))) return "α 粒子带两个单位正电荷，q = 2e。";
      return null;
    },
  },
  {
    key: "d",
    label: () => "入射点 O 到落点 P 的距离",
    unit: "cm",
    answer: d,
    check: rel,
    hints: () => ["洛伦兹力提供向心力：qvB = mv²/r，r = mv/(qB)。", "离子转半圈，落点在直径的另一端：d = 2r。", "把 m 用 kg、结果换成 cm。"],
    solution: (e) => `r = mv/(qB) = ${fm(d(e) / 2)} cm，d = 2r = ${fm(d(e))} cm。`,
    diagnose: (x, e) => (rel(x, d(e) / 2) ? "这是半径 r。半圈后落点在直径另一端：d = 2r。" : rel(x, d(e) / 100) ? "单位：题目要 cm。" : null),
  },
  {
    key: "t",
    label: () => "离子在磁场中运动的时间",
    unit: "s",
    answer: t,
    check: rel,
    hints: () => ["周期 T = 2πm/(qB)，和速度无关。", "离子只转了半圈。", "t = T/2 = πm/(qB)。"],
    solution: (e) => `t = πm/(qB) = ${sci(t(e))} s。`,
    diagnose: (x, e) => (rel(x, 2 * t(e)) ? "这是一整圈的周期 T，离子只转了半圈。" : null),
  },
];

export default function GkLizi() {
  const sim = React.useRef<LzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="高考专题四：带电粒子在电场和磁场中"
        where={
          <>
            高考大题专题 · 电磁学计算题（约 12–16 分）
            <br />
            <Uses items={[["dianshi", "静电场中的能量"], ["anpei", "安培力与洛伦兹力"]]} />
          </>
        }
        lede="电场能把带电粒子加速，磁场能让它转弯。这两件事你分别在必修三和选择性必修二学过。质谱仪、回旋加速器、速度选择器这些高考常客，都是它们的组合。接口只有一个：前一段出来的速度，就是后一段进去的速度。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2024 年高考江苏卷 第 16 题",
              what: "带电粒子在电场中加速、在磁场中做圆周运动的综合计算题。有教研论文专门整理了学生在这道题上的典型错误和思维误区。",
              href: "https://wuly.cbpt.cnki.net/portal/journal/portal/client/paper/7aafe90d0aaf4b452cb278e9ed453270",
              site: "《物理之友》2025 年第 3 期：以 2024 年江苏高考物理第 16 题为例",
            },
            {
              title: "2025 年高考物理全国卷 第 18 题",
              what: "电子在匀强磁场中运动，考查洛伦兹力。评析提到题干的设计会区分只扫一眼就作答的考生。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
            {
              title: "2025 年高考物理全国卷 第 17 题",
              what: "电子在匀强电场中运动，半开放：要对不同的初始条件分别推理。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
            {
              title: "2026 年高考物理全国卷 第 21 题",
              what: "带电小球在带电平行金属板间运动，考查静电场以及轨迹和加速度的关系。变量不确定，要定性分析。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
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
              lesson: { href: "/rjb/dianshi", title: "静电场中的能量" },
              q: (
                <>
                  <Done slug="dianshi" title="静电场中的能量" n="第 1 题第（1）问" />
                  电子从静止开始经 U = 1000 V 加速，求它获得的速度。（m = 9.1×10⁻³¹ kg，e = 1.6×10⁻¹⁹ C）
                </>
              ),
              a: <>电场力做功全部变成动能：eU = ½mv²，v = √(2eU/m) ≈ 1.88×10⁷ m/s。</>,
            },
            {
              level: "第二级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/anpei", title: "安培力与洛伦兹力" },
              adds: "换成磁场：洛伦兹力不做功，只改变速度方向，提供向心力",
              q: (
                <>
                  <Done slug="anpei" title="安培力与洛伦兹力" n="第 1 题第（3）（4）问" />
                  质子以 2×10⁶ m/s 垂直射入 B = 0.2 T 的匀强磁场，求轨道半径和周期。
                </>
              ),
              a: <>qvB = mv²/r，r = mv/(qB) ≈ 0.104 m；T = 2πm/(qB) ≈ 3.28×10⁻⁷ s，和速度无关。</>,
            },
            {
              level: "第三级 · 变式",
              kind: "原创",
              adds: "速度不再给出：它来自前一段的加速电场",
              q: <>质子从静止经 U = 100 V 加速后，垂直边界射入 B = 0.1 T 的匀强磁场，偏转半周后打在边界上。求入射点到落点的距离。</>,
              a: <>v = √(2qU/m) ≈ 1.38×10⁵ m/s；r = mv/(qB) ≈ 1.44 cm；半周后落点在直径另一端，d = 2r ≈ 2.89 cm。</>,
            },
            {
              level: "第四级 · 高考",
              kind: "改编",
              adds: "全部用字母表示；再反过来用：量出落点，求比荷，认出是哪种离子",
              q: <>这就是质谱仪。如果不知道打进来的是什么离子，只量出 d = 2.89 cm，能认出它吗？</>,
              a: <>见下面的完整大题：由 d = (2/B)√(2mU/q) 得 q/m = 8U/(B²d²) ≈ 9.6×10⁷ C/kg，与质子相同。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="质谱仪：一起放几种离子" sub="同时勾上氘核和 α 粒子，它们打在同一点；再勾上两种锂离子，它们被分开。改 U 和 B，看谁的落点怎样移动。" />
        <div className="mt-6">
          <GkLiziSim ref={sim} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2024 年江苏卷第 16 题“电场中加速、磁场中做圆周运动”的考查组合；情境、设问与数据为本站编写"
          score={14}
          stem={<>质谱仪的原理如图：离子源 S 产生的正离子（初速度可忽略）经电压 U 加速后，从狭缝 O 垂直于边界 MN 进入其上方的匀强磁场，磁感应强度为 B、方向垂直纸面向里。离子偏转半周后打在 MN 上的照相底片 P 点。离子质量为 m、电荷量为 q，不计重力及离子间的相互作用。</>}
          parts={[
            { text: "求离子进入磁场时的速度大小 v；", score: 3 },
            { text: "求 O、P 间的距离 d；", score: 4 },
            { text: "求离子在磁场中运动的时间 t；", score: 3 },
            { text: "已知 U = 100 V、B = 0.1 T，测得某种离子的 d = 2.89 cm。求它的比荷 q/m，并判断它可能是哪种离子（质子的比荷约为 9.6×10⁷ C/kg）。", score: 4 },
          ]}
        />
        <Breakdown
          rows={[
            { part: "（1）", law: "加速电场：qU = ½mv²（和示波管里的电子一样）", from: [["dianshi", "静电场中的能量"]] },
            { part: "（2）", law: "洛伦兹力提供向心力 qvB = mv²/r；转半圈，d = 2r", from: [["anpei", "安培力与洛伦兹力"]] },
            { part: "（3）", law: "T = 2πm/(qB)，与速度无关；半圈 t = T/2", from: [["anpei", "安培力与洛伦兹力"]] },
            { part: "（4）", law: "把（2）的结果反过来解出 q/m", from: [["anpei", "安培力与洛伦兹力"], ["dianshi", "静电场中的能量"]] },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>加速过程，由动能定理：qU = ½mv²。</>, why: "第一级台阶，只是把电子换成正离子。" },
            { part: 1, pts: 1, text: <>v = √(2qU/m)。</> },
            { part: 2, pts: 2, text: <>洛伦兹力提供向心力：qvB = mv²/r。</>, why: "第二级台阶。" },
            { part: 2, pts: 1, text: <>r = mv/(qB) = (1/B)√(2mU/q)。</>, why: "把（1）的 v 代进来，这就是第三级台阶多出来的那一步。" },
            { part: 2, pts: 1, text: <>离子偏转半周，d = 2r = (2/B)√(2mU/q)。</> },
            { part: 3, pts: 1, text: <>周期 T = 2πr/v = 2πm/(qB)。</> },
            { part: 3, pts: 2, text: <>偏转半周，t = T/2 = πm/(qB)。</>, why: "时间和 U 无关：同一种离子，加速电压变了，在磁场里待的时间不变（在模拟里改 U 看看表格最后一列）。" },
            { part: 4, pts: 2, text: <>由 d = (2/B)√(2mU/q) 得 q/m = 8U/(B²d²)。</>, why: "质谱仪测比荷的原理就是这一行。" },
            { part: 4, pts: 1, text: <>代入 U = 100 V、B = 0.1 T、d = 2.89×10⁻² m，q/m ≈ 9.6×10⁷ C/kg。</> },
            { part: 4, pts: 1, text: <>与质子的比荷相同，这种离子可能是质子。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一种离子再算 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：同上图的质谱仪，U = {e.U} V，B = {e.B} T，打进来的是{ion(e).name}（{QM[e.ion]}，e = 1.6×10⁻¹⁹ C）。{e.note} 求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>很小或很大的数可以写成 1.38e5、6.6e-7 这样。</li>
              <li>做完一题，点“在模拟里看这道题”，上面的质谱仪会换成这一题的数据。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ U: e.U, B: e.B, only: e.ion === "a" ? ["d", "a"] : [e.ion] })}
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "动能定理写成 qU = mv²，丢了 ½。",
            "α 粒子的电荷量按 e 算。它带两个单位正电荷，q = 2e。",
            "把半径 r 当成 O、P 间的距离。半圈之后落点在直径另一端，d = 2r。",
            "在磁场中的时间用整个周期 T，题目里只转了半圈。",
            "以为加速电压越大，在磁场里的时间越长。周期 2πm/(qB) 与速度无关。",
            "反求比荷时代 d 用了 cm，没有换成 m。",
          ]}
        />
      </Band>

      <ChapterMap course={RJB} current="gk-lizi" only={["wl-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 从课本例题走上去的台阶 → 互动模拟 → 按得分点批改 → 原创练习。" />
    </>
  );
}
