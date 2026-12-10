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
import { GkZhanxianSim, type ZxHandle } from "./sim";

/** Height difference H (m) over a straight distance D (km); the gradient must come down to at most m ‰. */
type Ex = { H: number; D: number; m: number };
const EX: Ex[] = [
  { H: 540, D: 18, m: 13 },
  { H: 480, D: 20, m: 18 },
  { H: 650, D: 26, m: 23 },
  { H: 360, D: 12, m: 10 },
];
/** One locomotive, 600 kN, g = 10, basic resistance 2‰: the heaviest train (t) it can pull up a gradient of i ‰. */
const haul = (i: number) => 60000 / (2 + i);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "i0",
    label: () => "沿直线修建时的平均坡度",
    unit: "‰",
    answer: (p) => p.H / p.D,
    check: (v, w) => near(v, w, 0, 0.05),
    hints: () => ["坡度（‰）= 每千米升高多少米 = 高差（m）÷ 线路长度（km）。"],
    solution: (p) => (
      <>
        {p.H} ÷ {p.D} = {fm(p.H / p.D)}‰。
      </>
    ),
    diagnose: (v, p) => (near(v, p.H / p.D / 10, 0, 0.05) ? "这是百分数（%），题目要的是千分数（‰），再乘 10。" : null),
  },
  {
    key: "L",
    label: (p) => `要把坡度降到 ${p.m}‰，线路至少要多长`,
    unit: "km",
    answer: (p) => p.H / p.m,
    check: (v, w) => near(v, w, 0.005, 0.05),
    hints: (p) => ["高差不变，线路越长坡度越小。", <>L = 高差 ÷ 坡度 = {p.H} ÷ {p.m}。</>],
    solution: (p) => (
      <>
        {p.H} ÷ {p.m} ≈ {fm(p.H / p.m)} km，是直线距离的 {fm(p.H / p.m / p.D)} 倍。
      </>
    ),
  },
  {
    key: "M",
    label: (p) => `在 ${p.m}‰ 的坡道上，一台机车最多能拉多重的列车`,
    unit: "t",
    answer: (p) => haul(p.m),
    check: (v, w) => near(v, w, 0.005, 2),
    hints: (p) => ["牵引力 = 列车重力 ×（基本阻力 + 坡度），两者都用千分数。", <>600 kN = m × 10 N/kg ×（2 + {p.m}）‰，m 的单位先算成 kg 再换成 t。</>],
    solution: (p) => (
      <>
        m = 600 000 ÷ (10 × {(2 + p.m) / 1000}) = {fm(haul(p.m) * 1000)} kg = {fm(haul(p.m))} t；同一台机车在直线坡道（{fm(p.H / p.D)}‰）上只能拉 {Math.round(haul(p.H / p.D))} t。
      </>
    ),
    diagnose: (v, p) => (near(v, 60000 / p.m, 0.005, 2) ? "别忘了基本阻力 2‰，要和坡度加在一起。" : null),
  },
];

const ZHENTI = "https://www.eol.cn/news/yaowen/202606/t20260608_2742549.shtml";

