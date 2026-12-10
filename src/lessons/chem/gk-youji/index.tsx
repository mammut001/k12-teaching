"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";

import { ExamProblem, Ladder, Pitfalls, ScoreSteps, Sources, Tag, KeepPracticing } from "../../gaokao/kit";
import { GkYoujiSim } from "./sim";

/** Restricted-isomer counting, with the answers worked out by hand below. */
type Ex = { f: string; cond: string; n: number; min: number; how: string; minWho: string };
const EX: Ex[] = [
  { f: "C₈H₁₀", cond: "属于芳香烃", n: 4, min: 2, how: "乙苯 1 种；二甲苯邻、间、对 3 种。", minWho: "对二甲苯：苯环上 1 种氢、甲基上 1 种氢，2 组峰（6 : 4）。" },
  { f: "C₇H₈O", cond: "含苯环且遇 FeCl₃ 溶液显紫色", n: 3, min: 4, how: "必须有酚羟基：−OH 与 −CH₃ 在苯环上邻、间、对 3 种（苯甲醇、苯甲醚不显色）。", minWho: "对甲基苯酚：苯环 2 种、−CH₃、−OH，共 4 组峰。" },
  { f: "C₈H₈O₂", cond: "含苯环且属于酯类", n: 6, min: 4, how: "HCOOCH₂C₆H₅、CH₃COOC₆H₅、C₆H₅COOCH₃ 各 1 种；HCOO− 与 −CH₃ 在苯环上邻、间、对 3 种。", minWho: "如苯甲酸甲酯：苯环 3 种 + −CH₃，4 组峰（对位甲酸酯也是 4 组）。" },
  { f: "C₈H₈O₂", cond: "能发生银镜反应且遇 FeCl₃ 溶液显紫色", n: 13, min: 5, how: "−OH、−CHO、−CH₃ 三个不同取代基 10 种；−OH 与 −CH₂CHO 邻、间、对 3 种。", minWho: "对羟基苯乙醛：苯环 2 种 + −OH + −CH₂ + −CHO，5 组峰。" },
];
const int = (a: number, w: number) => a === w;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "n",
    label: () => "符合条件的同分异构体（不考虑立体异构）共有几种",
    unit: "种",
    answer: (e) => e.n,
    check: int,
    hints: (e) => ["先算不饱和度，把条件翻译成“必须有哪些基团”。", "再分情况：苯环上有几个取代基、各是什么。", <>用上面的枚举器把每种情况的取代基选上，数一数。条件：{e.cond}。</>],
    solution: (e) => <>{e.how}共 {e.n} 种。</>,
  },
  {
    key: "min",
    label: () => "其中核磁共振氢谱峰数最少的结构有几组峰",
    unit: "组",
    answer: (e) => e.min,
    check: int,
    hints: () => ["越对称，等效氢越少：先看对位二取代。", "别忘了取代基自己身上的氢。"],
    solution: (e) => <>{e.minWho}</>,
  },
];

