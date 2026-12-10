"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { sig } from "../_kit";
import { GkShiyanSim } from "./sim";

/** m g sample → 250 mL; 25.00 mL titrated with c mol/L KMnO₄, V mL used. */
type Ex = { m: number; c: number; V: number };
const EX: Ex[] = [
  { m: 5.56, c: 0.02, V: 18 },
  { m: 3, c: 0.01, V: 20 },
  { m: 4.17, c: 0.02, V: 14 },
  { m: 2.5, c: 0.01, V: 17.5 },
];
const nMn = (e: Ex) => e.c * e.V; // mmol
const pur = (e: Ex) => (5 * nMn(e) * 10 * 278) / 1000 / e.m;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "mn",
    label: () => "消耗 MnO₄⁻ 的物质的量（mmol）",
    unit: "mmol",
    answer: nMn,
    hints: () => ["n = cV；c 的单位 mol/L 乘 V 的单位 mL，得到的正好是 mmol。"],
    solution: (e) => <>{e.c} × {e.V.toFixed(2)} = {sig(nMn(e), 3)} mmol。</>,
  },
  {
    key: "fe",
    label: () => "25.00 mL 待测液中 Fe²⁺ 的物质的量（mmol）",
    unit: "mmol",
    answer: (e) => 5 * nMn(e),
    hints: () => ["MnO₄⁻ 得 5 个电子变成 Mn²⁺，Fe²⁺ 失 1 个电子：MnO₄⁻ ~ 5Fe²⁺。"],
    solution: (e) => <>5 × {sig(nMn(e), 3)} = {sig(5 * nMn(e), 3)} mmol。</>,
    diagnose: (x, e) => (Math.abs(x - nMn(e)) < 1e-6 ? "按得失电子守恒，Fe²⁺ 是 MnO₄⁻ 的 5 倍。" : null),
  },
  {
    key: "p",
    label: () => "样品中 FeSO₄·7H₂O 的质量分数（%）",
    unit: "%",
    answer: (e) => pur(e) * 100,
    hints: () => ["只取了 250 mL 中的 25.00 mL，总量要乘 10。", "M(FeSO₄·7H₂O) = 278 g/mol。"],
    solution: (e) => <>{sig(5 * nMn(e), 3)} × 10 × 10⁻³ × 278 ÷ {e.m} × 100% = {sig(pur(e) * 100, 4)}%。</>,
    diagnose: (x, e) => (Math.abs(x - pur(e) * 10) < 0.1 ? "忘了乘 10：只滴定了十分之一的溶液。" : null),
  },
];

