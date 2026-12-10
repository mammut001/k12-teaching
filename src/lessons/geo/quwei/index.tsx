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
import { QuweiSim, type QwHandle } from "./sim";

/** w t of raw material per t of product; raw-material site and market D km apart; freight p 元 per t·km. */
type Ex = { name: string; w: number; D: number; p: number };
const EX: Ex[] = [
  { name: "甘蔗制糖厂", w: 8, D: 200, p: 0.5 },
  { name: "钢铁厂", w: 3, D: 300, p: 0.3 },
  { name: "啤酒厂", w: 0.5, D: 400, p: 0.4 },
  { name: "家具厂", w: 1.5, D: 500, p: 0.2 },
];
const atR = (e: Ex) => 1 * e.D * e.p;
const atM = (e: Ex) => e.w * e.D * e.p;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "r",
    label: () => "建在原料地：每生产 1 t 产品的运费",
    unit: "元",
    answer: atR,
    hints: (e) => ["建在原料地，原料不用运，只需把 1 t 产品运到市场。", `运费 = 重量 × 距离 × 运价 = 1 × ${e.D} × ${e.p}。`],
    solution: (e) => `1 × ${e.D} × ${e.p} = ${fm(atR(e))} 元。`,
    diagnose: (x, e) => (near(x, atM(e)) ? "这是建在市场时要运原料的运费。" : null),
  },
  {
    key: "m",
    label: () => "建在市场：每生产 1 t 产品的运费",
    unit: "元",
    answer: atM,
    hints: (e) => [`建在市场，需要把 ${e.w} t 原料运过来。`, `${e.w} × ${e.D} × ${e.p}。`],
    solution: (e) => `${e.w} × ${e.D} × ${e.p} = ${fm(atM(e))} 元。`,
  },
  {
    key: "d",
    label: () => "两种方案每吨产品的运费相差",
    unit: "元",
    answer: (e) => Math.abs(atM(e) - atR(e)),
    check: (a, w) => near(Math.abs(a), w),
    hints: () => ["用大的减去小的。哪种方案更省？"],
    solution: (e) => `相差 ${fm(Math.abs(atM(e) - atR(e)))} 元，建在${atR(e) < atM(e) ? "原料地" : "市场"}更省运费，属于${atR(e) < atM(e) ? "原料" : "市场"}导向型。`,
  },
];

