"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { fmt } from "../_kit";
import { GkDaoshuSim, zeros } from "./sim";

type Ex = { a: number; name: string };
const EX: Ex[] = [
  { a: 2, name: "2" },
  { a: 3, name: "3" },
  { a: Math.E, name: "e" },
  { a: 0.5, name: "1/2" },
];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "x0",
    label: () => "f(x) 的极小值点",
    unit: "",
    answer: (e) => Math.log(e.a),
    hints: () => ["f′(x) = eˣ − a，令 f′(x) = 0。", "a > 0 时 x = ln a，左边递减、右边递增。"],
    solution: (e) => <>x = ln {e.name} ≈ {fmt(Math.log(e.a), 4)}。</>,
  },
  {
    key: "min",
    label: () => "f(x) 的极小值",
    unit: "",
    answer: (e) => e.a - e.a * Math.log(e.a) - 1,
    hints: () => ["f(ln a) = e^(ln a) − a·ln a − 1 = a − a ln a − 1。"],
    solution: (e) => <>{e.name} − {e.name}·ln {e.name} − 1 ≈ {fmt(e.a - e.a * Math.log(e.a) - 1, 4)}。</>,
  },
  {
    key: "n",
    label: () => "f(x) 的零点个数",
    unit: "个",
    answer: (e) => zeros(e.a).length,
    check: (x, w) => x === w,
    hints: () => ["x = 0 一定是零点：f(0) = 0。", "极小值小于 0 时，在极小值点另一侧还有一个零点。", "用上面的模拟把 a 拖到同一个值核对。"],
    solution: (e) => <>极小值 &lt; 0，且两侧都趋向 +∞，共 2 个零点：x = 0 和 x ≈ {fmt(zeros(e.a).find((z) => Math.abs(z) > 1e-6) ?? 0, 4)}。</>,
  },
];

