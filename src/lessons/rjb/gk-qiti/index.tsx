"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { RJB } from "@/lib/curriculum";
import { fm, sci } from "@/lib/utils";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { Breakdown, Done, G, Uses } from "../_gk";
import { GkQitiSim, P0, type QtHandle } from "./sim";

type Ex = { m: number; S: number; h1: number; T1: number; h2: number; Q: number };
const EX: Ex[] = [
  { m: 40, S: 1e-2, h1: 0.2, T1: 280, h2: 0.25, Q: 150 },
  { m: 5, S: 2.5e-3, h1: 0.4, T1: 300, h2: 0.5, Q: 50 },
  { m: 0, S: 4e-3, h1: 0.3, T1: 290, h2: 0.36, Q: 80 },
  { m: 8, S: 4e-3, h1: 0.25, T1: 320, h2: 0.35, Q: 120 },
];
const rel = (a: number, b: number) => near(a, b, 0.02, 0);
const p1 = (e: Ex) => P0 + (e.m * G) / e.S;
const T2 = (e: Ex) => (e.T1 * e.h2) / e.h1;
const Wk = (e: Ex) => p1(e) * e.S * (e.h2 - e.h1);
const dU = (e: Ex) => e.Q - Wk(e);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "p1",
    label: () => "缸内气体的压强（可写成 1.2e5）",
    unit: "Pa",
    answer: p1,
    check: rel,
    hints: (e) => [e.m ? "先画活塞的受力：向上是气体的压力 pS，向下是大气压力 p₀S 和重力 mg。" : "活塞质量不计：上下只有气体压力和大气压力。", "活塞平衡：pS = p₀S + mg。", "p = p₀ + mg/S，S 要换成 m²。"],
    solution: (e) => `p₁ = 1.0×10⁵ + ${e.m * G} ÷ ${sci(e.S)} = ${sci(p1(e))} Pa。`,
    diagnose: (x, e) => {
      if (e.m && rel(x, P0)) return "活塞有重量，气体还要托住它：p = p₀ + mg/S。";
      if (e.m && rel(x, (e.m * G) / e.S)) return "大气也压在活塞上，别漏了 p₀。";
      if (e.m && rel(x, P0 - (e.m * G) / e.S)) return "活塞的重力向下，气体压强要比大气压大，是加 mg/S。";
      if (e.m && rel(x, P0 + (e.m * G) / (e.S * 1e4))) return "S 的单位：cm² 要换成 m²（1 cm² = 10⁻⁴ m²）。";
      return null;
    },
  },
  {
    key: "T2",
    label: (e) => `缓慢加热，活塞升到距缸底 ${fm(e.h2 * 100)} cm，此时的温度`,
    unit: "K",
    answer: T2,
    hints: () => ["活塞的受力没变，所以压强没变：等压过程。", "盖-吕萨克定律：V₁/T₁ = V₂/T₂。", "截面积相同，V ∝ h：T₂ = T₁h₂/h₁。"],
    solution: (e) => `T₂ = ${e.T1} × ${fm(e.h2 * 100)} ÷ ${fm(e.h1 * 100)} = ${fm(T2(e))} K。`,
    diagnose: (x, e) => (near(x, (e.T1 * e.h1) / e.h2) ? "比例倒了：等压时体积变大，温度也升高。" : near(x, T2(e) - 273) ? "要用热力学温度（K），不是摄氏度。" : null),
  },
  {
    key: "W",
    label: () => "这一过程中气体对外做的功",
    unit: "J",
    answer: Wk,
    hints: () => ["等压过程：W = pΔV。", "ΔV = SΔh。", "p 用气体的压强 p₁，不是 p₀。"],
    solution: (e) => `W = p₁SΔh = ${sci(p1(e))} × ${sci(e.S)} × ${fm(e.h2 - e.h1)} = ${fm(Wk(e))} J。`,
    diagnose: (x, e) => (e.m && near(x, P0 * e.S * (e.h2 - e.h1)) ? "压强要用气体的 p₁，不是大气压 p₀。" : near(x, p1(e) * e.S * e.h2) ? "W = pΔV，ΔV 是体积的变化量 SΔh。" : null),
  },
  {
    key: "dU",
    label: (e) => `若这一过程中气体吸热 ${e.Q} J，内能的变化量（增加为正）`,
    unit: "J",
    answer: dU,
    hints: () => ["热力学第一定律 ΔU = Q + W，这里的 W 是外界对气体做的功。", "气体膨胀对外做功，外界对气体做功为负。", "ΔU = Q − W 对外。"],
    solution: (e) => `ΔU = ${e.Q} J + (−${fm(Wk(e))} J) = ${fm(dU(e))} J，内能增加。`,
    diagnose: (x, e) => (near(x, e.Q + Wk(e)) ? "符号错了：气体对外做功，外界对气体做的功是负的。" : null),
  },
];

