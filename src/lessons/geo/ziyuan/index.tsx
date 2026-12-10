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
import { ZiyuanSim, type ZyHandle } from "./sim";

/** Grassland A (万 ha), grass yield y (kg/ha), usable share u (%), one sheep eats c kg a year, N 万 sheep now. */
type Ex = { name: string; A: number; y: number; u: number; c: number; N: number };
const EX: Ex[] = [
  { name: "某草原旗", A: 100, y: 1500, u: 50, c: 700, N: 150 },
  { name: "某牧区县", A: 40, y: 2000, u: 60, c: 800, N: 72 },
  { name: "某荒漠草原", A: 250, y: 900, u: 40, c: 600, N: 195 },
  { name: "某高寒草甸", A: 60, y: 1200, u: 55, c: 660, N: 81 },
];
const grass = (e: Ex) => (e.A * 1e4 * e.y * (e.u / 100)) / 1e7; // 万 t
const cap = (e: Ex) => (e.A * 1e4 * e.y * (e.u / 100)) / e.c / 1e4; // 万只
const over = (e: Ex) => (e.N / cap(e) - 1) * 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "g",
    label: () => "每年可供放牧利用的草量",
    unit: "万 t",
    answer: grass,
    hints: (e) => [`总产草量 = ${e.A} 万公顷 × ${e.y} kg/公顷。`, `只能利用其中的 ${e.u}%，其余要留给草场恢复。`, "1 万 t = 10⁷ kg。"],
    solution: (e) => `${e.A}×10⁴ × ${e.y} × ${e.u / 100} = ${fm(grass(e) * 1e7)} kg，即 ${fm(grass(e))} 万 t。`,
    diagnose: (x, e) => (near(x, grass(e) / (e.u / 100)) ? "这是全部产草量，还要乘以可利用的比例。" : null),
  },
  {
    key: "k",
    label: () => "合理载畜量",
    unit: "万只羊",
    answer: cap,
    hints: (e) => [`每只羊一年吃 ${e.c} kg 草。`, "载畜量 = 可利用草量 ÷ 每只羊的需草量。"],
    solution: (e) => `${fm(grass(e) * 1e7)} ÷ ${e.c} ≈ ${fm(cap(e) * 1e4)} 只，即约 ${fm(cap(e))} 万只。`,
  },
  {
    key: "o",
    label: (e) => `现在实际放养 ${e.N} 万只羊，超载百分之几`,
    unit: "%",
    answer: over,
    check: (a, w) => near(a, w, 0.02, 0.3) || near(a * 100, w, 0.02, 0.3),
    hints: () => ["超载率 = （实际 − 合理）÷ 合理 × 100%。"],
    solution: (e) => `(${e.N} − ${fm(cap(e))}) ÷ ${fm(cap(e))} × 100% ≈ ${fm(over(e))}%。`,
    diagnose: (x, e) => (near(x, (1 - cap(e) / e.N) * 100, 0.02, 0.3) ? "分母应该是合理载畜量，不是实际头数。" : null),
  },
];

