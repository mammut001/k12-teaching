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
import { ZhibeiSim, type ZbHandle } from "./sim";

/** Organic matter: yearly input I (t/ha), share decomposed each year k (%), and the factor q after 10 ℃ of warming. */
type Ex = { name: string; I: number; k: number; q: number };
const EX: Ex[] = [
  { name: "某温带草原黑土区", I: 4, k: 1, q: 2 },
  { name: "某温带森林", I: 5, k: 2, q: 2.5 },
  { name: "某亚热带森林", I: 8, k: 5, q: 2 },
  { name: "某高寒草甸", I: 2, k: 0.5, q: 3 },
];
const S = (e: Ex) => e.I / (e.k / 100);
const S2 = (e: Ex) => S(e) / e.q;
const drop = (e: Ex) => (1 - 1 / e.q) * 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "s",
    label: () => "有机质储量达到平衡时，每公顷土壤中的有机质",
    unit: "t",
    answer: S,
    hints: (e) => ["平衡时，每年进入的量 = 每年分解掉的量。", `分解掉的量 = 储量 × ${e.k}%。`, `所以储量 = ${e.I} ÷ ${e.k / 100}。`],
    solution: (e) => `${e.I} ÷ ${e.k / 100} = ${fm(S(e))} t。`,
    diagnose: (x, e) => (near(x, e.I * (e.k / 100)) ? "应该用进入量除以分解比例。" : near(x, e.I / e.k) ? "百分数要先化成小数。" : null),
  },
  {
    key: "s2",
    label: (e) => `如果气温升高 10 ℃，每年分解的比例变为原来的 ${e.q} 倍，进入量不变，新的平衡储量为`,
    unit: "t",
    answer: S2,
    hints: (e) => [`新的分解比例 = ${e.k}% × ${e.q} = ${fm(e.k * e.q)}%。`, "仍然是：储量 = 进入量 ÷ 分解比例。"],
    solution: (e) => `${e.I} ÷ ${fm((e.k * e.q) / 100)} ≈ ${fm(S2(e))} t。`,
    diagnose: (x, e) => (near(x, S(e) * e.q) ? "分解得更快，储量应该减少。" : null),
  },
  {
    key: "d",
    label: () => "储量减少了百分之几（填百分数的数字）",
    unit: "%",
    answer: drop,
    check: (a, w) => near(a, w, 0.02, 0.3) || near(a * 100, w, 0.02, 0.3),
    hints: () => ["减少的量 ÷ 原来的储量。"],
    solution: (e) => `(${fm(S(e))} − ${fm(S2(e))}) ÷ ${fm(S(e))} ≈ ${fm(drop(e))}%。`,
    diagnose: (x, e) => (near(x, 100 / e.q, 0.02, 0.3) ? "这是剩下的比例，题目问减少了多少。" : null),
  },
];