export default function GkShiyan() {
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="化学高考专题三：实验与滴定"
        where={
          <>
            高考大题专题 · 化学实验综合题（约 14 分）
            <br />
            用到：<Link className="underline" href="/chem/diding">酸碱滴定 pH 曲线</Link> · <Link className="underline" href="/chem/wuzhiliang">物质的量与配制溶液</Link> · <Link className="underline" href="/chem/tie">Fe²⁺ 与 Fe³⁺</Link>
          </>
        }
        lede="课本学的是酸碱中和滴定。高考的定量实验换成氧化还原滴定，还要“配溶液 → 取一部分 → 滴定 → 换算回总量”，最后问误差。把这一套亲手滴一遍，再去做题。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考化学全国卷 第 26 题",
              what: "测定混合无机盐溶液中硫酸根的含量，考查仪器、操作、沉淀转化和氧化还原滴定。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742547.shtml",
              site: "教育部教育考试院：2026 年高考化学全国卷试题评析",
            },
            {
              title: "2026 年高考化学全国卷 第 13 题",
              what: "强酸滴定含弱碱的混合溶液，考查滴定计算、离子平衡、平衡常数、离子浓度比较和指示剂选择。",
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
              lesson: { href: "/chem/diding", title: "酸碱滴定 pH 曲线" },
              q: <>用 0.1000 mol/L NaOH 滴定 20.00 mL 盐酸，消耗 22.00 mL。求 c(HCl)。</>,
              a: <>c(HCl) = 0.1000 × 22.00 ÷ 20.00 = 0.1100 mol/L。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "从酸碱中和换成氧化还原：关系式要用得失电子守恒来找",
              q: <>用 0.02000 mol/L KMnO₄ 滴定 25.00 mL FeSO₄ 溶液，消耗 18.00 mL。求 c(Fe²⁺)。</>,
              a: <>MnO₄⁻ ~ 5Fe²⁺：n(Fe²⁺) = 5 × 0.02000 × 18.00 = 1.800 mmol，c = 1.800 ÷ 25.00 = 0.07200 mol/L。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "样品先配成溶液再取一部分滴定，最后换算回样品，还要问仪器、终点现象和误差",
              q: <>见下面的完整大题。</>,
              a: <>“取一部分”是最常见的陷阱：250 mL 里取 25.00 mL，算出来的量要乘 10。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="亲手滴一次" sub="大口放、再逐滴加，看溶液什么时候变色；再勾选一种操作失误，看结果偏高还是偏低。" />
        <div className="mt-6">
          <GkShiyanSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国卷第 26 题的考查方向（含量测定 + 氧化还原滴定）；测定对象与数据为本站原创"
          score={14}
          stem={<>测定绿矾样品中 FeSO₄·7H₂O 的质量分数：称取 5.560 g 样品，溶于稀硫酸后配成 250 mL 溶液；取 25.00 mL 于锥形瓶中，用 0.02000 mol/L KMnO₄ 标准溶液滴定，三次实验平均消耗 18.00 mL。</>}
          parts={[
            { text: "配制 250 mL 溶液时，除烧杯、玻璃棒外，还需要的玻璃仪器是 ______；", score: 2 },
            { text: "KMnO₄ 标准溶液应盛放在 ______（填“酸式”或“碱式”）滴定管中，理由是 ______；", score: 2 },
            { text: "写出滴定反应的离子方程式；", score: 2 },
            { text: "滴定终点的现象是 ______；", score: 2 },
            { text: "计算样品中 FeSO₄·7H₂O 的质量分数；", score: 4 },
            { text: "若滴定前滴定管尖嘴处有气泡，滴定后气泡消失，则测定结果 ______（填“偏高”“偏低”或“无影响”）。", score: 2 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>250 mL 容量瓶、胶头滴管。</>, why: "容量瓶必须写规格。" },
            { part: 2, pts: 2, text: <>酸式；KMnO₄ 有强氧化性，会腐蚀碱式滴定管下端的橡胶管。</> },
            { part: 3, pts: 2, text: <>MnO₄⁻ + 5Fe²⁺ + 8H⁺ = Mn²⁺ + 5Fe³⁺ + 4H₂O。</> },
            { part: 4, pts: 2, text: <>滴入最后半滴 KMnO₄ 溶液，溶液由浅黄色变为浅紫红色，且半分钟内不褪色。</>, why: "“最后半滴”“半分钟不褪色”两个要素都要写。" },
            { part: 5, pts: 2, text: <>n(MnO₄⁻) = 0.02000 × 18.00 × 10⁻³ = 3.600 × 10⁻⁴ mol，n(Fe²⁺) = 5n(MnO₄⁻) = 1.800 × 10⁻³ mol（25.00 mL 中）。</> },
            { part: 5, pts: 2, text: <>样品中 n(FeSO₄·7H₂O) = 1.800 × 10⁻³ × 10 = 0.01800 mol，质量分数 = 0.01800 × 278 ÷ 5.560 × 100% = 90.0%。</> },
            { part: 6, pts: 2, text: <>偏高。</>, why: "气泡的体积被当成了消耗的标准液，读出的 V 偏大。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一组数据再算 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：称取 {e.m.toFixed(3)} g 绿矾样品配成 250 mL 溶液，取 25.00 mL，用 {e.c.toFixed(5)} mol/L KMnO₄ 溶液滴定，消耗 {e.V.toFixed(2)} mL。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>用 mmol 计算可以少写很多 10⁻³。</li>
              <li>质量分数保留一位小数（单位 %）。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "容量瓶不写规格；滴定管读数不保留到 0.01 mL。",
            "KMnO₄ 装进碱式滴定管。",
            "终点现象只写“变紫色”，漏了“最后半滴”和“半分钟不褪色”。",
            "关系式只写 1 : 1，没有用得失电子守恒找出 1 : 5。",
            "忘了“取 25.00 mL / 配 250 mL”这一步的 10 倍关系。",
            "误差分析不从公式出发：先写出 c(待测) ∝ V(标准)，再看操作让 V 变大还是变小。",
          ]}
        />
      </Band>

      <KeepPracticing bank="chem" topic="化学实验" />

      <ChapterMap course={CHEM} current="gk-shiyan" only={["hx-gk"]} title="化学高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
