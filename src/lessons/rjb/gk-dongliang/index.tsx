"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm, minus } from "@/lib/utils";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { Breakdown, Done, G, Uses } from "../_gk";
import { GkDongliangSim, type DlHandle } from "./sim";

type Ex = { h: number; m1: number; m2: number; mu: number };
const EX: Ex[] = [
  { h: 1.25, m1: 2, m2: 3, mu: 0.25 },
  { h: 0.45, m1: 1, m2: 2, mu: 0.1 },
  { h: 0.2, m1: 3, m2: 1, mu: 0.5 },
  { h: 0.8, m1: 2, m2: 2, mu: 0.4 },
];
const v0 = (e: Ex) => Math.sqrt(2 * G * e.h);
const vA = (e: Ex) => ((e.m1 - e.m2) / (e.m1 + e.m2)) * v0(e);
const vB = (e: Ex) => ((2 * e.m1) / (e.m1 + e.m2)) * v0(e);
const xB = (e: Ex) => vB(e) ** 2 / (2 * e.mu * G);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "v0",
    label: () => "碰撞前瞬间 A 的速度大小",
    unit: "m/s",
    answer: v0,
    hints: () => ["曲面光滑，只有重力做功。", "m₁gh = ½m₁v₀²，质量约掉。", "v₀ = √(2gh)。"],
    solution: (e) => `v₀ = √(2 × 10 × ${e.h}) = ${fm(v0(e))} m/s。`,
    diagnose: (x, e) => (near(x, 2 * G * e.h) ? "这是 v₀²，还要开方。" : null),
  },
  {
    key: "vA",
    label: () => "碰后瞬间 A 的速度（向右为正，被弹回填负数）",
    unit: "m/s",
    answer: vA,
    check: (x, w) => near(x, w, 0.02, 0.02),
    hints: (e) => ["两个未知数，要两个方程：动量守恒 + 动能不变（弹性）。", "解出来的结论值得记住：v_A = (m₁ − m₂)v₀/(m₁ + m₂)。", `v_A = (${e.m1} − ${e.m2}) × ${fm(v0(e))} ÷ ${e.m1 + e.m2}。`],
    solution: (e) => `v_A = ${minus(fm(vA(e)))} m/s${vA(e) < 0 ? "，A 被弹回" : vA(e) === 0 ? "，质量相等，A 停下、把速度交给 B" : "，A 比 B 重，继续向前"}。`,
    diagnose: (x, e) => {
      if (Math.abs(vA(e)) > 0.01 && near(x, -vA(e))) return "大小对了，方向反了。向右为正，看 m₁ 和 m₂ 谁大。";
      if (e.m1 !== e.m2 && Math.abs(x) < 0.02) return "只有 m₁ = m₂ 时碰后 A 才停下。";
      if (e.m1 === e.m2 && near(x, v0(e))) return "质量相等的弹性碰撞交换速度：A 停下，B 以 v₀ 前进。";
      if (near(x, (e.m1 / (e.m1 + e.m2)) * v0(e))) return "这是粘在一起时的共同速度。弹性碰撞两者分开，要再用动能守恒。";
      return null;
    },
  },
  {
    key: "vB",
    label: () => "碰后瞬间 B 的速度大小",
    unit: "m/s",
    answer: vB,
    hints: (e) => ["同一组方程的另一个解。", "v_B = 2m₁v₀/(m₁ + m₂)。", `v_B = 2 × ${e.m1} × ${fm(v0(e))} ÷ ${e.m1 + e.m2}。`],
    solution: (e) => `v_B = ${fm(vB(e))} m/s，向右。检查动量：${e.m1} × ${fm(v0(e))} = ${e.m1} × (${minus(fm(vA(e)))}) + ${e.m2} × ${fm(vB(e))}。`,
    diagnose: (x, e) => (near(x, (e.m1 / (e.m1 + e.m2)) * v0(e)) ? "这是粘在一起时的共同速度。弹性碰撞 v_B = 2m₁v₀/(m₁ + m₂)。" : null),
  },
  {
    key: "x",
    label: () => "B 在粗糙水平面上滑行的距离",
    unit: "m",
    answer: xB,
    hints: (e) => ["碰后 B 只受摩擦力，用动能定理一步到位。", "−μm₂gx = 0 − ½m₂v_B²。", `x = v_B²/(2μg) = ${fm(vB(e) ** 2)} ÷ ${fm(2 * e.mu * G)}。`],
    solution: (e) => `x = ${fm(vB(e) ** 2)} ÷ ${fm(2 * e.mu * G)} = ${fm(xB(e))} m。`,
    diagnose: (x, e) => (near(x, vB(e) ** 2 / (e.mu * G)) ? "½ 丢了：x = v²/(2μg)。" : near(x, v0(e) ** 2 / (2 * e.mu * G)) ? "B 的初速度是碰后的 v_B，不是 A 的 v₀。" : null),
  },
];

