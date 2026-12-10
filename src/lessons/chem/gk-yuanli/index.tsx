"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { sig } from "../_kit";
import { GkYuanliSim } from "./sim";

/** a mol SiHCl₃ and b mol H₂ in V L; the conversion of SiHCl₃ at equilibrium is al. */
type Ex = { a: number; b: number; V: number; al: number };
const EX: Ex[] = [
  { a: 2, b: 4, V: 2, al: 0.5 },
  { a: 1, b: 2, V: 1, al: 0.4 },
  { a: 2, b: 2, V: 2, al: 0.5 },
  { a: 4, b: 6, V: 4, al: 0.25 },
];
const x = (e: Ex) => e.a * e.al;
const K = (e: Ex) => (3 * x(e) / e.V) ** 3 / (((e.a - x(e)) / e.V) * ((e.b - x(e)) / e.V));

const PARTS: PracticePart<Ex>[] = [
  {
    key: "c",
    label: () => "平衡时 c(HCl)",
    unit: "mol/L",
    answer: (e) => (3 * x(e)) / e.V,
    hints: (e) => [<>转化的 SiHCl₃ = {e.a} × {e.al * 100}% = {sig(x(e), 3)} mol。</>, "生成的 HCl 是它的 3 倍，再除以体积。"],
    solution: (e) => <>n(HCl) = {sig(3 * x(e), 3)} mol，c = {sig((3 * x(e)) / e.V, 3)} mol/L。</>,
  },
  {
    key: "K",
    label: () => "该温度下的平衡常数 K",
    unit: "",
    answer: K,
    hints: () => ["列三段式，把平衡时各气体的浓度写出来。", "K = c³(HCl) / [c(SiHCl₃)·c(H₂)]，Si 是固体不写。"],
    solution: (e) => (
      <>
        平衡浓度：SiHCl₃ {sig((e.a - x(e)) / e.V, 3)}，H₂ {sig((e.b - x(e)) / e.V, 3)}，HCl {sig((3 * x(e)) / e.V, 3)} mol/L，K = {sig(K(e), 4)}。
      </>
    ),
    diagnose: (v, e) => (Math.abs(v - (3 * x(e)) / e.V / (((e.a - x(e)) / e.V) * ((e.b - x(e)) / e.V))) < 0.01 ? "c(HCl) 要取 3 次方（计量数 3）。" : null),
  },
  {
    key: "p",
    label: () => "平衡时与起始时容器内压强之比",
    unit: "",
    answer: (e) => (e.a + e.b + x(e)) / (e.a + e.b),
    hints: () => ["恒温恒容：压强之比 = 气体总物质的量之比。", "每转化 1 mol SiHCl₃，气体增加 3 − 2 = 1 mol（Si 是固体）。"],
    solution: (e) => <>({e.a + e.b} + {sig(x(e), 3)}) / {e.a + e.b} = {sig((e.a + e.b + x(e)) / (e.a + e.b), 4)}。</>,
  },
  {
    key: "v",
    label: () => "若 10 min 达到平衡，0~10 min 内 v(HCl)",
    unit: "mol/(L·min)",
    answer: (e) => (3 * x(e)) / e.V / 10,
    hints: () => ["v = Δc / Δt。"],
    solution: (e) => <>{sig((3 * x(e)) / e.V, 3)} ÷ 10 = {sig((3 * x(e)) / e.V / 10, 3)} mol/(L·min)。</>,
  },
];

