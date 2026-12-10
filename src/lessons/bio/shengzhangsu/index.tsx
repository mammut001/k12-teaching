"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ShengzhangsuSim, type SzHandle } from "./sim";

/** Pre-experiment: rooting counts at each concentration (mg/L); step = gradient for the formal experiment. Illustrative data. */
type Ex = { c: number[]; n: number[]; step: number };
const EX: Ex[] = [
  { c: [0, 2, 4, 6, 8, 10], n: [3, 6, 10, 14, 9, 4], step: 0.5 },
  { c: [0, 1, 2, 3, 4, 5], n: [2, 5, 9, 7, 4, 1], step: 0.2 },
  { c: [0, 5, 10, 15, 20, 25], n: [4, 8, 12, 15, 11, 3], step: 1 },
  { c: [0, 0.4, 0.8, 1.2, 1.6, 2.0], n: [3, 5, 9, 12, 13, 6], step: 0.1 },
];
const best = (p: Ex) => p.n.indexOf(Math.max(...p.n));
const lo = (p: Ex) => p.c[best(p) - 1];
const hi = (p: Ex) => p.c[best(p) + 1];
const groups = (p: Ex) => Math.round((hi(p) - lo(p)) / p.step) + 1;
const ok = (x: number, w: number) => near(x, w, 0, 0.001);

const PARTS: PracticePart<Ex>[] = [
  {
    key: "lo",
    label: () => "正式实验应在哪个浓度范围内进行？范围的下限",
    unit: "mg/L",
    answer: lo,
    check: ok,
    hints: () => ["先找生根数最多的浓度。", "最适浓度在它两侧相邻的两个浓度之间。"],
    solution: (p) => (
      <>
        生根最多的是 {p.c[best(p)]} mg/L，最适浓度在 {lo(p)}~{hi(p)} mg/L 之间，下限 {lo(p)} mg/L。
      </>
    ),
    diagnose: (x, p) => (ok(x, p.c[best(p)]) ? "最适浓度不一定恰好是 " + p.c[best(p)] + " mg/L，它可能在两侧相邻浓度之间的任何位置。" : null),
  },
  {
    key: "hi",
    label: () => "范围的上限",
    unit: "mg/L",
    answer: hi,
    check: ok,
    hints: () => ["生根最多的那个浓度右边相邻的浓度。"],
    solution: (p) => <>{hi(p)} mg/L。</>,
  },
  {
    key: "g",
    label: (p) => <>在这个范围内以 {p.step} mg/L 为梯度（含两端浓度）配制溶液，共几组</>,
    unit: "组",
    answer: groups,
    check: ok,
    hints: () => ["组数 = (上限 − 下限) ÷ 梯度 + 1。"],
    solution: (p) => (
      <>
        ({hi(p)} − {lo(p)}) ÷ {p.step} + 1 = {groups(p)} 组。
      </>
    ),
    diagnose: (x, p) => (ok(x, groups(p) - 1) ? "两端的浓度都要做，别忘了 + 1。" : null),
  },
];