export default function GkQiti() {
  const sim = React.useRef<QtHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/rjb", label: "人教版目录" }}
        title="高考专题六：热学中的气体"
        where={
          <>
            高考大题专题 · 选择性必修三，热学计算题（约 8–12 分）
            <br />
            <Uses items={[["qiti", "气体、固体和液体"], ["relixue", "热力学定律"], ["li", "相互作用——力"]]} />
          </>
        }
        lede="热学计算题几乎都是“汽缸加活塞”。课本上的气体题直接告诉你压强；高考题不给，要你自己对活塞做受力分析，这一步用的是必修一的力的平衡。压强有了，后面就是气体实验定律和热力学第一定律。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考物理全国卷 第 17 题",
              what: "以理想气体的状态变化为情境，把气体实验定律和状态图结合起来，考查从图像中获取信息的能力。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742546.shtml",
              site: "中国教育在线：教育部教育考试院 2026 年物理全国卷试题评析",
            },
            {
              title: "2025 年高考物理全国卷 第 19 题",
              what: "图中给出气体的三个状态，要用理想气体状态方程分析。",
              href: "https://www.thepaper.cn/newsDetail_forward_30950161",
              site: "澎湃新闻：2025 年高考理综全国卷试题解析",
            },
            {
              title: "2024 年高考新课标卷 第 21 题",
              what: "以四冲程柴油机的狄塞尔循环为情境，考查循环过程中的能量守恒与能量转化。",
              href: "https://m.thepaper.cn/newsDetail_forward_27674055",
              site: "澎湃新闻：教育部考试院专家评 2024 年理综全国卷",
            },
          ]}
        />
        <p className="mt-4 text-[15px]">这三道都在考状态图和能量。计算题把它们放进一个汽缸：先求压强，再用实验定律，最后算功和内能。</p>
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：四级台阶" sub="每一级只比上一级多一件事。" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/qiti", title: "气体、固体和液体" },
              q: (
                <>
                  <Done slug="qiti" title="气体、固体和液体" n="第 1 题第（1）问" />
                  一定质量的理想气体，初态压强 1.0×10⁵ Pa、体积 6 L、温度 300 K。温度不变，把气体压缩到 4 L，压强变为多少？
                </>
              ),
              a: <>玻意耳定律 p₁V₁ = p₂V₂，p₂ = 1.5×10⁵ Pa。</>,
            },
            {
              level: "第二级 · 课本",
              kind: "原创",
              lesson: { href: "/rjb/relixue", title: "热力学定律" },
              adds: "从状态到能量：等压过程的功 W = pΔV，热力学第一定律 ΔU = Q + W",
              q: (
                <>
                  <Done slug="relixue" title="热力学定律" n="第 1 题第（2）（3）问" />
                  气体在 1.0×10⁵ Pa 的恒定压强下体积增大 2 L，对外做功多少？若这一过程吸热 500 J，内能变化多少？
                </>
              ),
              a: <>W = pΔV = 1.0×10⁵ × 2×10⁻³ J = 200 J。外界对气体做功 −200 J，ΔU = 500 J − 200 J = 300 J。</>,
            },
            {
              level: "第三级 · 变式",
              kind: "原创",
              lesson: { href: "/rjb/li", title: "相互作用——力" },
              adds: "压强不再直接给出：对活塞做受力分析，用必修一的力的平衡",
              q: <>竖直放置的汽缸用质量 10 kg、横截面积 50 cm² 的活塞封住气体，大气压 1.0×10⁵ Pa，不计摩擦。求缸内气体的压强。（g 取 10 m/s²）</>,
              a: <>活塞平衡：pS = p₀S + mg，p = p₀ + mg/S = 1.0×10⁵ Pa + 100 N ÷ (5×10⁻³ m²) = 1.2×10⁵ Pa。</>,
            },
            {
              level: "第四级 · 高考",
              kind: "原创",
              adds: "三件事串起来：受力平衡求压强 → 实验定律求状态 → 第一定律算能量；再换一个过程",
              q: <>把这个汽缸加热，活塞升高 10 cm，气体温度变为多少、对外做多少功、内能变多少？再在活塞上加多重的物体能把它压回去？</>,
              a: <>见下面的完整大题：T₂ = 400 K，W = 60 J，ΔU = 40 J，M = 20 kg。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="加热、加重物，看 p–V 图" sub="先点“按大题走一遍”。然后自己拖：只拖温度，点沿水平线走；只拖重物，点沿等温线走。" />
        <div className="mt-6">
          <GkQitiSim ref={sim} />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="原创"
          from="本站原创，按高考热学计算题常见的“汽缸＋活塞”结构编写"
          score={14}
          stem={<>如图，竖直放置的圆柱形汽缸内，用质量 m = 10 kg、横截面积 S = 50 cm² 的活塞封闭一定质量的理想气体，活塞可无摩擦地滑动。开始时气体温度 T₁ = 300 K，活塞下表面距缸底 h₁ = 30 cm。大气压强 p₀ = 1.0×10⁵ Pa，g 取 10 m/s²。</>}
          parts={[
            { text: "求缸内气体的压强 p₁；", score: 3 },
            { text: "缓慢加热气体，使活塞上升到距缸底 h₂ = 40 cm，求此时气体的温度 T₂，以及这一过程中气体对外做的功 W；", score: 5 },
            { text: "若（2）的过程中气体吸收的热量 Q = 100 J，求气体内能的变化量 ΔU；", score: 2 },
            { text: "保持温度 T₂ 不变，在活塞上缓慢放一个物体，使活塞回到距缸底 30 cm 处，求物体的质量 M。", score: 4 },
          ]}
        />
        <Breakdown
          rows={[
            { part: "（1）", law: "活塞受力平衡：p₁S = p₀S + mg", from: [["li", "相互作用——力"]] },
            { part: "（2）", law: "等压：V₁/T₁ = V₂/T₂（盖-吕萨克定律）", from: [["qiti", "气体、固体和液体"]] },
            { part: "（2）", law: "等压过程的功 W = pΔV = pSΔh", from: [["relixue", "热力学定律"]] },
            { part: "（3）", law: "ΔU = Q + W，W 是外界对气体做的功", from: [["relixue", "热力学定律"]] },
            { part: "（4）", law: "等温：p₂V₂ = p₃V₃（玻意耳定律）；再对活塞列平衡", from: [["qiti", "气体、固体和液体"], ["li", "相互作用——力"]] },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>对活塞：p₁S = p₀S + mg。</>, why: "第三级台阶。先画活塞受力，压强才有来源。" },
            { part: 1, pts: 1, text: <>p₁ = p₀ + mg/S = 1.2×10⁵ Pa。</> },
            { part: 2, pts: 2, text: <>活塞受力不变，气体做等压变化：h₁S/T₁ = h₂S/T₂。</>, why: "要写出判断等压的理由：活塞受力没变，所以压强没变。" },
            { part: 2, pts: 1, text: <>T₂ = T₁h₂/h₁ = 400 K。</> },
            { part: 2, pts: 2, text: <>W = p₁SΔh = 1.2×10⁵ × 5×10⁻³ × 0.1 J = 60 J。</>, why: "就是 p–V 图上 A→B 下方那块矩形的面积。" },
            { part: 3, pts: 1, text: <>气体对外做功，外界对气体做功为 −60 J，由 ΔU = Q + W 得 ΔU = 100 J − 60 J。</> },
            { part: 3, pts: 1, text: <>ΔU = 40 J，内能增加 40 J。</> },
            { part: 4, pts: 2, text: <>等温变化：p₁Sh₂ = p₃Sh₁，p₃ = 1.6×10⁵ Pa。</>, why: "状态 B 的压强仍是 p₁（等压过程的终点）。" },
            { part: 4, pts: 1, text: <>对活塞和物体：p₃S = p₀S + (m + M)g。</> },
            { part: 4, pts: 1, text: <>M = (p₃ − p₀)S/g − m = 30 kg − 10 kg = 20 kg。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一个汽缸再做一遍 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：竖直放置的汽缸内，用{e.m ? `质量 ${e.m} kg` : "质量不计"}、横截面积 {fm(e.S * 1e4)} cm² 的活塞封闭一定质量的理想气体，活塞可无摩擦滑动。开始时气体温度 {e.T1} K，活塞距缸底 {fm(e.h1 * 100)} cm。大气压强 1.0×10⁵ Pa，g 取 10 m/s²。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>很大的数可以写成 1.2e5 或 1.2×10^5。</li>
              <li>做完一题，点“在模拟里看这道题”，上面的汽缸会换成这一题的数据。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ m: e.m, S: e.S, h1: e.h1, T1: e.T1, h2: e.h2 })}
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "求压强时漏了大气压 p₀，或者漏了活塞的重力。",
            "面积用 cm² 直接代入，没有换成 m²。",
            "温度用摄氏度代入气体实验定律。要用热力学温度 T = t + 273 K。",
            "算功时用了大气压 p₀，而不是气体的压强。",
            "热力学第一定律的符号：气体对外做功时，外界对气体做的功 W 是负的。",
            "第（4）问把状态 B 的压强当成 p₀，忘了它是等压过程的终点，仍是 p₁。",
          ]}
        />
      </Band>

      <ChapterMap course={RJB} current="gk-qiti" only={["wl-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 从课本例题走上去的台阶 → 互动模拟 → 按得分点批改 → 原创练习。" />
    </>
  );
}
