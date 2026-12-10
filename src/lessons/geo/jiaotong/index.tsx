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
import { JiaotongSim, type JtHandle } from "./sim";

/** Cost per t: road a1 + b1·d, rail a2 + b2·d, water a3 + b3·d; ship Q t over d km. */
type Ex = { a1: number; b1: number; a2: number; b2: number; a3: number; b3: number; Q: number; d: number };
const EX: Ex[] = [
  { a1: 15, b1: 0.4, a2: 40, b2: 0.15, a3: 80, b3: 0.05, Q: 1000, d: 250 },
  { a1: 20, b1: 0.5, a2: 50, b2: 0.2, a3: 100, b3: 0.06, Q: 500, d: 600 },
  { a1: 10, b1: 0.45, a2: 45, b2: 0.12, a3: 90, b3: 0.04, Q: 200, d: 80 },
  { a1: 12, b1: 0.36, a2: 36, b2: 0.12, a3: 72, b3: 0.05, Q: 800, d: 300 },
];
const d12 = (e: Ex) => (e.a2 - e.a1) / (e.b1 - e.b2);
const d23 = (e: Ex) => (e.a3 - e.a2) / (e.b2 - e.b3);
const per = (e: Ex) => Math.min(e.a1 + e.b1 * e.d, e.a2 + e.b2 * e.d, e.a3 + e.b3 * e.d);
const bestName = (e: Ex) => {
  const v = [e.a1 + e.b1 * e.d, e.a2 + e.b2 * e.d, e.a3 + e.b3 * e.d];
  return ["公路", "铁路", "水运"][v.indexOf(Math.min(...v))];
};

const PARTS: PracticePart<Ex>[] = [
  {
    key: "x",
    label: () => "运输距离为多少 km 时，公路和铁路的运费相等",
    unit: "km",
    answer: d12,
    hints: (e) => [`${e.a1} + ${e.b1}d = ${e.a2} + ${e.b2}d。`, "把含 d 的项移到一边。"],
    solution: (e) => `d = (${e.a2} − ${e.a1}) ÷ (${e.b1} − ${e.b2}) ≈ ${fm(d12(e))} km。比它近用公路省，比它远用铁路省。`,
  },
  {
    key: "y",
    label: () => "运输距离为多少 km 时，铁路和水运的运费相等",
    unit: "km",
    answer: d23,
    hints: (e) => [`${e.a2} + ${e.b2}d = ${e.a3} + ${e.b3}d。`],
    solution: (e) => `d = (${e.a3} − ${e.a2}) ÷ (${e.b2} − ${e.b3}) ≈ ${fm(d23(e))} km。`,
  },
  {
    key: "c",
    label: (e) => `用最省钱的方式把 ${e.Q} t 货物运 ${e.d} km，总运费是多少元`,
    unit: "元",
    answer: (e) => per(e) * e.Q,
    hints: (e) => [`分别算三种方式每吨的运费，距离 ${e.d} km。`, "选最便宜的那种，再乘以吨数。"],
    solution: (e) => `${bestName(e)}最省，每吨 ${fm(per(e))} 元，共 ${fm(per(e))} × ${e.Q} = ${fm(per(e) * e.Q)} 元。`,
    diagnose: (x, e) => (near(x, per(e)) ? "这是每吨的运费，还要乘以吨数。" : null),
  },
];

