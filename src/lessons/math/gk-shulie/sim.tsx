"use client";

import * as React from "react";

import { LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { fmt } from "../_kit";

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).replace(/\d/g, (d) => SUP[+d]);
const pw = (q: number, k: number) => (k === 1 ? `${q}` : `${q}${sup(k)}`);
const COL = ["bg-sky-500/15", "bg-amber-500/15", "bg-emerald-500/15", "bg-rose-500/15", "bg-violet-500/15", "bg-teal-500/15", "bg-orange-500/15"];

/** Shifted-subtraction for Tₙ = Σ k·qᵏ, laid out column by column so equal powers line up. */
export function Cuowei() {
  const [q, setQ] = React.useState(2);
  const [n, setN] = React.useState(4);
  const [sub, setSub] = React.useState(false);
  const cols = n + 1; // powers q¹ … q^{n+1}
  const T = Array.from({ length: n }, (_, i) => (i + 1) * q ** (i + 1)).reduce((s, x) => s + x, 0);
  const formula = q === 2 ? (n - 1) * 2 ** (n + 1) + 2 : ((2 * n - 1) * 3 ** (n + 1) + 3) / 4;
  const cell = (k: number, body: React.ReactNode, sign = "+") => (
    <div className={cn("rounded px-1.5 py-1 text-center tabular-nums", COL[(k - 1) % COL.length])}>
      {sign !== "" && k > 1 && <span className="mr-0.5 text-muted-foreground">{sign}</span>}
      {body}
    </div>
  );
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="overflow-x-auto rounded-lg border p-3 sm:p-4">
        <div className="grid min-w-[520px] items-center gap-x-1.5 gap-y-2 text-[15px]" style={{ gridTemplateColumns: `76px repeat(${cols}, minmax(0, 1fr))` }}>
          <div className="font-semibold">Tₙ =</div>
          {Array.from({ length: cols }, (_, j) => (j < n ? <React.Fragment key={j}>{cell(j + 1, <>{j + 1}·{pw(q, j + 1)}</>)}</React.Fragment> : <div key={j} />))}
          <div className="font-semibold">{q}Tₙ =</div>
          {Array.from({ length: cols }, (_, j) => (j === 0 ? <div key={j} /> : <React.Fragment key={j}>{cell(j + 1, <>{j}·{pw(q, j + 1)}</>)}</React.Fragment>))}
          {sub && (
            <>
              <div className="border-t pt-2 font-semibold text-carmine">相减</div>
              {Array.from({ length: cols }, (_, j) => (
                <div key={j} className="border-t pt-2">
                  {j < n ? cell(j + 1, <>{pw(q, j + 1)}</>, j === 0 ? "" : "+") : cell(j + 1, <span className="text-carmine">{n}·{pw(q, j + 1)}</span>, "−")}
                </div>
              ))}
            </>
          )}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          同一种颜色是同一个幂。第二行整体右移一格，上下相减后，每一列只剩一个 {q} 的幂：中间变成等比数列求和，最后多出一项 −n·{q}ⁿ⁺¹。
        </p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="bₙ = n·qⁿ 中的 q"
          value={q}
          onChange={setQ}
          options={[
            { value: 2, label: "q = 2" },
            { value: 3, label: "q = 3" },
          ]}
        />
        <LabeledSlider label="项数 n" ariaLabel="n" display={String(n)} min={2} max={6} step={1} value={n} onChange={setN} />
        <Button variant={sub ? "outline" : "fire"} onClick={() => setSub(!sub)}>
          {sub ? "收起相减" : `用 Tₙ − ${q}Tₙ 错位相减`}
        </Button>
        <Readout
          cols={2}
          cells={[
            { label: "直接相加", value: String(T) },
            { label: "公式结果", value: fmt(formula), tone: "red" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          (1 − {q})Tₙ = ({pw(q, 1)} + … + {pw(q, n)}) − n·{pw(q, n + 1)}
          <br />
          {q === 2 ? <>⇒ Tₙ = (n − 1)·2ⁿ⁺¹ + 2</> : <>⇒ Tₙ = [(2n − 1)·3ⁿ⁺¹ + 3] / 4</>}
        </div>
      </div>
    </div>
  );
}

/** aₙ₊₁ = p·aₙ + r: adding t = r/(p − 1) turns it into a geometric sequence. */
export function Gouzao() {
  const [p, setP] = React.useState(2);
  const [r, setR] = React.useState(1);
  const [a1, setA1] = React.useState(1);
  const t = r / (p - 1);
  const a: number[] = [a1];
  for (let i = 1; i < 6; i++) a.push(p * a[i - 1] + r);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="overflow-x-auto rounded-lg border p-3 sm:p-4">
        <table className="w-full min-w-[420px] text-center text-[15px] tabular-nums">
          <thead>
            <tr className="text-muted-foreground">
              <th className="py-1 text-left font-normal">n</th>
              {a.map((_, i) => (
                <th key={i} className="py-1 font-normal">
                  {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-1.5 text-left">aₙ</td>
              {a.map((x, i) => (
                <td key={i}>{fmt(x, 3)}</td>
              ))}
            </tr>
            <tr className="bg-panel">
              <td className="py-1.5 text-left font-semibold text-carmine">aₙ + {fmt(t, 3)}</td>
              {a.map((x, i) => (
                <td key={i} className="font-semibold text-carmine">
                  {fmt(x + t, 3)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-1.5 text-left text-muted-foreground">相邻之比</td>
              {a.map((x, i) => (
                <td key={i} className="text-muted-foreground">
                  {i === 0 ? "—" : Math.abs(a[i - 1] + t) < 1e-12 ? "—" : fmt((x + t) / (a[i - 1] + t), 3)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-sm text-muted-foreground">
          aₙ 本身既不是等差也不是等比；加上 t = r/(p − 1) 之后，每一项都是前一项的 {p} 倍。
          {Math.abs(a1 + t) < 1e-12 && <b className="text-carmine">　此时 a₁ + t = 0，数列是常数列，不能说它是等比数列。</b>}
        </p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label="p" ariaLabel="p" display={String(p)} min={2} max={4} step={1} value={p} onChange={setP} />
        <LabeledSlider label="r" ariaLabel="r" display={String(r)} min={-3} max={4} step={1} value={r} onChange={setR} />
        <LabeledSlider label="a₁" ariaLabel="a1" display={String(a1)} min={-2} max={4} step={1} value={a1} onChange={setA1} />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          设 aₙ₊₁ + t = {p}(aₙ + t)，展开得 aₙ₊₁ = {p}aₙ + {p - 1}t，对比 r = {r}，所以 t = {fmt(t, 3)}。
        </div>
      </div>
    </div>
  );
}
