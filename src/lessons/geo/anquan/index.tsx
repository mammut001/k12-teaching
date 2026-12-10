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
import { AnquanSim, type AqHandle } from "./sim";

/** Oil: consumption C and domestic output P (亿 t a year), strategic reserve S (亿 t), extra domestic output dP. */
type Ex = { name: string; C: number; P: number; S: number; dP: number };
const EX: Ex[] = [
  { name: "甲国", C: 7, P: 2, S: 0.6, dP: 0.5 },
  { name: "乙国", C: 5, P: 3, S: 0.4, dP: 0.5 },
  { name: "丙国", C: 10, P: 4, S: 1.2, dP: 1 },
  { name: "丁国", C: 3, P: 0.6, S: 0.3, dP: 0.3 },
];
const dep = (e: Ex) => ((e.C - e.P) / e.C) * 100;
const days = (e: Ex) => e.S / ((e.C - e.P) / 365);
const dep2 = (e: Ex) => ((e.C - e.P - e.dP) / e.C) * 100;
const pctCheck = (a: number, w: number) => near(a, w, 0.01, 0.15) || near(a * 100, w, 0.01, 0.15);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "d",
    label: () => "石油的对外依存度（百分数）",
    unit: "%",
    answer: dep,
    check: pctCheck,
    hints: () => ["对外依存度 = 净进口量 ÷ 消费量 × 100%。", "净进口量 = 消费量 − 国内产量。"],
    solution: (e) => `(${e.C} − ${e.P}) ÷ ${e.C} × 100% ≈ ${fm(dep(e))}%。`,
    diagnose: (x, e) => (near(x, (e.P / e.C) * 100, 0.01, 0.15) ? "这是自给率，题目问的是依赖进口的部分。" : null),
  },
  {
    key: "t",
    label: () => "如果进口完全中断，战略储备能弥补缺口多少天",
    unit: "天",
    answer: days,
    hints: (e) => [`每年的缺口 = ${e.C} − ${e.P} 亿 t，每天的缺口 = 年缺口 ÷ 365。`, "天数 = 储备量 ÷ 每天的缺口。"],
    solution: (e) => `${e.S} ÷ (${fm(e.C - e.P)} ÷ 365) ≈ ${fm(days(e))} 天。`,
    diagnose: (x, e) => (near(x, e.S / (e.C / 365)) ? "国内还在生产，储备只需要补上进口的缺口。" : null),
  },
  {
    key: "d2",
    label: (e) => `如果国内每年增产 ${e.dP} 亿 t，消费量不变，对外依存度变为百分之几`,
    unit: "%",
    answer: dep2,
    check: pctCheck,
    hints: (e) => [`新的净进口量 = ${e.C} − ${e.P} − ${e.dP}。`],
    solution: (e) => `(${e.C} − ${e.P + e.dP}) ÷ ${e.C} × 100% ≈ ${fm(dep2(e))}%。`,
  },
];

