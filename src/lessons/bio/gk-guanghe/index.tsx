"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { GkGuangheSim } from "./sim";

/** In a sealed box: CO₂ falls by x mg during L hours of light and rises by y mg during D hours of dark. */
type Ex = { x: number; y: number; L: number; D: number };
const EX: Ex[] = [
  { x: 880, y: 308, L: 10, D: 14 },
  { x: 660, y: 264, L: 12, D: 12 },
  { x: 594, y: 462, L: 10, D: 14 },
  { x: 1100, y: 616, L: 14, D: 10 },
];
const R = (p: Ex) => p.y / p.D;
const r2 = (v: number) => Math.round(v * 100) / 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "glu",
    label: () => "一昼夜植物积累的葡萄糖",
    unit: "mg",
    answer: (p) => ((p.x - p.y) * 180) / 264,
    check: (v, w) => near(v, w, 0.005, 0.5),
    hints: () => ["容器中 CO₂ 的净减少量 = 植物一昼夜净吸收的 CO₂。", "6CO₂ → C₆H₁₂O₆：264 mg CO₂ 对应 180 mg 葡萄糖。"],
    solution: (p) => (
      <>
        净吸收 {p.x} − {p.y} = {p.x - p.y} mg CO₂，折合葡萄糖 {p.x - p.y} × 180 ÷ 264 = {r2(((p.x - p.y) * 180) / 264)} mg。
      </>
    ),
    diagnose: (v, p) => (near(v, (p.x * 180) / 264, 0.005, 0.5) ? "夜间呼吸放出的 CO₂ 也要扣除。" : null),
  },
  {
    key: "R",
    label: () => "植物的呼吸速率（设昼夜相同）",
    unit: "mg CO₂/h",
    answer: R,
    check: (v, w) => near(v, w, 0.005, 0.05),
    hints: (p) => [<>黑暗中只有呼吸：{p.D} h 内 CO₂ 增加了 {p.y} mg。</>],
    solution: (p) => (
      <>
        {p.y} ÷ {p.D} = {r2(R(p))} mg/h。
      </>
    ),
  },
  {
    key: "gross",
    label: () => "光照期间叶片实际固定的 CO₂ 总量",
    unit: "mg",
    answer: (p) => p.x + R(p) * p.L,
    check: (v, w) => near(v, w, 0.005, 0.5),
    hints: (p) => [<>光照下容器中减少的 {p.x} mg 是净光合；同时还有呼吸放出的 CO₂ 被重新固定。</>, "总光合 = 净光合 + 呼吸。"],
    solution: (p) => (
      <>
        {p.x} + {r2(R(p))} × {p.L} = {r2(p.x + R(p) * p.L)} mg。
      </>
    ),
    diagnose: (v, p) => (near(v, p.x + p.y, 0.005, 0.5) && p.L !== p.D ? "光照期间的呼吸量是呼吸速率 × 光照时间，不是黑暗中的那部分。" : near(v, p.x, 0.005, 0.5) ? "这是净光合，还要加上光照期间的呼吸。" : null),
  },
];

