"use client";

import * as React from "react";

import { Band, BandTitle } from "@/components/lesson/band";
import { ChapterMap } from "@/components/lesson/chapter-map";
import { ConceptCards, Fx } from "@/components/lesson/concept-cards";
import { LessonHeader } from "@/components/lesson/lesson-header";
import { PredictQuiz } from "@/components/lesson/predict-quiz";
import { near, StepPractice, type PracticePart } from "@/components/lesson/step-practice";
import { CHEM } from "@/lib/curriculum";
import { cn, fm } from "@/lib/utils";

import { EquilibriumSim, type EqSimHandle } from "./sim";

/* ---------------- 三段式例题 ---------------- */
type Ex = { V: number; a: number; b: number; qa: number; qb: number };
const EX: Ex[] = [
  { V: 2, a: 4, b: 1.5, qa: 1, qb: 2 },
  { V: 1, a: 2, b: 0.5, qa: 0.5, qb: 0.5 },
  { V: 2, a: 2, b: 0.5, qa: 0.4, qb: 0.16 },
  { V: 5, a: 3, b: 1, qa: 0.1, qb: 0.1 },
];
const cA = (p: Ex) => (p.a - 2 * p.b) / p.V;
const cB = (p: Ex) => p.b / p.V;
const alpha = (p: Ex) => ((2 * p.b) / p.a) * 100;
const Kof = (p: Ex) => cB(p) / cA(p) ** 2;
const Qof = (p: Ex) => p.qb / p.qa ** 2;
/** Up to three significant figures, for answers like 66.7 or 0.16. */
const f3 = (x: number) => String(+x.toPrecision(3));