export default function ShengzhangsuLesson() {
  const sim = React.useRef<SzHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生长素浓度与根、芽、茎的反应"
        where={
          <>
            人教版 选择性必修 1 · 第五章 植物生命活动的调节
            <br />第一节 植物生长素 · 第二节 其他植物激素 · 第三节 植物生长调节剂的应用 · 第四节 环境因素参与调节植物的生命活动
          </>
        }
        lede="拖动浓度线，看同一浓度的生长素对根、芽、茎的作用有什么不同。再看三个情景：单侧光下茎向光弯曲，横放的幼苗茎向上、根向下，顶芽抑制侧芽——圆点标出了各部位的生长素浓度在曲线上的位置。"
      />
      <Band className="pt-0">
        <ShengzhangsuSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="植物激素" sub="由植物体内产生，能从产生部位运送到作用部位，对植物的生长发育有显著影响的微量有机物。" />
        <ConceptCards
          items={[
            {
              title: "生长素的发现",
              body: (
                <>
                  <p>达尔文：胚芽鞘尖端受单侧光刺激，向下面的伸长区传递某种“影响”。鲍森·詹森：这种影响可以透过琼脂片。拜尔：影响在尖端下部分布不均匀。温特：证明这是一种化学物质，命名为生长素。</p>
                  <p>生长素的化学本质是吲哚乙酸（IAA）。</p>
                </>
              ),
            },
            {
              title: "运输",
              body: (
                <>
                  <p>极性运输：从形态学上端运输到形态学下端，是主动运输。</p>
                  <p>在尖端，单侧光、重力等可以引起生长素的横向运输。成熟组织中可以通过输导组织进行非极性运输。</p>
                </>
              ),
            },
            {
              title: "作用特点",
              body: (
                <>
                  <Fx>浓度较低时促进生长，浓度过高时抑制生长</Fx>
                  <p>不同器官敏感程度：根 &gt; 芽 &gt; 茎。根的向地性、顶端优势都能体现“低促高抑”；茎的向光性、背地性中两侧都是促进，不能体现。</p>
                </>
              ),
            },
            {
              title: "其他植物激素与环境",
              body: (
                <>
                  <p>赤霉素促进细胞伸长和种子萌发；细胞分裂素促进细胞分裂；脱落酸抑制细胞分裂，促进叶和果实衰老、脱落，维持种子休眠；乙烯促进果实成熟。</p>
                  <p>光（光敏色素）、温度、重力等环境因素也参与调节植物的生命活动。</p>
                </>
              ),
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再看曲线" sub="先选一个答案，再按“看图验证”。" />
        <PredictQuiz
          verifyLabel="看图验证"
          items={[
            {
              q: "10⁻⁶ mol/L 的生长素对根和茎的作用分别是？",
              options: ["都促进", "抑制根、促进茎", "促进根、抑制茎", "都抑制"],
              answer: 1,
              explain: "根对生长素最敏感，这个浓度已经超过它的适宜范围而表现为抑制；茎不敏感，同一浓度仍然促进。",
              verify: () => sim.current?.set({ x: -6 }),
            },
            {
              q: "幼苗横放，根向地弯曲生长。原因是根的近地侧？",
              options: ["生长素浓度低，生长慢", "生长素浓度高，生长受抑制", "生长素浓度高，生长快", "没有生长素"],
              answer: 1,
              explain: "重力使生长素在近地侧积累。根对生长素敏感，近地侧浓度高反而抑制生长，远地侧长得快，于是根向下弯。茎的近地侧浓度高、促进作用更强，所以茎向上弯。",
              verify: () => sim.current?.set({ scene: "flat" }),
            },
            {
              q: "去掉顶芽后，侧芽会？",
              options: ["停止生长", "开始生长、发育成侧枝", "没有变化"],
              answer: 1,
              explain: "顶芽产生的生长素向下运输，积累在侧芽处，侧芽对生长素敏感而受抑制（顶端优势）。去掉顶芽，侧芽处浓度降低，抑制解除。果树修剪、棉花打顶都利用了这一点。",
              verify: () => sim.current?.set({ scene: "apex", cut: true }),
            },
            {
              q: "茎在单侧光下向光弯曲，能否体现“高浓度抑制生长”？",
              options: ["能，向光侧被抑制", "不能，两侧都是促进，只是背光侧促进得更多"],
              answer: 1,
              explain: "单侧光使生长素从向光侧移向背光侧。两侧浓度都在茎的促进范围内，背光侧促进作用更强、长得更快，所以向光弯曲。",
              verify: () => sim.current?.set({ scene: "light" }),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：探索促进插条生根的最适浓度</h2>}
          stem={(p, i, n) => (
            <div>
              <p>
                第 {i + 1} 题（共 {n} 题）：用某种生长素类调节剂处理插条做预实验，结果如下（数据为示意）：
              </p>
              <div className="mt-2 overflow-x-auto">
                <table className="border-collapse text-[14px]">
                  <tbody>
                    <tr>
                      <th className="border px-2 py-1 text-left font-normal">浓度 / (mg·L⁻¹)</th>
                      {p.c.map((c) => (
                        <td key={c} className="border px-2 py-1 text-center">
                          {c}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th className="border px-2 py-1 text-left font-normal">平均生根数</th>
                      {p.n.map((n, k) => (
                        <td key={k} className="border px-2 py-1 text-center">
                          {n}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>预实验可以为正式实验摸索条件，检验实验设计的科学性和可行性，避免盲目开展实验。</li>
              <li>浓度为 0 的一组是对照组；生根数少于对照组的浓度，说明起了抑制作用。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={BIO} current="shengzhangsu" title="整套生物讲义：每章一个能动手的实验" sub="章节按人教版（2019）高中生物学五册教材排。" />
    </>
  );
}
