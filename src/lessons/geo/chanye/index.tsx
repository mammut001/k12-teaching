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
import { ChanyeSim, type CyHandle } from "./sim";

/** Cost per piece (元): labour w and land/other r in A and B; extra freight f per piece in B; N 万件 a year. */
type Ex = { name: string; wA: number; rA: number; wB: number; rB: number; f: number; N: number };
const EX: Ex[] = [
  { name: "某服装企业", wA: 12, rA: 3, wB: 6, rB: 1.5, f: 2, N: 50 },
  { name: "某鞋业企业", wA: 20, rA: 5, wB: 11, rB: 2, f: 3, N: 30 },
  { name: "某玩具企业", wA: 8, rA: 2, wB: 5, rB: 1, f: 1.5, N: 120 },
  { name: "某家电组装企业", wA: 15, rA: 4, wB: 9, rB: 2, f: 6, N: 40 },
];
const cA = (e: Ex) => e.wA + e.rA;
const cB = (e: Ex) => e.wB + e.rB + e.f;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "a",
    label: () => "在原地（A 地）生产，每件的这几项成本合计",
    unit: "元",
    answer: cA,
    hints: (e) => [`${e.wA} + ${e.rA}。`],
    solution: (e) => `${e.wA} + ${e.rA} = ${fm(cA(e))} 元。`,
  },
  {
    key: "b",
    label: () => "迁到 B 地生产，每件的成本合计（别忘了多出来的运费）",
    unit: "元",
    answer: cB,
    hints: (e) => ["B 地离主要市场更远，每件要多付运费。", `${e.wB} + ${e.rB} + ${e.f}。`],
    solution: (e) => `${e.wB} + ${e.rB} + ${e.f} = ${fm(cB(e))} 元。`,
    diagnose: (x, e) => (near(x, e.wB + e.rB) ? "还要加上迁到 B 地后多出来的运费。" : null),
  },
  {
    key: "s",
    label: () => "迁到 B 地后，每年可以节省多少万元",
    unit: "万元",
    answer: (e) => (cA(e) - cB(e)) * e.N,
    hints: (e) => ["每件节省 = A 地成本 − B 地成本。", `一年生产 ${e.N} 万件。`],
    solution: (e) => `(${fm(cA(e))} − ${fm(cB(e))}) × ${e.N} = ${fm((cA(e) - cB(e)) * e.N)} 万元。`,
    diagnose: (x, e) => (near(x, cA(e) - cB(e)) ? "这是每件节省的钱，还要乘以年产量。" : null),
  },
];