export default function GkGuanghe() {
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物高考专题一：光合作用与细胞呼吸"
        where={
          <>
            高考大题专题 · 光合作用与细胞呼吸综合题（约 10–12 分）
            <br />
            用到：<Link className="underline" href="/bio/guanghe">光照强度、CO₂ 与光合速率</Link> · <Link className="underline" href="/bio/shengzhangsu">植物激素</Link>
          </>
        }
        lede="课本上分别学了光合作用和细胞呼吸。高考把它们放进一个真实情境：干旱、盐碱、遮阴、密闭温室……要你从曲线里读出“谁大谁小”，说清原因链，再设计实验验证。先把“总光合 = 净光合 + 呼吸”和一昼夜曲线读熟。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考生物全国卷 第 30 题",
              what: "以干旱、半干旱地区的作物栽培为情境，考查干旱条件下脱落酸对光合速率的影响，并联系作物的抗逆性。",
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
              lesson: { href: "/bio/guanghe", title: "光照强度、CO₂ 与光合速率" },
              q: <>某植物在黑暗中每小时释放 CO₂ 5 mg，在一定光照下每小时吸收 CO₂ 30 mg。光照下的总光合速率是多少？</>,
              a: <>吸收的 30 mg 是净光合，总光合 = 30 + 5 = 35 mg/h。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "从“一个数”变成“一条曲线”：密闭容器中一昼夜的 CO₂ 浓度",
              q: <>密闭玻璃罩内一昼夜 CO₂ 浓度先升后降再升，最高点在 6 时左右、最低点在 18 时左右，24 时比 0 时低。哪两个时刻光合速率等于呼吸速率？这株植物一天是否积累有机物？</>,
              a: <>CO₂ 浓度的最高点和最低点就是光合 = 呼吸的时刻；24 时浓度低于 0 时，说明一天净吸收了 CO₂，积累了有机物。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "放进干旱情境，加入激素（脱落酸）、气孔与暗反应的原因链，以及实验设计",
              q: <>见下面的完整大题。</>,
              a: <>答“原因”要写成链条：环境变化 → 气孔（或酶、色素）变化 → 哪个阶段受限 → 光合速率变化。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="一昼夜曲线：两张图对着看" sub="改变天气、中午是否“午休”、夜间温度，看两个“光合 = 呼吸”的时刻和一天的积累怎样变。" />
        <div className="mt-6">
          <GkGuangheSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考生物全国卷第 30 题的情境方向（干旱与脱落酸、光合速率、抗逆性）；实验数据与设问为本站原创"
          score={12}
          stem={
            <>
              研究者对某作物幼苗进行中度干旱处理，7 天后测得：与正常浇水组相比，干旱组叶片中脱落酸（ABA）含量升高约 3 倍，气孔导度下降约 60%，胞间 CO₂ 浓度下降，净光合速率由 18 降为 8 μmol·m⁻²·s⁻¹，呼吸速率由 2 变为 3 μmol·m⁻²·s⁻¹。
            </>
          }
          parts={[
            { text: "干旱组的总光合速率是正常组的百分之几？（保留整数）", score: 2 },
            { text: "根据数据，说明干旱导致光合速率下降的主要原因；", score: 3 },
            { text: "停止浇水后的短时间内，叶绿体中 C₃ 和 C₅ 的含量将怎样变化？说明理由；", score: 3 },
            { text: "有人认为“干旱时 ABA 增多导致气孔关闭”。请以 ABA 合成缺陷突变体和野生型为材料，写出验证思路和预期结果。", score: 4 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>总光合 = 净光合 + 呼吸：正常组 18 + 2 = 20，干旱组 8 + 3 = 11；11 ÷ 20 = 55%。</>, why: "直接用净光合 8 ÷ 18 是常见错误。" },
            { part: 2, pts: 3, text: <>ABA 增多使气孔导度下降（1 分），胞间 CO₂ 浓度降低（1 分），CO₂ 供应不足，暗反应（CO₂ 的固定）减弱，光合速率下降（1 分）。</>, why: "数据里“胞间 CO₂ 下降”是判断“气孔因素”的关键证据。" },
            { part: 3, pts: 3, text: <>C₃ 减少、C₅ 增加（1 分）。CO₂ 供应减少，C₅ 固定 CO₂ 生成 C₃ 的过程减弱（1 分），而 C₃ 的还原短时间内基本不变，仍不断生成 C₅（1 分）。</> },
            { part: 4, pts: 2, text: <>思路：将野生型和 ABA 缺陷突变体分别进行干旱处理，测定气孔导度；另取干旱处理的突变体，外施适量 ABA 后再测定。</>, why: "自变量是有无 ABA，要设置“补回 ABA”的组。" },
            { part: 4, pts: 2, text: <>预期：干旱时野生型气孔导度明显下降，突变体下降不明显；突变体外施 ABA 后气孔导度明显下降。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              密闭容器里的一昼夜 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：把一株植物放在密闭玻璃罩内，光照 {p.L} h 期间罩内 CO₂ 减少了 {p.x} mg，随后黑暗 {p.D} h 期间 CO₂ 增加了 {p.y} mg（温度不变，数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>容器中 CO₂ 的变化反映的是净光合；黑暗中的变化就是呼吸。</li>
              <li>“固定、产生、制造”是总光合；“吸收、释放 O₂、积累”是净光合。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "把测得的 CO₂ 吸收量当成总光合速率，忘了加上呼吸。",
            "一昼夜积累量只算白天，没有减去夜间的呼吸消耗。",
            "说原因只写“光合作用减弱”，没有写出“气孔 → CO₂ → 暗反应”的链条。",
            "C₃、C₅ 变化只写结论不写理由，或者把“来源”和“去路”说反。",
            "设计实验时缺少对照组，或者没有把突变体“补回”自变量（外施激素）的组。",
            "看到 CO₂ 浓度曲线的最高、最低点，没有意识到那里光合 = 呼吸。",
          ]}
        />
      </Band>

      <KeepPracticing bank="bio" topic="光合与呼吸" />

      <ChapterMap course={BIO} current="gk-guanghe" only={["sw-gk"]} title="生物高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