export default function GkDongliang() {
  const sim = React.useRef<DlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="高考专题三：能量与动量"
        where={
          <>
            高考大题专题 · 力学压轴计算题（约 14–18 分）
            <br />
            <Uses items={[["jixieneng", "机械能守恒定律"], ["dongliang", "动量守恒定律"]]} />
          </>
        }
        lede="能量和动量是高考力学最常见的压轴组合。题目看着长，拆开只有三种过程：光滑面上滑（机械能守恒）、两物体碰撞（动量守恒）、粗糙面上滑（动能定理）。难点不在公式，在于分清哪一段用哪一个，碰撞前后各列一次。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2025 年高考江苏卷 第 14 题",
              what: "光滑水平面上，两列相同的钢球中间放一个玻璃球，所有碰撞都是弹性碰撞。第（1）问钢球与玻璃球质量相等，速度一个个传下去；第（2）问钢球质量是玻璃球的 3 倍，求第一次碰后玻璃球的速度。",
              href: "https://www.douyin.com/shipin/7509899689148516352",
              site: "抖音：2025 江苏卷物理第 14 题讲解视频",
            },
            {
              title: "2025 年高考物理全国卷 第 25 题",
              what: "熟悉模型中的能量与动量转化。评析特别指出：最后一问用能量分析比用运动学更简便。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
            {
              title: "2024 年高考新课标卷 第 24 题",
              what: "以高楼吊运建材为模型，考查力的平衡和机械能守恒。",
              href: "https://m.thepaper.cn/newsDetail_forward_27674055",
              site: "澎湃新闻：教育部考试院专家评 2024 年理综全国卷",
            },
            {
              title: "2025 年高考物理全国卷 第 16 题",
              what: "撑杆跳高中的能量转化，把复杂过程简化到主要因素。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
          ]}
        />
        <p className="mt-4 text-[15px]">江苏卷那道题第（2）问的质量比是 1∶3，和课里气垫导轨例题的两个滑块一样。下面的台阶就从那道例题走上去。</p>
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：四级台阶" sub="每一级只比上一级多一件事。" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/jixieneng", title: "机械能守恒定律" },
              q: (
                <>
                  <Done slug="jixieneng" title="机械能守恒定律" n="第 2 题" />
                  质量 1 kg 的物块从高 1.8 m 的光滑曲面顶端由静止滑下，进入动摩擦因数 0.3 的粗糙水平面。求滑到底端的速度和在水平面上滑行的距离。（g 取 10 m/s²）
                </>
              ),
              a: <>光滑曲面上机械能守恒：mgh = ½mv²，v = 6 m/s。水平面上用动能定理：−μmgx = 0 − ½mv²，x = h/μ = 6 m。</>,
            },
            {
              level: "第二级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/dongliang", title: "动量守恒定律" },
              adds: "两个物体相互作用：系统动量守恒",
              q: (
                <>
                  <Done slug="dongliang" title="动量守恒定律" n="第 3 题" />
                  气垫导轨上，1 kg 的滑块 A 以 4 m/s 撞向静止的 3 kg 滑块 B，碰后 A 以 0.5 m/s 反弹。求 B 碰后的速度和碰撞中损失的机械能。
                </>
              ),
              a: <>取 A 原来的方向为正：1 × 4 = 1 × (−0.5) + 3v_B，v_B = 1.5 m/s。损失 = 8 J − 0.125 J − 3.375 J = 4.5 J。</>,
            },
            {
              level: "第三级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/dongliang", title: "动量守恒定律" },
              adds: "碰后两个速度都不给：弹性碰撞再加一个“动能不变”的方程",
              q: <>还是这两个滑块（1 kg 的 A 以 4 m/s 撞静止的 3 kg 的 B），若是弹性碰撞，碰后两者速度各是多少？</>,
              a: <>m₁v₀ = m₁v_A + m₂v_B，½m₁v₀² = ½m₁v_A² + ½m₂v_B²。解得 v_A = (m₁ − m₂)v₀/(m₁ + m₂) = −2 m/s（反弹），v_B = 2m₁v₀/(m₁ + m₂) = 2 m/s。2025 年江苏卷第 14 题第（2）问考的就是这个 1∶3。</>,
            },
            {
              level: "第四级 · 高考",
              kind: "改编",
              adds: "三段串起来：曲面下滑 → 碰撞 → 粗糙面滑行；碰撞那一瞬间单独列式",
              q: <>把第一级的曲面和第三级的碰撞接在一起：A 从曲面滑下撞 B，B 在粗糙面上滑多远？A 被弹回能升多高？如果改成粘在一起呢？</>,
              a: <>见下面的完整大题：v₀ = 4 m/s；碰后 A 以 2 m/s 弹回、B 以 2 m/s 向右；B 滑 1 m，A 回升 0.2 m；粘在一起时损失 6 J。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="动起来看能量去了哪" sub="能量条加起来总是 m₁gh。弹性碰撞时“碰撞损失”一直是 0；切到“碰后粘在一起”，碰撞那一刻它突然变长。" />
        <div className="mt-6">
          <GkDongliangSim ref={sim} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="第（2）问的质量比 1∶3 与 2025 年江苏卷第 14 题第（2）问相同；情境、其余设问与数据为本站编写"
          score={15}
          stem={<>如图，光滑曲面轨道的末端与水平面平滑连接于 O 点，O 点右侧的水平面粗糙。质量 m₁ = 1 kg 的滑块 A 从距水平面高 h = 0.8 m 处由静止释放；质量 m₂ = 3 kg 的物块 B 静止在 O 点。A 与 B 发生弹性正碰，碰撞时间极短。A、B 与粗糙水平面间的动摩擦因数均为 μ = 0.2，两者都可看作质点，g 取 10 m/s²。</>}
          parts={[
            { text: "求 A 与 B 碰撞前瞬间 A 的速度大小 v₀；", score: 3 },
            { text: "求碰撞后瞬间 A、B 的速度；", score: 5 },
            { text: "求 B 在水平面上滑行的距离 x，以及 A 碰后沿曲面上升的最大高度 h′；", score: 4 },
            { text: "若 A、B 碰后粘在一起，求碰撞中损失的机械能 ΔE。", score: 3 },
          ]}
        />
        <Breakdown
          rows={[
            { part: "（1）", law: "光滑曲面只有重力做功：m₁gh = ½m₁v₀²", from: [["jixieneng", "机械能守恒定律"]] },
            { part: "（2）", law: "碰撞时间极短，系统动量守恒；弹性碰撞动能不变", from: [["dongliang", "动量守恒定律"]] },
            { part: "（3）", law: "B 在粗糙面上：动能定理 −μm₂gx = 0 − ½m₂v_B²", from: [["jixieneng", "机械能守恒定律"]] },
            { part: "（3）", law: "A 回到光滑曲面：机械能守恒 m₁gh′ = ½m₁v_A²", from: [["jixieneng", "机械能守恒定律"]] },
            { part: "（4）", law: "完全非弹性碰撞：共同速度，损失 = 碰前动能 − 碰后动能", from: [["dongliang", "动量守恒定律"]] },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>A 沿光滑曲面下滑，机械能守恒：m₁gh = ½m₁v₀²。</>, why: "第一级台阶的前半句。" },
            { part: 1, pts: 1, text: <>v₀ = √(2gh) = 4 m/s。</> },
            { part: 2, pts: 2, text: <>取向右为正，碰撞过程动量守恒：m₁v₀ = m₁v_A + m₂v_B。</>, why: "碰撞时间极短，A、B 之间的作用力远大于摩擦力，摩擦力的冲量可以忽略。" },
            { part: 2, pts: 1, text: <>弹性碰撞，动能不变：½m₁v₀² = ½m₁v_A² + ½m₂v_B²。</> },
            { part: 2, pts: 1, text: <>解得 v_A = −2 m/s，即 A 以 2 m/s 的速度向左弹回。</>, why: "要写出方向。负号是解出来的，不要事先假设 A 向哪边。" },
            { part: 2, pts: 1, text: <>v_B = 2 m/s，方向向右。</> },
            { part: 3, pts: 1, text: <>对 B，由动能定理：−μm₂gx = 0 − ½m₂v_B²。</> },
            { part: 3, pts: 1, text: <>x = v_B²/(2μg) = 1 m。</> },
            { part: 3, pts: 1, text: <>A 弹回后在光滑曲面上机械能守恒：m₁gh′ = ½m₁v_A²。</> },
            { part: 3, pts: 1, text: <>h′ = v_A²/(2g) = 0.2 m。</> },
            { part: 4, pts: 1, text: <>粘在一起，动量守恒：m₁v₀ = (m₁ + m₂)v。</> },
            { part: 4, pts: 1, text: <>v = 1 m/s。</> },
            { part: 4, pts: 1, text: <>ΔE = ½m₁v₀² − ½(m₁ + m₂)v² = 8 J − 2 J = 6 J。</>, why: "粘在一起是机械能损失最多的碰撞。比较：弹性碰撞损失 0。" },
          ]}
        />
        <p className="mt-4 rounded-lg border p-3.5 text-[15px] leading-relaxed">
          <b>再想一步（不计分）：</b>A 弹回曲面又滑下来，回到 O 点时速度仍是 2 m/s，在粗糙面上能滑 v_A²/(2μg) = 1 m，恰好停在已经停下的 B 旁边，不会再碰。在上面的模拟里播放到最后看一看。
        </p>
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
              第 {i + 1} 题（共 {n} 题）：同上图，质量 {e.m1} kg 的滑块 A 从高 {e.h} m 处沿光滑曲面由静止滑下，与静止在 O 点、质量 {e.m2} kg 的物块 B 发生弹性正碰。粗糙水平面的动摩擦因数为 {e.mu}，g 取 10 m/s²。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>注意 m₁ 和 m₂ 谁大：决定 A 是弹回、停下还是继续向前。</li>
              <li>做完一题，点“在模拟里看这道题”，上面的模拟会换成这一题的数据。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ ...e, elastic: true })}
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "从曲面顶端到 B 停下用一个式子写到底。碰撞有能量损失（或要单独处理），必须在碰撞前后分段。",
            "列动量守恒不规定正方向，碰后速度的正负、方向说不清。",
            "弹性碰撞只列动量守恒一个方程，解不出两个未知数。",
            "把“粘在一起”的共同速度当成弹性碰撞后 B 的速度。",
            "粗糙面上的滑行用了碰前的速度 v₀，而不是碰后的速度。",
            "求损失的机械能时把摩擦生热也算进去。题目问的是“碰撞中”损失的，只看碰撞前后一瞬间。",
          ]}
        />
      </Band>

      <ChapterMap course={RJB} current="gk-dongliang" only={["wl-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 从课本例题走上去的台阶 → 互动模拟 → 按得分点批改 → 原创练习。" />
    </>
  );
}
