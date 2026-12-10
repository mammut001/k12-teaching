"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { fmt } from "../_kit";
import { GkYuanzhuiSim } from "./sim";

/** x²/a² + y²/b² = 1 with c² = a² − b² (chosen so that b ≥ c). */
type Ex = { a2: number; b2: number };
const EX: Ex[] = [
  { a2: 4, b2: 3 },
  { a2: 9, b2: 5 },
  { a2: 25, b2: 16 },
  { a2: 2, b2: 1 },
];
const cOf = (e: Ex) => Math.sqrt(e.a2 - e.b2);
const sumX = (e: Ex) => (2 * e.a2 * cOf(e)) / (e.a2 + e.b2);
/** focal chord at 45°: 2ab² / (a² − c²cos²45°) */
const len45 = (e: Ex) => (2 * Math.sqrt(e.a2) * e.b2) / (e.a2 - (e.a2 - e.b2) / 2);
const Smax = (e: Ex) => (cOf(e) * e.b2) / Math.sqrt(e.a2);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "sx",
    label: () => <>过右焦点、斜率为 1 的直线交椭圆于 A、B，求 x₁ + x₂</>,
    unit: "",
    answer: sumX,
    hints: (e) => [<>c = √({e.a2} − {e.b2}) = {fmt(cOf(e), 3)}，直线 y = x − {fmt(cOf(e), 3)}。</>, "代入椭圆方程，整理成关于 x 的一元二次方程。", "x₁ + x₂ = −B/A（韦达定理）。"],
    solution: (e) => <>({e.a2 + e.b2})x² − {fmt(2 * e.a2 * cOf(e), 3)}x + … = 0，x₁ + x₂ = {fmt(sumX(e), 4)}。</>,
  },
  {
    key: "len",
    label: () => "弦长 |AB|",
    unit: "",
    answer: len45,
    hints: () => ["|AB| = √(1 + k²) · √((x₁ + x₂)² − 4x₁x₂)。", "也可以用焦半径：|AF| = a − ex₁，|BF| = a − ex₂，|AB| = 2a − e(x₁ + x₂)。"],
    solution: (e) => <>|AB| = 2a − e(x₁ + x₂) = {fmt(2 * Math.sqrt(e.a2), 3)} − {fmt(cOf(e) / Math.sqrt(e.a2), 3)} × {fmt(sumX(e), 3)} ≈ {fmt(len45(e), 4)}。</>,
  },
  {
    key: "S",
    label: () => "过右焦点的直线（不与 x 轴重合）交椭圆于 A、B，△OAB 面积的最大值",
    unit: "",
    answer: Smax,
    hints: (e) => ["设 x = my + c，S = ½·c·|y₁ − y₂|。", <>化简得 S = c·a·b²·√(m² + 1) / (b²m² + a²)。</>, <>令 t = √(m² + 1) ≥ 1；本题 b ≥ c（{fmt(Math.sqrt(e.b2), 3)} ≥ {fmt(cOf(e), 3)}），最大值在 t = 1 处取到。</>],
    solution: (e) => <>m = 0 时最大：S = c·b²/a = {fmt(cOf(e), 3)} × {e.b2} / {fmt(Math.sqrt(e.a2), 3)} ≈ {fmt(Smax(e), 4)}。</>,
  },
];

