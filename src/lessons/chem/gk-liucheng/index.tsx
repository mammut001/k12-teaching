"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { sig } from "../_kit";
import { GkLiuchengSim, ION, pHat, type Ion } from "./sim";

/** Remove impurity `im` completely while keeping target `tg` (concentration c) in solution. */
type Ex = { im: Ion; tg: Ion; c: number };
const EX: Ex[] = [
  { im: "Fe3", tg: "Cu2", c: 0.22 },
  { im: "Fe3", tg: "Cu2", c: 2.2 },
  { im: "Al3", tg: "Mg2", c: 0.18 },
  { im: "Fe3", tg: "Zn2", c: 0.1 },
];
const lo = (e: Ex) => pHat(e.im, 1e-5);
const hi = (e: Ex) => pHat(e.tg, e.c);
const leftAt = (e: Ex, pH: number) => Math.min(e.c, ION[e.tg].ksp / 10 ** (ION[e.tg].n * (pH - 14)));

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lo",
    label: (e) => <>使 {ION[e.im].name} 沉淀完全的最小 pH</>,
    unit: "",
    answer: lo,
    hints: (e) => ["“沉淀完全”指 c ≤ 1×10⁻⁵ mol/L。", <>c(OH⁻)^{ION[e.im].n} = Ksp ÷ 10⁻⁵，再求 pOH，pH = 14 − pOH。</>],
    solution: (e) => <>pH = {sig(lo(e), 4)}。</>,
  },
  {
    key: "hi",
    label: (e) => <>{ION[e.tg].name} 开始沉淀时的 pH（即 pH 的上限）</>,
    unit: "",
    answer: hi,
    hints: (e) => ["开始沉淀：Q 刚好等于 Ksp，用题给的起始浓度。", <>c(OH⁻)² = {ION[e.tg].kspT} ÷ {e.c}。</>],
    solution: (e) => <>pH = {sig(hi(e), 4)}，所以应控制 {sig(lo(e), 3)} ≤ pH &lt; {sig(hi(e), 3)}。</>,
  },
  {
    key: "left",
    label: (e) => <>若 pH 调过了头，调到 {sig(hi(e) + 0.5, 3)}，溶液中 c({ION[e.tg].name}) 还剩多少</>,
    unit: "mol/L",
    answer: (e) => leftAt(e, hi(e) + 0.5),
    hints: () => ["pH 每升高 0.5，c(OH⁻) 变为原来的 √10 倍，c(OH⁻)² 变为 10 倍。", "c = Ksp ÷ c(OH⁻)²。"],
    solution: (e) => <>c = {sig(leftAt(e, hi(e) + 0.5), 3)} mol/L，只剩原来的十分之一：产品损失很大。</>,
  },
];

function Flow() {
  const box = "rounded-md border bg-background px-2.5 py-1.5 text-center text-[14px] leading-snug";
  const arrow = (t: string) => (
    <div className="flex flex-col items-center px-1 text-[12px] text-carmine">
      <span>{t}</span>
      <span className="text-muted-foreground">→</span>
    </div>
  );
  return (
    <div className="mt-3 flex flex-wrap items-center gap-y-3 rounded-lg bg-panel p-3">
      <div className={box}>含铜废料<br /><small className="text-muted-foreground">CuO、FeO、Fe₂O₃、SiO₂</small></div>
      {arrow("稀硫酸 酸浸")}
      <div className={box}>过滤<br /><small className="text-muted-foreground">得滤渣 1</small></div>
      {arrow("加 H₂O₂")}
      <div className={box}>氧化</div>
      {arrow("加 CuO")}
      <div className={box}>调 pH、过滤<br /><small className="text-muted-foreground">得滤渣 2</small></div>
      {arrow("滤液")}
      <div className={box}>蒸发浓缩<br />冷却结晶</div>
      {arrow("")}
      <div className={box}>CuSO₄·5H₂O</div>
    </div>
  );
}

