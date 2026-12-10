"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ChoicePractice } from "../_kit";
import { clock, KEY, latText, lonText, noonAlt, TILT, YundongSim, type YdHandle } from "./sim";

/** A place, a key date, and the Beijing time of sunrise there (from the model, to the minute). */
type Ex = { name: string; lat: number; lon: number; day: "summer" | "winter"; rise: string };
const EX: Ex[] = [
  { name: "北京", lat: 40, lon: 116, day: "summer", rise: "4:51" },
  { name: "乌鲁木齐", lat: 44, lon: 88, day: "winter", rise: "9:47" },
  { name: "海口", lat: 20, lon: 110, day: "summer", rise: "6:04" },
  { name: "南半球某地", lat: -30, lon: 135, day: "winter", rise: "4:02" },
];
const DAY = { summer: "夏至日（6 月 22 日前后）", winter: "冬至日（12 月 22 日前后）" };
const dec = (e: Ex) => (e.day === "summer" ? TILT : -TILT);
const hm = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h + m / 60;
};
const H = (e: Ex) => noonAlt(e.lat, dec(e));
const noonBJ = (e: Ex) => 12 + (120 - e.lon) / 15;
const riseLocal = (e: Ex) => hm(e.rise) - (120 - e.lon) / 15;
const len = (e: Ex) => 2 * (12 - riseLocal(e));

/** "73.44", "73.5" or 73°26′ typed as 7326 → degrees. */
const asDeg = (a: number) => (a > 360 ? Math.floor(a / 100) + (a % 100) / 60 : a);
/** "14.2" or 14:12 typed as 1412 → hours. */
const asHour = (a: number) => (a >= 100 ? Math.floor(a / 100) + (a % 100) / 60 : a);
const dms = (x: number) => {
  const m = Math.round(Math.abs(x) * 60);
  return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}′`;
};
const hrs = (h: number) => {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)} 小时 ${m % 60} 分（约 ${fm(h)} h）`;
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "h",
    label: () => "这一天当地的正午太阳高度（写 73.4 或 73°26′ 都行）",
    unit: "°",
    answer: H,
    check: (a, w) => Math.abs(asDeg(a) - w) <= 0.1,
    hints: (e) => [
      `${DAY[e.day]}太阳直射 ${e.day === "summer" ? "北回归线 23°26′N" : "南回归线 23°26′S"}。`,
      "正午太阳高度 = 90° − 当地与直射点的纬度差。",
      e.lat * dec(e) > 0 ? "两地在同一半球：纬度差 = 两个纬度相减。" : "两地在不同半球：纬度差 = 两个纬度相加。",
    ],
    solution: (e) => `纬度差 = ${fm(Math.abs(e.lat - dec(e)))}°，H = 90° − ${fm(Math.abs(e.lat - dec(e)))}° ≈ ${fm(H(e))}°（${dms(H(e))}）。`,
    diagnose: (a, e) => {
      const x = asDeg(a);
      if (Math.abs(x - (90 - Math.abs(Math.abs(e.lat) + TILT))) < 0.15 && e.lat * dec(e) > 0) return "同一半球，纬度差应该相减，不是相加。";
      if (Math.abs(x - (90 - Math.abs(Math.abs(e.lat) - TILT))) < 0.15 && e.lat * dec(e) < 0) return "不在同一半球，纬度差要相加。";
      if (Math.abs(x - (90 - Math.abs(e.lat))) < 0.15) return "这是二分日（直射赤道）的答案，这一天直射点在回归线上。";
      return null;
    },
  },
  {
    key: "noon",
    label: () => "当地正午（地方时 12:00）时，北京时间是几点（写成 13:20 这样）",
    unit: "",
    answer: noonBJ,
    check: (a, w) => Math.abs(asHour(a) - w) < 0.01,
    hints: (e) => [
      "北京时间就是 120°E 的地方时。",
      "经度每差 1°，地方时差 4 分钟；东边的地方时早（数值大）。",
      `${lonText(e.lon)} 与 120°E 相差 ${Math.abs(120 - e.lon)}°，即 ${Math.abs(120 - e.lon) * 4} 分钟。`,
    ],
    solution: (e) =>
      e.lon < 120
        ? `当地在 120°E 以西 ${120 - e.lon}°，地方时比北京晚 ${(120 - e.lon) * 4} 分钟才到正午，所以北京时间为 ${clock(noonBJ(e))}。`
        : `当地在 120°E 以东 ${e.lon - 120}°，比北京早 ${(e.lon - 120) * 4} 分钟到正午，所以北京时间为 ${clock(noonBJ(e))}。`,
    diagnose: (a, e) => (Math.abs(asHour(a) - (12 - (120 - e.lon) / 15)) < 0.01 ? "方向反了：东早西晚。当地在北京以西时，当地到正午时北京已经过了正午。" : Math.abs(asHour(a) - 12) < 0.01 ? "北京时间不是当地的地方时，要按经度差换算。" : null),
  },
  {
    key: "len",
    label: (e) => `已知这一天当地日出时，北京时间为 ${e.rise}。求当地的昼长（小时，写 14.5 或 14:30 都行）`,
    unit: "h",
    answer: len,
    check: (a, w) => Math.abs(asHour(a) - w) < 0.02,
    hints: (e) => [
      "先把日出的北京时间换成当地地方时。",
      `日出地方时 = ${e.rise} ${e.lon < 120 ? "−" : "+"} ${Math.abs(120 - e.lon) * 4} 分钟 = ${clock(riseLocal(e))}。`,
      "日出到正午、正午到日落一样长：昼长 = 2 ×（12:00 − 日出地方时）。",
    ],
    solution: (e) => `日出地方时 ${clock(riseLocal(e))}，昼长 = 2 ×（12:00 − ${clock(riseLocal(e))}）= ${hrs(len(e))}。`,
    diagnose: (a, e) => {
      const x = asHour(a);
      if (Math.abs(x - 2 * (12 - hm(e.rise))) < 0.02) return "日出时间先要换成当地地方时，再用“12 点对称”。";
      if (Math.abs(x - len(e) / 2) < 0.02) return "这只是日出到正午的半天，还要乘以 2。";
      if (Math.abs(x - (24 - len(e))) < 0.02) return "这是夜长。";
      return null;
    },
  },
];

