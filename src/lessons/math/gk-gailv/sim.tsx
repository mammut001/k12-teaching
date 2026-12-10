"use client";

import * as React from "react";

import { LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, fmt } from "../_kit";
import { C } from "../jishu/sim";

/** Plan A: 3 shots × 2 points; plan B: 2 shots × 3 points. */
export const dist = (shots: number, pts: number, p: number) => Array.from({ length: shots + 1 }, (_, k) => ({ x: k * pts, k, pr: C(shots, k) * p ** k * (1 - p) ** (shots - k) }));

function panel(ctx: CanvasRenderingContext2D, Cl: Palette, L: number, T: number, W: number, H: number, d: { x: number; k: number; pr: number }[], title: string, col: string, hiFrom?: number) {
  const { txt } = makePen(ctx, Cl);
  const X = (x: number) => L + 20 + (x / 6) * (W - 40);
  const Y = (y: number) => T + H - y * H;
  ctx.strokeStyle = Cl.grid;
  ctx.lineWidth = 1;
  for (const y of [0.25, 0.5, 0.75]) {
    ctx.beginPath();
    ctx.moveTo(L, Y(y));
    ctx.lineTo(L + W, Y(y));
    ctx.stroke();
  }
  const bw = Math.min(46, W / 8);
  for (const { x, pr } of d) {
    const hot = hiFrom !== undefined && x >= hiFrom;
    ctx.fillStyle = alpha(col, hot ? 0.7 : 0.35);
    ctx.fillRect(X(x) - bw / 2, Y(pr), bw, Y(0) - Y(pr));
    txt(fmt(pr, 3), X(x), Y(pr) - 10, Cl.mute, "center", "11px " + FF);
    txt(`${x} 分`, X(x), T + H + 13, Cl.ink, "center", "12px " + FF);
  }
  ctx.strokeStyle = Cl.ink;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(L, T + H);
  ctx.lineTo(L + W, T + H);
  ctx.stroke();
  txt(title, L, T - 14, col, "left", "600 13px " + FF);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, p: number, cond: boolean) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W > 560;
  const pw = wide ? (W - 60) / 2 : W - 32,
    ph = wide ? H - 90 : (H - 130) / 2;
  panel(ctx, Cl, 16, 34, pw, ph, dist(3, 2, p), "方案甲：射 3 次，每中得 2 分", Cl.blue, cond ? 4 : undefined);
  if (wide) panel(ctx, Cl, 44 + pw, 34, pw, ph, dist(2, 3, p), "方案乙：射 2 次，每中得 3 分", Cl.red);
  else panel(ctx, Cl, 16, 34 + ph + 62, pw, ph, dist(2, 3, p), "方案乙：射 2 次，每中得 3 分", Cl.red);
}

export function GkGailvSim() {
  const [p, setP] = React.useState(0.6);
  const [cond, setCond] = React.useState(false);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, p, cond), [p, cond]);
  const a = dist(3, 2, p);
  const ge4 = a[2].pr + a[3].pr;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,30vw,380px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="两种计分方案的得分分布" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">柱高是概率。拖动 p：两种方案的期望始终相等，但方案乙的柱子更“分散”。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label="每次命中的概率 p" ariaLabel="p" display={fmt(p)} min={0.1} max={0.9} step={0.05} value={p} onChange={(v) => setP(Math.round(v * 100) / 100)} />
        <Readout
          cols={2}
          cells={[
            { label: "E(甲) = 6p", value: fmt(6 * p, 3), tone: "blue" },
            { label: "E(乙) = 6p", value: fmt(6 * p, 3), tone: "red" },
            { label: "D(甲) = 12p(1 − p)", value: fmt(12 * p * (1 - p), 3), tone: "blue" },
            { label: "D(乙) = 18p(1 − p)", value: fmt(18 * p * (1 - p), 3), tone: "red" },
          ]}
        />
        <label className="flex items-center gap-2 text-[15px]">
          <input type="checkbox" checked={cond} onChange={(e) => setCond(e.target.checked)} className="size-4 accent-[var(--red)]" />
          已知方案甲得分 ≥ 4 分
        </label>
        {cond && (
          <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
            条件概率：只看深色的两根柱。P(6 分 | ≥ 4 分) = {fmt(a[3].pr, 3)} / {fmt(ge4, 3)} = <b className="text-carmine">{fmt(a[3].pr / ge4, 4)}</b>
          </div>
        )}
      </div>
    </div>
  );
}