export default function JiaotongLesson() {
  const sim = React.useRef<JtHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="交通运输布局与区域发展：怎么运、运到哪、城镇怎么变"
        where={
          <>
            人教版 必修第二册 · 第四章 交通运输布局与区域发展
            <br />
            区域发展对交通运输布局的影响 · 交通运输布局对区域发展的影响
          </>
        }
        lede="同样一吨货，运 50 km 和运 500 km，最省钱的方式可能完全不同。拖动距离，看公路、铁路、水运的运费线在哪里交叉；再看从河运时代到铁路时代、高铁时代，城镇怎样随交通线兴起和衰落。"
      />
      <Band className="pt-0">
        <JiaotongSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "现代交通运输方式",
              body: (
                <>
                  <p>公路：机动灵活、门到门，运量小、运费较高，适合短途。铁路：运量大、速度较快、运费较低、受天气影响小，适合中长途大宗货物。</p>
                  <p>水运：运量最大、运费最低，速度慢、受自然条件限制。航空：速度最快，运费最高，运量小。管道：连续、损耗小，适合液体和气体。</p>
                </>
              ),
            },
            {
              title: "选择运输方式",
              body: (
                <>
                  <p>考虑货物的性质（鲜活易腐、贵重、大宗）、数量、运输距离、时间要求、运费和起止点的交通条件。</p>
                  <Fx>运费 = 固定费用（装卸等）+ 每 km 运价 × 距离</Fx>
                </>
              ),
            },
            {
              title: "区域发展对交通布局的影响",
              body: (
                <>
                  <p>经济发展水平高的地区，交通网密度大、运输方式多；经济发展的需要推动新线路的建设（如为开发资源修建铁路）。</p>
                  <p>交通线路的布局还受地形、地质、气候、河流等自然条件和技术条件制约。</p>
                </>
              ),
            },
            {
              title: "交通布局对区域发展的影响",
              body: (
                <>
                  <p>交通线的建设会改变聚落的空间形态和城镇的兴衰：交通沿线、交通枢纽城镇发展快，交通地位下降的城镇可能衰落。</p>
                  <p>交通改善缩短时空距离，促进人口、产业集聚和区域之间的联系，也会影响商业网点的布局。</p>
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
              q: "把 1000 t 煤运到 600 km 外的港口城市，沿途有通航河道，运费最低的是",
              options: ["公路", "铁路", "水运", "航空"],
              answer: 2,
              explain: "远距离、大宗、不急用的货物，水运每 km 运价最低，距离越远优势越明显。",
              verify: () => sim.current?.go({ view: "cost", d: 600 }),
            },
            {
              q: "50 km 以内的短途运输，通常最省钱、最方便的是",
              options: ["公路", "铁路", "水运", "管道"],
              answer: 0,
              explain: "铁路和水运的装卸、编组等固定费用高，短途时摊不开；公路固定费用低，还能门到门。",
              verify: () => sim.current?.go({ view: "cost", d: 50 }),
            },
            {
              q: "一条新铁路建成，不通铁路的老河港城市最可能",
              options: ["更加繁荣", "地位下降", "不受影响", "变成铁路枢纽"],
              answer: 1,
              explain: "客货运输转向更快、更稳定的铁路，河港的交通地位下降，城市发展可能放缓甚至衰落。",
              verify: () => sim.current?.go({ view: "town", era: "rail" }),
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
              q: "把云南的鲜切花运到北京，最合适的运输方式是",
              options: ["航空", "水运", "铁路货运", "管道"],
              answer: 0,
              why: "鲜花易损耗，时效要求高，价值也较高，适合航空运输。",
            },
            {
              q: "西气东输工程把新疆的天然气输送到东部，采用的运输方式是",
              options: ["管道", "铁路", "公路", "水运"],
              answer: 0,
              why: "管道运输连续性强、运量大、损耗小，适合长距离输送天然气和石油。",
            },
            {
              q: "青藏铁路修建中遇到的主要自然障碍是",
              options: ["多年冻土、高寒缺氧、生态脆弱", "河流太多", "台风频繁", "沙漠广布"],
              answer: 0,
              why: "青藏高原海拔高、气候寒冷、空气稀薄，有大片多年冻土，生态环境脆弱，施工难度大。",
            },
            {
              q: "交通干线建成后，沿线聚落的空间形态往往",
              options: ["沿交通线延伸", "向远离交通线的方向扩展", "保持不变", "全部消失"],
              answer: 0,
              why: "交通线附近通达度高，新的住宅、商店、工厂沿线布局，聚落沿交通线延伸，呈条带状发展。",
              show: () => sim.current?.go({ view: "town", era: "hsr" }),
            },
            {
              q: "大城市的大型商业中心，越来越多地布局在",
              options: ["地铁站、交通枢纽附近", "远离道路的地方", "工业区内", "河流上游"],
              answer: 0,
              why: "商业网点追求最佳通达度，地铁站和交通枢纽人流量大，商业容易集聚。",
            },
            {
              q: "下列货物中，最适合用铁路长途运输的是",
              options: ["大量的煤炭", "一封急件", "鲜活海鲜（2 小时内送达）", "天然气"],
              answer: 0,
              why: "煤炭是大宗货物，运量大、不急，铁路运费低、运量大，适合中长途运输。我国“北煤南运”“西煤东运”主要靠铁路。",
              show: () => sim.current?.go({ view: "cost", d: 300 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：运费线在哪里交叉</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某地运输每吨货物的运费（元）：公路 {e.a1} + {e.b1}d，铁路 {e.a2} + {e.b2}d，水运 {e.a3} + {e.b3}d，d 为距离（km）。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>固定费用小、每 km 运价高的方式，在短途占优；反过来的在长途占优。</li>
              <li>真实选择还要看时间、货物性质和有没有航道、铁路。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="jiaotong" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
