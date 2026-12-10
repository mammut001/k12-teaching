"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { MATH } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { fmt } from "../_kit";
import { cosDi, GkLitiSim, sinPC } from "./sim";

type Ex = { h: number };
const EX: Ex[] = [{ h: 2 }, { h: 1 }, { h: 4 }, { h: 3 }];

const PARTS: PracticePart<Ex>[] = [
  {
    key: "n",
    label: () => <>平面 ACE 的法向量 n = (x, −1, z) 中的 z</>,
    unit: "",
    answer: (e) => 2 / e.h,
    hints: (e) => [<>A(0, 0, 0)，C(2, 2, 0)，E(0, 1, {fmt(e.h / 2)})。AC = (2, 2, 0)，AE = (0, 1, {fmt(e.h / 2)})。</>, "n · AC = 0 ⇒ 2x − 2 = 0 ⇒ x = 1。", <>n · AE = 0 ⇒ −1 + {fmt(e.h / 2)}z = 0。</>],
    solution: (e) => <>z = {fmt(2 / e.h, 3)}，n = (1, −1, {fmt(2 / e.h, 3)})，与 ({fmt(e.h)}, {fmt(-e.h)}, 2) 共线。</>,
  },
  {
    key: "sin",
    label: () => "直线 PC 与平面 ACE 所成角的正弦值",
    unit: "",
    answer: (e) => sinPC(e.h),
    hints: (e) => [<>PC = (2, 2, {fmt(-e.h)})。</>, "sin θ = |PC · n| / (|PC||n|)，注意是正弦。"],
    solution: (e) => <>sin θ ≈ {fmt(sinPC(e.h), 4)}。</>,
  },
  {
    key: "cos",
    label: () => "二面角 E-AC-D 的余弦值",
    unit: "",
    answer: (e) => cosDi(e.h),
    hints: () => ["平面 ACD 就是底面，法向量取 (0, 0, 1)。", "|cos⟨n₁, n₂⟩|，再由图判断锐角还是钝角。"],
    solution: (e) => <>cos = 2 / √{fmt(2 * e.h * e.h + 4)} ≈ {fmt(cosDi(e.h), 4)}（锐角）。</>,
  },
];

export default function GkLiti() {
  return (
    <>
      <LessonHeader
        back={{ href: "/math", label: "数学目录" }}
        title="高考专题三：立体几何"
        where={
          <>
            高考大题专题 · 通常是解答题第 15–17 题（15 分左右）
            <br />
            用到：<Link className="underline" href="/math/liti">立体几何初步</Link> · <Link className="underline" href="/math/kongjian">空间向量与立体几何</Link>
          </>
        }
        lede="课本里的正方体有现成的坐标。高考的几何体要自己找三条两两垂直的棱建系，第一问往往还要用纯几何的判定定理写证明。这一页把“证明 → 建系 → 法向量 → 公式”一步步拆开。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年全国二卷 第 16 题（15 分）",
              what: "三棱锥中先证明两条棱垂直，再给出棱长，求一条直线与一个平面所成角的正弦值。",
              href: "https://www.cnblogs.com/wanghai0666/p/20625447",
              site: "原题与解析（博客园转载）",
            },
            {
              title: "2026 年全国一卷 第 15 题",
              what: "立体几何题不走建系的常规路线，要求用纯几何的思路作答。",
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
              lesson: { href: "/math/kongjian", title: "空间向量与立体几何" },
              q: <>棱长为 2 的正方体 ABCD-A₁B₁C₁D₁，以 D 为原点建系，求平面 A₁BD 的一个法向量。</>,
              a: <>DA₁ = (2, 0, 2)，DB = (2, 2, 0)。设 n = (x, y, z)：2x + 2z = 0，2x + 2y = 0，取 n = (−1, 1, 1)。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "几何体换成四棱锥，坐标系要自己找",
              q: <>四棱锥 P-ABCD 的底面是边长 2 的正方形，PA ⊥ 底面，PA = 2。求 PC 与底面所成角的正弦值。</>,
              a: <>AB、AD、AP 两两垂直，以 A 为原点建系。PC = (2, 2, −2)，底面法向量 (0, 0, 1)，sin θ = 2 / (2√3) = √3/3。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "第一问要写几何证明；第二问的平面要自己求法向量",
              q: <>同上四棱锥，E 为 PD 的中点。证明 AE ⊥ 平面 PCD，并求 PC 与平面 ACE 所成角的正弦值。</>,
              a: <>见下面的完整大题与得分点。答案：sin θ = 1/3。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="转起来看" sub="选一问，看题里的线和面在空间中的位置；拖动 h 看什么时候结论成立。" />
        <div className="mt-6">
          <GkLitiSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国二卷第 16 题的结构（先证垂直，再求线面角正弦），几何体与数据为本站原创"
          score={15}
          stem={<>如图，在四棱锥 P-ABCD 中，底面 ABCD 是边长为 2 的正方形，PA ⊥ 平面 ABCD，PA = 2，E 为 PD 的中点。</>}
          parts={[
            { text: "证明：AE ⊥ 平面 PCD；", score: 6 },
            { text: "求直线 PC 与平面 ACE 所成角的正弦值。", score: 9 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>因为 PA ⊥ 平面 ABCD，CD ⊂ 平面 ABCD，所以 PA ⊥ CD；又 CD ⊥ AD。</> },
            { part: 1, pts: 1, text: <>PA ∩ AD = A，所以 CD ⊥ 平面 PAD，又 AE ⊂ 平面 PAD，所以 CD ⊥ AE。</>, why: "线面垂直的判定要写“两条相交直线”。" },
            { part: 1, pts: 2, text: <>PA = AD = 2，E 为 PD 中点，所以 AE ⊥ PD。</> },
            { part: 1, pts: 1, text: <>PD ∩ CD = D，所以 AE ⊥ 平面 PCD。</> },
            { part: 2, pts: 2, text: <>以 A 为原点，AB、AD、AP 所在直线为 x、y、z 轴建系：C(2, 2, 0)，E(0, 1, 1)，P(0, 0, 2)。</>, why: "建系前一句“AB、AD、AP 两两垂直”是得分点。" },
            { part: 2, pts: 3, text: <>AC = (2, 2, 0)，AE = (0, 1, 1)。设 n = (x, y, z)，由 n · AC = 0，n · AE = 0 得 n = (1, −1, 1)。</> },
            { part: 2, pts: 1, text: <>PC = (2, 2, −2)。</> },
            { part: 2, pts: 3, text: <>sin θ = |cos⟨PC, n⟩| = |2 − 2 − 2| / (2√3 · √3) = 1/3。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              换一个高度再算 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：四棱锥 P-ABCD 中，底面是边长为 2 的正方形，PA ⊥ 底面，PA = {fmt(e.h)}，E 为 PD 中点。以 A 为原点，AB、AD、AP 为 x、y、z 轴建系。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>把上面模拟的 h 调到同一个值，读数可以对照。</li>
              <li>结果保留四位小数。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "线面垂直只写了“垂直于平面内一条直线”，没写两条相交直线。",
            "建系不说明三条轴两两垂直，或者坐标原点、方向说不清。",
            "法向量算错一个分量：求出后代回两个方程检验一次。",
            "线面角用了余弦而不是正弦，或者忘了加绝对值。",
            "二面角直接取法向量夹角，没有根据图形判断锐角还是钝角。",
            "点的坐标抄错：中点、等分点最容易出错，先列一张坐标表。",
          ]}
        />
      </Band>

      <KeepPracticing bank="math" topic="立体几何" />

      <ChapterMap course={MATH} current="gk-liti" only={["sx-gk"]} title="高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
