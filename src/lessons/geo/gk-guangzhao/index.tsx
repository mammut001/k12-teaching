"use client";

import Link from "next/link";
import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { ChoicePractice, rad } from "../_kit";
import { KEY } from "../yundong/sim";
import { GkGuangzhaoSim, type GzHandle } from "./sim";

/** A town at latitude lat (°N) puts a new block north of an h-metre building. */
type Ex = { lat: number; h: number };
const EX: Ex[] = [
  { lat: 36, h: 24 },
  { lat: 32, h: 30 },
  { lat: 45, h: 18 },
  { lat: 28, h: 36 },
];
const E = 23 + 26 / 60; // 23°26′
const Hw = (p: Ex) => 90 - (p.lat + E);
const r2 = (v: number) => Math.round(v * 100) / 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "H",
    label: () => "冬至日正午太阳高度（填小数）",
    unit: "°",
    answer: Hw,
    check: (v, w) => near(v, w, 0, 0.1),
    hints: (p) => ["冬至日太阳直射 23°26′S，即 −23.43°。", <>H = 90° − |当地纬度 − 直射点纬度| = 90° − ({p.lat}° + 23.43°)。</>],
    solution: (p) => (
      <>
        H = 90° − ({p.lat}° + 23°26′) = {r2(Hw(p))}°。
      </>
    ),
    diagnose: (v, p) => (near(v, 90 - (p.lat - E), 0, 0.1) ? "这是夏至日的正午太阳高度。冬至日直射点在南回归线，纬度差要相加。" : near(v, 90 - p.lat, 0, 0.1) ? "这是春分、秋分日的正午太阳高度。" : null),
  },
  {
    key: "d",
    label: (p) => `新楼与 ${p.h} m 高的前排楼的最小间距`,
    unit: "m",
    answer: (p) => p.h / Math.tan(rad(Hw(p))),
    check: (v, w) => near(v, w, 0.01, 0.3),
    hints: (p) => ["冬至日正午影子最长；只要那时不挡光，全年正午都不挡。", <>影长 = 楼高 ÷ tan H = {p.h} ÷ tan {r2(Hw(p))}°。</>],
    solution: (p) => (
      <>
        {p.h} ÷ tan {r2(Hw(p))}° = {p.h} ÷ {Math.tan(rad(Hw(p))).toFixed(3)} ≈ {r2(p.h / Math.tan(rad(Hw(p))))} m。
      </>
    ),
    diagnose: (v, p) => (near(v, p.h * Math.tan(rad(Hw(p))), 0.01, 0.3) ? "影长 = 楼高 ÷ tan H，不是乘。太阳越低，影子越长。" : null),
  },
  {
    key: "tilt",
    label: () => "夏至日正午，太阳能板应与地面成多少度才能被阳光直射",
    unit: "°",
    answer: (p) => p.lat - E,
    check: (v, w) => near(v, w, 0, 0.1),
    hints: (p) => ["集热板与正午太阳光线垂直：倾角 + 正午太阳高度 = 90°。", <>夏至日正午太阳高度 = 90° − ({p.lat}° − 23.43°)。</>],
    solution: (p) => (
      <>
        夏至日 H = 90° − ({p.lat}° − 23°26′) = {r2(90 - (p.lat - E))}°，倾角 = 90° − H = {r2(p.lat - E)}°（等于当地纬度减去直射点纬度）。
      </>
    ),
    diagnose: (v, p) => (near(v, p.lat + E, 0, 0.1) ? "这是冬至日的倾角。夏至太阳高，板要放得更平。" : near(v, 90 - (p.lat - E), 0, 0.1) ? "这是正午太阳高度，倾角是它的余角。" : null),
  },
];

