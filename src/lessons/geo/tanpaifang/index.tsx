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
import { TanpaifangSim, type TpHandle } from "./sim";

/** A family's year: electricity kWh and car km. Factors are given in the stem. */
type Ex = { name: string; kwh: number; km: number };
const EX: Ex[] = [
  { name: "小林家", kwh: 3000, km: 8000 },
  { name: "小陈家", kwh: 2000, km: 12000 },
  { name: "小王家", kwh: 4500, km: 5000 },
  { name: "小张家", kwh: 1500, km: 15000 },
];
const EF = 0.58,
  CAR = 0.2,
  BUS = 0.03,
  TREE = 18;
const kg = (e: Ex) => e.kwh * EF + e.km * CAR;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "t",
    label: () => "这一家一年用电和开车排放的二氧化碳",
    unit: "t",
    answer: (e) => kg(e) / 1000,
    hints: (e) => [`用电：${e.kwh} × ${EF} kg。`, `开车：${e.km} × ${CAR} kg。`, "相加后换算成吨（1 t = 1000 kg）。"],
    solution: (e) => `${e.kwh} × ${EF} + ${e.km} × ${CAR} = ${fm(kg(e))} kg ≈ ${fm(kg(e) / 1000)} t。`,
    diagnose: (x, e) => (near(x, kg(e)) ? "单位是吨，要除以 1000。" : null),
  },
  {
    key: "n",
    label: () => "需要多少棵树一年的吸收量才能抵消",
    unit: "棵",
    answer: (e) => kg(e) / TREE,
    hints: () => [`一棵树一年约吸收 ${TREE} kg 二氧化碳。`, "棵数 = 排放量（kg）÷ 每棵树的吸收量。"],
    solution: (e) => `${fm(kg(e))} ÷ ${TREE} ≈ ${fm(kg(e) / TREE)} 棵。`,
  },
  {
    key: "r",
    label: () => "如果一半的开车里程改坐公交，每年少排放多少吨",
    unit: "t",
    answer: (e) => ((e.km / 2) * (CAR - BUS)) / 1000,
    hints: (e) => [`改乘公交的里程是 ${e.km / 2} km。`, `每 km 少排放 ${CAR} − ${BUS} kg。`],
    solution: (e) => `${e.km / 2} × (${CAR} − ${BUS}) = ${fm((e.km / 2) * (CAR - BUS))} kg ≈ ${fm(((e.km / 2) * (CAR - BUS)) / 1000)} t。`,
    diagnose: (x, e) => (near(x, ((e.km / 2) * CAR) / 1000) ? "坐公交也有排放（每人每 km 约 0.03 kg），要减去。" : null),
  },
];