export default function GkYouji() {
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="化学高考专题四：有机合成与推断"
        where={
          <>
            高考大题专题 · 有机合成与推断题（约 15 分）
            <br />
            用到：<Link className="underline" href="/chem/tongfenyigou">同分异构体与核磁氢谱</Link> · <Link className="underline" href="/chem/guannengtuan">官能团的转化与鉴别</Link>
          </>
        }
        lede="有机大题的分最难拿的是“限定条件的同分异构体”：课本只数过碳链异构，高考要你把条件翻译成基团，再把基团放到苯环上一个个数，最后用核磁氢谱挑出唯一的结构。这一页给你一个能把苯环上所有位置都摆出来的枚举器。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考化学全国卷 第 29 题",
              what: "以合成一种医学影像示踪剂为情境，考查官能团、同分异构体的书写、核磁共振氢谱分析、反应类型和合成路线设计。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742547.shtml",
              site: "教育部教育考试院：2026 年高考化学全国卷试题评析",
            },
            {
              title: "2026 年高考化学全国卷 第 9 题",
              what: "有机化学基础选择题：基本结构、反应类型、鉴别方法和官能团。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742547.shtml",
              site: "同上评析",
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/chem/tongfenyigou", title: "同分异构体与核磁氢谱" },
              q: <>C₅H₁₂ 有几种同分异构体？其中一氯代物只有 1 种的是哪一种？</>,
              a: <>3 种（正戊烷、异戊烷、新戊烷）；新戊烷 C(CH₃)₄ 只有 1 种氢。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "碳链换成苯环：要数取代基在环上的位置",
              q: <>分子式为 C₈H₁₀ 的芳香烃有几种？核磁氢谱只有 2 组峰的是哪一种？</>,
              a: <>乙苯 + 邻、间、对二甲苯，共 4 种；只有对二甲苯是 2 组峰。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "原创",
              adds: "给出性质条件（银镜、显色、属于酯……），先翻译成基团再数",
              q: <>C₈H₈O₂ 中能发生银镜反应且遇 FeCl₃ 显紫色的芳香化合物有几种？</>,
              a: <>−OH、−CHO、−CH₃ 三个不同取代基 10 种 + −OH、−CH₂CHO 3 种 = 13 种。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="苯环同分异构体枚举器" sub="选好取代基，所有不同的摆法都会列出来，每种都标出核磁氢谱的峰数和峰面积比。" />
        <div className="mt-6">
          <GkYoujiSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年全国卷第 29 题的考查要素（官能团、反应类型、同分异构体、核磁氢谱）；合成路线与设问为本站原创"
          score={13}
          stem={
            <>
              以甲苯为原料合成苯甲酸苄酯 F 的路线如下：
              <br />
              A（C₇H₈）→〔Cl₂，光照〕→ B（C₇H₇Cl）→〔NaOH 水溶液，△〕→ C（C₇H₈O）→〔O₂，Cu，△〕→ D（C₇H₆O）→〔① 银氨溶液，△；② H⁺〕→ E（C₇H₆O₂）；C + E →〔浓硫酸，△〕→ F（C₁₄H₁₂O₂）
            </>
          }
          parts={[
            { text: "A → B 的反应类型是 ______；", score: 2 },
            { text: "C 中官能团的名称是 ______，D 的结构简式是 ______；", score: 2 },
            { text: "写出 B → C 的化学方程式；", score: 3 },
            { text: "E 的同分异构体中，含苯环且能发生银镜反应的共有 ______ 种；其中遇 FeCl₃ 溶液显紫色、且核磁共振氢谱有 4 组峰的结构简式为 ______。", score: 6 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>取代反应（光照下取代甲基上的氢）。</> },
            { part: 2, pts: 1, text: <>羟基。</> },
            { part: 2, pts: 1, text: <>D 为苯甲醛：C₆H₅CHO。</> },
            { part: 3, pts: 3, text: <>C₆H₅CH₂Cl + NaOH →（水，△）C₆H₅CH₂OH + NaCl。</>, why: "条件“NaOH 水溶液、加热”要写在箭头上；醇溶液是消去反应的条件。" },
            { part: 4, pts: 2, text: <>E 为苯甲酸 C₇H₆O₂（不饱和度 5）。能发生银镜反应要有醛基或甲酸酯基：甲酸苯酯 HCOOC₆H₅ 1 种；−OH 与 −CHO 在苯环上邻、间、对 3 种。</> },
            { part: 4, pts: 2, text: <>共 4 种。</>, why: "不要漏掉甲酸酯：HCOO− 也能发生银镜反应。" },
            { part: 4, pts: 2, text: <>遇 FeCl₃ 显紫色要有酚羟基，4 组峰的是对羟基苯甲醛：HO−C₆H₄−CHO（对位）。</>, why: "邻位、间位的苯环上有 4 种氢，共 6 组峰。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              限定条件的同分异构体 <Tag kind="原创" />
            </h2>
          }
          stem={(e, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：分子式为 {e.f}，且{e.cond}的有机物。求：
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>“遇 FeCl₃ 显紫色”= 有酚羟基；“能发生银镜反应”= 有 −CHO 或 HCOO−；“能与 NaHCO₃ 反应放气”= 有 −COOH。</li>
              <li>每种情况在上面的枚举器里摆一摆，数完再相加。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "不先算不饱和度，结果漏掉一类结构（比如甲酸酯）。",
            "三个不同取代基数成 6 种：两相同才是 6 种，三个都不同是 10 种。",
            "数核磁峰时只数苯环上的氢，忘了取代基上的氢。",
            "反应条件写错：卤代烃“NaOH 水溶液”是水解，“NaOH 醇溶液”是消去。",
            "酯化反应漏写可逆号或漏写生成的水。",
            "结构简式里的取代基位置写不清：用“对位”或画出苯环标明。",
          ]}
        />
      </Band>

      <KeepPracticing bank="chem" topic="有机化学" />

      <ChapterMap course={CHEM} current="gk-youji" only={["hx-gk"]} title="化学高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