export default function GkLiucheng() {
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="化学高考专题二：化工工艺流程"
        where={
          <>
            高考大题专题 · 工艺流程题（约 14 分）
            <br />
            用到：<Link className="underline" href="/chem/tie">Fe²⁺ 与 Fe³⁺ 的转化</Link> · <Link className="underline" href="/chem/lizi">离子反应</Link> · <Link className="underline" href="/chem/diding">水溶液中的离子平衡</Link>
          </>
        }
        lede="流程图看起来又长又陌生，其实每一步只做一件事：溶解、除杂、转化、分离。最常考的“调 pH 除杂”，本质是比较几种离子开始沉淀和沉淀完全的 pH。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考化学全国卷 第 27 题",
              what: "以辉钼矿为原料制备高纯三氧化钼的工艺流程，考查沉淀溶解平衡和配位平衡。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742547.shtml",
              site: "教育部教育考试院：2026 年高考化学全国卷试题评析",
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
              lesson: { href: "/chem/tie", title: "Fe²⁺ 与 Fe³⁺ 的转化与检验" },
              q: <>怎样除去 FeCl₃ 溶液中混有的 FeCl₂？写出离子方程式。</>,
              a: <>通入适量 Cl₂（或加 H₂O₂）：2Fe²⁺ + Cl₂ = 2Fe³⁺ + 2Cl⁻。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "从“定性除杂”到“定量算 pH”：用 Ksp",
              q: <>Ksp[Fe(OH)₃] = 1×10⁻³⁸，要使 Fe³⁺ 沉淀完全（c ≤ 1×10⁻⁵ mol/L），pH 至少是多少？</>,
              a: <>c³(OH⁻) = 10⁻³⁸ ÷ 10⁻⁵ = 10⁻³³，c(OH⁻) = 10⁻¹¹，pH = 3。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "放进一个完整流程：先判断每一步的目的，再算 pH 范围，最后算产率",
              q: <>见下面的完整大题。</>,
              a: <>答题顺序：看原料成分 → 看每一步加了什么、除掉什么 → 再动笔算。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="调 pH，看谁先沉下去" sub="勾选离子、拖动 pH：想除掉的离子要“完全沉淀”，想留下的离子要“未沉淀”。" />
        <div className="mt-6">
          <GkLiuchengSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国卷第 27 题的考查方向（工艺流程 + 沉淀溶解平衡）；原料、流程与数据为本站原创"
          score={14}
          stem={
            <>
              以含铜废料（主要含 CuO，还含少量 FeO、Fe₂O₃、SiO₂）为原料制备 CuSO₄·5H₂O 的流程如下：
              <Flow />
              已知：Ksp[Fe(OH)₃] = 1×10⁻³⁸，Ksp[Cu(OH)₂] = 2.2×10⁻²⁰；离子浓度 ≤ 1×10⁻⁵ mol/L 时认为沉淀完全。
            </>
          }
          parts={[
            { text: "滤渣 1 的主要成分是 ______；", score: 1 },
            { text: "加入 H₂O₂ 的目的是 ______，写出反应的离子方程式；", score: 3 },
            { text: "用 CuO 而不用 NaOH 调节 pH 的原因是 ______；", score: 2 },
            { text: "若滤液中 c(Cu²⁺) = 0.22 mol/L，求应控制的 pH 范围；", score: 4 },
            { text: "100 g 废料中铜元素的质量分数为 32%，最终得到 115 g CuSO₄·5H₂O，求产率。", score: 4 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 1, text: <>SiO₂。</>, why: "SiO₂ 不溶于稀硫酸。" },
            { part: 2, pts: 1, text: <>把 Fe²⁺ 氧化为 Fe³⁺，便于在较低 pH 下除去铁。</> },
            { part: 2, pts: 2, text: <>2Fe²⁺ + H₂O₂ + 2H⁺ = 2Fe³⁺ + 2H₂O。</>, why: "酸性环境，产物写 H₂O，不写 OH⁻。" },
            { part: 3, pts: 2, text: <>CuO 能消耗 H⁺ 使 pH 升高，且不引入新的杂质离子（过量的 CuO 可过滤除去）；NaOH 会引入 Na⁺。</> },
            { part: 4, pts: 2, text: <>Fe³⁺ 沉淀完全：c³(OH⁻) = 10⁻³⁸ ÷ 10⁻⁵ = 10⁻³³，c(OH⁻) = 10⁻¹¹ mol/L，pH = 3。</> },
            { part: 4, pts: 2, text: <>Cu²⁺ 开始沉淀：c²(OH⁻) = 2.2×10⁻²⁰ ÷ 0.22 = 10⁻¹⁹，c(OH⁻) = 10⁻⁹·⁵ mol/L，pH = 4.5。所以 3 ≤ pH &lt; 4.5。</> },
            { part: 5, pts: 2, text: <>n(Cu) = 100 × 32% ÷ 64 = 0.5 mol，理论上得到 CuSO₄·5H₂O 0.5 × 250 = 125 g。</>, why: "元素守恒：Cu 原子数不变，不用写每一步反应。" },
            { part: 5, pts: 2, text: <>产率 = 115 ÷ 125 × 100% = 92%。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一对离子再算 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：溶液中 c({ION[e.tg].name}) = {e.c} mol/L，含少量杂质 {ION[e.im].name}。已知 Ksp[{ION[e.im].name.replace(/[⁺³²]/g, "")}(OH){ION[e.im].n === 3 ? "₃" : "₂"}] = {ION[e.im].kspT}，Ksp[{ION[e.tg].name.replace(/[⁺³²]/g, "")}(OH)₂] = {ION[e.tg].kspT}。通过调节 pH 除去 {ION[e.im].name}，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>下限看杂质“沉淀完全”，上限看产品“开始沉淀”。</li>
              <li>在上面的图里勾选同样两种离子，把起始浓度调成题目的值来核对。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "不看原料成分就答题：滤渣是什么，要从“哪些物质不溶/被沉淀”推出来。",
            "离子方程式不配平电荷，或在酸性溶液里写出 OH⁻。",
            "pH 范围上下限写反：下限是杂质沉淀完全，上限是产品开始沉淀。",
            "计算 c(OH⁻) 时开方次数错了：Fe(OH)₃ 开三次方，M(OH)₂ 开平方。",
            "蒸发结晶得含结晶水的晶体，写成“蒸干”：会失去结晶水甚至分解。",
            "产率计算不用元素守恒，绕了一大圈还算错。",
          ]}
        />
      </Band>

      <KeepPracticing bank="chem" topic="工艺流程" />

      <ChapterMap course={CHEM} current="gk-liucheng" only={["hx-gk"]} title="化学高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
