"use client";

import * as React from "react";

import { LabeledSlider, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { cn } from "@/lib/utils";

import { drawPlot, sig, tone } from "../_kit";

/** Approximate Ksp values used on this site, M(OH)ₙ. */
export const ION = {
  Fe3: { name: "Fe³⁺", n: 3, ksp: 1e-38, kspT: "1×10⁻³⁸", col: ["#b45309", "#f59e0b"] },
  Al3: { name: "Al³⁺", n: 3, ksp: 1e-33, kspT: "1×10⁻³³", col: ["#64748b", "#cbd5e1"] },
  Cu2: { name: "Cu²⁺", n: 2, ksp: 2.2e-20, kspT: "2.2×10⁻²⁰", col: ["#1d4ed8", "#60a5fa"] },
  Zn2: { name: "Zn²⁺", n: 2, ksp: 1e-17, kspT: "1×10⁻¹⁷", col: ["#7c3aed", "#c4b5fd"] },
  Fe2: { name: "Fe²⁺", n: 2, ksp: 8e-16, kspT: "8×10⁻¹⁶", col: ["#15803d", "#4ade80"] },
  Mg2: { name: "Mg²⁺", n: 2, ksp: 1.8e-11, kspT: "1.8×10⁻¹¹", col: ["#be123c", "#fb7185"] },
} as const;
export type Ion = keyof typeof ION;

/** pH at which an ion of concentration c starts to / finishes precipitating. */
export const pHat = (ion: Ion, c: number) => 14 + Math.log10(ION[ion].ksp / c) / ION[ion].n;
const left = (ion: Ion, c0: number, pH: number) => Math.min(c0, ION[ion].ksp / 10 ** (ION[ion].n * (pH - 14)));

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, on: Record<Ion, boolean>, c0: number, pH: number) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, Cl);
  const box = { L: 48, T: 22, W: W - 66, H: H - 58 };
  const keys = (Object.keys(ION) as Ion[]).filter((k) => on[k]);
  const { X, Y } = drawPlot(
    ctx,
    Cl,
    box,
    { x0: 0, x1: 14, y0: -8, y1: 1, xlab: "pH", ylab: "lg c(Mⁿ⁺)", xstep: 1, ystep: 1 },
    [
      { pts: [[0, -5], [14, -5]], col: Cl.mute, w: 1.4, dash: [6, 4] },
      ...keys.map((k) => {
        const pts: [number, number][] = [];
        for (let i = 0; i <= 280; i++) {
          const p = (14 * i) / 280;
          pts.push([p, Math.log10(left(k, c0, p))]);
        }
        return { pts, col: tone(Cl, ION[k].col[0], ION[k].col[1]), w: 2.6 };
      }),
    ],
  );
  txt("完全沉淀：c ≤ 1×10⁻⁵", X(13.9), Y(-5) - 9, Cl.mute, "right", "11px " + FF);
  // current pH
  ctx.strokeStyle = Cl.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(pH), box.T);
  ctx.lineTo(X(pH), box.T + box.H);
  ctx.stroke();
  txt(`pH = ${sig(pH, 3)}`, X(pH) + 5, box.T + 8, Cl.red, "left", "600 12px " + FF);
  keys.forEach((k, i) => {
    const p = pHat(k, c0);
    if (p > 0 && p < 14) txt(ION[k].name, X(p) + 4, Y(Math.log10(c0)) - 10 - (i % 2) * 12, tone(Cl, ION[k].col[0], ION[k].col[1]), "left", "700 12px " + FF);
  });
}

export function GkLiuchengSim() {
  const [on, setOn] = React.useState<Record<Ion, boolean>>({ Fe3: true, Al3: false, Cu2: true, Zn2: false, Fe2: true, Mg2: false });
  const [c0, setC0] = React.useState(0.22);
  const [pH, setPH] = React.useState(3.5);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, on, c0, pH), [on, c0, pH]);
  const keys = (Object.keys(ION) as Ion[]).filter((k) => on[k]);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,400px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="金属离子浓度的对数随 pH 的变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">每条线：水平段是还没沉淀，下降段是正在沉淀（斜率 = −n）。降到虚线以下就算沉淀完全。Ksp 取近似值。</p>
      </div>
      <div className="grid content-start gap-3">
        <Toggles items={(Object.keys(ION) as Ion[]).map((k) => ({ key: k, label: ION[k].name }))} value={on} onChange={(k, v) => setOn((o) => ({ ...o, [k]: v }))} />
        <LabeledSlider label="各离子起始浓度" ariaLabel="c0" display={`${c0} mol/L`} min={0.01} max={1} step={0.01} value={c0} onChange={(v) => setC0(Math.round(v * 100) / 100)} />
        <LabeledSlider label="调节到的 pH" ariaLabel="pH" display={sig(pH, 3)} min={0} max={14} step={0.1} value={pH} onChange={(v) => setPH(Math.round(v * 10) / 10)} />
        <div className="grid gap-1.5 rounded-lg bg-panel p-3 text-sm">
          {keys.map((k) => {
            const r = left(k, c0, pH);
            const st = r >= c0 ? "未沉淀" : r <= 1e-5 ? "完全沉淀" : "部分沉淀";
            return (
              <div key={k} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-2">
                <b>{ION[k].name}</b>
                <span className="tabular-nums text-muted-foreground">
                  开始 {sig(pHat(k, c0), 3)} → 完全 {sig(pHat(k, 1e-5), 3)}
                </span>
                <span className={cn("font-semibold", st === "完全沉淀" ? "text-ok" : st === "部分沉淀" ? "text-carmine" : "text-muted-foreground")}>{st}</span>
              </div>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">打开 Fe²⁺ 看看：它要到 pH ≈ 9 才沉淀完全，那时 Cu²⁺ 早已全部沉淀。想除铁留铜，只能先把 Fe²⁺ 氧化成 Fe³⁺，让铁在 pH ≈ 3 就沉下去。</p>
      </div>
    </div>
  );
}