export default function YundongLesson() {
  const sim = React.useRef<YdHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="地球的运动：昼夜长短与正午太阳高度"
        where={
          <>
            人教版 选择性必修 1 · 第一章 地球的运动
            <br />
            地球的自转和公转 · 地球运动的地理意义
          </>
        }
        lede="这一章是高中地理的计算重点。拖动日期，看太阳直射点在南北回归线之间来回移动；换一个纬度，看昼夜长短和正午太阳高度怎样跟着变；切到“极点上空俯视”，看北京时间、经度和地方时之间是什么关系。"
      />
      <Band className="pt-0">
        <YundongSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "地球的自转",
              body: (
                <>
                  <p>方向自西向东：从北极上空看逆时针，从南极上空看顺时针。</p>
                  <p>周期：以恒星为参照是 23 时 56 分 4 秒（恒星日）；以太阳为参照是 24 小时（太阳日）。</p>
                  <p>角速度除南北极点外约为 15°/h；线速度赤道最大，约 1670 km/h，向两极递减，60° 处约为赤道的一半。</p>
                </>
              ),
            },
            {
              title: "地球的公转和黄赤交角",
              body: (
                <>
                  <p>公转方向也是自西向东，周期 1 年；1 月初近日点（公转较快），7 月初远日点（公转较慢）。</p>
                  <p>赤道面与公转轨道面（黄道面）的夹角是 23°26′。所以太阳直射点在南北回归线之间往返移动。</p>
                  <Fx>春分 → 赤道；夏至 → 23°26′N；秋分 → 赤道；冬至 → 23°26′S</Fx>
                </>
              ),
            },
            {
              title: "自转的地理意义",
              body: (
                <>
                  <p>昼夜交替；同一时刻经度不同，地方时不同：东早西晚。</p>
                  <Fx>经度差 1° → 地方时差 4 分钟；经度差 15° → 1 小时</Fx>
                  <p>全球分 24 个时区，北京时间是东八区的区时（120°E 的地方时）。水平运动物体受地转偏向力：北半球向右偏，南半球向左偏，赤道上不偏。</p>
                </>
              ),
            },
            {
              title: "公转的地理意义",
              body: (
                <>
                  <p>直射点在哪个半球，哪个半球昼长夜短，且纬度越高昼越长；北极圈以北在夏至前后出现极昼。二分日全球昼夜等长。</p>
                  <Fx>正午太阳高度 H = 90° − |当地纬度 − 直射点纬度|</Fx>
                  <p>正午太阳高度从直射点向南北两侧递减。昼长和正午太阳高度一起，形成了四季和五带。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看" sub="先选一个答案，再按“在模拟里看”。" />
        <PredictQuiz
          verifyLabel="在模拟里看"
          items={[
            {
              q: "夏至日，北半球从赤道往北，白昼的长度",
              options: ["越来越长", "越来越短", "处处都是 12 小时", "先变长后变短"],
              answer: 0,
              explain: "直射点在北半球，北半球昼长夜短，纬度越高昼越长；到北极圈及以北出现极昼。冬至日正好相反。",
              verify: () => sim.current?.go({ view: "side", n: KEY.summer, lat: 60 }),
            },
            {
              q: "北京时间 20:00 时，哪条经线上正好是正午？",
              options: ["120°W", "0°（本初子午线）", "60°E", "180°"],
              answer: 1,
              explain: "北京时间是 120°E 的地方时。地方时要回到 12:00，需要往西走 8 小时 × 15° = 120°：120°E − 120° = 0°。",
              verify: () => sim.current?.go({ view: "polar", bjt: 20, lat: 40, lon: 116 }),
            },
            {
              q: "北京（40°N）一年中正午太阳高度最大的一天是",
              options: ["春分", "夏至", "秋分", "冬至"],
              answer: 1,
              explain: "北回归线以北的地方，夏至日直射点离得最近，正午太阳高度最大；冬至日最小。南北回归线之间的地方一年有两次直射，正午太阳高度最大的日子不在夏至。",
              verify: () => sim.current?.go({ view: "year", lat: 40, n: KEY.summer }),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <ChoicePractice
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">判断题练习</h2>}
          sub="选错了会告诉你错在哪，可以再选；也可以先看提示。"
          items={[
            {
              q: "5 月 1 日，太阳直射点位于",
              options: ["北半球，并向北移动", "北半球，并向南移动", "南半球，并向北移动", "南半球，并向南移动"],
              answer: 0,
              hint: "春分（3 月 21 日前后）在赤道，夏至（6 月 22 日前后）到北回归线。",
              why: "春分到夏至之间，直射点从赤道向北回归线移动，所以位于北半球、向北移。",
              wrong: { 1: "直射点向南移是在夏至到冬至之间。" },
              show: () => sim.current?.go({ view: "side", n: 121, lat: 40 }),
            },
            {
              q: "关于地球自转的速度，说法正确的是",
              options: ["各地的角速度都相等", "线速度由赤道向两极递减", "北京的线速度比广州大", "角速度赤道最大"],
              answer: 1,
              why: "线速度与所在纬线圈的半径成正比，赤道最大，向两极递减，极点为 0。角速度除南北极点（为 0）外处处约 15°/h。",
              wrong: { 0: "南北极点的角速度和线速度都是 0，所以不是“各地”都相等。", 2: "北京纬度更高，纬线圈更小，线速度比广州小。", 3: "除极点外角速度处处相等。" },
            },
            {
              q: "北半球一条自西向东流的河，哪一岸受冲刷更严重？",
              options: ["北岸", "南岸", "两岸一样", "无法判断"],
              answer: 1,
              hint: "北半球水平运动的物体向哪边偏？面向下游，那一边是哪岸？",
              why: "北半球向右偏。面朝东（下游）站，右手边是南岸，所以南岸冲刷严重，北岸容易堆积。",
              wrong: { 0: "北半球是向右偏。面向东时，北在左手边。" },
            },
            {
              q: "如果黄赤交角变大，下列变化正确的是",
              options: ["热带范围变大", "温带范围变大", "寒带范围变小", "回归线纬度变小"],
              answer: 0,
              why: "回归线的纬度等于黄赤交角，极圈的纬度等于 90° 减去黄赤交角。交角变大，回归线向高纬移、极圈向低纬移，热带和寒带变大，温带变小。",
              wrong: { 1: "回归线和极圈都向温带“挤”，温带反而变小。", 2: "极圈纬度 = 90° − 黄赤交角，交角变大极圈纬度变小，寒带变大。" },
            },
            {
              q: "北京时间 10 月 1 日 8:00，纽约（西五区）的区时是",
              options: ["9 月 30 日 19:00", "10 月 1 日 21:00", "9 月 30 日 21:00", "10 月 1 日 19:00"],
              answer: 0,
              hint: "东八区和西五区相差几个时区？纽约在东边还是西边？",
              why: "两地相差 8 + 5 = 13 个时区。纽约在西边，时间要减：8:00 − 13 小时 = 前一天 19:00。",
              wrong: { 1: "东加西减：纽约在西边，要减去 13 小时，不是加。", 3: "减去 13 小时会跨过 0 点，日期要退一天。" },
            },
            {
              q: "我国北方设计住宅楼的南北间距时，要保证哪一天正午前排楼不挡住后排楼的阳光？",
              options: ["春分日", "夏至日", "秋分日", "冬至日"],
              answer: 3,
              why: "冬至日北方正午太阳高度最小，楼影最长。只要冬至日不挡光，其他日子都不会挡。",
              wrong: { 1: "夏至日正午太阳高度最大，影子最短，按它设计冬天会被挡光。" },
              show: () => sim.current?.go({ view: "year", lat: 40, n: KEY.winter }),
            },
            {
              q: "下列地点中，夏至日白昼最长的是",
              options: ["广州（23°N）", "上海（31°N）", "北京（40°N）", "哈尔滨（46°N）"],
              answer: 3,
              why: "夏至日北半球纬度越高昼越长，哈尔滨纬度最高。",
              wrong: { 0: "广州在北回归线附近，正午太阳高度最大，但白昼不是最长。昼长看纬度高低，不看离直射点远近。" },
              show: () => sim.current?.go({ view: "side", n: KEY.summer, lat: 46 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：正午太阳高度、地方时和昼长</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}（{latText(e.lat)}，{lonText(e.lon)}），{DAY[e.day]}。黄赤交角取 23°26′，不计大气折射。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>角度可以写小数，也可以写成“73°26′”；时间可以写“13:20”，也可以写小时的小数。</li>
              <li>北京时间 = 120°E 的地方时。经度每差 1°，地方时差 4 分钟。</li>
              <li>全部做完后，可以在俯视图里看日出那一刻，当地正好位于晨线上。</li>
            </ul>
          }
          completeLabel="在模拟里看这一天的日出"
          onComplete={(e) => sim.current?.go({ view: "polar", n: KEY[e.day], lat: e.lat, lon: e.lon, bjt: hm(e.rise) })}
        />
      </Band>

      <ChapterMap course={GEO} current="yundong" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