export default function ZiyuanLesson() {
  const sim = React.useRef<ZyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="资源、环境与区域发展：资源型城市转型与生态脆弱区治理"
        where={
          <>
            人教版 选择性必修 2 · 第二章 资源、环境与区域发展
            <br />
            资源枯竭型城市的转型发展 · 生态脆弱区的综合治理
          </>
        }
        lede="煤矿、油田总有采完的一天，一座因矿而兴的城市怎样避免“因矿而衰”？拖动转型开始的时间，看早转型和晚转型的差别。再到草原上看：羊多一点、雨少一点，为什么几十年后可能变成沙地。"
      />
      <Band className="pt-0">
        <ZiyuanSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "资源枯竭型城市的问题",
              body: (
                <>
                  <p>资源型城市依托矿产资源开采而兴起，产业结构单一。资源枯竭后，主导产业衰退，经济增长乏力、失业增加，还留下采空区塌陷、环境污染等问题。</p>
                </>
              ),
            },
            {
              title: "转型发展的途径",
              body: (
                <>
                  <p>延长产业链（如煤炭 → 发电 → 煤化工），发展接续替代产业（装备制造、新材料、旅游、现代农业），改善生态环境（采矿塌陷区治理、建设湿地公园），加强职业培训。</p>
                  <p>例如德国鲁尔区：从煤炭、钢铁基地转型为以服务业、高新技术产业和工业旅游为特色的区域。</p>
                </>
              ),
            },
            {
              title: "生态脆弱区",
              body: (
                <>
                  <p>生态环境容易受到破坏、且难以恢复的区域。我国主要有北方农牧交错带、西北荒漠绿洲交接区、西南岩溶山地石漠化区、青藏高原复合侵蚀区等。</p>
                  <p>荒漠化的自然原因：气候干旱、降水变率大、地表疏松、大风多；人为原因：过度放牧、过度开垦、过度樵采、水资源利用不当。</p>
                </>
              ),
            },
            {
              title: "综合治理",
              body: (
                <>
                  <Fx>合理载畜量 = 可利用的草量 ÷ 每只牲畜的需草量</Fx>
                  <p>以草定畜、轮牧休牧；退耕还林还草；营造防护林、草方格沙障；合理分配和节约利用水资源；调整产业结构，发展生态旅游和特色产业。</p>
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
              q: "资源型城市在资源开采高峰期就开始培育新产业，和等资源快采完才转型相比，",
              options: ["经济下滑更少、更平稳", "没有区别", "下滑更严重", "浪费资源"],
              answer: 0,
              explain: "高峰期资金充裕、人口多，培育新产业更容易；等资源枯竭再转型，旧产业已衰退，新产业还没长起来，中间会出现明显的经济低谷。",
              verify: () => sim.current?.go({ mode: "city", t0: 15, t: 45 }),
            },
            {
              q: "草原上羊的数量超过草场的承受能力，长期下去会",
              options: ["植被越长越好", "植被退化、土地沙化", "没有影响", "降水增加"],
              answer: 1,
              explain: "牲畜吃掉的草超过了草的再生能力，植被盖度下降，地表裸露后风蚀加剧，土地沙化，草更难恢复。",
              verify: () => sim.current?.go({ mode: "grass", density: 3.6, dry: false }),
            },
            {
              q: "同样的载畜量，遇到连续干旱年份，草场会",
              options: ["更容易沙化", "更不容易沙化", "不受影响", "长得更好"],
              answer: 0,
              explain: "干旱时草的生长量减少，同样多的牲畜就会超载。所以干旱年份要减少牲畜，草原的承载力随气候波动。",
              verify: () => sim.current?.go({ mode: "grass", density: 2.6, dry: true }),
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
              q: "资源枯竭型城市面临的主要问题不包括",
              options: ["服务业过于发达", "主导产业衰退", "失业人口增加", "采矿区地面塌陷"],
              answer: 0,
              why: "资源型城市的问题是产业单一：资源枯竭后主导产业衰退、失业增加，还有采空区塌陷、污染等环境问题。服务业通常不发达。",
            },
            {
              q: "煤炭城市“延长产业链”的做法是",
              options: ["发展煤电、煤化工", "关闭所有煤矿", "只出售原煤", "发展远洋渔业"],
              answer: 0,
              why: "在煤炭开采的基础上发展发电、煤化工、建材等，就地加工转化，提高附加值，叫延长产业链。",
            },
            {
              q: "我国北方农牧交错带土地荒漠化的主要人为原因是",
              options: ["过度开垦和过度放牧", "降水太多", "城市化太快", "开采海洋资源"],
              answer: 0,
              why: "农牧交错带气候干旱、半干旱，降水变率大，过度开垦、过度放牧破坏植被，导致土地荒漠化。",
            },
            {
              q: "在沙地上铺设“草方格”的主要作用是",
              options: ["增大地表粗糙度、降低风速、固定流沙", "提供饲料", "增加降水", "美化环境"],
              answer: 0,
              why: "草方格沙障增大了地面粗糙度，降低近地面风速，拦截流沙，并为植物生长创造条件。",
            },
            {
              q: "西南岩溶山区石漠化的主要原因是",
              options: ["土层薄，植被破坏后水土流失，基岩裸露", "气候干旱", "过度放牧骆驼", "冰川侵蚀"],
              answer: 0,
              why: "岩溶山区成土慢、土层薄，坡度大、降水多，植被一旦被破坏，土壤迅速流失，石灰岩基岩裸露，就形成石漠化。",
            },
            {
              q: "“以草定畜”是指",
              options: ["根据草场的产草量确定牲畜的数量", "多种草多养羊", "按人口确定牲畜数量", "禁止放牧"],
              answer: 0,
              why: "按草场能持续提供的草量来确定合理载畜量，避免超载过牧。",
              show: () => sim.current?.go({ mode: "grass", density: 1.5, dry: false }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：以草定畜</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}有天然草场 {e.A} 万公顷，平均每公顷每年产草 {e.y} kg，为保证草场持续利用，只能利用其中的 {e.u}%。每只羊一年需草 {e.c} kg。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“羊单位”是牧区常用的计量方法，一头牛、一匹马可以折算成几只羊。</li>
              <li>干旱年份产草量下降，合理载畜量也要相应减少。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="ziyuan" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
