"use client";

import Link from "next/link";
import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { ChoicePractice } from "../_kit";
import { GkGanhanSim, type GhHandle } from "./sim";

/** Annual rainfall P, potential evaporation E0 and actual evaporation Ea of a closed basin (mm). */
type Ex = { P: number; E0: number; Ea: number };
const EX: Ex[] = [
  { P: 150, E0: 1800, Ea: 140 },
  { P: 400, E0: 1200, Ea: 330 },
  { P: 250, E0: 2500, Ea: 230 },
  { P: 600, E0: 840, Ea: 420 },
];
const K = (p: Ex) => p.E0 / p.P;
const zone = (k: number) => (k < 1 ? "湿润" : k < 1.5 ? "半湿润" : k < 4 ? "半干旱" : "干旱");

const PARTS: PracticePart<Ex>[] = [
  {
    key: "K",
    label: () => "干燥度（可能蒸发量 ÷ 降水量）",
    unit: "",
    answer: K,
    check: (v, w) => near(v, w, 0.005, 0.01),
    hints: () => ["干燥度 = 可能蒸发量 ÷ 降水量。", "大于 4 为干旱，1.5～4 为半干旱，1～1.5 为半湿润，小于 1 为湿润。"],
    solution: (p) => (
      <>
        {p.E0} ÷ {p.P} = {fm(K(p))}，属于{zone(K(p))}区。
      </>
    ),
    diagnose: (v, p) => (near(v, p.P / p.E0, 0.005, 0.01) ? "分子分母放反了：干燥度越大越干，是蒸发能力 ÷ 降水。" : near(v, p.Ea / p.P, 0.005, 0.01) ? "干燥度用的是“可能蒸发量”（蒸发能力），不是实际蒸发量。" : null),
  },
  {
    key: "R",
    label: () => "多年平均径流深度",
    unit: "mm",
    answer: (p) => p.P - p.Ea,
    check: (v, w) => near(v, w, 0, 0.5),
    hints: () => ["多年平均，流域蓄水量基本不变：降水 = 实际蒸发 + 径流。"],
    solution: (p) => (
      <>
        {p.P} − {p.Ea} = {p.P - p.Ea} mm。
      </>
    ),
    diagnose: (v, p) => (near(v, p.P - p.E0, 0, 0.5) || v < 0 ? "要减的是实际蒸发量。可能蒸发量是“水够的话能蒸发多少”，干旱区根本没有那么多水可蒸发。" : null),
  },
  {
    key: "c",
    label: () => "径流系数（径流深度 ÷ 降水量）",
    unit: "%",
    answer: (p) => ((p.P - p.Ea) / p.P) * 100,
    check: (v, w) => near(v, w, 0.01, 0.1),
    hints: () => ["径流系数 = 径流深度 ÷ 降水量 × 100%。"],
    solution: (p) => (
      <>
        {p.P - p.Ea} ÷ {p.P} = {fm(((p.P - p.Ea) / p.P) * 100)}%。越干旱，降水中能变成径流的比例越小。
      </>
    ),
  },
];

const ZHENTI = "https://www.eol.cn/news/yaowen/202606/t20260608_2742549.shtml";

