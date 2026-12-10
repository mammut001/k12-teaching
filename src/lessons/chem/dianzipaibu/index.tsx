"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { DzpbSim, info, type DzpbHandle } from "./sim";

type Ex = { z: number };
const EX: Ex[] = [{ z: 16 }, { z: 26 }, { z: 24 }, { z: 17 }, { z: 29 }];
const eq = (a: number, w: number) => a === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "conf",
    label: (p) => <>{info(p.z).el.name}原子的未成对电子数</>,
    unit: "",
    answer: (p) => info(p.z).unpaired,
    check: eq,
    hints: (p) => ["先写电子排布式，再画出最外面几个能级的轨道表示式。", "洪特规则：同一能级的电子先分占不同轨道、自旋相同，然后再配对。", <>{info(p.z).el.sym}：{info(p.z).conf}</>],
    solution: (p) => <>{info(p.z).conf}，价电子 {info(p.z).val}，按洪特规则排布后有 {info(p.z).unpaired} 个未成对电子。</>,
  },
  {
    key: "val",
    label: () => "价电子数",
    unit: "",
    answer: (p) => info(p.z).valN,
    check: eq,
    hints: () => ["主族元素：价电子 = 最外层电子（ns、np）。", "过渡元素（第四周期 Sc–Zn）：价电子包括 3d 和 4s。", "Cr、Cu 的 4s 只有 1 个电子。"],
    solution: (p) => <>价电子排布 {info(p.z).val}，共 {info(p.z).valN} 个价电子。</>,
  },
  {
    key: "orb",
    label: () => "电子占据的原子轨道数",
    unit: "",
    answer: (p) => info(p.z).occupied,
    check: eq,
    hints: () => ["s 能级 1 个轨道，p 能级 3 个，d 能级 5 个。", "只要轨道里有电子（1 个或 2 个）就算占据。", "未填满的能级，按洪特规则数一数用了几个轨道。"],
    solution: (p) => <>共占据 {info(p.z).occupied} 个轨道（{info(p.z).subs.map((s) => `${s.n}${s.l}`).join("、")} 中有电子的轨道）。</>,
  },
];

export default function DzpbLesson() {
  const sim = React.useRef<DzpbHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="核外电子排布"
        where={
          <>
            人教版 选择性必修 2 · 第一章 原子结构与性质
            <br />第一节 原子结构
          </>
        }
        lede="拖动原子序数，看电子怎样一个个填进轨道：先低后高、一个轨道最多两个且自旋相反、同一能级先分占再配对。"
      />
      <Band className="pt-0">
        <DzpbSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle title="三条排布规则" sub="基态原子的电子排布遵循构造原理和这三条规则。" />
        <ConceptCards
          items={[
            { title: "能量最低原理", body: (<><p>电子先填能量低的能级：</p><Fx>1s 2s 2p 3s 3p 4s 3d 4p</Fx><p>4s 比 3d 先填（能级交错），但书写时按能层顺序写 3d 在 4s 前。</p></>) },
            { title: "泡利原理", body: (<><p>一个原子轨道最多容纳 2 个电子，且自旋相反。</p><p>所以 s 最多 2 个、p 最多 6 个、d 最多 10 个电子。</p></>) },
            { title: "洪特规则", body: (<><p>同一能级的电子优先分占不同轨道，且自旋平行。</p><p>N 的 2p³：三个电子分占三个 2p 轨道。</p></>) },
            { title: "特例：Cr 和 Cu", body: (<><Fx>Cr：[Ar]3d⁵4s¹</Fx><Fx>Cu：[Ar]3d¹⁰4s¹</Fx><p>d 轨道半充满或全充满时能量更低、更稳定。</p></>) },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="先猜，再填电子" sub="先选一个答案，再按“填电子看看”。" />
        <PredictQuiz
          verifyLabel="填电子看看"
          items={[
            {
              q: "K（19 号）的最后一个电子填入哪个能级？",
              options: ["3d", "4s", "3p", "4p"],
              answer: 1,
              explain: "按构造原理，4s 能量低于 3d，第 19 个电子先进入 4s：K 是 [Ar]4s¹。3d 要到 21 号 Sc 才开始填。",
              verify: () => sim.current?.show(19),
            },
            {
              q: "N 原子的 3 个 2p 电子怎样排布？",
              options: ["两个配对在一个轨道，一个单独", "分占三个轨道，自旋相同", "分占三个轨道，自旋各不相同", "都在一个轨道"],
              answer: 1,
              explain: "洪特规则：同一能级的电子先分占不同轨道且自旋平行，所以 N 有 3 个未成对电子。",
              verify: () => sim.current?.show(7),
            },
            {
              q: "Cr（24 号）的价电子排布是？",
              options: ["3d⁴4s²", "3d⁵4s¹", "3d⁶", "4s²4p⁴"],
              answer: 1,
              explain: "3d⁵ 半充满更稳定，所以一个 4s 电子跑到 3d，Cr 是 [Ar]3d⁵4s¹，有 6 个未成对电子。",
              verify: () => sim.current?.show(24),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：从排布式读信息</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：对于 {info(p.z).el.sym}（{p.z} 号元素，{info(p.z).el.name}）的基态原子，求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>先写出完整的电子排布式，答案都能从里面读出来。</li>
              <li>可以在上面的模拟里把 Z 调到这个元素检查（先自己算）。</li>
            </ul>
          }
        />
      </Band>

      <ChapterMap course={CHEM} current="dianzipaibu" title="整套化学讲义：每章一个能动手的实验" sub="章节按人教版（2019）五册教材排。" />
    </>
  );
}
