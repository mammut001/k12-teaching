"use client";

import { useRef, type ReactNode } from "react";

import { GuessCards, type Guess } from "@/components/chemistry/lesson/GuessCards";
import { StepPractice, fm, near, type StepSub } from "@/components/chemistry/lesson/StepPractice";

import { EquilibriumLab, type LabAction, type LabHandle } from "./EquilibriumLab";

const Q = ({ children }: { children: ReactNode }) => <i className="q">{children}</i>;

/* ---------------- 先猜后验 ---------------- */
const GUESSES: (Guess & { run: LabAction })[] = [
  {
    q: "把注射器压缩到原来体积的一半，等重新达到平衡后，气体颜色和压缩前相比？",
    options: ["更浅", "一样", "更深", "先浅后深"],
    answer: 2,
    run: "compress",
    explain: (
      <>
        压缩瞬间 c(NO₂) 翻倍，颜色立刻变深。随后 <Q>Q</Q> &lt; <Q>K</Q>，平衡向气体分子数少的正反应方向移动，颜色变浅一些。新平衡时
        c(NO₂) 约是原来的 1.5 倍，所以最终还是比原来深。勒夏特列原理说的是“减弱”，不是“抵消”。
      </>
    ),
  },
  {
    q: "把注射器从室温的水浴移到 80 ℃ 的热水里，颜色会怎样？",
    options: ["变浅", "不变", "变深", "先深后浅"],
    answer: 2,
    run: "heat",
    explain: (
      <>
        正反应放热，升温后平衡向吸热的逆反应方向移动，生成更多 NO₂，颜色变深。读数区里 <Q>K</Q> 从约 167 降到约 4.6。速率图上{" "}
        <Q>v</Q>正 和 <Q>v</Q>逆 都变大，但 <Q>v</Q>逆 变大得多得多。
      </>
    ),
  },
  {
    q: "保持体积不变，往注射器里充入氩气，总压强变大了。平衡怎样移动？",
    options: ["正向移动", "逆向移动", "不移动", "先正向再逆向"],
    answer: 2,
    run: "arV",
    explain: (
      <>
        体积不变，NO₂ 和 N₂O₄ 的浓度都没变，<Q>Q</Q> 仍等于 <Q>K</Q>，两条速率线也纹丝不动，所以平衡不移动。“增大压强，平衡移动”说的是通过缩小体积让浓度变大。保持压强不变充入氩气时，体积会变大，相当于减压，平衡逆向移动，可以点“恒压充
        Ar”试试。
      </>
    ),
  },
];

/* ---------------- 三段式练习 ---------------- */
type P = { V: number; a: number; b: number; qa: number; qb: number };
const VARIANTS: P[] = [
  { V: 2, a: 4, b: 1.5, qa: 1, qb: 2 },
  { V: 1, a: 2, b: 0.5, qa: 0.5, qb: 0.5 },
  { V: 2, a: 2, b: 0.5, qa: 0.4, qb: 0.16 },
  { V: 5, a: 3, b: 1, qa: 0.1, qb: 0.1 },
];
const cA = (p: P) => (p.a - 2 * p.b) / p.V;
const cB = (p: P) => p.b / p.V;
const Kof = (p: P) => cB(p) / cA(p) ** 2;
const Qof = (p: P) => p.qb / p.qa ** 2;

