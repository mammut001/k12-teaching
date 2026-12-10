"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { GEO } from "@/lib/curriculum";
import { fm } from "@/lib/utils";

import { ChoicePractice } from "../_kit";
import { VS, ZaihaiSim, type ZhHandle } from "./sim";

/** Earthquake early warning: a city D km from the epicentre; the warning goes out t0 s after the quake. */
type Ex = { name: string; D: number; t0: number };
const EX: Ex[] = [
  { name: "城市甲", D: 100, t0: 10 },
  { name: "城市乙", D: 150, t0: 6 },
  { name: "城市丙", D: 60, t0: 8 },
  { name: "城市丁", D: 300, t0: 12 },
];
const tS = (e: Ex) => e.D / VS;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "ts",
    label: () => "横波到达这座城市需要多少秒",
    unit: "s",
    answer: tS,
    hints: () => ["时间 = 距离 ÷ 速度。", `横波速度取 ${VS} km/s。`],
    solution: (e) => `${e.D} ÷ ${VS} ≈ ${fm(tS(e))} s。`,
    diagnose: (x, e) => (near(x, e.D / 6) ? "这是纵波的到达时间。破坏性强的是横波。" : null),
  },
  {
    key: "w",
    label: () => "这座城市能提前多少秒收到预警",
    unit: "s",
    answer: (e) => tS(e) - e.t0,
    hints: (e) => ["预警信息靠电磁波传播，几乎瞬间到达。", `预警在地震发生后 ${e.t0} s 发出，横波在 ${fm(tS(e))} s 到达。`],
    solution: (e) => `${fm(tS(e))} − ${e.t0} ≈ ${fm(tS(e) - e.t0)} s。`,
    diagnose: (x, e) => (near(x, tS(e) - e.D / 6) ? "这是纵波和横波的时间差。预警还要扣除台站分析、发布所用的时间。" : null),
  },
  {
    key: "b",
    label: () => "预警盲区的半径（离震中多近就来不及预警）",
    unit: "km",
    answer: (e) => VS * e.t0,
    hints: (e) => ["盲区边界上：横波到达的时刻恰好等于预警发出的时刻。", `距离 ÷ ${VS} = ${e.t0}。`],
    solution: (e) => `${VS} × ${e.t0} = ${fm(VS * e.t0)} km。`,
    diagnose: (x, e) => (near(x, 6 * e.t0) ? "要用横波速度，盲区是横波比预警先到的范围。" : null),
  },
];

