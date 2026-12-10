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
import { QuyuSim, type QyHandle } from "./sim";

/** Value added of the three sectors (亿元). */
type Ex = { name: string; a1: number; a2: number; a3: number };
const EX: Ex[] = [
  { name: "某县", a1: 120, a2: 260, a3: 220 },
  { name: "某市", a1: 80, a2: 420, a3: 500 },
  { name: "某自治州", a1: 300, a2: 250, a3: 150 },
  { name: "某省", a1: 400, a2: 1800, a3: 1800 },
];
const tot = (e: Ex) => e.a1 + e.a2 + e.a3;
const pct = (x: number, t: number) => (x / t) * 100;
const pctCheck = (a: number, w: number) => near(a, w, 0.01, 0.15) || near(a * 100, w, 0.01, 0.15);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "p2",
    label: () => "第二产业占地区生产总值的百分比",
    unit: "%",
    answer: (e) => pct(e.a2, tot(e)),
    check: pctCheck,
    hints: (e) => [`地区生产总值 = ${e.a1} + ${e.a2} + ${e.a3} = ${tot(e)} 亿元。`, "比重 = 第二产业增加值 ÷ 生产总值 × 100%。"],
    solution: (e) => `${e.a2} ÷ ${tot(e)} × 100% ≈ ${fm(pct(e.a2, tot(e)))}%。`,
  },
  {
    key: "p3",
    label: () => "第三产业占地区生产总值的百分比",
    unit: "%",
    answer: (e) => pct(e.a3, tot(e)),
    check: pctCheck,
    hints: () => ["方法同上。"],
    solution: (e) => `${e.a3} ÷ ${tot(e)} × 100% ≈ ${fm(pct(e.a3, tot(e)))}%。`,
  },
  {
    key: "p3b",
    label: () => "若几年后第三产业增加值翻一番，其他产业不变，第三产业的比重变为百分之几",
    unit: "%",
    answer: (e) => pct(2 * e.a3, tot(e) + e.a3),
    check: pctCheck,
    hints: (e) => ["分子和分母都要变：第三产业变成原来的 2 倍，生产总值也随之增加。", `新的生产总值 = ${tot(e)} + ${e.a3}。`],
    solution: (e) => `${2 * e.a3} ÷ ${tot(e) + e.a3} × 100% ≈ ${fm(pct(2 * e.a3, tot(e) + e.a3))}%。`,
    diagnose: (x, e) => (near(x, pct(2 * e.a3, tot(e)), 0.01, 0.15) ? "生产总值也增加了，分母要换成新的总值。" : null),
  },
];

