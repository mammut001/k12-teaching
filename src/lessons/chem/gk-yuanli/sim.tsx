"use client";

import * as React from "react";

import { LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import { cn } from "@/lib/utils";

import { sig } from "../_kit";

/** SiHCl₃(g) + H₂(g) ⇌ Si(s) + 3HCl(g), ΔH > 0. K values are set for this exercise. */
export const KT = { T1: 0.45, T2: 4.5, T3: 13.5 } as const;
export type T = keyof typeof KT;

/** Moles converted x at equilibrium in volume V. */
export function solve(a: number, b: number, V: number, K: number) {
  const f = (x: number) => (3 * x / V) ** 3 - K * ((a - x) / V) * ((b - x) / V);
  let lo = 0,
    hi = Math.min(a, b);
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2;
    if (f(m) < 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

const n3 = (x: number) => sig(x, 3);

export function GkYuanliSim() {
  const [a, setA] = React.useState(2);
  const [b, setB] = React.useState(4);
  const [V, setV] = React.useState(2);
  const [t, setT] = React.useState<T>("T2");
  const [unit, setUnit] = React.useState<"mol" | "c">("mol");
  const K = KT[t];
  const x = solve(a, b, V, K);
  const rows: [string, number[]][] = [
    ["起始", [a, b, 0]],
    ["转化", [-x, -x, 3 * x]],
    ["平衡", [a - x, b - x, 3 * x]],
  ];
  const show = (v: number) => (unit === "mol" ? n3(v) : n3(v / V));
  const tot0 = a + b,
    tot = a - x + (b - x) + 3 * x;
  const bars = [
    { name: "SiHCl₃", v: a - x, v0: a, cls: "bg-prussian" },
    { name: "H₂", v: b - x, v0: b, cls: "bg-ok" },
    { name: "HCl", v: 3 * x, v0: 0, cls: "bg-carmine" },
  ];
  const max = Math.max(a, b, 3 * x, 1);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="grid content-start gap-4">
        <div className="overflow-x-auto rounded-lg border p-3 sm:p-4">
          <p className="mb-2 font-serif text-[17px]">SiHCl₃(g) + H₂(g) ⇌ Si(s) + 3HCl(g)　ΔH &gt; 0</p>
          <table className="w-full min-w-[440px] text-center text-[15px] tabular-nums">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-1 text-left font-normal">{unit === "mol" ? "n / mol" : "c / (mol·L⁻¹)"}</th>
                <th className="font-normal">SiHCl₃</th>
                <th className="font-normal">H₂</th>
                <th className="font-normal">Si(s)</th>
                <th className="font-normal">HCl</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, v]) => (
                <tr key={name} className={cn(name === "平衡" && "bg-panel font-semibold", name === "转化" && "text-carmine")}>
                  <td className="py-1.5 text-left">{name}</td>
                  <td>{show(v[0])}</td>
                  <td>{show(v[1])}</td>
                  <td className="text-muted-foreground">—</td>
                  <td>{show(v[2])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted-foreground">“转化”一行的比 = 化学计量数之比 1 : 1 : 3。Si 是固体，不写进 K，也不算气体的物质的量。</p>
        </div>
        <div className="rounded-lg border p-3 sm:p-4">
          <div className="grid gap-2">
            {bars.map((r) => (
              <div key={r.name} className="grid grid-cols-[64px_minmax(0,1fr)_72px] items-center gap-2 text-sm">
                <span>{r.name}</span>
                <div className="relative h-5 rounded bg-muted">
                  <div className="absolute inset-y-0 left-0 rounded border-2 border-dashed border-muted-foreground/50" style={{ width: `${(r.v0 / max) * 100}%` }} />
                  <div className={cn("absolute inset-y-0 left-0 rounded opacity-70", r.cls)} style={{ width: `${(r.v / max) * 100}%` }} />
                </div>
                <span className="text-right tabular-nums">{n3(r.v)} mol</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">虚线框是起始量，实心条是平衡量。</p>
        </div>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="温度（K 为本题设定值）"
          value={t}
          onChange={setT}
          options={(Object.keys(KT) as T[]).map((k) => ({ value: k, label: `${k}：K = ${KT[k]}` }))}
        />
        <LabeledSlider label="起始 SiHCl₃" ariaLabel="SiHCl3" display={`${a} mol`} min={0.5} max={4} step={0.5} value={a} onChange={setA} />
        <LabeledSlider label="起始 H₂" ariaLabel="H2" display={`${b} mol`} min={0.5} max={6} step={0.5} value={b} onChange={setB} />
        <LabeledSlider label="容器体积（恒容）" ariaLabel="V" display={`${V} L`} min={1} max={4} step={1} value={V} onChange={setV} />
        <Seg
          value={unit}
          onChange={setUnit}
          options={[
            { value: "mol", label: "表里用物质的量" },
            { value: "c", label: "表里用浓度" },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: "SiHCl₃ 转化率", value: `${sig((100 * x) / a, 3)}%`, tone: "red" },
            { label: "H₂ 转化率", value: `${sig((100 * x) / b, 3)}%` },
            { label: "p平 / p始", value: sig(tot / tot0, 4) },
            { label: "HCl 物质的量分数", value: sig((3 * x) / tot, 3) },
          ]}
        />
        <p className="text-sm text-muted-foreground">正反应吸热：升高温度 K 增大，平衡右移，转化率升高。H₂ 加得越多，SiHCl₃ 的转化率越高，H₂ 自己的转化率反而下降。</p>
      </div>
    </div>
  );
}
