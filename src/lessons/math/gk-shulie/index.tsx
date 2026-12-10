"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { fmt } from "../_kit";
import { Cuowei, Gouzao } from "./sim";

/** aₙ₊₁ = p·aₙ + r, a₁ given; bₙ = n(aₙ + t) with t = r/(p − 1). */
type Ex = { p: number; r: number; a1: number };
const EX: Ex[] = [
  { p: 2, r: 1, a1: 1 },
  { p: 3, r: 2, a1: 1 },
  { p: 2, r: 3, a1: 1 },
  { p: 3, r: 4, a1: 1 },
];
const t = (e: Ex) => e.r / (e.p - 1);
const an = (e: Ex, n: number) => (e.a1 + t(e)) * e.p ** (n - 1) - t(e);
const T = (e: Ex, n: number) => {
  let s = 0;
  for (let k = 1; k <= n; k++) s += k * (an(e, k) + t(e));
  return s;
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "t",
    label: () => <>使 {"{aₙ + t}"} 成为等比数列的常数 t</>,
    unit: "",
    answer: t,
    hints: (e) => [<>设 aₙ₊₁ + t = {e.p}(aₙ + t)。</>, <>展开：aₙ₊₁ = {e.p}aₙ + {e.p - 1}t，与 aₙ₊₁ = {e.p}aₙ + {e.r} 对比。</>],
    solution: (e) => <>{e.p - 1}t = {e.r}，t = {fmt(t(e), 3)}。</>,
  },
  {
    key: "a5",
    label: () => "a₅",
    unit: "",
    answer: (e) => an(e, 5),
    hints: (e) => [<>{"{aₙ + t}"} 的首项是 a₁ + t = {fmt(e.a1 + t(e), 3)}，公比 {e.p}。</>, <>aₙ = (a₁ + t)·{e.p}ⁿ⁻¹ − t。</>],
    solution: (e) => <>a₅ = {fmt(e.a1 + t(e), 3)} × {e.p}⁴ − {fmt(t(e), 3)} = {fmt(an(e, 5), 3)}。</>,
  },
  {
    key: "T4",
    label: () => <>设 bₙ = n(aₙ + t)，求 T₄ = b₁ + b₂ + b₃ + b₄</>,
    unit: "",
    answer: (e) => T(e, 4),
    hints: (e) => ["bₙ 是“等差 × 等比”的形式：这正是错位相减的对象。", <>n 较小时也可以直接算：b₁ = {fmt(1 * (an(e, 1) + t(e)), 3)}，b₂ = {fmt(2 * (an(e, 2) + t(e)), 3)}，…</>],
    solution: (e) => <>T₄ = {[1, 2, 3, 4].map((k) => fmt(k * (an(e, k) + t(e)), 3)).join(" + ")} = {fmt(T(e, 4), 3)}。</>,
  },
];