export default function GkDaoshu() {
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="高考专题六：函数与导数"
        where={
          <>
            高考大题专题 · 常作压轴题（第 18 或 19 题，17 分）
            <br />
            用到：<Link className="underline" href="/math/daoshu">一元函数的导数及其应用</Link> · <Link className="underline" href="/math/zhishu">指数函数与对数函数</Link> · <Link className="underline" href="/math/hanshu">函数的概念与性质</Link>
          </>
        }
        lede="课本上的导数题，函数是确定的：求导、列表、写单调区间。高考压轴题的函数里藏着参数，要分类讨论；问的是“恒成立”“有几个零点”。这一页用一个滑块把参数变活，看每一类情况长什么样。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年全国二卷 第 19 题（17 分）",
              what: "已知含 eˣ 的函数在某点处的切线求参数；再研究 x ≥ 0 时一个不等式恒成立，求参数范围；最后一问求参数的最小值。",
              href: "https://edu.jixi.gov.cn/upload/file/20260809/6392187643255229178969475.pdf",
              site: "鸡西市名师工作室：2026 全国二卷压轴题析题（PDF）",
            },
            {
              title: "2025 年全国一卷 第 19 题",
              what: "函数导数压轴题不再以幂、指、对函数为背景，而改用三角函数情境。",
              href: "https://www.bjnews.com.cn/detail/1749289497129658.html",
              site: "新京报：2025 年高考数学试题评析",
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
              lesson: { href: "/math/daoshu", title: "一元函数的导数及其应用" },
              q: <>求 f(x) = eˣ − 2x − 1 的单调区间和极小值。</>,
              a: <>f′(x) = eˣ − 2，在 (−∞, ln 2) 上递减，(ln 2, +∞) 上递增；极小值 f(ln 2) = 1 − 2ln 2 ≈ −0.386。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "把 2 换成参数 a：f′(x) = 0 有没有解要看 a 的符号，于是要分类讨论",
              q: <>讨论 f(x) = eˣ − ax − 1 的单调性。</>,
              a: <>a ≤ 0 时 f′(x) &gt; 0，在 R 上递增；a &gt; 0 时，在 (−∞, ln a) 上递减，在 (ln a, +∞) 上递增。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "不再问单调性本身，而是用它回答“恒成立”和“零点个数”",
              q: <>若 f(x) ≥ 0 恒成立，求 a；若 f(x) 在 (0, +∞) 上有零点，求 a 的范围。</>,
              a: <>见下面的完整大题与得分点。答案：a = 1；a &gt; 1。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="把参数拖起来" sub="同一个问题两种看法：直接看 f(x)，或者分离参数后看一条水平线。" />
        <div className="mt-6">
          <GkDaoshuSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国二卷第 19 题的结构（含 eˣ 的函数，先研究性质，再求恒成立中的参数）；函数、设问与数据为本站原创"
          score={17}
          stem={<>已知函数 f(x) = eˣ − ax − 1，a ∈ R。</>}
          parts={[
            { text: "讨论 f(x) 的单调性；", score: 4 },
            { text: "若 f(x) ≥ 0 对任意 x ∈ R 恒成立，求 a 的值；", score: 6 },
            { text: "若 f(x) 在 (0, +∞) 上存在零点，求 a 的取值范围。", score: 7 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 1, text: <>f′(x) = eˣ − a。</> },
            { part: 1, pts: 1, text: <>当 a ≤ 0 时，f′(x) &gt; 0，f(x) 在 R 上单调递增。</> },
            { part: 1, pts: 2, text: <>当 a &gt; 0 时，由 f′(x) = 0 得 x = ln a；f(x) 在 (−∞, ln a) 上递减，在 (ln a, +∞) 上递增。</>, why: "分类的依据要写清楚：看 f′(x) = 0 有没有解。" },
            { part: 2, pts: 2, text: <>当 a ≤ 0 时，f(−1) = 1/e + a − 1 &lt; 0，不合题意。</>, why: "举一个反例点即可否定这一类。" },
            { part: 2, pts: 2, text: <>当 a &gt; 0 时，f(x) 的最小值为 f(ln a) = a − a ln a − 1，需 a − a ln a − 1 ≥ 0。</> },
            { part: 2, pts: 2, text: <>令 φ(a) = a − a ln a − 1，φ′(a) = −ln a，φ 在 (0, 1) 上递增、在 (1, +∞) 上递减，φ(a) ≤ φ(1) = 0，故只能 a = 1。</>, why: "最小值 ≥ 0 这个不等式不能直接解，要再构造一个函数研究。" },
            { part: 3, pts: 3, text: <>当 a ≤ 1 时，ln a ≤ 0（或 a ≤ 0），f(x) 在 (0, +∞) 上递增，f(x) &gt; f(0) = 0，无零点。</> },
            { part: 3, pts: 2, text: <>当 a &gt; 1 时，ln a &gt; 0，f(x) 在 (0, ln a) 上递减，所以 f(ln a) &lt; f(0) = 0。</> },
            { part: 3, pts: 1, text: <>又 x → +∞ 时 f(x) → +∞（例如 f(2a) = e²ᵃ − 2a² − 1 &gt; 0），由零点存在定理，f(x) 在 (ln a, +∞) 上有零点。</> },
            { part: 3, pts: 1, text: <>综上，a 的取值范围是 (1, +∞)。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              取定一个 a 再算 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：已知 f(x) = eˣ − {e.name}x − 1。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>含参问题先做几个具体的 a，找到“临界”在哪里，再一般化。</li>
              <li>结果保留四位小数。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "分类讨论不完整：漏掉 a ≤ 0（或 a = 0）这一类。",
            "求出极值点后不说明它在定义域内，或不判断左右两侧导数的符号。",
            "把“最小值 ≥ 0”的不等式 a − a ln a − 1 ≥ 0 硬解，其实要构造新函数研究。",
            "说“有零点”时只说函数先减后增，没有找出函数值为正的点，不满足零点存在定理。",
            "分离参数后求 g(x) 的值域，端点处的极限值（如 x → 0 时 g → 1）取不到却写成闭区间。",
            "最后不写“综上”，几类结果没有合并成一个答案。",
          ]}
        />
      </Band>

      <KeepPracticing bank="math" topic="导数" />

      <ChapterMap course={MATH} current="gk-daoshu" only={["sx-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
