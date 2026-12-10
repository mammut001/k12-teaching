"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { fmt } from "../_kit";
import { GkGailvSim } from "./sim";

type Ex = { p: number };
const EX: Ex[] = [{ p: 0.6 }, { p: 0.5 }, { p: 0.8 }, { p: 0.7 }];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "E",
    label: () => "两种方案得分的期望（相等）",
    unit: "分",
    answer: (e) => 6 * e.p,
    hints: () => ["方案甲：X = 2K，K ~ B(3, p)，E(X) = 2 × 3p。", "方案乙：Y = 3M，M ~ B(2, p)，E(Y) = 3 × 2p。"],
    solution: (e) => <>E = 6 × {e.p} = {fmt(6 * e.p, 3)}。</>,
  },
  {
    key: "DA",
    label: () => "方案甲得分的方差 D(X)",
    unit: "",
    answer: (e) => 12 * e.p * (1 - e.p),
    hints: () => ["D(aK) = a²D(K)，D(K) = np(1 − p)。"],
    solution: (e) => <>D(X) = 4 × 3 × {e.p} × {fmt(1 - e.p, 2)} = {fmt(12 * e.p * (1 - e.p), 3)}。</>,
    diagnose: (x, e) => (Math.abs(x - 6 * e.p * (1 - e.p)) < 0.005 ? "系数要平方：D(2K) = 4D(K)。" : null),
  },
  {
    key: "DB",
    label: () => "方案乙得分的方差 D(Y)",
    unit: "",
    answer: (e) => 18 * e.p * (1 - e.p),
    hints: () => ["D(3M) = 9D(M) = 9 × 2p(1 − p)。"],
    solution: (e) => <>D(Y) = {fmt(18 * e.p * (1 - e.p), 3)}，比方案甲大，方案甲更稳定。</>,
  },
  {
    key: "cond",
    label: () => "选方案甲，已知得分不低于 4 分，三次全中的概率",
    unit: "",
    answer: (e) => e.p ** 3 / (3 * e.p ** 2 * (1 - e.p) + e.p ** 3),
    hints: () => ["得分 ≥ 4 ⇔ 至少命中 2 次。", "P(B | A) = P(AB) / P(A)：这里 AB 就是“三次全中”。"],
    solution: (e) => (
      <>
        P = {fmt(e.p ** 3, 4)} / ({fmt(3 * e.p ** 2 * (1 - e.p), 4)} + {fmt(e.p ** 3, 4)}) ≈ {fmt(e.p ** 3 / (3 * e.p ** 2 * (1 - e.p) + e.p ** 3), 4)}。
      </>
    ),
  },
];