const SUBS: StepSub<P>[] = [
  {
    key: "cA",
    label: () => <>平衡时 NO₂ 的浓度 c(NO₂)</>,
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
        转化的 NO₂ 为 2 × {fm(p.b)} = {fm(2 * p.b)} mol，平衡时 n(NO₂) = {fm(p.a)} − {fm(2 * p.b)} = {fm(p.a - 2 * p.b)} mol，c(NO₂) ={" "}
        {fm(p.a - 2 * p.b)} ÷ {fm(p.V)} = {fm(cA(p))} mol·L⁻¹。
      </>
    ),
    diagnose: (x, p) =>
      near(x, (p.a - p.b) / p.V)
        ? "生成 1 mol N₂O₄ 要消耗 2 mol NO₂，转化的 NO₂ 要乘 2。"
        : p.V !== 1 && near(x, p.a - 2 * p.b)
          ? "这是物质的量。题目问浓度，还要除以体积。"
          : near(x, cB(p))
            ? "这是 N₂O₄ 的平衡浓度，题目问的是 NO₂。"
          : near(x, p.a / p.V)
            ? "这是起始浓度，还没减去转化掉的 NO₂。"
            : near(x, (2 * p.b) / p.V)
              ? "这是转化掉的 NO₂，题目问的是平衡时剩下的。"
              : null,
  },
  {
    key: "alpha",
    label: () => <>NO₂ 的平衡转化率 α(NO₂)</>,
    unit: "%",
    answer: (p) => ((2 * p.b) / p.a) * 100,
    check: (x, p) => near(x, ((2 * p.b) / p.a) * 100) || Math.abs(x - ((2 * p.b) / p.a) * 100) < 0.6,
    hints: (p) => [
      "转化率 = 转化的量 ÷ 起始的量 × 100%。",
      "转化的 NO₂ 在三段式“转化”那一行，不是 N₂O₄ 的量。",
      <>
        α = 2 × {fm(p.b)} ÷ {fm(p.a)} × 100%
      </>,
    ],
    solution: (p) => (
      <>
        α(NO₂) = {fm(2 * p.b)} ÷ {fm(p.a)} × 100% = {fm(((2 * p.b) / p.a) * 100)}%。
      </>
    ),
    diagnose: (x, p) =>
      near(x, (p.b / p.a) * 100)
        ? "用的是 N₂O₄ 的量。转化的 NO₂ 是它的 2 倍。"
        : near(x, ((p.a - 2 * p.b) / p.a) * 100)
          ? "这是没反应的 NO₂ 所占的比例。转化率算的是反应掉的部分。"
          : near(x, (2 * p.b) / p.a)
            ? "答案要写成百分数，比如 0.75 写成 75。"
            : null,
  },
  {
    key: "K",
    label: () => (
      <>
        该温度下的平衡常数 <Q>K</Q>（单位可以不写）
      </>
    ),
    answer: Kof,
    hints: (p) => [
      "K = 生成物浓度幂之积 ÷ 反应物浓度幂之积，幂次就是化学计量数。",
      <>
        这里 <Q>K</Q> = c(N₂O₄) / c²(NO₂)，代入的是平衡浓度，不是物质的量。
      </>,
      <>
        c(N₂O₄) = {fm(p.b)} ÷ {fm(p.V)} = {fm(cB(p))} mol·L⁻¹，c(NO₂) 用第 (1) 问的结果。
      </>,
    ],
    solution: (p) => (
      <>
        <Q>K</Q> = c(N₂O₄) / c²(NO₂) = {fm(cB(p))} ÷ {fm(cA(p))}² = {fm(Kof(p))} L·mol⁻¹。
      </>
    ),
    diagnose: (x, p) =>
      p.V !== 1 && near(x, p.b / (p.a - 2 * p.b) ** 2)
        ? "代入的是物质的量。K 要用浓度。"
        : near(x, cB(p) / cA(p))
          ? "NO₂ 的化学计量数是 2，c(NO₂) 要平方。"
          : near(x, cA(p) ** 2 / cB(p))
            ? "分子分母倒过来了：生成物 N₂O₄ 在分子上。"
            : null,
  },
  {
    key: "Q",
    label: (p) => (
      <>
        同一温度下，某时刻 c(NO₂) = {fm(p.qa)} mol·L⁻¹、c(N₂O₄) = {fm(p.qb)} mol·L⁻¹。计算此时的浓度商 <Q>Q</Q>
      </>
    ),
    answer: Qof,
    hints: (p) => [
      <>
        <Q>Q</Q> 的写法和 <Q>K</Q> 一样，只是代入这一时刻的浓度。
      </>,
      <>
        <Q>Q</Q> = {fm(p.qb)} ÷ {fm(p.qa)}²
      </>,
      <>
        算出 <Q>Q</Q> 再和第 (3) 问的 <Q>K</Q> 比：<Q>Q</Q> &lt; <Q>K</Q> 正向进行，<Q>Q</Q> &gt; <Q>K</Q> 逆向进行，相等就是平衡。
      </>,
    ],
    solution: (p) => {
      const q = Qof(p), k = Kof(p);
      const rel = Math.abs(q - k) < 1e-6 ? "=" : q < k ? "<" : ">";
      return (
        <>
          <Q>Q</Q> = {fm(p.qb)} ÷ {fm(p.qa)}² = {fm(q)}。<Q>Q</Q> {rel} <Q>K</Q> = {fm(k)}，
          {rel === "=" ? "此时反应处于平衡状态。" : rel === "<" ? "所以反应向正反应方向进行，v正 > v逆。" : "所以反应向逆反应方向进行，v正 < v逆。"}
        </>
      );
    },
    diagnose: (x, p) =>
      near(x, p.qb / p.qa) ? "c(NO₂) 要平方。" : near(x, p.qa ** 2 / p.qb) ? "分子分母倒过来了。" : null,
  },
];