export default function GkShulie() {
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="高考专题二：数列"
        where={
          <>
            高考大题专题 · 解答题前段，或与其他知识综合的压轴题
            <br />
            用到：<Link className="underline" href="/math/shulie">数列</Link>
          </>
        }
        lede="课本只教了等差、等比两种“标准”数列。高考给的往往是一个递推式，要你先构造出等比数列求通项，再用错位相减或裂项求和。这两步都可以动手拆开看。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" sub="数列是全国卷解答题的主线内容之一，近年常与新定义结合。" />
        <Sources
          items={[
            {
              title: "2025 年高考数学全国卷（命题评析）",
              what: "官方评析指出，解答题对数列、三角函数、概率统计、立体几何、解析几何、函数与导数等主线内容都进行了重点考查。",
              href: "https://www.news.cn/edu/20250607/8c18a78606ae43e1affc28552a08154c/c.html",
              site: "新华网：2025 年高考数学全国卷试题评析",
            },
            {
              title: "2026 年全国二卷",
              what: "试卷分析把数列计算列为“数学运算”素养的主要载体之一。",
              href: "https://edu.jixi.gov.cn/upload/file/20260810/6392195345365308971104630.pdf",
              site: "鸡西市名师工作室：2026 全国二卷试题分析（PDF）",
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
              lesson: { href: "/math/shulie", title: "数列（等比数列求和）" },
              q: <>求 2 + 2² + 2³ + … + 2ⁿ。</>,
              a: <>首项 2、公比 2 的等比数列，和 = 2(2ⁿ − 1)/(2 − 1) = 2ⁿ⁺¹ − 2。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "数列不是现成的等比数列，要自己“凑”出来",
              q: <>a₁ = 1，aₙ₊₁ = 2aₙ + 1，求 aₙ。</>,
              a: (
                <>
                  aₙ₊₁ + 1 = 2(aₙ + 1)，且 a₁ + 1 = 2 ≠ 0，所以 {"{aₙ + 1}"} 是首项 2、公比 2 的等比数列，aₙ + 1 = 2ⁿ，aₙ = 2ⁿ − 1。
                </>
              ),
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "求和的对象变成“n × 等比”，要用错位相减",
              q: <>在上题中，设 bₙ = n(aₙ + 1)，求 {"{bₙ}"} 的前 n 项和 Tₙ。</>,
              a: (
                <>
                  bₙ = n·2ⁿ。Tₙ − 2Tₙ = (2 + 2² + … + 2ⁿ) − n·2ⁿ⁺¹ = 2ⁿ⁺¹ − 2 − n·2ⁿ⁺¹，所以 Tₙ = (n − 1)·2ⁿ⁺¹ + 2。
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="动手一：怎样“凑”出等比数列" sub="调 p、r、a₁，看加上哪个常数之后，相邻两项的比变成常数。" />
        <div className="mt-6">
          <Gouzao />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="动手二：错位相减到底错了哪一位" sub="把同一个幂对齐，相减后中间部分就是一个等比数列。" />
        <div className="mt-6">
          <Cuowei />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="原创"
          from="按全国卷数列大题的常见结构（构造等比求通项 → 错位相减求和）编写"
          score={13}
          stem={<>已知数列 {"{aₙ}"} 满足 a₁ = 1，aₙ₊₁ = 2aₙ + 1。</>}
          parts={[
            { text: <>证明：{"{aₙ + 1}"} 是等比数列，并求 {"{aₙ}"} 的通项公式；</>, score: 6 },
            { text: <>设 bₙ = n(aₙ + 1)，求数列 {"{bₙ}"} 的前 n 项和 Tₙ。</>, score: 7 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>由 aₙ₊₁ = 2aₙ + 1 得 aₙ₊₁ + 1 = 2(aₙ + 1)。</> },
            { part: 1, pts: 2, text: <>又 a₁ + 1 = 2 ≠ 0，所以 {"{aₙ + 1}"} 是首项为 2、公比为 2 的等比数列。</>, why: "首项不为 0 这一句必须写，否则“比值为 2”无意义。" },
            { part: 1, pts: 2, text: <>aₙ + 1 = 2ⁿ，所以 aₙ = 2ⁿ − 1。</> },
            { part: 2, pts: 1, text: <>bₙ = n·2ⁿ。</> },
            { part: 2, pts: 2, text: <>Tₙ = 1·2 + 2·2² + … + n·2ⁿ，2Tₙ = 1·2² + 2·2³ + … + (n − 1)·2ⁿ + n·2ⁿ⁺¹。</>, why: "两式都写出来，阅卷时能看出你对齐了哪些项。" },
            { part: 2, pts: 2, text: <>两式相减：−Tₙ = 2 + 2² + … + 2ⁿ − n·2ⁿ⁺¹ = 2ⁿ⁺¹ − 2 − n·2ⁿ⁺¹。</> },
            { part: 2, pts: 2, text: <>所以 Tₙ = (n − 1)·2ⁿ⁺¹ + 2。</>, why: "代 n = 1 检验：T₁ = 2 = b₁。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一个递推式再做 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：数列 {"{aₙ}"} 满足 a₁ = {e.a1}，aₙ₊₁ = {e.p}aₙ + {e.r}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>t 也可以用“不动点”求：令 x = px + r，解出 x = −t。</li>
              <li>用上面的两个动手区核对你的结果。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "证明等比数列时没写“首项不为 0”。",
            "错位相减后，中间等比数列的项数数错（是 n 项，不是 n − 1 项）。",
            "最后一项 −n·qⁿ⁺¹ 的符号或指数写错。",
            "两边同除以 (1 − q) 时忘了变号，或者没把 Tₙ 化简到最简形式。",
            "求出 Tₙ 后不代 n = 1、2 检验，错了也发现不了。",
            "裂项相消时首尾留下的项数不对：先写出前几项和最后几项再消。",
          ]}
        />
      </Band>

      <KeepPracticing bank="math" topic="数列" />

      <ChapterMap course={MATH} current="gk-shulie" only={["sx-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
