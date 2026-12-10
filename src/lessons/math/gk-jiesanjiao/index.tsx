"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { fmt } from "../_kit";
import { GkSjxSim } from "./sim";

/** A = 60°, a = √(a2), area = k·√3: then bc and b + c follow. */
type Ex = { a2: number; S: number };
const EX: Ex[] = [
  { a2: 7, S: 1.5 },
  { a2: 13, S: 3 },
  { a2: 21, S: 5 },
  { a2: 12, S: 2 },
];
const bc = (p: Ex) => 4 * p.S; // (√3/4)·bc = S·√3
const sum = (p: Ex) => Math.sqrt(p.a2 + 3 * bc(p));
const aS = (p: Ex) => (Number.isInteger(Math.sqrt(p.a2)) ? String(Math.sqrt(p.a2)) : p.a2 === 12 ? "2√3" : `√${p.a2}`);
const sS = (p: Ex) => (p.S === 1.5 ? "3√3/2" : p.S === 1 ? "√3" : `${fmt(p.S)}√3`);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "bc",
    label: () => "bc 的值",
    unit: "",
    answer: bc,
    hints: (p) => ["S = ½ bc sin A，A = 60°，sin A = √3/2。", <>(√3/4)·bc = {sS(p)}。</>],
    solution: (p) => <>bc = {bc(p)}。</>,
  },
  {
    key: "sum",
    label: () => "b + c 的值",
    unit: "",
    answer: sum,
    hints: (p) => ["余弦定理：a² = b² + c² − 2bc cos A = b² + c² − bc。", "配方：b² + c² = (b + c)² − 2bc，所以 a² = (b + c)² − 3bc。", <>{p.a2} = (b + c)² − {3 * bc(p)}。</>],
    solution: (p) => <>(b + c)² = {p.a2} + {3 * bc(p)} = {p.a2 + 3 * bc(p)}，b + c = {fmt(sum(p), 3)}。</>,
    diagnose: (x, p) => (Math.abs(x - Math.sqrt(p.a2 + 2 * bc(p))) < 0.02 ? "cos 60° = 1/2，2bc cos A = bc，所以是加 3bc。" : null),
  },
  {
    key: "P",
    label: () => "周长（保留三位小数）",
    unit: "",
    answer: (p) => sum(p) + Math.sqrt(p.a2),
    hints: () => ["周长 = a + (b + c)。"],
    solution: (p) => <>{aS(p)} + {fmt(sum(p), 3)} ≈ {fmt(sum(p) + Math.sqrt(p.a2), 3)}。</>,
  },
  {
    key: "Pmax",
    label: () => "只知道 a 和 A = 60° 时，周长的最大值",
    unit: "",
    answer: (p) => 3 * Math.sqrt(p.a2),
    hints: () => ["a² = (b + c)² − 3bc，而 bc ≤ ((b + c)/2)²。", "代入得 (b + c)² ≤ 4a²，即 b + c ≤ 2a，等号在 b = c 时取到。"],
    solution: (p) => <>b + c ≤ 2a，周长最大为 3a = 3 × {aS(p)} ≈ {fmt(3 * Math.sqrt(p.a2), 3)}（等边三角形）。</>,
  },
];

