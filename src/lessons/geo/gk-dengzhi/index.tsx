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
import { GkDengzhiSim, type DzHandle } from "./sim";

/** Contour interval d (m); n contour lines merge at a cliff; map scale 1 : S; M and N are l cm apart on the map. */
type Ex = { d: number; n: number; S: number; l: number; e1: number; e2: number };
const EX: Ex[] = [
  { d: 50, n: 4, S: 50000, l: 3, e1: 600, e2: 300 },
  { d: 100, n: 3, S: 25000, l: 4, e1: 800, e2: 500 },
  { d: 20, n: 5, S: 10000, l: 5, e1: 260, e2: 140 },
  { d: 200, n: 2, S: 100000, l: 2.5, e1: 1600, e2: 800 },
];
const dist = (p: Ex) => (p.l * p.S) / 100; // metres on the ground

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lo",
    label: () => "陡崖相对高度的最小可能值（可以取到）",
    unit: "m",
    answer: (p) => (p.n - 1) * p.d,
    check: (v, w) => near(v, w, 0, 0.5),
    hints: (p) => [<>{p.n} 条等高线重合，崖顶在最高那条线与再高一条线之间，崖底在最低那条线与再低一条线之间。</>, "(n − 1)d ≤ ΔH < (n + 1)d。"],
    solution: (p) => (
      <>
        (n − 1)d = ({p.n} − 1) × {p.d} = {(p.n - 1) * p.d} m。
      </>
    ),
    diagnose: (v, p) => (near(v, p.n * p.d, 0, 0.5) ? "n 条线之间只有 n − 1 个等高距。" : null),
  },
  {
    key: "hi",
    label: () => "陡崖相对高度一定小于",
    unit: "m",
    answer: (p) => (p.n + 1) * p.d,
    check: (v, w) => near(v, w, 0, 0.5),
    hints: () => ["崖顶最高可以接近再高一条等高线，崖底最低可以接近再低一条等高线。"],
    solution: (p) => (
      <>
        (n + 1)d = ({p.n} + 1) × {p.d} = {(p.n + 1) * p.d} m，取不到。
      </>
    ),
    diagnose: (v, p) => (near(v, p.n * p.d, 0, 0.5) ? "上下各还可以多出将近一个等高距，是 (n + 1)d。" : null),
  },
  {
    key: "slope",
    label: () => "M、N 之间的平均坡度（高差 ÷ 水平距离，用百分数）",
    unit: "%",
    answer: (p) => ((p.e1 - p.e2) / dist(p)) * 100,
    check: (v, w) => near(v, w, 0.01, 0.1),
    hints: (p) => [<>实地水平距离 = 图上距离 × 比例尺分母 = {p.l} cm × {p.S.toLocaleString("en")}，再换成米。</>, <>高差 = {p.e1} − {p.e2} = {p.e1 - p.e2} m。</>],
    solution: (p) => (
      <>
        水平距离 {p.l} × {p.S.toLocaleString("en")} cm = {fm(dist(p))} m；坡度 = {p.e1 - p.e2} ÷ {fm(dist(p))} = {fm(((p.e1 - p.e2) / dist(p)) * 100)}%。
      </>
    ),
    diagnose: (v, p) => (near(v, ((p.e1 - p.e2) / dist(p)) * 10000, 0.01, 0.1) ? "厘米换成米时要除以 100。" : near(v, ((p.e1 - p.e2) / dist(p)) * 1, 0.01, 0.001) ? "题目要的是百分数，再乘 100。" : null),
  },
];

const ZHENTI = "https://www.eol.cn/news/yaowen/202606/t20260608_2742549.shtml";