export default function GkYuanli() {
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="化学高考专题一：反应原理综合"
        where={
          <>
            高考大题专题 · 化学反应原理综合题（约 14–15 分）
            <br />
            用到：<Link className="underline" href="/chem/pingheng">化学平衡的移动</Link> · <Link className="underline" href="/chem/rexiaoying">能量图与盖斯定律</Link>
          </>
        }
        lede="课本上的平衡题给的是现成的平衡浓度。高考给的是一个陌生的工业反应、起始量和一个转化率，要你自己列三段式，再算速率、K、压强比，判断平衡移动方向。三段式就是这类题的“地基”。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考化学全国卷 第 28 题",
              what: "以制备半导体原料高纯硅为情境的反应原理题，重点考查化学平衡和反应机理。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742547.shtml",
              site: "教育部教育考试院：2026 年高考化学全国卷试题评析",
            },
            {
              title: "2026 年高考化学全国卷 第 12 题",
              what: "含钴多金属氧酸盐阴离子催化环氧乙烷与 CO₂ 合成碳酸乙烯酯，考查催化与绿色合成。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742547.shtml",
              site: "同上评析",
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/chem/pingheng", title: "化学平衡的移动" },
              q: <>2 L 容器中 N₂ + 3H₂ ⇌ 2NH₃ 达到平衡时，n(N₂) = 1 mol，n(H₂) = 3 mol，n(NH₃) = 2 mol。求 K。</>,
              a: <>浓度 0.5、1.5、1 mol/L，K = 1² / (0.5 × 1.5³) ≈ 0.593。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "平衡浓度不直接给，给起始量和转化率，要自己列三段式；反应里还有固体",
              q: <>2 L 恒容容器中充入 2 mol SiHCl₃ 和 4 mol H₂，发生 SiHCl₃(g) + H₂(g) ⇌ Si(s) + 3HCl(g)，SiHCl₃ 的平衡转化率为 50%。求 K。</>,
              a: <>转化 1 mol：平衡时 SiHCl₃ 0.5、H₂ 1.5、HCl 1.5 mol/L，K = 1.5³ / (0.5 × 1.5) = 4.5。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "再加速率、压强比、由 K 随温度的变化判断 ΔH，以及“再加料后往哪边移动”",
              q: <>见下面的完整大题。</>,
              a: <>关键是“Q 与 K 比较”：Q &gt; K 逆向移动，Q &lt; K 正向移动。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="三段式自动填表" sub="调起始量、体积和温度，平衡状态由 K 自动求出。" />
        <div className="mt-6">
          <GkYuanliSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国卷第 28 题的情境方向（高纯硅制备、化学平衡）；反应数据与设问为本站原创"
          score={15}
          stem={<>三氯氢硅（SiHCl₃）还原法是制备高纯硅的重要方法：SiHCl₃(g) + H₂(g) ⇌ Si(s) + 3HCl(g)　ΔH。已知 T₁ &lt; T₂，K(T₁) = 0.45，K(T₂) = 4.5。</>}
          parts={[
            { text: "ΔH ___ 0（填“>”或“<”），说明理由；", score: 2 },
            { text: "T₂ 时，向 2 L 恒容密闭容器中充入 2 mol SiHCl₃ 和 4 mol H₂，10 min 后达到平衡，SiHCl₃ 的转化率为 50%。求：① 0~10 min 内 v(HCl)；② 平衡时容器内压强与起始压强之比；", score: 6 },
            { text: "写出两条能提高 SiHCl₃ 平衡转化率的措施；", score: 3 },
            { text: "(2) 中平衡后，再向容器中充入 1 mol SiHCl₃ 和 1 mol HCl，判断平衡移动方向并通过计算说明。", score: 4 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>&gt;。温度升高，K 增大，平衡正向移动，所以正反应吸热。</> },
            { part: 2, pts: 2, text: <>三段式：转化 SiHCl₃ 1 mol，生成 HCl 3 mol；平衡时 n(SiHCl₃) = 1 mol，n(H₂) = 3 mol，n(HCl) = 3 mol。</>, why: "三段式本身就有分，写完整。" },
            { part: 2, pts: 2, text: <>① v(HCl) = (3 mol ÷ 2 L) ÷ 10 min = 0.15 mol·L⁻¹·min⁻¹。</> },
            { part: 2, pts: 2, text: <>② 恒温恒容，p平 / p始 = n平 / n始 = (1 + 3 + 3) / (2 + 4) = 7 : 6。</>, why: "Si 是固体，不计入气体物质的量。" },
            { part: 3, pts: 3, text: <>升高温度；增大 H₂ 的浓度（或及时分离出 HCl）。</>, why: "加压会使平衡逆向移动（气体分子数增大的方向是正向），不能选。" },
            { part: 4, pts: 2, text: <>充入后：c(SiHCl₃) = 1 mol/L，c(H₂) = 1.5 mol/L，c(HCl) = 2 mol/L，Q = 2³ / (1 × 1.5) ≈ 5.33。</> },
            { part: 4, pts: 2, text: <>Q &gt; K = 4.5，平衡逆向移动。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一组起始量再算 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某温度下，向 {e.V} L 恒容密闭容器中充入 {e.a} mol SiHCl₃ 和 {e.b} mol H₂，发生 SiHCl₃(g) + H₂(g) ⇌ Si(s) + 3HCl(g)，平衡时 SiHCl₃ 的转化率为 {e.al * 100}%。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先列三段式，后面所有量都从这张表里读。</li>
              <li>把上面模拟的起始量和体积调成一样，可以核对平衡状态。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "把固体或纯液体写进平衡常数表达式。",
            "三段式里“转化量”不按计量数之比写，或者把物质的量和浓度混在一行。",
            "求速率时用物质的量的变化量，没有除以体积。",
            "压强比算成浓度比，或者把固体的物质的量也加了进去。",
            "判断加压对平衡的影响时，没有先数清气体分子数（固体不算）。",
            "说明移动方向时只写结论，不写 Q 的计算过程。",
          ]}
        />
      </Band>

      <KeepPracticing bank="chem" topic="反应原理" />

      <ChapterMap course={CHEM} current="gk-yuanli" only={["hx-gk"]} title="化学高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