export default function ChanyeLesson() {
  const sim = React.useRef<CyHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="城市、产业与区域发展：大城市的辐射与产业转移"
        where={
          <>
            人教版 选择性必修 2 · 第三章 城市、产业与区域发展
            <br />
            大都市的辐射功能 · 产业转移 · 产业结构变化对区域发展的影响
          </>
        }
        lede="发达地区的工资越来越高，一家服装厂迟早要算一笔账：留下来还是搬走？拖动时间，看哪类产业先转移。再看中心城市：从普通公路到高铁，1 小时能到达的城镇多了多少，它的辐射范围就扩大了多少。"
      />
      <Band className="pt-0">
        <ChanyeSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "大都市的辐射功能",
              body: (
                <>
                  <p>大都市是区域的经济、金融、科技、文化中心，通过资金、技术、信息、人才、产业的扩散带动周边地区发展。如上海辐射长江三角洲乃至长江流域。</p>
                  <p>交通和通信越发达，辐射范围越大，逐渐形成都市圈、城市群。</p>
                </>
              ),
            },
            {
              title: "产业转移",
              body: (
                <>
                  <p>产业从一个地区迁移到另一个地区。原因：转出地生产成本（劳动力、土地）上升、环境压力增大、产业升级需要；转入地劳动力、土地便宜，市场潜力大，政策优惠。</p>
                  <Fx>迁移的账：节省的生产成本 &gt; 增加的运费等成本</Fx>
                </>
              ),
            },
            {
              title: "产业转移的影响",
              body: (
                <>
                  <p>对转出地：腾出发展空间，促进产业升级，但也可能出现“产业空心化”。</p>
                  <p>对转入地：增加就业和收入，推动工业化和城镇化，带来技术和管理经验；但要注意承接高耗能、高污染产业带来的环境问题。</p>
                </>
              ),
            },
            {
              title: "产业结构变化",
              body: (
                <>
                  <p>产业结构升级：从劳动密集型向资本、技术密集型转变，从低附加值向高附加值转变。</p>
                  <p>例如珠江三角洲：从“三来一补”的加工业起步，逐步发展电子信息、高端装备等产业，部分劳动密集型产业转向内地。</p>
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
              q: "发达地区工资不断上涨，最先向外转移的通常是",
              options: ["劳动密集型产业", "技术密集型产业", "金融业", "科研机构"],
              answer: 0,
              explain: "劳动力成本在劳动密集型产业的总成本中占比最高，工资上涨对它的影响最大，所以最先转移。",
              verify: () => sim.current?.go({ mode: "move", t: 15 }),
            },
            {
              q: "修通高铁后，中心城市 1 小时交通圈内的城镇会",
              options: ["增多", "减少", "不变", "全部消失"],
              answer: 0,
              explain: "高铁速度快，同样 1 小时能走得更远，交通圈扩大，中心城市的辐射范围随之扩大。",
              verify: () => sim.current?.go({ mode: "core", net: "hsr" }),
            },
            {
              q: "芯片、精密仪器等技术密集型产业，即使发达地区工资很高，也往往不急于转移，因为它们",
              options: ["更依赖人才、科研和配套产业", "工人工资不重要所以无所谓", "运费更高", "只能在沿海生产"],
              answer: 0,
              explain: "技术密集型产业的关键是研发人才、科研机构和完善的产业配套，这些在发达地区更集中，工资在成本中占比相对低。",
              verify: () => sim.current?.go({ mode: "move", t: 30 }),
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
              q: "东部沿海的纺织服装企业向中西部转移，对中西部最主要的积极影响是",
              options: ["增加就业，促进工业化和城镇化", "环境一定变好", "人口迅速减少", "农业比重上升"],
              answer: 0,
              why: "劳动密集型产业吸纳大量就业，带动当地工业化和城镇化，提高收入。",
            },
            {
              q: "承接产业转移时，中西部地区要特别警惕",
              options: ["承接高耗能、高污染产业带来的环境问题", "就业增加", "收入提高", "交通改善"],
              answer: 0,
              why: "中西部许多地区生态环境脆弱，承接产业要提高环保门槛，避免“先污染后治理”。",
            },
            {
              q: "产业转移后，转出地可能出现的问题是",
              options: ["产业空心化，部分人员失业", "工资水平下降", "土地价格暴跌", "人口暴增"],
              answer: 0,
              why: "如果转出的产业没有被新产业及时接替，会出现产业空心化和结构性失业，所以要同步推进产业升级。",
            },
            {
              q: "上海对长江三角洲的辐射，体现在",
              options: ["资金、技术、信息、人才向周边扩散，带动周边发展", "上海从周边吸走全部人口", "上海只发展农业", "上海不与周边联系"],
              answer: 0,
              why: "大都市的辐射功能，就是通过各种要素的扩散和产业的分工协作带动周边地区共同发展。",
              show: () => sim.current?.go({ mode: "core", net: "freeway" }),
            },
            {
              q: "影响产业转移的最主要因素通常是",
              options: ["生产成本（劳动力、土地等）的差异", "气候", "地形", "语言"],
              answer: 0,
              why: "企业追求利润，地区之间生产成本的差异（尤其是劳动力和土地成本）是产业转移最主要的推动力。",
              show: () => sim.current?.go({ mode: "move", t: 20 }),
            },
            {
              q: "下列属于产业结构升级的是",
              options: ["从服装加工转向发展电子信息和高端装备", "从电子信息转回服装加工", "扩大低端产品产量", "关闭所有工厂"],
              answer: 0,
              why: "产业结构升级是从低附加值、劳动密集型产业向高附加值、技术密集型产业转变。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：要不要把工厂搬走</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}在 A 地每生产一件产品的劳动力成本 {e.wA} 元，土地、厂房等成本 {e.rA} 元。若迁到 B 地，这两项分别为 {e.wB} 元和 {e.rB} 元，但每件要多付运费 {e.f} 元。企业年产 {e.N} 万件，其他成本不变。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>真实的决策还要算搬迁费用、配套产业、工人技能和政策。</li>
              <li>劳动力成本占比越高，迁移越划算。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="chanye" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