const PARTS: PracticePart<Ex>[] = [
  {
    key: "cA",
    label: () => "平衡时 NO₂ 的浓度 c(NO₂)",
    unit: "mol·L⁻¹",
    answer: cA,
    hints: (p) => [
      "先列三段式：起始、转化、平衡三行，单位都用 mol。",
      <>生成 {fm(p.b)} mol N₂O₄ 要消耗多少 NO₂？转化量之比等于化学计量数之比 2 : 1。</>,
      <>
        平衡时 n(NO₂) = {fm(p.a)} − 2 × {fm(p.b)}，再除以体积 {fm(p.V)} L。
      </>,
    ],
    solution: (p) => (
      <>
        转化的 NO₂ 为 2 × {fm(p.b)} = {fm(2 * p.b)} mol，平衡时 n(NO₂) = {fm(p.a)} − {fm(2 * p.b)} = {fm(p.a - 2 * p.b)}{" "}
        mol，c(NO₂) = {fm(p.a - 2 * p.b)} ÷ {fm(p.V)} = {f3(cA(p))} mol·L⁻¹。
      </>
    ),
    diagnose: (x, p) => {
      if (near(x, (p.a - p.b) / p.V)) return "生成 1 mol N₂O₄ 要消耗 2 mol NO₂，转化的 NO₂ 要乘 2。";
      if (p.V !== 1 && near(x, p.a - 2 * p.b)) return "这是物质的量。题目问浓度，还要除以体积。";
      if (near(x, cB(p))) return "这是 N₂O₄ 的平衡浓度，题目问的是 NO₂。";
      if (near(x, p.a / p.V)) return "这是起始浓度，还没减去转化掉的 NO₂。";
      return null;
    },
  },
  {
    key: "alpha",
    label: () => "NO₂ 的平衡转化率 α(NO₂)",
    unit: "%",
    answer: alpha,
    hints: (p) => [
      "转化率 = 转化的量 ÷ 起始的量 × 100%。",
      "转化的 NO₂ 在三段式“转化”那一行，不是 N₂O₄ 的量。",
      <>
        α = 2 × {fm(p.b)} ÷ {fm(p.a)} × 100%
      </>,
    ],
    solution: (p) => (
      <>
        α(NO₂) = {fm(2 * p.b)} ÷ {fm(p.a)} × 100% = {f3(alpha(p))}%。
      </>
    ),
    diagnose: (x, p) => {
      if (near(x, (p.b / p.a) * 100)) return "用的是 N₂O₄ 的量。转化的 NO₂ 是它的 2 倍。";
      if (near(x, ((p.a - 2 * p.b) / p.a) * 100)) return "这是没反应的 NO₂ 所占的比例。转化率算的是反应掉的部分。";
      if (near(x, (2 * p.b) / p.a, 0.02, 0.005)) return "答案要写成百分数，比如 0.75 写成 75。";
      return null;
    },
  },
  {
    key: "K",
    label: () => (
      <>
        该温度下的平衡常数 <i>K</i>（单位可以不写）
      </>
    ),
    unit: "",
    answer: Kof,
    hints: (p) => [
      "K = 生成物浓度幂之积 ÷ 反应物浓度幂之积，幂次就是化学计量数。",
      <>
        这里 <i>K</i> = c(N₂O₄) / c²(NO₂)，代入的是平衡浓度，不是物质的量。
      </>,
      <>
        c(N₂O₄) = {fm(p.b)} ÷ {fm(p.V)} = {f3(cB(p))} mol·L⁻¹，c(NO₂) 用第 (1) 问的结果。
      </>,
    ],
    solution: (p) => (
      <>
        <i>K</i> = c(N₂O₄) / c²(NO₂) = {f3(cB(p))} ÷ {f3(cA(p))}² = {f3(Kof(p))} L·mol⁻¹。
      </>
    ),
    diagnose: (x, p) => {
      if (p.V !== 1 && near(x, p.b / (p.a - 2 * p.b) ** 2)) return "代入的是物质的量。K 要用浓度。";
      if (near(x, cB(p) / cA(p))) return "NO₂ 的化学计量数是 2，c(NO₂) 要平方。";
      if (near(x, cA(p) ** 2 / cB(p))) return "分子分母倒过来了：生成物 N₂O₄ 在分子上。";
      return null;
    },
  },
  {
    key: "Q",
    label: (p) => (
      <>
        同一温度下，某时刻 c(NO₂) = {fm(p.qa)} mol·L⁻¹、c(N₂O₄) = {fm(p.qb)} mol·L⁻¹。计算此时的浓度商 <i>Q</i>
      </>
    ),
    unit: "",
    answer: Qof,
    hints: (p) => [
      <>
        <i>Q</i> 的写法和 <i>K</i> 一样，只是代入这一时刻的浓度。
      </>,
      <>
        <i>Q</i> = {fm(p.qb)} ÷ {fm(p.qa)}²
      </>,
      <>
        算出 <i>Q</i> 再和第 (3) 问的 <i>K</i> 比：<i>Q</i> &lt; <i>K</i> 正向进行，<i>Q</i> &gt; <i>K</i> 逆向进行，相等就是平衡。
      </>,
    ],
    solution: (p) => {
      const q = Qof(p),
        k = Kof(p);
      const rel = Math.abs(q - k) < 1e-6 ? "=" : q < k ? "<" : ">";
      return (
        <>
          <i>Q</i> = {fm(p.qb)} ÷ {fm(p.qa)}² = {f3(q)}。<i>Q</i> {rel} <i>K</i> = {f3(k)}，
          {rel === "="
            ? "此时反应处于平衡状态。"
            : rel === "<"
              ? "所以反应向正反应方向进行，v正 > v逆。"
              : "所以反应向逆反应方向进行，v正 < v逆。"}
        </>
      );
    },
    diagnose: (x, p) => {
      if (near(x, p.qb / p.qa)) return "c(NO₂) 要平方。";
      if (near(x, p.qa ** 2 / p.qb)) return "分子分母倒过来了。";
      return null;
    },
  },
];