export default function GkYuanzhui() {
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="高考专题五：圆锥曲线"
        where={
          <>
            高考大题专题 · 通常是第 18 或 19 题（17 分）
            <br />
            用到：<Link className="underline" href="/math/yuanzhui">圆锥曲线的方程</Link> · <Link className="underline" href="/math/zhixianyuan">直线和圆的方程</Link> · <Link className="underline" href="/math/erci">一元二次方程</Link>
          </>
        }
        lede="课本上只是“已知 a、b 写方程”。高考是“直线与曲线联立 → 韦达定理 → 把要求的量写成一个变量的函数 → 求最值”。最难的不是哪一步，而是不知道下一步往哪走。这一页把这条路线画出来。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年全国一卷 第 18 题",
              what: "圆锥曲线大题保持高区分度，计算量和思维量并重。",
              href: "https://www.eol.cn/kaoshi/gaokao/gkzx/202606/t20260607_2742331.shtml",
              site: "中国教育在线：全国一卷复盘",
            },
            {
              title: "2026 年全国二卷",
              what: "解析几何与函数导数、立体几何一起，构成整卷分值的主体（三大板块合计超过 80 分）。",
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
              lesson: { href: "/math/yuanzhui", title: "圆锥曲线的方程" },
              q: <>椭圆的离心率为 1/2，且过点 (1, 3/2)，求椭圆的标准方程。</>,
              a: <>a = 2c，b² = 3c²，代入点得 1/(4c²) + 3/(4c²) = 1，c² = 1，方程 x²/4 + y²/3 = 1。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "加了一条直线：联立 + 韦达定理求弦长",
              q: <>过右焦点 F(1, 0)、斜率为 1 的直线交该椭圆于 A、B，求 |AB|。</>,
              a: <>联立得 7x² − 8x − 8 = 0，x₁ + x₂ = 8/7，x₁x₂ = −8/7，|AB| = √2 · √(64/49 + 32/7) = 24/7。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "直线不固定：要把面积写成参数的函数再求最值",
              q: <>过 F 的任意直线（不与 x 轴重合）交椭圆于 A、B，求 △OAB 面积的最大值。</>,
              a: <>见下面的完整大题与得分点。答案：3/2，此时直线 x = 1。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="转动直线，看面积怎么变" sub="倾斜角从 10° 转到 170°，面积在 90°（直线竖直）时最大。" />
        <div className="mt-6">
          <GkYuanzhuiSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="原创"
          from="按全国卷圆锥曲线大题的常见结构（求方程 → 联立 → 韦达定理 → 求最值）编写"
          score={17}
          stem={<>已知椭圆 C：x²/a² + y²/b² = 1（a &gt; b &gt; 0）的离心率为 1/2，且经过点 (1, 3/2)。</>}
          parts={[
            { text: "求 C 的方程；", score: 5 },
            { text: "过 C 的右焦点 F 的直线 l 与 C 交于 A、B 两点（l 不与 x 轴重合），O 为坐标原点，求 △OAB 面积的最大值。", score: 12 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>e = c/a = 1/2，所以 a = 2c，b² = a² − c² = 3c²。</> },
            { part: 1, pts: 2, text: <>代入点 (1, 3/2)：1/(4c²) + (9/4)/(3c²) = 1，解得 c² = 1。</> },
            { part: 1, pts: 1, text: <>C：x²/4 + y²/3 = 1。</> },
            { part: 2, pts: 1, text: <>F(1, 0)。设 l：x = my + 1，A(x₁, y₁)，B(x₂, y₂)。</>, why: "设“x = my + 1”可以包含竖直的直线，不用分类讨论斜率是否存在。" },
            { part: 2, pts: 2, text: <>联立得 (3m² + 4)y² + 6my − 9 = 0，Δ = 144(m² + 1) &gt; 0。</> },
            { part: 2, pts: 2, text: <>y₁ + y₂ = −6m/(3m² + 4)，y₁y₂ = −9/(3m² + 4)。</> },
            { part: 2, pts: 3, text: <>S = ½|OF|·|y₁ − y₂| = ½√((y₁ + y₂)² − 4y₁y₂) = 6√(m² + 1)/(3m² + 4)。</> },
            { part: 2, pts: 2, text: <>令 t = √(m² + 1) ≥ 1，则 S = 6t/(3t² + 1) = 6/(3t + 1/t)。</> },
            { part: 2, pts: 2, text: <>y = 3t + 1/t 在 [1, +∞) 上单调递增，t = 1 即 m = 0 时 S 取最大值 3/2。</>, why: "换元后一定写出新变量的范围 t ≥ 1；单调性要说明理由。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一个椭圆再做 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：椭圆 x²/{e.a2} + y²/{e.b2} = 1 的右焦点为 F，O 为原点。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>过焦点的弦，用焦半径公式往往比弦长公式快。</li>
              <li>结果保留四位小数。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "设直线 y = k(x − 1) 却漏掉了斜率不存在（竖直）的情况。",
            "联立后不写 Δ > 0，或者 Δ 算错直接影响后面所有结果。",
            "面积公式选得麻烦：过定点的弦，用“½ × 定线段 × 纵坐标之差”最省事。",
            "换元后不写新变量的范围，最值取在了范围之外。",
            "用基本不等式求最值时等号取不到（3t = 1/t 要求 t = 1/√3 < 1），应改用单调性。",
            "计算量大时步骤跳得太快，中间结果错一个系数就全错：每一步都化简到最简。",
          ]}
        />
      </Band>

      <KeepPracticing bank="math" topic="圆锥曲线" />

      <ChapterMap course={MATH} current="gk-yuanzhui" only={["sx-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