export default function TanpaifangLesson() {
  const sim = React.useRef<TpHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="环境安全与国家安全：碳中和与气候变化"
        where={
          <>
            人教版 选择性必修 3 · 第三章 环境安全与国家安全
            <br />
            环境安全对国家安全的影响 · 生态保护与国家安全 · 污染防治与国家安全 · 全球气候变化与国家安全
          </>
        }
        lede="排放每年减少多少、森林每年多吸收多少，才能在本世纪中叶前后实现碳中和？拖动两个滑块找答案。再看如果海平面上升，低平的海岸会被淹到哪里，风暴潮又会让情况坏多少。"
      />
      <Band className="pt-0">
        <TanpaifangSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "环境安全",
              body: (
                <>
                  <p>人类赖以生存和发展的环境处于健康、可持续、不受威胁的状态。环境污染、生态破坏会影响人民健康、粮食和水安全，甚至引发跨境纠纷和社会不稳定，关系国家安全。</p>
                </>
              ),
            },
            {
              title: "生态保护与国家安全",
              body: (
                <>
                  <p>生物多样性减少、生态系统退化会削弱生态系统服务功能。措施：划定生态保护红线，建立以国家公园为主体的自然保护地体系，防止外来物种入侵。</p>
                </>
              ),
            },
            {
              title: "污染防治",
              body: (
                <>
                  <p>打好蓝天、碧水、净土保卫战：控制大气污染物排放，治理水污染，防治土壤污染；固体废弃物减量化、资源化、无害化；跨境污染需要国际合作。</p>
                </>
              ),
            },
            {
              title: "全球气候变化与碳中和",
              body: (
                <>
                  <p>温室气体增加导致全球变暖：海平面上升、极端天气增多、冰川退缩、生物分布变化、农业生产不稳定。</p>
                  <Fx>碳达峰：排放量达到最高后下降；碳中和：排放量 = 吸收量</Fx>
                  <p>我国提出力争 2030 年前碳达峰、2060 年前碳中和。</p>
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
              q: "只植树造林、不减少排放，能实现碳中和吗？",
              options: ["很难，碳汇增长赶不上排放", "很容易", "一年就能实现", "不需要任何措施"],
              answer: 0,
              explain: "森林等碳汇的增长是有限的，排放量不下降，吸收量很难追上。碳中和必须以减排为主，碳汇为辅。",
              verify: () => sim.current?.go({ mode: "carbon", r: 0, s: 1.5 }),
            },
            {
              q: "海平面上升对哪种地区威胁最大？",
              options: ["地势低平的三角洲和沿海平原", "高原", "内陆山区", "沙漠中部"],
              answer: 0,
              explain: "低平海岸海拔低、坡度小，海平面稍有上升，被淹的范围就很大，还会加剧风暴潮和海水入侵。",
              verify: () => sim.current?.go({ mode: "sea", rise: 1, surge: false }),
            },
            {
              q: "海平面上升 0.3 m，平时海水还淹不到岸上。遇到风暴潮时，",
              options: ["可能淹没大片低地", "没有影响", "海水会退得更远", "只影响海上船只"],
              answer: 0,
              explain: "风暴潮使海面短时间内大幅升高，叠加在更高的平均海平面上，淹没范围明显扩大。",
              verify: () => sim.current?.go({ mode: "sea", rise: 0.3, surge: true }),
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
              q: "实现碳中和，最根本的途径是",
              options: ["调整能源结构，发展清洁能源", "增加煤炭消费", "只依靠植树造林", "停止一切工业生产"],
              answer: 0,
              why: "能源活动是二氧化碳的主要来源，用风能、太阳能、水能、核能等替代化石能源是根本途径；植树造林等碳汇是重要补充。",
              show: () => sim.current?.go({ mode: "carbon", r: 0.05, s: 0.6 }),
            },
            {
              q: "下列属于增加碳汇的措施是",
              options: ["植树造林、保护湿地", "发展火电", "扩大城市建设用地", "砍伐森林"],
              answer: 0,
              why: "森林、湿地、草地、海洋通过光合作用等吸收二氧化碳，是重要的碳汇。",
            },
            {
              q: "全球变暖导致海平面上升，主要原因是",
              options: ["海水受热膨胀、陆地冰川和冰盖融化", "降水增加", "河流泥沙增加", "火山喷发"],
              answer: 0,
              why: "海水温度升高体积膨胀，格陵兰和南极冰盖、山岳冰川融化后的水流入海洋，共同导致海平面上升。",
              wrong: { 1: "海冰（如北冰洋浮冰）融化对海平面影响很小，因为它本来就浮在海里。" },
            },
            {
              q: "划定生态保护红线的主要目的是",
              options: ["保护重要生态功能区和生态脆弱区，维护生态安全", "扩大开发区", "增加耕地", "建设工厂"],
              answer: 0,
              why: "生态保护红线内是具有重要水源涵养、生物多样性维护、水土保持等功能或生态脆弱的区域，要严格保护。",
            },
            {
              q: "跨国河流上游国家排放的污染物影响下游国家，说明",
              options: ["环境问题具有跨国界性，需要国际合作", "污染只影响本国", "下游国家不受影响", "环境问题与国家安全无关"],
              answer: 0,
              why: "大气、河流、海洋是流动的，污染会越过国界，需要通过国际协议和合作共同治理。",
            },
            {
              q: "下列行为中，最能减少个人碳排放的是",
              options: ["短途出行步行、骑车或坐公交", "经常使用一次性塑料袋", "空调温度夏天调到 18 ℃", "长时间待机家电"],
              answer: 0,
              why: "交通是个人排放的重要来源，绿色出行能明显减少排放。夏天空调温度过低、家电待机都会浪费电能。",
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：一个家庭的碳足迹</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}一年用电 {e.kwh} kWh，私家车行驶 {e.km} km。取：每 kWh 电排放二氧化碳约 {EF} kg，私家车每 km 约 {CAR} kg，坐公交每人每 km 约 {BUS} kg，一棵树一年约吸收 {TREE} kg。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>这些系数都是取的近似值，不同地区的电力结构、不同车型差别很大。</li>
              <li>家庭的碳足迹还包括取暖、饮食、购物等，这里只算两项。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="tanpaifang" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