export default function GkGuangzhao() {
  const ref = React.useRef<GzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地理高考专题一：地球运动的计算"
        where={
          <>
            高考大题专题 · 光照与影子（选择题组、综合题小问）
            <br />
            用到：<Link className="underline" href="/geo/yundong">地球的运动</Link> · <Link className="underline" href="/geo/yuzhou">宇宙中的地球</Link>
          </>
        }
        lede="课本上学的是公式：正午太阳高度、昼长、地方时。高考把它们放进生活场景：楼要隔多远、太阳能板怎么调、日出在哪个方向、影子一天怎么转。先把“太阳在天上怎么走”看清楚，公式就不难用了。"
      />

      <Band className="pt-0">
        <BandTitle title="考试怎么考" />
        <Sources
          items={[
            {
              title: "普通高中地理课程标准 · 选择性必修 1",
              what: "要求结合实例，说明地球运动的地理意义。高考常用楼间距、太阳能板、日出方位、影子朝向等生活情境，以选择题组或综合题小问的形式考查。",
            },
          ]}
          note="本专题的所有题目都是本站原创，不对应某一道具体的真题。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/geo/yundong", title: "地球的运动" },
              q: <>北京约在 40°N。冬至日北京的正午太阳高度是多少？</>,
              a: <>冬至日直射 23°26′S，纬度差 63°26′，H = 90° − 63°26′ = 26°34′。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "从“一个角度”变成“一天的过程”：日出方位、影子朝向",
              q: <>夏至日，30°N 某地竖一根标杆。日出时、正午时、日落时，杆影分别朝向哪里？</>,
              a: <>日出东北，影子朝西南；正午太阳在正南，影子朝正北；日落西北，影子朝东南。一天中影子从西南经正北转到东南。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "放进建楼和装太阳能板的情境，加上地方时换算北京时间",
              q: <>见下面的完整大题。</>,
              a: <>解题顺序：先定直射点 → 再算正午太阳高度 → 影长、楼间距、倾角都从它出发。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="太阳在天上怎么走" sub="左边是从头顶往下看的天空，橙线是太阳一天走过的路；右边是正午的剖面。拖动纬度、日期和时间，看日出方位、影子和楼间距怎样变。" />
        <div className="mt-6">
          <GkGuangzhaoSim ref={ref} />
        </div>
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">先在图上判断</h2>}
          sub="每题都可以点“在模拟里看”，把模拟调到题目说的情况。"
          items={[
            {
              q: <>夏至日，30°N 某地的日出方位是</>,
              options: ["东南", "正东", "东北", "正北"],
              answer: 2,
              hint: "太阳直射北半球时，除极昼、极夜地区，全球都是“东北升、西北落”。",
              why: <>直射点在北半球，太阳从东北方升起、西北方落下。</>,
              wrong: { 0: "日出东南是太阳直射南半球的时候（秋分到次年春分）。", 1: "只有春分、秋分日全球日出正东。" },
              show: () => ref.current?.go({ lat: 30, n: KEY.summer, t: 6 }),
            },
            {
              q: <>冬至日正午，10°S 某地的旗杆影子朝向</>,
              options: ["正南", "正北", "没有影子", "正东"],
              answer: 1,
              hint: "先看直射点在当地的南边还是北边。",
              why: <>冬至日直射 23°26′S，在 10°S 的南边，正午太阳在正南方，影子朝正北。</>,
              wrong: { 0: "10°S 在南半球，但冬至日直射点在它更南边。影子总是背着太阳。" },
              show: () => ref.current?.go({ lat: -10, n: KEY.winter, t: 12 }),
            },
            {
              q: <>春分日正午，赤道上的旗杆</>,
              options: ["影子朝北", "影子朝南", "几乎没有影子", "影子最长"],
              answer: 2,
              hint: "春分日太阳直射哪里？",
              why: <>春分日太阳直射赤道，正午太阳在头顶，正午太阳高度 90°，影子缩成一个点。</>,
              show: () => ref.current?.go({ lat: 0, n: KEY.spring, t: 12 }),
            },
            {
              q: <>40°N 某地，从冬至到夏至，正午时前排楼的影子会</>,
              options: ["越来越长", "越来越短", "先变短后变长", "长度不变"],
              answer: 1,
              hint: "直射点从南回归线移向北回归线，离 40°N 越来越近。",
              why: <>直射点北移，离当地越来越近，正午太阳高度增大，影子变短。所以楼间距按冬至日计算。</>,
              show: () => ref.current?.go({ lat: 40, n: KEY.summer, t: 12 }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="原创"
          from="本站原创：建楼与太阳能热水器情境"
          score={12}
          stem={
            <>
              某中学位于 36°N、114°E。学校计划在一栋高 24 m 的教学楼北侧新建宿舍楼，要求冬至日正午宿舍楼一层不被遮挡；宿舍楼顶准备安装倾角可调的太阳能热水器。（黄赤交角取 23°26′，tan 30°34′ ≈ 0.59）
            </>
          }
          parts={[
            { text: "计算冬至日该校的正午太阳高度，并求两楼之间的最小距离；", score: 4 },
            { text: "为使正午阳光直射集热板，冬至日和夏至日的倾角分别应调到多少？一年中倾角的调整幅度是多少？", score: 3 },
            { text: "夏至日该校昼长约 14.5 小时。日出时的北京时间约为几点？", score: 3 },
            { text: "说出夏至日一天中教学楼影子朝向的变化。", score: 2 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>冬至日直射 23°26′S，H = 90° − (36° + 23°26′) = 30°34′。</>, why: "纬度在直射点两侧时，纬度差是两者相加。" },
            { part: 1, pts: 2, text: <>最小距离 = 24 ÷ tan 30°34′ ≈ 24 ÷ 0.59 ≈ 40.7 m（约 41 m）。</>, why: "冬至日正午影子一年中最长，只要它不挡光，全年正午都不挡。" },
            { part: 2, pts: 1, text: <>倾角 = 90° − 正午太阳高度。冬至日：90° − 30°34′ = 59°26′。</> },
            { part: 2, pts: 1, text: <>夏至日 H = 90° − (36° − 23°26′) = 77°26′，倾角 = 12°34′。</> },
            { part: 2, pts: 1, text: <>调整幅度 59°26′ − 12°34′ = 46°52′（正好是黄赤交角的 2 倍）。</> },
            { part: 3, pts: 1, text: <>日出地方时 = 12 − 14.5 ÷ 2 = 4:45。</> },
            { part: 3, pts: 2, text: <>北京时间是 120°E 的地方时，比 114°E 早 (120 − 114) × 4 = 24 分钟，日出时北京时间约 5:09。</>, why: "东早西晚：北京在东边，钟点数更大。" },
            { part: 4, pts: 2, text: <>日出时太阳在东北，影子朝西南；正午太阳在正南，影子朝正北；日落时太阳在西北，影子朝东南。影子从西南经正北转向东南（顺时针转动）。</> },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              楼间距与太阳能板 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某城市位于 {p.lat}°N，地面平坦。要在一栋高 {p.h} m 的楼北侧建新楼，冬至日正午新楼一层不能被挡（黄赤交角取 23°26′ ≈ 23.43°）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>角度填小数，如 30.57；不用写度分秒。</li>
              <li>H = 90° − 纬度差；同在一侧相减，分在两侧相加。</li>
              <li>影长 = 物高 ÷ tan H；太阳能板倾角 = 90° − H。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "冬至日计算纬度差时，把当地纬度和直射点纬度相减（应相加，因为两者分在赤道两侧）。",
            "影长用“楼高 × tan H”，算反了。",
            "楼间距按夏至日计算，或者说成“正午太阳高度越大，楼间距越大”。",
            "太阳能板倾角写成正午太阳高度本身，忘了两者互余。",
            "地方时换算北京时间时方向弄反：在 120°E 以西的地方，北京时间比地方时晚，数值要加。",
            "只记住“影子朝北”，忽略了直射点在当地以北时（热带地区夏季、南半球），正午影子朝南。",
          ]}
        />
      </Band>

      <KeepPracticing bank="geo" topic="地球运动" />

      <ChapterMap course={GEO} current="gk-guangzhao" only={["dl-gk"]} title="地理高考大题专题" sub="每个专题：考试怎么考 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
