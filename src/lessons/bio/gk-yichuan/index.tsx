"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { GkYichuanSim } from "./sim";

/** F₂ of a dihybrid self-cross with a modified 9:3:3:1 ratio. Each part's answer is given as [numerator, denominator]. */
type Ex = { what: string; ratio: string; q1: string; a1: [number, number]; q2: string; a2: [number, number]; q3: string; a3: [number, number]; why: [string, string, string] };
const EX: Ex[] = [
  {
    what: "香豌豆花色：两对独立遗传的基因，F₁ 紫花自交，F₂ 紫花 : 白花 = 9 : 7",
    ratio: "9 : 7",
    q1: "F₂ 中紫花植株所占的比例",
    a1: [9, 16],
    q2: "F₂ 紫花植株中纯合子所占的比例",
    a2: [1, 9],
    q3: "F₂ 白花植株中纯合子所占的比例",
    a3: [3, 7],
    why: ["紫花 = A_B_，占 9/16。", "A_B_ 的 9 份中只有 AABB 1 份纯合。", "白花 7 份：A_bb 3、aaB_ 3、aabb 1，其中纯合子 AAbb、aaBB、aabb 各 1 份，共 3 份。"],
  },
  {
    what: "南瓜果形：F₁ 扁盘形自交，F₂ 扁盘形 : 圆形 : 长形 = 9 : 6 : 1",
    ratio: "9 : 6 : 1",
    q1: "F₂ 中圆形南瓜所占的比例",
    a1: [6, 16],
    q2: "F₂ 扁盘形中纯合子所占的比例",
    a2: [1, 9],
    q3: "F₂ 圆形南瓜中纯合子所占的比例",
    a3: [2, 6],
    why: ["圆形 = A_bb + aaB_，3 + 3 = 6 份。", "扁盘形 A_B_ 9 份中只有 AABB 纯合。", "圆形 6 份中纯合子是 AAbb 和 aaBB，共 2 份。"],
  },
  {
    what: "荠菜果形：F₁ 三角形自交，F₂ 三角形 : 卵圆形 = 15 : 1",
    ratio: "15 : 1",
    q1: "F₂ 中三角形果实所占的比例",
    a1: [15, 16],
    q2: "F₂ 三角形中纯合子所占的比例",
    a2: [3, 15],
    q3: "F₁ 测交，后代中三角形所占的比例",
    a3: [3, 4],
    why: ["只有 aabb 是卵圆形，其余 15 份都是三角形。", "三角形 15 份中纯合子：AABB、AAbb、aaBB，共 3 份。", "测交后代 AaBb : Aabb : aaBb : aabb = 1 : 1 : 1 : 1，前三种都是三角形。"],
  },
  {
    what: "某植物株高：B 抑制 A 的表现，F₁ 矮秆自交，F₂ 矮秆 : 高秆 = 13 : 3",
    ratio: "13 : 3",
    q1: "F₂ 中高秆所占的比例",
    a1: [3, 16],
    q2: "F₂ 高秆中能稳定遗传的个体所占的比例",
    a2: [1, 3],
    q3: "F₂ 矮秆中纯合子所占的比例",
    a3: [3, 13],
    why: ["只有 A_bb 表现高秆，占 3/16。", "高秆 AAbb : Aabb = 1 : 2，能稳定遗传的 AAbb 占 1/3。", "矮秆 13 份中纯合子：AABB、aaBB、aabb，共 3 份。"],
  },
];
const fr = (a: [number, number]) => `${a[0]}/${a[1]}`;
const mk = (k: 1 | 2 | 3): PracticePart<Ex> => ({
  key: `q${k}`,
  label: (p) => <>{k === 1 ? p.q1 : k === 2 ? p.q2 : p.q3}（填分数）</>,
  unit: "",
  answer: (p) => {
    const a = k === 1 ? p.a1 : k === 2 ? p.a2 : p.a3;
    return a[0] / a[1];
  },
  check: (v, w) => near(v, w, 0.005, 0.002),
  hints: (p) => [<>先把比例 {p.ratio} 还原成 9 : 3 : 3 : 1 的哪几份合在一起。</>, "求“某表现型中”的比例时，分母只取这一表现型的份数。"],
  solution: (p) => {
    const a = k === 1 ? p.a1 : k === 2 ? p.a2 : p.a3;
    return (
      <>
        {p.why[k - 1]} 答案 {fr(a)}。
      </>
    );
  },
});
const PARTS: PracticePart<Ex>[] = [mk(1), mk(2), mk(3)];