/** 三段式 table that fills in once part (1) is solved, with the later answers listed under it. */
function ThreeLine({ p, solved }: { p: Ex; solved: Record<string, boolean> }) {
  const open = solved.cA;
  const q = <b className="text-carmine">?</b>;
  const rows: [string, React.ReactNode, React.ReactNode][] = [
    ["起始 / mol", fm(p.a), "0"],
    ["转化 / mol", open ? fm(2 * p.b) : q, open ? fm(p.b) : q],
    ["平衡 / mol", open ? fm(p.a - 2 * p.b) : q, fm(p.b)],
  ];
  const tag = (k: string, s: string) => <span className={cn(!solved[k] && "font-bold text-carmine")}>{s}</span>;
  return (
    <div className="max-w-[440px]">
      <table className="w-full border-collapse text-[15px]">
        <thead>
          <tr className="border-b border-foreground">
            <th className="py-1.5 pr-3 text-left font-normal text-muted-foreground">三段式</th>
            <th className="py-1.5 text-center font-semibold">2NO₂(g)</th>
            <th className="py-1.5 text-center font-normal text-muted-foreground">⇌</th>
            <th className="py-1.5 text-center font-semibold">N₂O₄(g)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, a, b]) => (
            <tr key={k} className="border-b">
              <td className="py-1.5 pr-3 text-muted-foreground">{k}</td>
              <td className="py-1.5 text-center tabular-nums">{a}</td>
              <td />
              <td className="py-1.5 text-center tabular-nums">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 flex flex-wrap gap-x-4 text-sm">
        {tag("cA", `c(NO₂) = ${solved.cA ? f3(cA(p)) + " mol·L⁻¹" : "?"}`)}
        {tag("alpha", `α = ${solved.alpha ? f3(alpha(p)) + "%" : "?"}`)}
        {tag("K", `K = ${solved.K ? f3(Kof(p)) : "?"}`)}
        {tag("Q", `Q = ${solved.Q ? f3(Qof(p)) : "?"}`)}
      </p>
      <p className="mt-1.5 text-[13px] text-muted-foreground">红色的“?”是要求的量，答对后才显示。</p>
    </div>
  );
}