export default function QuweiLesson() {
  const sim = React.useRef<QwHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="产业区位因素：工厂、农场、商店为什么开在那里"
        where={
          <>
            人教版 必修第二册 · 第三章 产业区位因素
            <br />
            农业区位因素及其变化 · 工业区位因素及其变化 · 服务业区位因素及其变化
          </>
        }
        lede="一家工厂选址，最基本的账是运费：原料重还是产品重？拖动原料和燃料的用量，看运费最低点怎样在原料地、燃料地和市场之间移动。再比较六个产业，找出各自的主导区位因素。"
      />
      <Band className="pt-0">
        <QuweiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "农业区位因素",
              body: (
                <>
                  <p>自然因素：气候（光、热、水）、地形、土壤、水源。社会经济因素：市场（决定农业生产的类型和规模）、交通、政策、劳动力、技术。</p>
                  <p>变化：交通和冷藏保鲜技术的发展，使农产品可以运往远方市场，扩大了农业的布局范围。</p>
                </>
              ),
            },
            {
              title: "工业区位因素",
              body: (
                <>
                  <p>原料、动力、劳动力、市场、技术、交通、土地、政策等。按主导因素分为原料导向型、动力导向型、劳动力导向型、市场导向型、技术导向型。</p>
                  <Fx>运费 = 重量 × 距离 × 运价</Fx>
                </>
              ),
            },
            {
              title: "工业区位的变化",
              body: (
                <>
                  <p>交通运输和通信的发展，使原料、动力对工业区位的影响减弱；市场、劳动力、技术、环境的影响增强。</p>
                  <p>例如钢铁工业早期靠近煤矿（动力），后来更多靠近铁矿或布局在港口（便于进口原料、靠近市场）。</p>
                </>
              ),
            },
            {
              title: "服务业区位因素",
              body: (
                <>
                  <p>服务业的主要区位因素是市场（人口密度、消费水平）和交通，另外还有集聚、地价、信息通信等。</p>
                  <p>大型超市多在城郊交通干线附近（地价低、停车方便）；便利店靠近居民区；物流中心靠近高速公路、铁路、机场。</p>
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
              q: "生产 1 t 产品需要 5 t 原料、0.5 t 燃料，工厂建在哪里运费最低？",
              options: ["原料地", "燃料地", "市场", "三地中间"],
              answer: 0,
              explain: "原料的“权重” 5 超过了燃料和产品的权重之和（0.5 + 1），运费最低点就在原料地。",
              verify: () => sim.current?.go({ mode: "weber", wr: 5, wf: 0.5 }),
            },
            {
              q: "云南鲜切花能卖到全国乃至国外，除了气候适宜，最关键的社会经济条件是",
              options: ["航空运输和冷链物流", "原料丰富", "电价便宜", "劳动力素质极高"],
              answer: 0,
              explain: "鲜花容易枯萎，必须快速运达市场，航空和冷链运输扩大了它的销售范围。",
              verify: () => sim.current?.go({ mode: "radar", cs: "flower" }),
            },
            {
              q: "电解铝厂最看重的区位因素是",
              options: ["能源（电价）", "市场", "劳动力", "科技"],
              answer: 0,
              explain: "电解铝耗电量极大，属于动力（能源）导向型工业，常布局在电力丰富、电价低的地区。",
              verify: () => sim.current?.go({ mode: "radar", cs: "alu" }),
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
              q: "城市郊区大力发展蔬菜、花卉、乳畜业，主要的区位因素是",
              options: ["市场", "气候", "土壤", "地形"],
              answer: 0,
              why: "城市人口多，对新鲜蔬菜、鲜奶、鲜花需求大，这些产品又不耐储运，所以靠近城市市场生产。",
            },
            {
              q: "下列工业中，属于市场导向型的是",
              options: ["啤酒、家具", "甘蔗制糖", "服装加工", "集成电路"],
              answer: 0,
              why: "啤酒加了大量水、产品比原料重，家具体积大、运输不便，靠近市场生产可以节省运费。",
              wrong: { 1: "制糖是原料导向型。", 2: "服装加工是劳动力导向型。", 3: "集成电路是技术导向型。" },
              show: () => sim.current?.go({ mode: "weber", wr: 0.5, wf: 0.2 }),
            },
            {
              q: "随着交通运输的发展，对工业区位影响明显减弱的因素是",
              options: ["原料和动力", "市场", "技术", "环境"],
              answer: 0,
              why: "运输条件改善、运费下降，原料和燃料可以从远处运来，工业不必再紧靠原料地和燃料地。",
            },
            {
              q: "新疆是我国最大的优质棉产区，最主要的自然区位优势是",
              options: ["光照充足、昼夜温差大", "降水丰富", "土壤肥沃的平原", "靠近海港"],
              answer: 0,
              why: "新疆晴天多、光照充足、热量较丰富、昼夜温差大，利于棉花纤维生长和养分积累；靠高山冰雪融水灌溉弥补降水不足。",
              wrong: { 1: "新疆是干旱区，降水少，靠灌溉。" },
              show: () => sim.current?.go({ mode: "radar", cs: "cotton" }),
            },
            {
              q: "大型超市多布局在城市郊区的交通干线附近，主要是考虑",
              options: ["地价低、交通便利、便于停车", "靠近原料", "劳动力便宜", "远离居民"],
              answer: 0,
              why: "大型超市占地大，郊区地价低；靠近交通干线和环路，方便居民开车来大量采购。",
            },
            {
              q: "服装、玩具等加工企业从东部沿海向中西部转移，主要原因是",
              options: ["东部劳动力和土地成本上升", "中西部市场更大", "中西部技术更先进", "东部原料枯竭"],
              answer: 0,
              why: "这些是劳动力导向型产业，东部沿海工资和地价上涨后，向劳动力丰富、成本较低的中西部转移。",
              show: () => sim.current?.go({ mode: "radar", cs: "cloth" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：建在原料地还是建在市场</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某{e.name}每生产 1 t 产品需要 {e.w} t 原料。原料产地与市场相距 {e.D} km，原料和产品的运价都是 {e.p} 元/（t·km）。只考虑运费，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>原料比产品重（w &gt; 1），靠近原料地省运费；产品比原料重（w &lt; 1），靠近市场省运费。</li>
              <li>真实的选址还要考虑劳动力、土地、政策、环境等因素。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="quwei" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