export default function GkGailv() {
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="高考专题四：概率统计"
        where={
          <>
            高考大题专题 · 解答题（13–17 分）
            <br />
            用到：<Link className="underline" href="/math/gailv">概率</Link> · <Link className="underline" href="/math/fenbu">随机变量及其分布</Link> · <Link className="underline" href="/math/tongji">统计</Link>
          </>
        }
        lede="课本练的是“代公式求概率”。高考会给一个情境，要你自己认出是哪种分布，再比较方案、做决策，近年还出现了“证明”类的设问和条件概率。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年全国二卷 第 15 题（13 分）",
              what: "由频率分布直方图求第一四分位数和中位数，再用估计出的概率构造二项分布，求期望与方差。",
              href: "https://www.cnblogs.com/wanghai0666/p/20625447",
              site: "原题与解析（博客园转载）",
            },
            {
              title: "2026 年全国一卷 第 17 题",
              what: "概率统计题新增证明类设问，考查对概率模型的理解和逻辑表达，而不只是数值计算。",
              href: "https://www.eol.cn/kaoshi/gaokao/gkzx/202606/t20260607_2742331.shtml",
              site: "中国教育在线：全国一卷复盘",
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
              lesson: { href: "/math/fenbu", title: "随机变量及其分布（二项分布）" },
              q: <>某人每次命中的概率为 0.6，射击 3 次，各次独立。求恰好命中 2 次的概率。</>,
              a: <>K ~ B(3, 0.6)，P(K = 2) = C(3, 2) × 0.6² × 0.4 = 0.432。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "问的不是命中次数，而是由次数算出的得分",
              q: <>每命中一次得 2 分，求得分 X 的期望与方差。</>,
              a: <>X = 2K，E(X) = 2E(K) = 2 × 1.8 = 3.6，D(X) = 4D(K) = 4 × 0.72 = 2.88。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "两种方案比较（要写证明），再加一问条件概率",
              q: <>另一种方案：射 2 次，每中得 3 分。证明两种方案期望相等，比较方差；并求已知得分 ≥ 4 时三次全中的概率。</>,
              a: <>见下面的完整大题与得分点。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="把两种方案并排看" sub="拖动 p，勾选条件看条件概率怎样“缩小样本空间”。" />
        <div className="mt-6">
          <GkGailvSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国一卷第 17 题的命题方向（新增证明类设问）；情境、数据和条件概率一问为本站原创"
          score={15}
          stem={<>某射击比赛有两种计分方案。方案甲：射击 3 次，每命中一次得 2 分；方案乙：射击 2 次，每命中一次得 3 分。某选手每次命中的概率均为 p（0 &lt; p &lt; 1），各次射击相互独立。</>}
          parts={[
            { text: "若 p = 0.6，该选手选方案甲，求其得分 X 的分布列和数学期望；", score: 5 },
            { text: "证明：无论 p 取何值，两种方案得分的数学期望相等，并比较两种方案得分的方差大小；", score: 5 },
            { text: "若 p = 0.6，该选手选方案甲，已知其得分不低于 4 分，求他三次全部命中的概率。", score: 5 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 1, text: <>设命中次数为 K，则 K ~ B(3, 0.6)，X = 2K，X 的可能取值为 0, 2, 4, 6。</>, why: "先说明分布模型，再列表。" },
            { part: 1, pts: 3, text: <>P(X = 0) = 0.064，P(X = 2) = 0.288，P(X = 4) = 0.432，P(X = 6) = 0.216（列成分布列）。</> },
            { part: 1, pts: 1, text: <>E(X) = 2E(K) = 2 × 3 × 0.6 = 3.6。</> },
            { part: 2, pts: 2, text: <>方案甲：X = 2K₁，K₁ ~ B(3, p)，E(X) = 6p，D(X) = 4 × 3p(1 − p) = 12p(1 − p)。</> },
            { part: 2, pts: 2, text: <>方案乙：Y = 3K₂，K₂ ~ B(2, p)，E(Y) = 6p，D(Y) = 9 × 2p(1 − p) = 18p(1 − p)。</> },
            { part: 2, pts: 1, text: <>所以 E(X) = E(Y)；又 0 &lt; p &lt; 1，p(1 − p) &gt; 0，所以 D(X) &lt; D(Y)。</>, why: "证明题最后要明确写出结论和理由（p(1 − p) > 0）。" },
            { part: 3, pts: 2, text: <>记 A = “得分不低于 4 分” = “至少命中 2 次”，P(A) = 0.432 + 0.216 = 0.648。</> },
            { part: 3, pts: 1, text: <>记 B = “三次全中”，B ⊆ A，P(AB) = P(B) = 0.216。</> },
            { part: 3, pts: 2, text: <>P(B | A) = 0.216 / 0.648 = 1/3。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一个命中率再做 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：同上题的两种方案，选手每次命中的概率为 {e.p}。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“得分”是“命中次数”的线性函数，先求次数的分布。</li>
              <li>结果保留四位小数。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "没说明“各次独立、概率相同”就直接用二项分布。",
            "分布列不检验概率之和是否为 1。",
            "D(aX) 写成 aD(X)，系数没有平方。",
            "证明题只算了 p = 0.6 的情况，没有对一般的 p 论证。",
            "条件概率的分母用了全部样本空间，没有“缩小”到已知条件。",
            "直方图估计中位数、分位数时，用了矩形高度而不是面积。",
          ]}
        />
      </Band>

      <KeepPracticing bank="math" topic="概率统计" />

      <ChapterMap course={MATH} current="gk-gailv" only={["sx-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