export default function AnquanLesson() {
  const sim = React.useRef<AqHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/geo", label: "地理目录" }}
        title="资源安全与国家安全：耕地、粮食与能源"
        where={
          <>
            人教版 选择性必修 3 · 第二章 资源安全与国家安全
            <br />
            资源安全对国家安全的影响 · 耕地资源与国家粮食安全 · 海洋空间资源与国家安全 · 能源安全
          </>
        }
        lede="一个国家吃的粮食、用的石油，有多少靠自己？拖动耕地、单产和消费水平，看粮食自给率怎样变化、耕地“红线”落在哪里；再调整国内产量、进口来源和战略储备，看能源供应的风险。"
      />
      <Band className="pt-0">
        <AnquanSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="这一章讲了什么" />
        <ConceptCards
          items={[
            {
              title: "资源安全",
              body: (
                <>
                  <p>一个国家或地区能够持续、稳定、及时、足量、经济地获取所需的自然资源的状态。影响因素：资源禀赋、经济发展水平、国际形势、运输通道、科技等。</p>
                  <p>资源安全是国家安全的重要组成部分，关系经济发展和社会稳定。</p>
                </>
              ),
            },
            {
              title: "耕地资源与粮食安全",
              body: (
                <>
                  <p>我国人均耕地少、优质耕地少、后备资源不足，城镇化和建设占用使耕地减少。保障措施：严守耕地保护红线，建设高标准农田，提高单产，藏粮于地、藏粮于技。</p>
                  <Fx>粮食产量 = 耕地面积 × 复种指数 × 粮食播种比例 × 单产</Fx>
                </>
              ),
            },
            {
              title: "能源安全",
              body: (
                <>
                  <Fx>对外依存度 = 净进口量 ÷ 消费量 × 100%</Fx>
                  <p>我国能源结构以煤为主，石油、天然气对外依存度较高。措施：加大国内勘探开发，进口来源和运输通道多元化，建立战略石油储备，发展新能源和可再生能源，节约能源。</p>
                </>
              ),
            },
            {
              title: "海洋空间资源与国家安全",
              body: (
                <>
                  <p>海洋空间可用于交通运输、港口建设、生产（海上风电、养殖）、储藏、文化旅游等。</p>
                  <p>维护海洋权益、保障海上通道安全，是国家安全的重要内容。合理开发海洋空间，也要保护海洋生态环境。</p>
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
              q: "耕地面积不变，生活水平提高、人均粮食需求（含饲料粮）上升，粮食自给率会",
              options: ["下降", "上升", "不变", "先升后降"],
              answer: 0,
              explain: "产量不变而需求增加，自给率下降。肉蛋奶消费增加，饲料粮需求随之上升。",
              verify: () => sim.current?.go({ mode: "grain", per: 560 }),
            },
            {
              q: "其他条件相同，石油进口来源从 1 个地区分散到 6 个地区，供应风险会",
              options: ["降低", "升高", "不变", "无法判断"],
              answer: 0,
              explain: "来源多元化后，某一地区出现战乱、制裁或运输中断，对总供应的冲击变小。",
              verify: () => sim.current?.go({ mode: "energy", prod: 30, sources: 6, days: 30 }),
            },
            {
              q: "提高粮食单产，对保障粮食安全的意义是",
              options: ["同样的耕地能产出更多粮食", "可以不再保护耕地", "会让耕地减少", "没有意义"],
              answer: 0,
              explain: "单产提高后，满足同样需求所需的耕地变少，“红线”可以更从容地守住；但耕地仍是根本，不能因此放松保护。",
              verify: () => sim.current?.go({ mode: "grain", y: 480 }),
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
              q: "我国耕地资源的突出特点是",
              options: ["人均耕地少，优质耕地少，后备资源不足", "人均耕地多", "耕地全部分布在西部", "耕地不受城镇化影响"],
              answer: 0,
              why: "我国耕地总量不少，但人口多，人均耕地远低于世界平均水平；优质耕地比重不高，可开垦的后备资源有限。",
            },
            {
              q: "“藏粮于地、藏粮于技”中，“藏粮于技”指的是",
              options: ["依靠科技提高粮食综合生产能力", "把粮食藏在仓库里", "多进口粮食", "减少粮食消费"],
              answer: 0,
              why: "通过良种、农机、灌溉、智慧农业等科技手段提高单产和生产能力；“藏粮于地”指保护耕地、提高耕地质量。",
            },
            {
              q: "建立国家战略石油储备的主要目的是",
              options: ["应对突发的供应中断", "增加出口", "降低国内产量", "替代新能源"],
              answer: 0,
              why: "战略储备可以在进口中断、价格剧烈波动时临时弥补缺口，为应对争取时间。",
              show: () => sim.current?.go({ mode: "energy", prod: 30, sources: 3, days: 90 }),
            },
            {
              q: "下列措施中，能直接降低石油对外依存度的是",
              options: ["发展新能源汽车，减少石油消费", "增加石油进口", "把进口集中到一个国家", "减少国内开采"],
              answer: 0,
              why: "减少消费或增加国内产量，都能降低对外依存度；新能源汽车直接减少了对石油的需求。",
            },
            {
              q: "下列属于海洋空间资源利用的是",
              options: ["跨海大桥、海上风电场、海底隧道", "开采石油", "捕鱼", "提取海盐"],
              answer: 0,
              why: "海洋空间资源指利用海洋的空间（海面、海中、海底），如交通、生产、储藏设施。开采石油、捕鱼、制盐属于利用海洋的矿产、生物和化学资源。",
            },
            {
              q: "城镇化过程中占用耕地，最需要警惕的是",
              options: ["占用城市周边的优质耕地", "建设公园", "改造旧城区", "利用荒地"],
              answer: 0,
              why: "城市周边往往是地势平坦、土壤肥沃、灌溉便利的优质耕地，一旦被占用很难恢复；补充的耕地往往质量较差。",
              show: () => sim.current?.go({ mode: "grain", A: 12 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">算一算：石油对外依存度与战略储备</h2>}
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：{e.name}（假设）每年消费石油 {e.C} 亿 t，国内年产 {e.P} 亿 t，其余依靠进口；国家战略石油储备 {e.S} 亿 t。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>国际上常用“储备能满足多少天的净进口量”来衡量储备水平。</li>
              <li>百分数填数字即可。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={GEO} current="anquan" title="整套地理讲义：每章一个能动手的模拟" sub="章节按人教版（2019）高中地理五册教材排，带箭头的章节可以点进去。" />
    </>
  );
}