export default function PinghengLesson() {
  const sim = React.useRef<EqSimHandle>(null);
  return (
    <>
      <LessonHeader
        back={{ href: "/chem", label: "化学目录" }}
        title="化学平衡的移动"
        where={
          <>
            人教版 选择性必修 1 · 第二章 化学反应速率与化学平衡
            <br />第二节 化学平衡 · 影响化学平衡的因素
          </>
        }
        lede={
          <>
            2NO₂(g)<span className="text-[#a5481a] dark:text-[#d9773f]">（红棕色）</span> ⇌ N₂O₄(g)（无色），Δ<i>H</i> &lt; 0。
            注射器里是两者的平衡混合气。改变温度、拉动活塞、加入物质，看颜色和两张图怎样变化，再用 <i>Q</i> 和 <i>K</i> 解释原因。
          </>
        }
      />
      <Band className="pt-0">
        <EquilibriumSim ref={sim} />
      </Band>

      <Band ruled>
        <BandTitle
          title="平衡往哪边移"
          sub="勒夏特列原理：改变影响平衡的一个条件，平衡就向能够减弱这种改变的方向移动。只能减弱，不能抵消。"
        />
        <ConceptCards
          items={[
            {
              title: "判据：比较 Q 和 K",
              body: (
                <>
                  <p>
                    <i>K</i> = c(N₂O₄) / c²(NO₂)。浓度商 <i>Q</i> 写法一样，只是代入任意时刻的浓度。
                  </p>
                  <Fx>
                    <i>Q</i> &lt; <i>K</i>：正向
                  </Fx>
                  <Fx>
                    <i>Q</i> &gt; <i>K</i>：逆向
                  </Fx>
                  <p>
                    <i>K</i> 只随温度变化。浓度、压强、催化剂都改变不了 <i>K</i>。
                  </p>
                </>
              ),
            },
            {
              title: "浓度和压强",
              body: (
                <>
                  <p>
                    加入 NO₂，<i>v</i>正 瞬间变大、<i>v</i>逆 暂时不变，平衡正向移动：速率图上一条线跳、一条线连续。
                  </p>
                  <p>
                    缩小体积增大压强，平衡向气体分子数少的方向移动，这里是正向。两边气体分子数相等的反应（如 H₂ + I₂ ⇌ 2HI）不移动。
                  </p>
                </>
              ),
            },
            {
              title: "温度",
              body: (
                <>
                  <p>升温，平衡向吸热方向移动。这里正反应放热，所以升温逆向移动，颜色变深。</p>
                  <Fx>
                    升温：<i>K</i> 变小
                  </Fx>
                  <p>
                    <i>v</i>正 和 <i>v</i>逆 都变大，吸热方向的 <i>v</i>逆 变大得更多。温度是唯一能改变 <i>K</i> 的条件。
                  </p>
                </>
              ),
            },
            {
              title: "催化剂与稀有气体",
              body: (
                <>
                  <p>
                    催化剂同等程度地加快 <i>v</i>正 和 <i>v</i>逆，平衡不移动，只是更快到达平衡。
                  </p>
                  <p>恒容充入稀有气体：各物质浓度不变，平衡不移动。恒压充入：体积变大，相当于减压，平衡向气体分子数多的方向（逆向）移动。</p>
                </>
              ),
            },
          ]}
        />
        <p className="mt-5 max-w-[60em] rounded-lg bg-panel px-4 py-3 text-[15px]">
          <b>颜色看的是浓度，不是物质的量。</b>
          压缩以后平衡正向移动，NO₂ 的物质的量其实变少了；但体积减半，c(NO₂) 比原来大，所以颜色更深。注射器里的小点代表物质的量，背景颜色代表浓度，可以对照着看。
        </p>
      </Band>

      <Band ruled>
        <BandTitle
          title="先猜，再到注射器里验证"
          sub="先选一个答案，再按“到注射器里看”。模拟会回到 25 ℃ 的平衡状态，替你做这个实验，然后告诉你为什么。"
        />
        <PredictQuiz
          verifyLabel="到注射器里看"
          items={[
            {
              q: "把注射器压缩到原来体积的一半，等重新达到平衡后，气体颜色和压缩前相比？",
              options: ["更浅", "一样", "更深", "先浅后深"],
              answer: 2,
              explain:
                "压缩瞬间 c(NO₂) 翻倍，颜色立刻变深。随后 Q < K，平衡向气体分子数少的正反应方向移动，颜色变浅一些。新平衡时 c(NO₂) 约是原来的 1.5 倍，所以最终还是比原来深。勒夏特列原理说的是“减弱”，不是“抵消”。",
              verify: () => sim.current?.demo("compress"),
            },
            {
              q: "把注射器从室温的水浴移到 80 ℃ 的热水里，颜色会怎样？",
              options: ["变浅", "不变", "变深", "先深后浅"],
              answer: 2,
              explain:
                "正反应放热，升温后平衡向吸热的逆反应方向移动，生成更多 NO₂，颜色变深。读数区里 K 从约 167 降到约 4.6。速率图上 v正 和 v逆 都变大，但 v逆 变大得多得多。",
              verify: () => sim.current?.demo("heat"),
            },
            {
              q: "保持体积不变，往注射器里充入氩气，总压强变大了。平衡怎样移动？",
              options: ["正向移动", "逆向移动", "不移动", "先正向再逆向"],
              answer: 2,
              explain:
                "体积不变，NO₂ 和 N₂O₄ 的浓度都没变，Q 仍等于 K，两条速率线也纹丝不动，所以平衡不移动。“增大压强，平衡移动”说的是通过缩小体积让浓度变大。保持压强不变充入氩气，体积会变大，相当于减压，平衡逆向移动，可以点“恒压充 Ar”试试。",
              verify: () => sim.current?.demo("arV"),
            },
          ]}
        />
      </Band>

      <Band className="bg-panel">
        <StepPractice
          variants={EX}
          parts={PARTS}
          heading={<h2 className="text-[clamp(26px,3.4vw,36px)] font-bold">例题：三段式，一步一步来</h2>}
          stem={(p, i, n) => (
            <p>
              第 {i + 1} 题（共 {n} 题）：在 {fm(p.V)} L 恒容密闭容器中充入 {fm(p.a)} mol NO₂，发生反应 2NO₂(g) ⇌ N₂O₄(g)。一定温度下达到平衡时，测得
              N₂O₄ 的物质的量为 {fm(p.b)} mol。求：
            </p>
          )}
          figure={(p, solved) => <ThreeLine p={p} solved={solved} />}
          aside={
            <ul className="mt-4 list-disc pl-5 text-[15px]">
              <li>三段式“转化”一行里，各物质的量之比等于化学计量数之比。</li>
              <li>
                <i>K</i> 和 <i>Q</i> 都代入浓度（mol·L⁻¹），不是物质的量。
              </li>
              <li>
                <i>K</i> 只随温度变化。<i>Q</i> 和 <i>K</i> 一比，就知道反应往哪边走。
              </li>
            </ul>
          }
        />
      </Band>

      <ChapterMap
        course={CHEM}
        current="pingheng"
        title="整套化学讲义：每章一个能动手的实验"
        sub="章节按人教版（2019）五册教材排。每章配一个像上面这样的模拟，加先猜后验和分步提示例题。"
      />
    </>
  );
}