function ThreeLine({ p, done }: { p: P; done: Record<string, boolean> }) {
  const show = !!done.cA;
  const qm = <b className="text-[var(--c-red)]">?</b>;
  const cells = [
    ["起始 / mol", fm(p.a), "0"],
    ["转化 / mol", show ? fm(2 * p.b) : qm, show ? fm(p.b) : qm],
    ["平衡 / mol", show ? fm(p.a - 2 * p.b) : qm, fm(p.b)],
  ] as const;
  return (
    <div className="mt-4 max-w-[440px] overflow-x-auto">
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
          {cells.map(([k, a, b]) => (
            <tr key={k} className="border-b border-border">
              <td className="py-1.5 pr-3 text-muted-foreground">{k}</td>
              <td className="num py-1.5 text-center">{a}</td>
              <td />
              <td className="num py-1.5 text-center">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 mb-0 text-sm text-muted-foreground">
        {done.cA ? `c(NO₂) = ${fm(cA(p))} mol·L⁻¹` : "c(NO₂) = ?"}
        {"　"}
        {done.alpha ? `α = ${fm(((2 * p.b) / p.a) * 100)}%` : "α = ?"}
        {"　"}
        {done.K ? `K = ${fm(Kof(p))}` : "K = ?"}
        {"　"}
        {done.Q ? `Q = ${fm(Qof(p))}` : "Q = ?"}
      </p>
    </div>
  );
}

export function EquilibriumLesson({ rules, labCaption }: { rules: ReactNode; labCaption: ReactNode }) {
  const lab = useRef<LabHandle>(null);
  return (
    <>
      <section className="band pt-0!" aria-label="化学平衡移动模拟">
        <EquilibriumLab ref={lab} caption={labCaption} />
      </section>

      {rules}

      <section className="band border-t border-border">
        <div className="wrap">
          <h2>先猜，再到注射器里验证</h2>
          <p className="mt-2 max-w-[44em] text-muted-foreground">
            先选一个答案，再按“到注射器里看”。模拟会回到 25 ℃ 的平衡状态，替你做这个实验，然后告诉你为什么。
          </p>
          <GuessCards
            items={GUESSES}
            verifyLabel="到注射器里看"
            onVerify={(i) => lab.current?.demo(GUESSES[i].run)}
          />
        </div>
      </section>

      <section className="band bg-muted">
        <StepPractice
          title="例题：三段式，一步一步来"
          intro="每问最多 3 条提示，用完可以看解析。答错时会指出常见的错在哪一步。"
          variants={VARIANTS}
          stem={(p, i, n) => (
            <p className="m-0">
              第 {i + 1} 题（共 {n} 题）：在 {fm(p.V)} L 恒容密闭容器中充入 {fm(p.a)} mol NO₂，发生反应 2NO₂(g) ⇌ N₂O₄(g)。一定温度下达到平衡时，测得
              N₂O₄ 的物质的量为 {fm(p.b)} mol。求：
            </p>
          )}
          subs={SUBS}
          aside={(p, done) => <ThreeLine p={p} done={done} />}
          tips={
            <ul className="mt-4 mb-0 list-disc pl-[1.2em] text-[15px]">
              <li>三段式“转化”一行里，各物质的量之比等于化学计量数之比。</li>
              <li>
                <Q>K</Q> 和 <Q>Q</Q> 都代入浓度（mol·L⁻¹），不是物质的量。
              </li>
              <li>
                <Q>K</Q> 只随温度变化。<Q>Q</Q> 和 <Q>K</Q> 一比，就知道反应往哪边走。
              </li>
            </ul>
          }
        />
      </section>
    </>
  );
}