export default function QuyuLesson() {
  const sim = React.useRef<QyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="区域与区域发展：产业结构怎样随发展而变"
        where={
          <>
            人教版 选择性必修 2 · 第一章 区域与区域发展
            <br />
            多种多样的区域 · 区域发展的自然环境基础 · 区域发展阶段
          </>
        }
        lede="一个区域从以农业为主，到工业化，再到以服务业为主，三次产业的比重会有规律地变化。拖动发展进程，看产业结构的演变；再在三角坐标图上找到一个区域所处的位置，判断它处在哪个发展阶段。"
      />
      <Band className="pt-0">
        <QuyuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "区域的含义和特征",
              body: (
                <>
                  <p>区域是根据一定的指标划分出来的地球表面的空间单元。特征：有一定的范围和边界（有的明确，有的是过渡带）；内部特定指标相对一致，具有整体性；不同区域之间存在差异性；区域之间相互联系。</p>
                  <p>划分区域的指标可以是单一的（如年降水量），也可以是综合的。</p>
                </>
              ),
            },
            {
              title: "区域发展的自然环境基础",
              body: (
                <>
                  <p>自然环境为区域发展提供条件：地形、气候、水源影响农业和人口分布；矿产资源影响工业结构。</p>
                  <p>不同区域要因地制宜：如东北平原发展商品粮基地，河西走廊依靠高山冰雪融水发展绿洲农业。</p>
                </>
              ),
            },
            {
              title: "区域发展阶段",
              body: (
                <>
                  <p>初期阶段：以农业为主。成长阶段：工业化快速推进。转型阶段：传统产业衰退，需要调整结构。再生阶段：以服务业和高新技术产业为主。</p>
                  <Fx>产业比重 = 该产业增加值 ÷ 地区生产总值 × 100%</Fx>
                </>
              ),
            },
            {
              title: "不同阶段面临的问题",
              body: (
                <>
                  <p>初期：资金、技术缺乏，基础设施落后。成长：资源消耗大，环境问题突出。转型：传统产业衰退、失业增加，需要培育新产业。</p>
                  <p>判断发展阶段，要综合看产业结构、城镇化水平和人均生产总值。</p>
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
              q: "区域工业化快速推进的阶段，比重上升最快、占主导的是",
              options: ["第一产业", "第二产业", "第三产业", "三者同时上升"],
              answer: 1,
              explain: "成长阶段工业化加快，第二产业比重迅速上升并占主导；第一产业比重持续下降。",
              verify: () => sim.current?.go({ mode: "area", s: 0.5 }),
            },
            {
              q: "进入再生阶段（后工业化）的区域，产业结构最可能是",
              options: ["第一产业占一半以上", "第二产业比重最高", "第三产业比重最高", "三次产业各占三分之一"],
              answer: 2,
              explain: "服务业和高新技术产业成为主导，第三产业比重最高，第一产业比重很低。",
              verify: () => sim.current?.go({ mode: "tri", s: 0.95 }),
            },
            {
              q: "一个区域第一产业占 60%，它最可能处于",
              options: ["初期阶段", "成长阶段", "转型阶段", "再生阶段"],
              answer: 0,
              explain: "以农业为主、工业基础薄弱，是区域发展的初期阶段。",
              verify: () => sim.current?.go({ mode: "tri", s: 0.1 }),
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
              q: "按年降水量 400 mm 等降水量线划分出的湿润区与干旱区之间，界线往往是",
              options: ["一个过渡带", "一条清晰的线", "国界", "河流"],
              answer: 0,
              why: "自然区域之间常有过渡带，边界不是一条明确的线；行政区的边界才是明确的。",
            },
            {
              q: "处于成长阶段的区域，最突出的问题往往是",
              options: ["资源消耗大、环境污染加剧", "工业基础薄弱", "服务业比重过高", "人口迅速减少"],
              answer: 0,
              why: "工业化快速推进，资源能源消耗增加，污染物排放增多，环境问题突出。",
              show: () => sim.current?.go({ mode: "area", s: 0.5 }),
            },
            {
              q: "以煤炭、钢铁为主的老工业区进入转型阶段，合理的发展方向是",
              options: ["发展高新技术产业和服务业，治理环境", "继续扩大煤炭开采", "全部关闭工厂", "退回以农业为主"],
              answer: 0,
              why: "转型阶段要调整产业结构：改造传统产业，发展新兴产业和服务业，改善环境，培养人才。",
              show: () => sim.current?.go({ mode: "area", s: 0.72 }),
            },
            {
              q: "河西走廊能发展绿洲农业，主要依靠",
              options: ["祁连山冰雪融水", "大量降水", "地下热水", "海水淡化"],
              answer: 0,
              why: "河西走廊深居内陆、降水稀少，但光热充足，祁连山的冰雪融水为绿洲提供了灌溉水源。",
            },
            {
              q: "区域发展的初期阶段，最主要的制约因素是",
              options: ["资金、技术缺乏，基础设施落后", "服务业过度发达", "环境污染严重", "劳动力不足"],
              answer: 0,
              why: "初期以农业为主，积累少，缺乏资金和技术，交通等基础设施落后。",
            },
            {
              q: "判断一个区域的发展阶段，最常用的指标组合是",
              options: ["产业结构、城镇化水平、人均生产总值", "人口数量和面积", "气候和地形", "河流长度"],
              answer: 0,
              why: "产业结构、城镇化水平和人均经济水平能综合反映一个区域的发展阶段。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：产业结构</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}某年第一、二、三产业增加值分别为 {e.a1}、{e.a2}、{e.a3} 亿元。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>百分数填数字即可，如 43.3。</li>
              <li>第三产业比重超过第二产业，常被看作向服务经济转型的信号。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="quyu" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