export default function GkGanhan() {
  const ref = React.useRef<GhHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地理高考专题五：干旱的成因与地质背景"
        where={
          <>
            高考大题专题 · 自然地理综合题（约 14–24 分）
            <br />
            用到：<Link className="underline" href="/geo/fengdai">大气的运动</Link> · <Link className="underline" href="/geo/yangliu">水的运动</Link> · <Link className="underline" href="/geo/dixing">地表形态的塑造</Link>
          </>
        }
        lede="“说明某地干旱的原因”几乎每年都考。会答的同学有一张清单：气压带风带、海陆位置、地形、洋流。高考近年又往前走了一步：把气候和板块构造放进同一道题，问地壳稳不稳定、对荒漠和土壤有什么影响。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考地理全国卷 第 37 题",
              what: "以澳大利亚“饥饿的沙漠”为情境，先问荒漠的分布和气候干旱的原因，再要求用板块构造理论解释当地地壳为什么稳定，以及这种稳定起了什么作用。",
              href: ZHENTI,
              site: "教育部教育考试院：2026 年高考地理全国卷试题评析",
            },
          ]}
          note="真题原文不转载，只写出处和考点；下面的模型、材料和题目都是本站原创。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/geo/fengdai", title: "大气的运动" },
              q: <>为什么回归线附近的大陆西岸多沙漠？</>,
              a: <>常年受副热带高气压带控制或受从陆地吹来的信风影响，盛行下沉气流和干燥的离岸风；沿岸又多寒流，降温减湿。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "同一纬度换个位置：为什么大陆东岸湿润？",
              q: <>25°N 附近，大陆西岸是沙漠，大陆东岸却多雨。为什么？</>,
              a: <>东岸的信风和夏季风从海洋吹来，带来水汽；沿岸多暖流，增温增湿。干湿差异来自“风从哪里来”和洋流的冷暖。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "再加上板块构造：山脉怎样形成、怎样影响干旱，地壳活跃与否对土壤有什么影响",
              q: <>见下面的完整大题。</>,
              a: <>气候答“四件套”（气压带风带、海陆位置、地形、洋流），地质答“板块边界还是板块内部”，再把两者连起来。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="在理想大陆上找沙漠" sub="选纬度和位置，再加上寒流、山地，看降水量怎样变化，右边列出每一条“变干”或“变湿”的原因。" />
        <div className="mt-6">
          <GkGanhanSim ref={ref} />
        </div>
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">干旱原因四件套</h2>}
          sub="每题都可以点“在模拟里看”。"
          items={[
            {
              q: <>25°N 附近大陆西岸沿海是沙漠。下列不属于其干旱原因的是</>,
              options: ["副热带高气压带的下沉气流", "从陆地吹来的信风", "沿岸寒流降温减湿", "赤道低气压带的上升气流"],
              answer: 3,
              why: <>赤道低气压带盛行上升气流，带来的是对流雨，位置也在赤道附近，不是干旱原因。</>,
              show: () => ref.current?.go({ lat: 25, side: "west", relief: "flat", cold: true }),
            },
            {
              q: <>同在 25°N，大陆东岸比西岸湿润得多，主要原因是东岸</>,
              options: ["纬度更低", "盛行风从海洋吹来", "地势更高", "离赤道更近"],
              answer: 1,
              hint: "两地纬度相同，差别在于“风从哪里来”。",
              why: <>东北信风和夏季风在东岸是从海上吹向陆地的，带来水汽；在西岸则是离岸风。</>,
              show: () => ref.current?.go({ lat: 25, side: "east", relief: "flat" }),
            },
            {
              q: <>40°N 附近大陆内部干旱，最主要的原因是</>,
              options: ["受副热带高压控制", "深居内陆，远离海洋", "沿岸有寒流", "位于赤道附近"],
              answer: 1,
              why: <>中纬度大陆内部离海洋远，西风和季风带来的水汽难以到达，形成温带荒漠和草原。</>,
              show: () => ref.current?.go({ lat: 40, side: "inner", relief: "flat" }),
            },
            {
              q: <>45°N 大陆西岸本来湿润，但山地背风一侧的谷地却比较干，主要因为</>,
              options: ["气流越山后下沉增温", "背风坡离海更近", "背风坡气温低", "背风坡有寒流"],
              answer: 0,
              why: <>西风在迎风坡被迫抬升，水汽凝结降落；翻过山后气流下沉增温，相对湿度降低，形成“雨影区”。</>,
              show: () => ref.current?.go({ lat: 45, side: "west", relief: "lee", cold: false }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考地理全国卷第 37 题的考查方向（荒漠的干旱原因 + 板块构造解释）；情境与设问为本站原创，与真题的“地壳稳定”相反，本题讨论“地壳活跃”"
          score={14}
          stem={
            <>
              乙地（材料为虚构）位于某大陆西岸 22°S 附近，沿岸有寒流经过，东侧紧邻一条海拔 5000 m 以上、至今仍在抬升的山脉，山脉中多活火山。乙地沿海荒漠的年降水量常年不足 10 mm，是世界上最干燥的地方之一，但荒漠土壤中的矿物养分并不贫乏。
            </>
          }
          parts={[
            { text: "说明乙地气候极端干旱的原因；", score: 6 },
            { text: "从板块构造的角度，说明乙地东侧山脉的形成过程；", score: 3 },
            { text: "说明山脉的持续抬升对乙地干旱程度的影响；", score: 3 },
            { text: "与地壳长期稳定的荒漠相比，说明乙地土壤矿物养分并不贫乏的原因。", score: 2 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>位于副热带高气压带控制区附近，盛行下沉气流，难以成云致雨。</> },
            { part: 1, pts: 2, text: <>东侧高大山脉阻挡了来自大陆东部（东南信风）的湿润气流，乙地处在背风一侧，气流下沉增温。</>, why: "南半球低纬吹东南信风，从东边来，所以东侧的山脉起阻挡作用。" },
            { part: 1, pts: 2, text: <>沿岸寒流降温减湿，使近地面气温低、大气稳定（逆温），水汽不易上升凝结。</> },
            { part: 2, pts: 3, text: <>乙地位于大洋板块与大陆板块的消亡边界附近（1 分）；大洋板块向大陆板块下方俯冲（1 分）；大陆板块边缘受挤压隆起成山，俯冲带岩浆上升形成火山（1 分）。</> },
            { part: 3, pts: 3, text: <>山脉越高，对东侧湿润气流的阻挡越强（1 分），背风一侧的下沉增温越明显（1 分），乙地越干旱（1 分）。</> },
            { part: 4, pts: 2, text: <>地壳活跃，火山喷发物和山地侵蚀带来的新鲜岩屑不断补充成土母质；降水极少，可溶性养分很少被淋失。</>, why: "对比真题的思路：稳定地块缺少新的母质、又经长期淋洗，所以“饥饿”；活跃地带正好相反。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              用数字说“有多干” <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某内流区多年平均年降水量 {p.P} mm，可能蒸发量（水分充足时能蒸发的量）{p.E0} mm，实际蒸发量 {p.Ea} mm（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>干燥度 = 可能蒸发量 ÷ 降水量，越大越干。</li>
              <li>多年平均：降水 = 实际蒸发 + 径流。</li>
              <li>大于 4 干旱，1.5～4 半干旱，1～1.5 半湿润，小于 1 湿润。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "南半球照搬北半球的风向：南半球低纬吹的是东南信风，西风带吹的是西北风。",
            "只写“受副热带高压控制”，漏了离岸风、寒流、地形这几条。",
            "把寒流的作用写成“降低气温”就结束，没有写“减湿、大气稳定、不易形成降水”。",
            "板块构造只写“位于板块交界处”，没说清是哪两个板块、俯冲还是张裂、怎样形成山脉。",
            "把“地壳稳定”和“地壳活跃”对土壤的影响说反：新的成土母质来自火山和侵蚀，稳定地块缺少它们。",
            "用可能蒸发量去算径流，得到负数。",
          ]}
        />
      </Band>

      <KeepPracticing bank="geo" topic="地貌与地质" />

      <ChapterMap course={GEO} current="gk-ganhan" only={["dl-gk"]} title="地理高考大题专题" sub="每个专题：考试怎么考 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