export default function GkDengzhi() {
  const ref = React.useRef<DzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地理高考专题二：等值线与坡面过程"
        where={
          <>
            高考大题专题 · 读等值线图，说自然地理过程
            <br />
            用到：<Link className="underline" href="/geo/dimao">地貌</Link> · <Link className="underline" href="/geo/zhibei">植被与土壤</Link> · <Link className="underline" href="/geo/zhengti">自然环境的整体性</Link>
          </>
        }
        lede="等值线图是高考地理最常见的图：等高线、等温线、等降水量线、等含水量线。读出数值只是第一步，高考更想问“为什么这里大、那里小”：水怎么流、土怎么变。这一专题从一面山坡说起。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考地理全国卷 第 9～11 题",
              what: "给出一个坡面系统的等值线图，考查水分在坡面上的重新分配，以及它怎样影响土壤的分布。",
              href: ZHENTI,
              site: "教育部教育考试院：2026 年高考地理全国卷试题评析",
            },
          ]}
          note="真题原文和原图不转载，只写出处和考点；下面的图、数据和题目都是本站原创。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/geo/dimao", title: "地貌" },
              q: <>等高线向海拔较低处弯曲，这里是山脊还是山谷？</>,
              a: <>凸向低处的是山脊，凸向高处的是山谷。口诀：“凸高为低，凸低为高”——等值线凸向哪边的数值，这里就和那边相反。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "从“地形”换成“土壤含水量”的等值线，从“读数”走到“说原因”",
              q: <>某坡面土壤含水量等值线由坡顶的 12% 增加到坡脚的 28%。为什么坡脚更湿？</>,
              a: <>降水基本相同，但降水后地表径流和土壤中的水沿坡向下运动，坡脚接收了整面坡汇来的水。这叫“水分再分配”。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "再往下推一步：水分不同 → 植物、侵蚀和堆积不同 → 土壤厚度和颜色不同",
              q: <>见下面的完整大题。</>,
              a: <>答题链：地形（坡度、坡位） → 水分运动（径流、下渗、壤中流） → 物质搬运（侵蚀、堆积） → 土壤与植被的差异。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="一面山坡，一场雨" sub="改变坡度、植被和雨量，看水分怎样从坡上“搬”到坡下，坡顶、坡腰、坡脚的含水量差多少。" />
        <div className="mt-6">
          <GkDengzhiSim ref={ref} />
        </div>
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">判断与解释</h2>}
          sub="前两题可以点“在模拟里看”。"
          items={[
            {
              q: <>坡面上的植被覆盖率由 20% 提高到 80%，坡顶与坡脚土壤含水量的差异会</>,
              options: ["变大", "变小", "不变", "坡顶反而比坡脚湿"],
              answer: 1,
              hint: "植被多了，雨水在坡上部能不能多留住一些？",
              why: <>植被截留降水、增加下渗、减缓地表径流，坡上部留住的水多了，流到坡脚的少了，上下差异变小。</>,
              wrong: { 0: "植被增加的是下渗，不是径流。" },
              show: () => ref.current?.go({ veg: 0.8, slope: 20, rain: 40 }),
            },
            {
              q: <>其他条件不变，坡度变陡后，坡脚的土层会</>,
              options: ["变薄", "变厚", "不变", "消失"],
              answer: 1,
              hint: "坡越陡，坡面上的流水搬运能力越强，被搬走的土到哪里去了？",
              why: <>坡越陡，坡上部侵蚀越强，被冲刷下来的物质在坡脚坡度变缓处堆积，坡脚土层更厚。</>,
              show: () => ref.current?.go({ slope: 35, veg: 0.5, rain: 40 }),
            },
            {
              q: <>一组等高线向海拔较低的方向凸出，这里的地形是</>,
              options: ["山谷", "山脊", "鞍部", "陡崖"],
              answer: 1,
              hint: "沿着凸出方向走，海拔是在升高还是降低？",
              why: <>凸向低值处，说明这里比两侧同一位置的海拔高，是山脊；凸向高值处则是山谷，常发育河流。</>,
            },
            {
              q: <>北半球某地等温线向南（低纬）凸出，该地气温与同纬度两侧相比</>,
              options: ["更高", "更低", "相同", "无法判断"],
              answer: 1,
              hint: "北半球越往南气温越高，等温线凸向的是数值高的一侧还是低的一侧？",
              why: <>等温线凸向高值（南侧），按“凸高为低”，这里比同纬度两侧冷，常见原因是山地海拔高或有寒流经过。</>,
              wrong: { 0: "凸向低值（北侧）才说明这里更暖，比如谷地、暖流经过的地方。" },
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考地理全国卷第 9～11 题的情境方向（坡面系统、水分再分配与土壤）；数据与设问为本站原创"
          score={12}
          stem={
            <>
              研究者在我国东北某低山丘陵区的一个坡面上，从坡顶到坡脚设置了 5 个观测点。雨季测得土壤含水量依次为 14%、17%、22%、27%、33%，土层厚度依次约为 25 cm、32 cm、45 cm、70 cm、110 cm，坡脚处土壤颜色最深。（数据为示意）
            </>
          }
          parts={[
            { text: "描述土壤含水量沿坡面的变化特点；", score: 2 },
            { text: "分析坡脚土壤含水量高的原因；", score: 4 },
            { text: "说明坡脚土层厚、颜色深的原因；", score: 4 },
            { text: "若坡面上部的林地被开垦为耕地，推测坡面土壤含水量分布会发生怎样的变化。", score: 2 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>由坡顶向坡脚逐渐增加，坡脚最高（约为坡顶的 2.4 倍）；坡下部增加得更快。</>, why: "描述类问题要写“趋势 + 最值 + 变化快慢”。" },
            { part: 2, pts: 2, text: <>降水后，地表径流和壤中流沿坡向下运动，坡脚汇集了整个坡面的来水（水分再分配）。</> },
            { part: 2, pts: 1, text: <>坡脚地势低平，水流速度慢，下渗时间长。</> },
            { part: 2, pts: 1, text: <>坡脚地下水埋藏浅，土层厚、蓄水能力强。</> },
            { part: 3, pts: 2, text: <>坡上部坡度大、径流冲刷强，细颗粒物质被搬运到坡脚堆积，坡脚土层厚。</> },
            { part: 3, pts: 2, text: <>坡脚水分充足，植物生长好，枯枝落叶多；土壤湿润、通气较差，有机质分解慢、积累多，颜色深。</>, why: "颜色深 → 有机质多 → 从“来得多”和“分解慢”两方面说。" },
            { part: 4, pts: 2, text: <>坡上部植被被破坏，下渗减少、地表径流增加，坡上部更干；水分更多地快速流到坡脚（或直接流出坡面），坡面上下含水量差异加大，同时水土流失加剧。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              等高线的计算 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某等高线地形图的等高距为 {p.d} m，比例尺为 1 : {p.S.toLocaleString("en")}。图中一处陡崖有 {p.n} 条等高线重合；M 点在 {p.e1} m 等高线上，N 点在 {p.e2} m 等高线上，两点图上相距 {p.l} cm。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>陡崖：(n − 1)d ≤ ΔH &lt; (n + 1)d。</li>
              <li>实地距离 = 图上距离 × 比例尺分母，注意单位。</li>
              <li>坡度（%）= 高差 ÷ 水平距离 × 100。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "“凸高为低”记反：等值线凸向高值处，这里的数值比两侧低。",
            "陡崖相对高度写成 n × d，或者上限写成“≤”。",
            "说坡脚湿的原因只写“地势低”，没有写出径流、壤中流向下运动的过程。",
            "把“坡脚土层厚”只归因于水分，漏了坡上侵蚀、坡下堆积。",
            "颜色深只答“有机质多”，没有说明有机质为什么多（来源多、分解慢）。",
            "比例尺换算时厘米和米混用，坡度差了 100 倍。",
          ]}
        />
      </Band>

      <KeepPracticing bank="geo" topic="自然环境整体性与差异性" />

      <ChapterMap course={GEO} current="gk-dengzhi" only={["dl-gk"]} title="地理高考大题专题" sub="每个专题：考试怎么考 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
