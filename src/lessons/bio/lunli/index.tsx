"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { LunliSim, type LlHandle } from "./sim";

/** PCR starting from one DNA molecule, n cycles. */
type Ex = { n: number };
const EX: Ex[] = [{ n: 3 }, { n: 4 }, { n: 5 }, { n: 6 }];
const ok = (x: number, w: number) => near(x, w, 0, 0.01);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "dna",
    label: (p) => <>以 1 个 DNA 分子为模板，经过 {p.n} 次循环，得到多少个 DNA 分子</>,
    unit: "个",
    answer: (p) => 2 ** p.n,
    check: ok,
    hints: () => ["每次循环 DNA 数目加倍。"],
    solution: (p) => (
      <>
        2<sup>{p.n}</sup> = {2 ** p.n} 个。
      </>
    ),
    diagnose: (x, p) => (ok(x, 2 * p.n) ? "是每次翻倍（2ⁿ），不是每次加 2。" : null),
  },
  {
    key: "primer",
    label: () => "一共消耗了多少个引物",
    unit: "个",
    answer: (p) => 2 ** (p.n + 1) - 2,
    check: ok,
    hints: (p) => ["每条新合成的 DNA 链都要 1 个引物。", <>{2 ** p.n} 个 DNA 共 {2 ** (p.n + 1)} 条链，其中 2 条是原来的模板链。</>],
    solution: (p) => (
      <>
        2 × {2 ** p.n} − 2 = {2 ** (p.n + 1) - 2} 个。
      </>
    ),
    diagnose: (x, p) => (ok(x, 2 ** (p.n + 1)) ? "原来的 2 条模板链不是新合成的，不消耗引物。" : null),
  },
  {
    key: "target",
    label: () => "其中两条链都恰好是两个引物之间长度的 DNA（目标片段）有多少个",
    unit: "个",
    answer: (p) => 2 ** p.n - 2 * p.n,
    check: ok,
    hints: () => ["不是目标片段的 DNA，至少有一条链比目标片段长（含最初的模板链，或由它复制出的长链）。", "n 次循环后，这样的 DNA 共有 2n 个，可以先画出 n = 3 的情况验证。"],
    solution: (p) => (
      <>
        2<sup>{p.n}</sup> − 2 × {p.n} = {2 ** p.n - 2 * p.n} 个。第 3 次循环才第一次出现两条链等长的目标 DNA。
      </>
    ),
  },
];

export default function LunliLesson() {
  const sim = React.useRef<LlHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物技术的安全性与伦理问题：辨析"
        where={
          <>
            人教版 选择性必修 3 · 第四章 生物技术的安全性与伦理问题
            <br />第一节 转基因产品的安全性 · 第二节 关注生殖性克隆人 · 第三节 禁止生物武器
          </>
        }
        lede="逐条判断下面的说法是否正确，每判断一条都会给出理由。这一章没有计算，但需要把事实、科学依据和伦理考量分清楚；页面最后附一组 PCR 计算题，复习第三章。"
      />
      <Band className="pt-0">
        <LunliSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="理性看待生物技术" sub="生物技术是一把双刃剑：既要积极发展，也要依法监管、尊重伦理。" />
        <ConceptCards
          items={[
            {
              title: "转基因产品的安全性",
              body: (
                <>
                  <p>争论集中在食物安全、生物安全和环境安全三个方面。</p>
                  <p>我国：研究上要大胆、推广上要慎重、管理上要严格；转基因产品要经过安全评价，农业转基因生物实行标识制度。</p>
                </>
              ),
            },
            {
              title: "生殖性克隆与治疗性克隆",
              body: (
                <>
                  <Fx>对生殖性克隆人：不赞成、不允许、不支持、不接受</Fx>
                  <p>治疗性克隆以获得用于治疗的细胞、组织、器官为目的，我国不反对，但同样要严格监管。</p>
                </>
              ),
            },
            {
              title: "试管婴儿与设计试管婴儿",
              body: (
                <>
                  <p>试管婴儿主要解决不孕不育问题；设计试管婴儿在胚胎移植前进行遗传学诊断，可用于避免某些遗传病，但滥用可能带来伦理问题。</p>
                </>
              ),
            },
            {
              title: "禁止生物武器",
              body: (
                <>
                  <p>生物武器包括致病菌类、病毒类、生化毒剂类等，以及经过基因重组的致病菌等。</p>
                  <p>我国在任何情况下不发展、不生产、不储存生物武器，并反对生物武器及其技术和设备的扩散。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看解析" sub="先选一个答案，再按“看解析”，上面对应的卡片会高亮。" />
        <PredictQuiz
          verifyLabel="看解析"
          items={[
            {
              q: "下列哪一项属于转基因生物的“环境安全”问题？",
              options: ["转基因食品可能含有过敏原", "外源基因通过花粉传给近缘野生植物", "转基因食品价格较高"],
              answer: 1,
              explain: "基因扩散到近缘物种、影响生态系统，属于环境安全。过敏原等属于食物安全。",
              verify: () => sim.current?.focus(0),
            },
            {
              q: "我国政府对克隆人的态度，表述正确的是？",
              options: ["支持生殖性克隆，反对治疗性克隆", "不赞成、不允许、不支持、不接受任何生殖性克隆人实验，不反对治疗性克隆", "两者都完全禁止研究"],
              answer: 1,
              explain: "生殖性克隆人严重违反伦理；治疗性克隆在严格监管下可以进行。",
              verify: () => sim.current?.focus(4),
            },
            {
              q: "大面积种植抗虫棉多年后，害虫对其毒蛋白的抗性往往增强。从进化角度看，原因是？",
              options: ["毒蛋白使害虫产生了抗性变异", "抗虫棉对害虫的抗性变异进行了选择", "害虫的基因不会改变"],
              answer: 1,
              explain: "抗性变异原本就存在（不定向），抗虫棉起选择作用，使抗性基因频率升高。",
              verify: () => sim.current?.focus(9),
            },
            {
              q: "关于设计试管婴儿，正确的是？",
              options: ["与试管婴儿完全相同", "胚胎移植前要进行遗传学诊断，伦理争议更多", "不需要体外受精"],
              answer: 1,
              explain: "两者都需要体外受精和胚胎移植；设计试管婴儿多了胚胎植入前的遗传学诊断。",
              verify: () => sim.current?.focus(6),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">附：PCR 的计算（复习第三章）</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：用一对引物扩增某目的基因，起始时只有 1 个 DNA 分子，进行 {p.n} 次循环。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>n 次循环：DNA 2ⁿ 个，链 2ⁿ⁺¹ 条，消耗引物 2ⁿ⁺¹ − 2 个。</li>
              <li>两条链都等长的目标 DNA：2ⁿ − 2n 个。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="lunli" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
