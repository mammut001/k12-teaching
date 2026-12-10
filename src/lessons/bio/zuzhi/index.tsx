"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ZuzhiSim, type ZzHandle } from "./sim";

/** Target concentrations (mg/L) in a medium of V mL, made from stock solutions of s mg/mL. */
type Ex = { naa: number; ba: number; s: number; V: number };
const EX: Ex[] = [
  { naa: 0.5, ba: 2.0, s: 0.1, V: 500 },
  { naa: 2.0, ba: 0.5, s: 0.2, V: 1000 },
  { naa: 1.0, ba: 1.0, s: 0.5, V: 250 },
  { naa: 0.2, ba: 1.0, s: 0.1, V: 200 },
];
const vol = (conc: number, p: Ex) => (conc * p.V) / 1000 / p.s;
const r2 = (x: number) => Math.round(x * 100) / 100;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "naa",
    label: () => "需要量取 NAA 母液多少毫升",
    unit: "mL",
    answer: (p) => vol(p.naa, p),
    check: (x, w) => near(x, w, 0.005, 0.01),
    hints: (p) => [<>{p.V} mL 培养基中需要 NAA {p.naa} × {p.V / 1000} = {r2((p.naa * p.V) / 1000)} mg。</>, <>母液每毫升含 {p.s} mg。</>],
    solution: (p) => (
      <>
        {r2((p.naa * p.V) / 1000)} ÷ {p.s} = {r2(vol(p.naa, p))} mL。
      </>
    ),
    diagnose: (x, p) => (near(x, (p.naa * p.V) / 1000, 0.005, 0.01) ? "这是需要的质量（mg），还要除以母液浓度换成体积。" : near(x, (p.naa * p.V) / p.s, 0.005, 0.01) ? "单位：mg/L 乘以 mL 前要先把 mL 换成 L。" : null),
  },
  {
    key: "ba",
    label: () => "需要量取 6-BA 母液多少毫升",
    unit: "mL",
    answer: (p) => vol(p.ba, p),
    check: (x, w) => near(x, w, 0.005, 0.01),
    hints: () => ["同样先算质量，再除以母液浓度。"],
    solution: (p) => (
      <>
        {p.ba} × {p.V / 1000} ÷ {p.s} = {r2(vol(p.ba, p))} mL。
      </>
    ),
  },
  {
    key: "r",
    label: () => "生长素类与细胞分裂素类用量的比值",
    unit: "",
    answer: (p) => p.naa / p.ba,
    check: (x, w) => near(x, w, 0.005, 0.01),
    hints: () => ["比值 = NAA 浓度 ÷ 6-BA 浓度。比值高有利于生根，低有利于生芽。"],
    solution: (p) => (
      <>
        {p.naa} ÷ {p.ba} = {r2(p.naa / p.ba)}，{p.naa / p.ba > 2 ? "有利于生根" : p.naa / p.ba < 0.5 ? "有利于生芽" : "有利于愈伤组织的形成"}。
      </>
    ),
  },
];

export default function ZuzhiLesson() {
  const sim = React.useRef<ZzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="植物组织培养：激素比例决定生根还是生芽"
        where={
          <>
            人教版 选择性必修 3 · 第二章 细胞工程
            <br />第一节 植物细胞工程 · 第二节 动物细胞工程 · 第三节 胚胎工程
          </>
        }
        lede="把一小块叶片接种到培养基上，先脱分化形成愈伤组织，再分化长出根或芽。拖动生长素和细胞分裂素的浓度：生长素多时生根，细胞分裂素多时生芽，两者相当时愈伤组织不断增殖。"
      />
      <Band className="pt-0">
        <ZuzhiSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="细胞工程" sub="在细胞、细胞器或组织水平上，有目的地获得特定的细胞、组织、器官、个体或其产品。" />
        <ConceptCards
          items={[
            {
              title: "植物组织培养",
              body: (
                <>
                  <Fx>离体的植物器官、组织或细胞 →（脱分化）愈伤组织 →（再分化）完整植株</Fx>
                  <p>原理是植物细胞的全能性。整个过程要无菌操作；再分化阶段需要光照。</p>
                </>
              ),
            },
            {
              title: "植物体细胞杂交",
              body: (
                <>
                  <p>用纤维素酶和果胶酶去除细胞壁得到原生质体，诱导融合（PEG、电融合等），杂种细胞再生出细胞壁，经组织培养得到杂种植株。</p>
                  <p>打破了生殖隔离，实现远缘杂交育种。</p>
                </>
              ),
            },
            {
              title: "动物细胞培养与核移植",
              body: (
                <>
                  <p>动物细胞培养需要无菌、无毒的环境，营养（常加入血清），适宜温度和 pH，95% 空气 + 5% CO₂（维持 pH）。</p>
                  <p>体细胞核移植的原理是动物细胞核的全能性，可以获得克隆动物。</p>
                </>
              ),
            },
            {
              title: "单克隆抗体与胚胎工程",
              body: (
                <>
                  <p>B 淋巴细胞与骨髓瘤细胞融合，用选择培养基筛选出杂交瘤细胞，再经克隆化培养和抗体检测，得到能分泌所需抗体的杂交瘤细胞。</p>
                  <p>胚胎工程：体外受精、胚胎移植、胚胎分割等。胚胎分割时要将内细胞团均等分割。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再培养" sub="先选一个答案，再按“培养看看”。" />
        <PredictQuiz
          verifyLabel="培养看看"
          items={[
            {
              q: "生长素用量比细胞分裂素用量的比值高时，有利于？",
              options: ["生根", "生芽", "愈伤组织形成", "什么都不长"],
              answer: 0,
              explain: "比值高有利于根的分化，比值低有利于芽的分化，比值适中促进愈伤组织形成。",
              verify: () => sim.current?.set({ a: 2.5, c: 0.5 }),
            },
            {
              q: "想让愈伤组织长出芽，应该？",
              options: ["提高生长素比例", "提高细胞分裂素比例", "两种激素都不加"],
              answer: 1,
              explain: "细胞分裂素相对多时，有利于芽的分化。生产上常先诱导生芽，再转到生根培养基上诱导生根。",
              verify: () => sim.current?.set({ a: 0.3, c: 2.0 }),
            },
            {
              q: "叶片小块形成愈伤组织的过程叫做？",
              options: ["再分化", "脱分化", "细胞分化", "细胞癌变"],
              answer: 1,
              explain: "已经分化的细胞失去特有的结构和功能，转变成未分化的细胞，叫脱分化。愈伤组织再长出根和芽叫再分化。",
              verify: () => sim.current?.set({ a: 1, c: 1, day: 8 }),
            },
            {
              q: "两种激素都几乎不加，外植体会？",
              options: ["正常形成愈伤组织", "几乎不生长", "直接长成完整植株"],
              answer: 1,
              explain: "诱导愈伤组织和再分化都需要一定比例的生长素和细胞分裂素。",
              verify: () => sim.current?.set({ a: 0, c: 0.1 }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：配制诱导培养基</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：配制 {p.V} mL 培养基，要求 NAA {p.naa} mg/L、6-BA {p.ba} mg/L。两种激素的母液浓度都是 {p.s} mg/mL（数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>所需质量 = 目标浓度（mg/L）× 体积（L）；所需母液体积 = 质量 ÷ 母液浓度。</li>
              <li>NAA 是生长素类调节剂，6-BA 是细胞分裂素类调节剂。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="zuzhi" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