export default function ZaihaiLesson() {
  const sim = React.useRef<ZhHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="自然灾害：台风、地震与滑坡泥石流"
        where={
          <>
            人教版 必修第一册 · 第六章 自然灾害
            <br />
            气象灾害 · 地质灾害 · 防灾减灾 · 地理信息技术在防灾减灾中的应用
          </>
        }
        lede="一场台风经过时，站在路径的左边和右边，风向的变化正好相反；一次地震发生后，远处的城市能抢在横波之前收到几十秒的预警；暴雨中的山坡，坡度、植被和松散物质决定了它会不会滑下来。用三个模拟把灾害的“来龙去脉”看清楚。"
      />
      <Band className="pt-0">
        <ZaihaiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "气象灾害",
              body: (
                <>
                  <p>我国主要的气象灾害有洪涝、干旱、台风、寒潮等。东部季风区降水年际、季节变化大，旱涝灾害频繁。</p>
                  <p>台风是形成于热带海洋上的强烈气旋，北半球逆时针旋转，带来狂风、暴雨和风暴潮。寒潮带来大风降温、霜冻、暴雪。</p>
                </>
              ),
            },
            {
              title: "地质灾害",
              body: (
                <>
                  <p>地震：地壳快速释放能量引起的震动。我国位于环太平洋地震带和地中海—喜马拉雅地震带之间，地震多。</p>
                  <p>滑坡：斜坡上的岩土体在重力作用下整体下滑。泥石流：含有大量泥沙、石块的特殊洪流，常在暴雨后的山区沟谷中发生。</p>
                </>
              ),
            },
            {
              title: "防灾减灾",
              body: (
                <>
                  <p>灾前：监测、预报预警、修建防灾工程、提高建筑抗震等级、开展防灾演练。</p>
                  <p>灾中：及时转移避险，地震时“伏地、遮挡、手抓牢”；遇到泥石流向沟谷两侧的山坡上跑，不要顺沟跑。灾后：救援、防疫、恢复重建。</p>
                </>
              ),
            },
            {
              title: "地理信息技术的应用",
              body: (
                <>
                  <p>遥感（RS）：大范围获取灾情信息，如监测洪水淹没范围、台风云图。</p>
                  <p>全球卫星导航系统（GNSS）：精确定位，如监测滑坡体位移、救援定位。地理信息系统（GIS）：分析评估，如灾情评估、制定救灾路线。</p>
                  <Fx>预警时间 = 横波到达时间 − 预警发出时间</Fx>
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
              q: "台风向西北移动，从一个位于路径右侧的城市经过。这个城市的风向会怎样变化？",
              options: ["东北风 → 东风 → 东南风 → 南风", "北风 → 西北风 → 西风 → 西南风", "一直是东风", "一直是西风"],
              answer: 0,
              explain: "北半球台风逆时针旋转。路径右侧的城市，风向依次顺时针转变（东北 → 东 → 东南 → 南）；左侧城市则逆时针转变。",
              verify: () => sim.current?.go({ mode: "typhoon", side: "R", t: 0.5 }),
            },
            {
              q: "离震中只有 20 km 的小镇，地震预警系统能提前通知它吗？（预警在震后 10 s 发出）",
              options: ["能，提前十几秒", "很可能来不及，它在盲区里", "能，比纵波还早", "预警只对震中有效"],
              answer: 1,
              explain: "横波约 6 s 就到了，而预警 10 s 才发出。离震中越近，预警时间越短，太近就成了盲区。",
              verify: () => sim.current?.go({ mode: "quake", dist: 20, t0: 10 }),
            },
            {
              q: "同样一场暴雨，哪种山坡最容易发生泥石流？",
              options: ["坡缓、植被好", "坡陡、植被好", "坡陡、植被差、有大量松散碎石", "平地"],
              answer: 2,
              explain: "陡坡提供动力，松散碎石提供物质，暴雨提供水源，三个条件同时具备，泥石流最容易发生。",
              verify: () => sim.current?.go({ mode: "slide", slope: 38, rain: 120, veg: false, loose: true }),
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
              q: "台风眼经过某地时，当地的天气是",
              options: ["风平浪静、天气晴好", "狂风暴雨最强", "下冰雹", "气温骤降"],
              answer: 0,
              why: "台风眼中盛行下沉气流，风小、少云。眼区过去之后，另一侧的眼壁到来，风向突变、狂风暴雨再起，所以不能离开避险场所。",
              wrong: { 1: "狂风暴雨最强的是环绕台风眼的眼壁区。" },
              show: () => sim.current?.go({ mode: "typhoon", side: "R", t: 0.5 }),
            },
            {
              q: "遇到泥石流时，正确的逃生方向是",
              options: ["向沟谷两侧的山坡上跑", "顺着沟谷向下游跑", "躲在沟谷里的大树下", "回屋里收拾东西"],
              answer: 0,
              why: "泥石流沿沟谷流动，速度快。向垂直于沟谷的两侧高处跑，才能尽快离开它的路径。",
              wrong: { 1: "泥石流比人跑得快，顺沟跑会被追上。" },
            },
            {
              q: "地震发生时，在室内的正确做法是",
              options: ["伏地、遮挡、手抓牢，躲在坚固的桌子旁", "立即乘电梯下楼", "跳窗逃生", "站在窗边观察"],
              answer: 0,
              why: "主震通常只有几十秒。就近躲在坚固家具旁、护住头颈，震后再有序撤离。地震时不能乘电梯，高楼跳窗非常危险。",
            },
            {
              q: "监测某滑坡体每天移动了几毫米，主要用到",
              options: ["全球卫星导航系统（GNSS）", "遥感（RS）", "地理信息系统（GIS）", "天气雷达"],
              answer: 0,
              why: "在滑坡体上布设 GNSS 监测点，可以精确测出位置的微小变化，提前发现险情。",
              wrong: { 1: "遥感适合大范围观察，比如洪水淹没的范围。", 2: "GIS 用来分析、评估和制图。" },
            },
            {
              q: "快速了解一场洪水的淹没范围，最适合用",
              options: ["遥感（RS）", "全球卫星导航系统（GNSS）", "人工逐村调查", "地震仪"],
              answer: 0,
              why: "卫星或飞机遥感可以在短时间内获取大范围影像，对比洪水前后的影像就能确定淹没范围。",
            },
            {
              q: "我国东部季风区旱涝灾害多发，根本原因是",
              options: ["夏季风的强弱和进退时间年际变化大", "地震多", "台风只影响西部", "冬季风太弱"],
              answer: 0,
              why: "雨带随夏季风推移。夏季风强、来得早或者退得晚，雨带位置就会异常，某些地区多雨成涝，另一些地区少雨成旱。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：地震预警能抢出多少秒</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：一次地震的震中距{e.name} {e.D} km。地震预警系统在地震发生后 {e.t0} s 向各地发出预警。横波速度取 {VS} km/s，预警信息的传播时间忽略不计。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>几秒到几十秒的预警，足够让学生躲到桌下、让高铁减速、让燃气阀门自动关闭。</li>
              <li>预警发出得越快，盲区越小。</li>
            </ul>
          }
          onComplete={(e) => sim.current?.go({ mode: "quake", dist: e.D, t0: e.t0 })}
          completeLabel="在模拟里看这次地震"
        />
      </Band>

      <ChapterMap course={GEO} current="zaihai" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
