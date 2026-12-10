"use client";

import * as React from "react";

import { LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, fmt, fplot, frame, mark, plane } from "../_kit";

export const f = (a: number) => (x: number) => Math.exp(x) - a * x - 1;
const g = (x: number) => (Math.abs(x) < 1e-9 ? NaN : (Math.exp(x) - 1) / x);

/** The zeros of eˣ − ax − 1: x = 0 always; one more unless a ≤ 0 or a = 1. */
export function zeros(a: number) {
  const out = [0];
  if (a <= 0 || Math.abs(a - 1) < 1e-9) return out;
  // g is increasing, so bisection on the right side of 0
  let lo = a > 1 ? 1e-6 : -40,
    hi = a > 1 ? 40 : -1e-6;
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2;
    if (g(m) < a) lo = m;
    else hi = m;
  }
  out.push((lo + hi) / 2);
  return out.sort((p, q) => p - q);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, a: number) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, Cl);
  const wide = W > 620;
  const pw = wide ? W / 2 : W,
    ph = wide ? H : H / 2;
  // left: f(x)
  const F = frame(pw, ph, { x0: -3, x1: 3, y0: -2.2, y1: 4 }, [26, 10, 10, 10]);
  plane(ctx, Cl, F, { xstep: 1, ystep: 1 });
  if (a > 0) {
    const m = Math.log(a);
    if (m > F.v.x0) {
      ctx.fillStyle = alpha(Cl.red, 0.07);
      ctx.fillRect(F.L, F.T, Math.min(F.X(m), F.L + F.W) - F.L, F.H);
    }
  }
  fplot(ctx, F, f(a), Cl.blue, 2.6);
  for (const z of zeros(a)) if (z > F.v.x0 && z < F.v.x1) mark(ctx, Cl, F.X(z), F.Y(0), Cl.red, undefined, { r: 4.5 });
  if (a > 0) {
    const m = Math.log(a);
    if (m > F.v.x0 && m < F.v.x1) mark(ctx, Cl, F.X(m), F.Y(f(a)(m)), Cl.ink, `极小 (${fmt(m, 2)}, ${fmt(f(a)(m), 3)})`, { r: 4, dy: 16, al: "center", dx: 0 });
  }
  txt(`f(x) = eˣ − ${fmt(a)}x − 1`, F.L + 6, 14, Cl.blue, "left", "600 13px " + FF);
  // right: separate the parameter, a = (eˣ − 1)/x
  ctx.save();
  if (wide) ctx.translate(pw, 0);
  else ctx.translate(0, ph);
  const G = frame(pw, ph, { x0: -3, x1: 3, y0: -0.5, y1: 4 }, [26, 10, 10, 10]);
  plane(ctx, Cl, G, { xstep: 1, ystep: 1 });
  fplot(ctx, G, g, Cl.ink, 2.4);
  mark(ctx, Cl, G.X(0), G.Y(1), Cl.ink, undefined, { r: 4, hollow: true });
  fplot(ctx, G, () => a, Cl.red, 2, [6, 4]);
  for (const z of zeros(a)) if (Math.abs(z) > 1e-6 && z > G.v.x0 && z < G.v.x1) mark(ctx, Cl, G.X(z), G.Y(a), Cl.red, undefined, { r: 4.5 });
  txt("g(x) = (eˣ − 1)/x 与 y = a", G.L + 6, 14, Cl.ink, "left", "600 13px " + FF);
  ctx.restore();
  ctx.strokeStyle = Cl.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (wide) {
    ctx.moveTo(pw, 8);
    ctx.lineTo(pw, H - 8);
  } else {
    ctx.moveTo(8, ph);
    ctx.lineTo(W - 8, ph);
  }
  ctx.stroke();
}

export function GkDaoshuSim() {
  const [a, setA] = React.useState(2);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, a), [a]);
  const zs = zeros(a);
  const mono = a <= 0 ? "在 R 上单调递增" : `(−∞, ${fmt(Math.log(a), 3)}) 递减，(${fmt(Math.log(a), 3)}, +∞) 递增`;
  const pos = zs.filter((z) => z > 1e-6).length;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(420px,34vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="含参函数的图像与分离参数后的图像" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">左（手机上在上）：直接看 f(x)，淡红色是递减区间。右（手机上在下）：分离参数，看水平线 y = a 与 g(x) 有几个交点。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label={<>参数 a</>} ariaLabel="a" display={fmt(a)} min={-1} max={4} step={0.1} value={a} onChange={(v) => setA(Math.round(v * 10) / 10)} />
        <Readout
          cols={2}
          cells={[
            { label: "零点个数", value: String(zs.length), tone: "red" },
            { label: "(0, +∞) 上的零点", value: pos ? fmt(zs[zs.length - 1], 3) : "无" },
            { label: "最小值", value: a > 0 ? fmt(a - a * Math.log(a) - 1, 4) : "无（递增）" },
            { label: "f(x) ≥ 0 恒成立？", value: Math.abs(a - 1) < 1e-9 ? "是" : "否" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">单调性：{mono}。</div>
        <p className="text-sm text-muted-foreground">把 a 拖到 1：最小值恰好是 0，只有 x = 0 一个零点；a 稍大于 1，(0, +∞) 上就多出一个零点。</p>
      </div>
    </div>
  );
}