export default function GkJiesanjiao() {
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="高考专题一：解三角形"
        where={
          <>
            高考大题专题 · 通常是解答题第 15–17 题（13–15 分）
            <br />
            用到：<Link className="underline" href="/math/sanjiao">三角函数</Link> · <Link className="underline" href="/math/xiangliang">平面向量及其应用</Link>
          </>
        }
        lede="课本上是“已知两边一角求第三边”，高考会先让你用正弦定理“边化角”求出一个角，再问周长、面积或它们的范围。这一页把这一步步的台阶搭出来。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" sub="近两年全国卷的解三角形大题。" />
        <Sources
          items={[
            {
              title: "2026 年全国二卷 第 17 题（15 分）",
              what: "给出 cos B 和一个关于 A、C 的三角等式，先证明三角形是钝角三角形，再由面积求周长。",
              href: "https://www.cnblogs.com/wanghai0666/p/20625447",
              site: "原题与解析（博客园转载）",
            },
            {
              title: "2026 年全国一卷 第 16 题",
              what: "三角恒等变换与解三角形深度融合，需要先化简再用正弦、余弦定理。",
              href: "https://www.eol.cn/kaoshi/gaokao/gkzx/202606/t20260607_2742331.shtml",
              site: "中国教育在线：全国一卷复盘",
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" sub="每一级只比上一级多一个想法。先自己做，再看答案。" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/math/xiangliang", title: "平面向量及其应用（余弦定理）" },
              q: <>在 △ABC 中，b = 2，c = 4，A = 60°，求 a。</>,
              a: <>a² = 4 + 16 − 2×2×4×½ = 12，a = 2√3。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "已知量换了位置：给 a 和面积，反过来求两边之和",
              q: <>在 △ABC 中，a = 2√3，A = 60°，面积为 2√3。求 b + c。</>,
              a: (
                <>
                  ½bc·sin 60° = 2√3 ⇒ bc = 8。a² = (b + c)² − 3bc ⇒ 12 = (b + c)² − 24 ⇒ b + c = 6。
                  <br />
                  关键是把 b² + c² 配成 (b + c)²，不必解出 b、c。
                </>
              ),
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "角不直接给，要先用正弦定理“边化角”求出来；最后再问范围",
              q: <>在 △ABC 中，b cos C + c cos B = 2a cos A。求 A；若 a = 2√3，求周长的取值范围。</>,
              a: (
                <>
                  由正弦定理：sin B cos C + sin C cos B = 2 sin A cos A，左边 = sin(B + C) = sin A ≠ 0，所以 cos A = ½，A = π/3。
                  <br />
                  a² = (b + c)² − 3bc ≥ (b + c)² − ¾(b + c)²，得 b + c ≤ 4√3；又 b + c &gt; a = 2√3。周长 ∈ (4√3, 6√3]。
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="看清楚范围从哪里来" sub="a 和 A 固定，A 点在外接圆弧上滑动。" />
        <div className="mt-6">
          <GkSjxSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" sub="先在纸上完整写一遍，再逐步对照。" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国二卷第 17 题的结构（先求角 / 证性质，再由面积求周长），条件与数据为本站原创"
          score={13}
          stem={<>在 △ABC 中，角 A，B，C 的对边分别为 a，b，c，且 b cos C + c cos B = 2a cos A。</>}
          parts={[
            { text: "求 A；", score: 5 },
            { text: "若 a = 2√3，△ABC 的面积为 2√3，求 △ABC 的周长。", score: 8 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>由正弦定理，sin B cos C + sin C cos B = 2 sin A cos A。</>, why: "“边化角”：等式两边都是一次的边，可以整体换成正弦。" },
            { part: 1, pts: 2, text: <>左边 = sin(B + C) = sin(π − A) = sin A。</> },
            { part: 1, pts: 1, text: <>因为 sin A ≠ 0，所以 cos A = ½；又 0 &lt; A &lt; π，所以 A = π/3。</>, why: "写出 sin A ≠ 0 和 A 的范围，这两处常被扣分。" },
            { part: 2, pts: 3, text: <>S = ½ bc sin A = (√3/4) bc = 2√3，所以 bc = 8。</> },
            { part: 2, pts: 3, text: <>由余弦定理 a² = b² + c² − 2bc cos A = (b + c)² − 3bc，即 12 = (b + c)² − 24，所以 b + c = 6。</> },
            { part: 2, pts: 2, text: <>周长为 a + b + c = 6 + 2√3。</>, why: "检验：b、c 是 t² − 6t + 8 = 0 的两根 2 和 4，三角形存在。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一组数据再做 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在 △ABC 中，A = 60°，a = {aS(p)}，△ABC 的面积为 {sS(p)}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“知一边和对角”，就想 (b + c)² 和 bc 的关系。</li>
              <li>最后一问是范围题的核心：基本不等式给出上界。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "边化角时漏写“由正弦定理”，或把不齐次的式子也直接换成正弦。",
            "由 sin A cos A = … 约掉 sin A，没说明 sin A ≠ 0。",
            "求出 cos A 后不写角的范围，直接写 A = π/3。",
            "求范围时只用基本不等式得到上界，忘了两边之和大于第三边的下界。",
            "锐角三角形的条件要同时限制三个角，只限制一个角会把范围求大。",
            "最后一步没有回答所问（求的是周长却只写 b + c）。",
          ]}
        />
      </Band>

      <KeepPracticing bank="math" topic="解三角形" />

      <ChapterMap course={MATH} current="gk-jiesanjiao" only={["sx-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
