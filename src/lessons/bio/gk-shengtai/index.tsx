"use client";

import Link from "next/link";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { BIO } from "@/lib/curriculum";

import { ExamProblem, KeepPracticing, Ladder, Pitfalls, ScoreSteps, Sources, Tag } from "../../gaokao/kit";
import { GkShengtaiSim } from "./sim";

/** a: producer assimilation; b: primary consumer intake; c: its faeces; d: its respiration. kJ·m⁻²·a⁻¹, illustrative. */
type Ex = { a: number; b: number; c: number; d: number };
const EX: Ex[] = [
  { a: 20000, b: 4200, c: 1200, d: 1800 },
  { a: 15000, b: 2600, c: 800, d: 1100 },
  { a: 24000, b: 5000, c: 1400, d: 2200 },
  { a: 8000, b: 1500, c: 540, d: 600 },
];
const A2 = (p: Ex) => p.b - p.c;

const PARTS: PracticePart<Ex>[] = [
  {
    key: "A",
    label: () => "初级消费者的同化量",
    unit: "kJ·m⁻²·a⁻¹",
    answer: A2,
    check: (v, w) => near(v, w, 0, 0.5),
    hints: () => ["同化量 = 摄入量 − 粪便量。"],
    solution: (p) => (
      <>
        {p.b} − {p.c} = {A2(p)}。
      </>
    ),
    diagnose: (v, p) => (near(v, p.b, 0, 0.5) ? "摄入量里还包括粪便，粪便中的能量没有被同化。" : null),
  },
  {
    key: "g",
    label: () => "初级消费者用于生长、发育和繁殖的能量",
    unit: "kJ·m⁻²·a⁻¹",
    answer: (p) => A2(p) - p.d,
    check: (v, w) => near(v, w, 0, 0.5),
    hints: () => ["同化量 = 呼吸散失 + 用于生长、发育和繁殖。"],
    solution: (p) => (
      <>
        {A2(p)} − {p.d} = {A2(p) - p.d}。
      </>
    ),
    diagnose: (v, p) => (near(v, p.b - p.d, 0, 0.5) ? "要先用同化量，不是摄入量。" : null),
  },
  {
    key: "e",
    label: () => "第一营养级到第二营养级的能量传递效率",
    unit: "%",
    answer: (p) => (A2(p) / p.a) * 100,
    check: (v, w) => near(v, w, 0, 0.05),
    hints: () => ["传递效率 = 下一营养级的同化量 ÷ 上一营养级的同化量 × 100%。"],
    solution: (p) => (
      <>
        {A2(p)} ÷ {p.a} × 100% = {(A2(p) / p.a) * 100}%。
      </>
    ),
    diagnose: (v, p) => (near(v, (p.b / p.a) * 100, 0, 0.05) ? "分子要用同化量，不能用摄入量。" : null),
  },
];