export default function ZhibeiLesson() {
  const sim = React.useRef<ZbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="植被与土壤：气候怎样决定植被，植被怎样造就土壤"
        where={
          <>
            人教版 必修第一册 · 第五章 植被与土壤
            <br />
            植被 · 土壤
          </>
        }
        lede="拖动年平均气温和年降水量，看植被从热带雨林变成荒漠、苔原；再挖开三种土壤看剖面，弄清东北黑土为什么黑、南方红壤为什么红；最后用一个“进与出”的模型解释：为什么植物长得最旺的热带，土壤里的有机质反而最少。"
      />
      <Band className="pt-0">
        <ZhibeiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "植被与环境",
              body: (
                <>
                  <p>植被是一个地区所有植物群落的总体，是自然环境中最活跃、最直观的要素。植被的类型和特征反映了当地的气候，尤其是水热条件。</p>
                  <p>森林、草原、荒漠三大植被依次对应从湿润到干旱的环境；同为森林，又随热量不同分为热带雨林、常绿阔叶林、落叶阔叶林、针叶林。</p>
                </>
              ),
            },
            {
              title: "土壤的组成和剖面",
              body: (
                <>
                  <p>土壤由矿物质、有机质、水分和空气组成。矿物质是最基本的物质，来自成土母质；有机质含量虽少，却是土壤肥力的重要标志。</p>
                  <p>森林土壤剖面一般为：有机层、腐殖质层、淋溶层、淀积层、母质层、母岩层。</p>
                </>
              ),
            },
            {
              title: "土壤的形成因素",
              body: (
                <>
                  <p>成土母质决定矿物成分和质地；生物是有机质的来源，是最活跃的因素；气候影响风化和有机质的分解；地貌影响物质和水分的再分配；时间决定土壤发育程度；人类活动可以改良也可以破坏土壤。</p>
                  <Fx>有机质：平衡时 进入量 = 分解量</Fx>
                </>
              ),
            },
            {
              title: "土壤的功能和养护",
              body: (
                <>
                  <p>土壤为植物生长提供养分、水分和支撑，还能净化、储存水分，是陆地生态系统的基础。</p>
                  <p>养护措施：东北黑土地实行秸秆还田、保护性耕作，防止水土流失；南方红壤施用石灰中和酸性、增施有机肥；改良盐碱地要合理灌溉、排水洗盐。</p>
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
              q: "热带雨林生物量巨大，但土壤往往比较贫瘠，主要原因是",
              options: ["植物太少", "高温多雨，有机质分解快，养分被淋失", "气温太低", "成土时间太短"],
              answer: 1,
              explain: "高温使微生物分解极快，有机质很难积累；大量降水又把养分淋洗走。养分主要储存在植物体内，一旦砍伐，土壤很快变得贫瘠。",
              verify: () => sim.current?.go({ mode: "om", T: 26, P: 2200 }),
            },
            {
              q: "东北黑土有机质含量高，主要因为",
              options: ["气候冷湿，有机质分解慢，逐年积累", "降水特别多", "人类施肥多", "母岩是黑色的"],
              answer: 0,
              explain: "草本植物每年大量枯死，补充有机质；冬季漫长寒冷，微生物分解慢，有机质一年年积累下来，形成深厚的腐殖质层。",
              verify: () => sim.current?.go({ mode: "soil", soil: "black" }),
            },
            {
              q: "年平均气温 25 ℃、年降水量只有 150 mm 的地方，最可能的植被是",
              options: ["热带雨林", "热带草原", "热带荒漠", "亚热带常绿阔叶林"],
              answer: 2,
              explain: "热量充足，但水分严重不足，只能生长稀疏的耐旱植物。",
              verify: () => sim.current?.go({ mode: "veg", T: 25, P: 150 }),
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
              q: "下列特征中，属于热带雨林植物的是",
              options: ["板状根、茎花、藤本植物多", "冬季落叶", "叶片呈针状", "叶片退化成刺"],
              answer: 0,
              why: "热带雨林终年高温多雨，乔木高大，常有板状根支撑；树干上直接开花结果（茎花）；藤本和附生植物多。",
              wrong: { 1: "冬季落叶是温带落叶阔叶林。", 2: "针状叶是亚寒带针叶林。", 3: "叶片退化成刺是荒漠植物。" },
              show: () => sim.current?.go({ mode: "veg", T: 26, P: 2400 }),
            },
            {
              q: "温带落叶阔叶林的乔木冬季落叶，主要是为了适应",
              options: ["冬季寒冷干燥", "夏季高温", "全年多雨", "光照太强"],
              answer: 0,
              why: "冬季气温低、土壤冻结，根系难以吸水，落叶可以减少水分散失。",
              show: () => sim.current?.go({ mode: "veg", T: 9, P: 700 }),
            },
            {
              q: "土壤中最基本的物质是",
              options: ["矿物质", "有机质", "水分", "空气"],
              answer: 0,
              why: "矿物质来自成土母质的风化，占土壤固体部分的绝大部分，是土壤最基本的物质。有机质含量少，却是肥力的重要标志。",
            },
            {
              q: "土壤有机质的来源是",
              options: ["生物", "成土母质", "大气降水", "地下水"],
              answer: 0,
              why: "植物的枯枝落叶、根系和动物残体是有机质的来源，生物是土壤形成中最活跃的因素。",
            },
            {
              q: "改良南方酸性红壤，常用的做法是",
              options: ["施用石灰", "大量施用化肥", "引海水灌溉", "砍伐森林增加光照"],
              answer: 0,
              why: "石灰呈碱性，可以中和土壤酸性；再增施有机肥，提高有机质含量。",
              show: () => sim.current?.go({ mode: "soil", soil: "red" }),
            },
            {
              q: "森林土壤剖面中，颜色较浅、物质被淋洗流失的是",
              options: ["淋溶层", "淀积层", "腐殖质层", "母岩层"],
              answer: 0,
              why: "降水下渗时把矿物质、有机质淋洗到下层，淋溶层颜色较浅；被淋洗的物质在下面的淀积层积累。",
              show: () => sim.current?.go({ mode: "soil", soil: "brown" }),
            },
            {
              q: "保护东北黑土地，下列措施中最合理的是",
              options: ["秸秆还田、保护性耕作", "焚烧秸秆", "大面积开垦坡地", "过度使用化肥"],
              answer: 0,
              why: "秸秆还田增加有机质，保护性耕作（少耕、免耕、覆盖）减少水土流失，让黑土不再“变薄变瘦”。",
              wrong: { 1: "焚烧秸秆污染空气，还损失了本可以还田的有机质。" },
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：土壤有机质的“进”与“出”</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}每年进入每公顷土壤的有机质约 {e.I} 吨，土壤中的有机质每年约有 {e.k}% 被微生物分解。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>这是一个简化模型，只看每年进入多少、分解多少，不考虑水土流失。</li>
              <li>它说明了为什么气候变暖可能让土壤释放更多二氧化碳。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="zhibei" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