export default function GkZhanxian() {
  const ref = React.useRef<ZxHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地理高考专题四：交通线路与工程"
        where={
          <>
            高考大题专题 · 交通线路的走向与选线
            <br />
            用到：<Link className="underline" href="/geo/jiaotong">交通运输布局与区域发展</Link> · <Link className="underline" href="/geo/dimao">地貌</Link>
          </>
        }
        lede="常听说“两点之间直线最短”“裁弯取直更快”。可是山区铁路有时偏偏要把直线改弯。高考近年就考了这样一个反常识的例子。这一专题把道理算清楚：同样的高差，线路越长坡越缓，机车能拉的就越多。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考地理全国卷 第 4～6 题",
              what: "兰新铁路某电气化区段把线路“改直为弯”，实现了“多拉快跑”。这和常见的“裁弯取直”相反，考查线路走向、坡度与运输能力之间的关系。",
              href: ZHENTI,
              site: "教育部教育考试院：2026 年高考地理全国卷试题评析",
            },
          ]}
          note="真题原文不转载，只写出处和考点；下面的模型、数据和题目都是本站原创。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/geo/jiaotong", title: "交通运输布局与区域发展" },
              q: <>山区公路为什么常修成“之”字形的盘山公路？</>,
              a: <>山高坡陡，盘山公路沿等高线迂回，拉长了路线，降低了坡度，车辆才能安全爬坡。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "把“能不能爬上去”换成“能拉多少、跑多快”",
              q: <>两站高差 600 m、直线距离 20 km。线路改为迂回的 40 km 后，坡度从多少降到多少？</>,
              a: <>600 ÷ 20 = 30‰，600 ÷ 40 = 15‰，坡度减半。按本专题模型，一台机车能拉的重量从约 1900 t 增加到约 3600 t。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "放进铁路改造的真实决策：取消补机、提高牵引重量，同时要付出工程代价",
              q: <>见下面的完整大题。</>,
              a: <>答“原因”要写成链条：线路延长 → 坡度减小 → 牵引重量增加、不用补机 → 多拉、快跑。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="把直线改弯：坡度、牵引重量和速度" sub="拖动“展线”，看线路变长后坡度怎样降低；再改列车总重，看什么时候需要加补机、平均速度怎样变化。" />
        <div className="mt-6">
          <GkZhanxianSim ref={ref} />
        </div>
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">先在模型里判断</h2>}
          sub="每题都可以点“在模拟里看”。"
          items={[
            {
              q: <>两站高差不变，把线路长度增加到原来的 2 倍，线路平均坡度变为原来的</>,
              options: ["2 倍", "1/2", "1/4", "不变"],
              answer: 1,
              why: <>坡度 = 高差 ÷ 线路长度，高差不变、长度加倍，坡度减半。</>,
              show: () => ref.current?.go({ H: 600, D: 20, k: 2, mass: 3000 }),
            },
            {
              q: <>3000 t 的货运列车在 30‰ 的直线坡道上，按模型需要</>,
              options: ["1 台机车就够", "加挂补机", "降低到 20 km/h 才能爬上去", "无法通行"],
              answer: 1,
              hint: "看“单机最大牵引”和“需要机车”两格。",
              why: <>一台机车在 30‰ 上最多只能拉约 1900 t，3000 t 的列车要在坡底加挂补机，到坡顶再摘下，既占机车又耽误时间。</>,
              show: () => ref.current?.go({ H: 600, D: 20, k: 1, mass: 3000 }),
            },
            {
              q: <>线路从 20 km 延长到 40 km 后，3000 t 列车爬坡的平均速度</>,
              options: ["降低", "提高", "不变", "无法判断"],
              answer: 1,
              hint: "比较两种情况下“平均速度”那一格。",
              why: <>坡度降到 15‰，一台机车就能拉 3000 t，省去补机挂摘的时间，平均速度由约 38 km/h 提高到约 69 km/h。总用时差不多，但跑得更快、拉得更多。</>,
              wrong: { 0: "线路虽然长了，但不用停车挂补机，坡上也跑得更顺。" },
              show: () => ref.current?.go({ H: 600, D: 20, k: 2, mass: 3000 }),
            },
            {
              q: <>山区铁路采用展线，需要付出的主要代价是</>,
              options: ["线路坡度变大", "线路变长，桥隧多，工程投资增加", "列车只能空载", "不能使用电力机车"],
              answer: 1,
              why: <>迂回的线路更长，常要修螺旋隧道、高架桥，工程量和投资增加，占用土地也更多。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考地理全国卷第 4～6 题的考查方向（线路“改直为弯”、多拉快跑）；情境与数据为本站原创"
          score={12}
          stem={
            <>
              我国西南某山区铁路（材料为虚构）原线路沿河谷较直，限制坡度为 25‰，货运列车需要在坡底车站加挂一台补机，到坡顶车站再摘下。电气化改造时，工程师在坡道上修建了两处螺旋展线，把限制坡度降到 13‰，线路延长约 9 km。改造后取消了补机作业，单机牵引的货运列车重量由约 2200 t 提高到约 4000 t。
            </>
          }
          parts={[
            { text: "说明螺旋展线降低坡度的原理；", score: 2 },
            { text: "运用材料数据，分析改造后货运列车“多拉快跑”的原因；", score: 4 },
            { text: "说明在该地修建螺旋展线面临的主要困难；", score: 3 },
            { text: "有人认为“铁路线路越直越好”。结合本例评价这一观点。", score: 3 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>两站高差一定，展线让线路迂回、长度增加，单位距离上升的高度变小，坡度降低。</> },
            { part: 2, pts: 2, text: <>坡度由 25‰ 降到 13‰，列车上坡所需牵引力减小，同一台机车的牵引重量由约 2200 t 增加到约 4000 t，约为原来的 1.8 倍（多拉）。</>, why: "“运用数据”就要把数字写进答案。" },
            { part: 2, pts: 2, text: <>取消补机挂摘作业，减少停车时间；上坡减速少，运行更平稳，平均速度提高（快跑）。</> },
            { part: 3, pts: 3, text: <>山高谷深、地形复杂，需修建螺旋隧道和桥梁，施工难度大、投资高（1 分）；地质条件复杂，易受滑坡、泥石流、落石等威胁（1 分）；生态环境脆弱，施工易破坏植被（1 分）。</> },
            { part: 4, pts: 3, text: <>不全面（1 分）。平原地区直线可缩短距离、节省时间（1 分）；山区高差大时，直线坡度过陡，会限制牵引重量和速度，适当迂回反而能提高运输效率；线路走向要综合考虑地形、运输需求和成本，因地制宜（1 分）。</>, why: "评价类问题：先表态，再分情况说理。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              展线的计算 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某山区铁路两站高差 {p.H} m，直线距离 {p.D} km。设一台电力机车的最大牵引力为 600 kN，列车基本阻力取 2‰（即每千牛重力 2 N），g 取 10 N/kg（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>‰ 就是“每千米升高多少米”。</li>
              <li>牵引力 = 列车重力 ×（基本阻力 + 坡度）。</li>
              <li>坡度越小，同一台机车能拉的越多。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "以为“线路变长就一定变慢”，没看到坡度降低带来的牵引重量增加和补机作业取消。",
            "说原因只写“坡度变小”，没有接着写“牵引重量增加、平均速度提高”这条链。",
            "题目给了数据却不用：要写出 25‰ → 13‰、2200 t → 4000 t 这样的具体变化。",
            "困难只写“地形复杂”，没有展开到桥隧工程、地质灾害、生态保护。",
            "评价观点只表态不说理，或者只说一种情况，没有“因地制宜”的结论。",
            "‰ 和 % 混淆，坡度算差 10 倍。",
          ]}
        />
      </Band>

      <KeepPracticing bank="geo" topic="区域发展" />

      <ChapterMap course={GEO} current="gk-zhanxian" only={["dl-gk"]} title="地理高考大题专题" sub="每个专题：考试怎么考 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