export default function GkShengtai() {
  return (
    <>
      <LessonHeader
        back={{ href: "/bio", label: "生物目录" }}
        title="生物高考专题四：生态系统综合"
        where={
          <>
            高考大题专题 · 种群、群落与生态系统综合题（约 10 分）
            <br />
            用到：<Link className="underline" href="/bio/zhongqun">种群</Link> · <Link className="underline" href="/bio/qunluo">群落的种间关系</Link> · <Link className="underline" href="/bio/nengliang">能量流动</Link>
          </>
        }
        lede="生态大题通常以一个保护区、一片湿地或一种生态工程为情境，从种群（数量变化的原因）问到群落（生态位、种间关系），再到生态系统（营养级、能量流动、稳定性）。计算题几乎都绕着一句话：同化量 = 摄入量 − 粪便量 = 呼吸 + 用于生长发育繁殖。"
      />

      <Band className="pt-0">
        <BandTitle title="真题怎么考" />
        <Sources
          items={[
            {
              title: "2026 年高考生物全国卷 第 32 题",
              what: "以黑颈鹤自然保护区为情境，考查营养级、种群数量的调节、生态位的调查，以及种群数量增加的原因。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742548.shtml",
              site: "教育部教育考试院：2026 年高考生物全国卷试题评析",
            },
            {
              title: "2026 年高考生物全国卷 第 3 题",
              what: "考查生态系统的稳定性与负反馈调节、信息传递之间的关系。",
              href: "https://www.eol.cn/news/yaowen/202606/t20260608_2742548.shtml",
              site: "同上评析",
            },
          ]}
          note="真题原文不转载，只写出处和考点；下面的题目是本站照着这一题型写的。"
        />
      </Band>

      <Band ruled>
        <BandTitle title="从课本到考题：三级台阶" />
        <Ladder
          rungs={[
            {
              level: "第一级 · 课本",
              kind: "原创",
              lesson: { href: "/bio/nengliang", title: "能量流动与能量金字塔" },
              q: <>生产者固定 10000 kJ 能量，传递效率按 10% 计算，次级消费者能得到多少？</>,
              a: <>10000 × 10% × 10% = 100 kJ。</>,
            },
            {
              level: "第二级 · 变式",
              kind: "原创",
              adds: "给一张“摄入、粪便、呼吸”的数据表，要自己算同化量和传递效率",
              q: <>初级消费者摄入 4200、粪便 1200、呼吸 1800（kJ·m⁻²·a⁻¹），生产者同化 20000。传递效率是多少？</>,
              a: <>同化 = 4200 − 1200 = 3000；3000 ÷ 20000 = 15%。</>,
            },
            {
              level: "第三级 · 高考",
              kind: "改编",
              adds: "放进保护区情境：种群数量变化的原因、生态位调查的内容、营养级和稳定性",
              q: <>见下面的完整大题。</>,
              a: <>“原因”类设问从 K 值（食物、栖息地、天敌）和出生率、死亡率去答。</>,
            },
          ]}
        />
      </Band>

      <Band ruled>
        <BandTitle title="同化量的分配" sub="调节传递效率和呼吸比例，看每个营养级的能量分到哪里去、表格里的数怎样联动。" />
        <div className="mt-6">
          <GkShengtaiSim />
        </div>
      </Band>

      <Band ruled>
        <BandTitle title="完整大题，按得分点批改" />
        <ExamProblem
          kind="改编"
          from="仿 2026 年高考生物全国卷第 32 题的情境方向（黑颈鹤保护区、营养级、种群数量变化、生态位）；数据与设问为本站原创"
          score={12}
          stem={
            <>
              某高原湿地保护区建立后，越冬黑颈鹤的数量由十年前的约 300 只增加到约 900 只。黑颈鹤主要取食农田遗落的青稞、湿地植物的根茎，也捕食昆虫、小鱼等。研究人员测得该湿地某条食物链中，第一营养级同化量为 2.0 × 10⁴ kJ·m⁻²·a⁻¹，第二营养级摄入量为 4.2 × 10³、粪便量为 1.2 × 10³ kJ·m⁻²·a⁻¹（数据为示意）。
            </>
          }
          parts={[
            { text: "黑颈鹤在该生态系统中占据哪些营养级？", score: 2 },
            { text: "从环境容纳量的角度，分析保护区建立后黑颈鹤数量增加的原因（答两点）；", score: 3 },
            { text: "研究黑颈鹤的生态位，通常要研究哪些方面？", score: 3 },
            { text: "计算第一营养级到第二营养级的能量传递效率；第二营养级粪便中的能量属于哪个营养级的同化量？", score: 4 },
          ]}
        />
        <ScoreSteps
          steps={[
            { part: 1, pts: 2, text: <>第二营养级（取食植物）和第三营养级（捕食昆虫、小鱼）等。</>, why: "杂食动物不止占一个营养级。" },
            { part: 2, pts: 3, text: <>栖息地得到保护和恢复、食物更充足、人为干扰（捕猎等）减少，使环境容纳量（K 值）增大；出生率提高、死亡率降低（任答两点合理即可）。</> },
            { part: 3, pts: 3, text: <>栖息地（所处的空间位置）、食物（占用资源的情况）、天敌以及与其他物种的关系等。</> },
            { part: 4, pts: 3, text: <>第二营养级同化量 = 4.2 × 10³ − 1.2 × 10³ = 3.0 × 10³；传递效率 = 3.0 × 10³ ÷ 2.0 × 10⁴ × 100% = 15%。</> },
            { part: 4, pts: 1, text: <>第一营养级。</>, why: "粪便是“吃了没同化”的部分，仍属于上一营养级，最终流向分解者。" },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={
            <h2 className="flex flex-wrap items-center gap-2 text-[clamp(26px,3.4vw,36px)] font-bold">
              能量流动数据表 <Tag kind="原创" />
            </h2>
          }
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：某生态系统中，生产者同化量为 {p.a}，初级消费者摄入量为 {p.b}、粪便量为 {p.c}、呼吸散失量为 {p.d}（单位：kJ·m⁻²·a⁻¹，数据为示意）。
            </p>
          )}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>摄入量 − 粪便量 = 同化量；同化量 − 呼吸 = 用于生长、发育和繁殖。</li>
              <li>传递效率是相邻两个营养级同化量之比，不是两个个体之比。</li>
            </ul>
          }
        />
      </Band>

      <Band ruled>
        <BandTitle title="常见失分点" />
        <Pitfalls
          items={[
            "用摄入量代替同化量计算传递效率。",
            "把某营养级粪便中的能量算作该营养级流向分解者的能量（应属于上一营养级）。",
            "杂食动物只写一个营养级。",
            "“种群数量增加的原因”只写“受到保护”，没有落到食物、栖息地、K 值或出生率、死亡率上。",
            "生态位只写“栖息地”，漏掉食物、天敌和与其他物种的关系。",
            "稳定性题把“负反馈”写成“正反馈”，或者把抵抗力稳定性和恢复力稳定性混淆。",
          ]}
        />
      </Band>

      <KeepPracticing bank="bio" topic="生态系统" />

      <ChapterMap course={BIO} current="gk-shengtai" only={["sw-gk"]} title="生物高考大题专题" sub="每个专题：真题出处 → 三级台阶 → 互动图 → 按得分点批改 → 原创练习。" />
    </>
  );
}