export default function GkYichuan() {
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物高考专题二：遗传规律与遗传推断"
        where={
          <>
            高考大题专题 · 遗传推断题（约 10–14 分）
            <br />
            用到：<Link className="underline" href="/bio/zajiao">杂交棋盘</Link> · <Link className="underline" href="/bio/jianshu">减数分裂与伴性遗传</Link> · <Link className="underline" href="/bio/shengzhangsu">生长素</Link>
          </>
        }
        lede="遗传大题几乎都是“倒着做”：先给子代的比例，要你推出亲本基因型、基因的位置（常染色体还是 X 染色体）、几对基因、有没有致死。看到比例先数“一共几份”：16 份是两对自由组合，4 份是一对；雌雄不同就想到伴性。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考生物全国卷 第 33 题",
              what: "以生长素的运输与植株高度的控制为情境，综合考查植物激素的作用、基因间的相互作用（B 基因的产物抑制 A 基因的产物）和遗传规律。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742548.shtml",
              site: "教育部教育考试院：2026 年高考生物全国卷试题评析",
            },
          ]}
          note="真题原文不转载，只写出处和考点；下面的题目是本站照着这一题型写的。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/bio/zajiao", title: "杂交棋盘" },
              q: <>YyRr 自交，F₂ 中黄色皱粒占多少？</>,
              a: <>3/4 × 1/4 = 3/16。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "比例变形：9 : 7、9 : 6 : 1、15 : 1……要先还原成 9 : 3 : 3 : 1",
              q: <>F₁ 紫花自交，F₂ 紫花 : 白花 = 9 : 7。控制花色的基因有几对？F₂ 白花中纯合子占多少？</>,
              a: <>9 + 7 = 16 份 → 两对独立遗传。白花 = A_bb + aaB_ + aabb（3 + 3 + 1），纯合子 AAbb、aaBB、aabb 共 3 份，占 3/7。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "把“比例”放进分子机制：一个基因的产物抑制另一个基因的产物，再联系激素的作用",
              q: <>见下面的完整大题。</>,
              a: <>先由机制写出“什么基因型表现什么性状”，再用棋盘或拆分法算比例。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="比例分析器：由子代反推" sub="选一组杂交结果，或者直接改个体数，看最接近哪种比例、每一类对应什么基因型。" />
        <div className="mt-6">
          <GkYichuanSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考生物全国卷第 33 题的情境方向（生长素运输与株高、基因产物相互作用、遗传规律）；基因功能设定与设问为本站原创"
          score={13}
          stem={
            <>
              某植物的株高受两对独立遗传的基因控制：A 基因编码一种生长素运输蛋白，使生长素能正常向下极性运输，植株表现为高秆；a 不能编码有功能的蛋白。B 基因的产物能与 A 基因的产物结合并使其失去功能，b 无此作用。现有两个纯合矮秆品系甲（AABB）和乙（aabb）。
            </>
          }
          parts={[
            { text: "生长素在茎中的极性运输属于哪种跨膜运输方式？aa 植株矮秆的原因是什么？", score: 3 },
            { text: "甲 × 乙得 F₁，F₁ 的表现型是什么？F₁ 自交，F₂ 中高秆 : 矮秆 = ____；", score: 4 },
            { text: "F₂ 高秆植株中，能稳定遗传的占 ____；", score: 2 },
            { text: "现有一株 F₂ 高秆植株，请设计最简便的实验判断它的基因型，写出预期结果和结论。", score: 4 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 1, text: <>主动运输（需要载体蛋白和能量）。</> },
            { part: 1, pts: 2, text: <>aa 缺少有功能的运输蛋白，生长素不能正常向下运输，茎伸长区得不到足够的生长素，细胞伸长受影响，所以矮秆。</> },
            { part: 2, pts: 2, text: <>F₁ 为 AaBb，有 B 基因的产物使 A 的产物失去功能，表现矮秆。</>, why: "先写机制，再写结论。" },
            { part: 2, pts: 2, text: <>只有 A_bb 表现高秆，占 3/4 × 1/4 = 3/16，所以高秆 : 矮秆 = 3 : 13。</> },
            { part: 3, pts: 2, text: <>高秆中 AAbb : Aabb = 1 : 2，能稳定遗传的 AAbb 占 1/3。</> },
            { part: 4, pts: 2, text: <>让该植株自交，观察并统计子代的株高。</>, why: "植物判断基因型最简便的是自交，不必另找亲本。" },
            { part: 4, pts: 2, text: <>若子代全为高秆，则为 AAbb；若子代高秆 : 矮秆 = 3 : 1，则为 Aabb。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              9 : 3 : 3 : 1 的变式 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{p.what}。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>16 份 = 两对独立遗传的基因；写出每一类对应 9 : 3 : 3 : 1 中的哪几份。</li>
              <li>“F₂ 中”分母是 16；“某表现型中”分母是这一表现型的份数。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "求“高秆中纯合子的比例”时，分母仍用 16，而不是高秆的份数。",
            "把 9 : 7、15 : 1 当成一对基因的分离比。",
            "判断伴性遗传时只看总比例，没有把雌、雄分开统计。",
            "植物判断基因型时绕远路去测交，而题目要求“最简便”——自交。",
            "比例接近 2 : 1 时没有想到显性纯合致死。",
            "写遗传图解时漏掉亲本、配子、子代的表现型和比例。",
          ]}
        />
      </Band>

      <KeepPracticing bank="bio" topic="遗传规律" />

      <ChapterMap course={BIO} current="gk-yichuan" only={["sw-gk"]} title="生物高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
