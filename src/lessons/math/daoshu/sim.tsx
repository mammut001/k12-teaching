"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, clamp, fmt, fplot, frame, handle, mark, niceStep, plane, poly, useDrag, useTicker, type Frame } from "../_kit";

export type Cub = { a: number; b: number };
export const f = (c: Cub) => (x: number) => x ** 3 + c.a * x * x + c.b * x;
export const df = (c: Cub) => (x: number) => 3 * x * x + 2 * c.a * x + c.b;
/** Critical points (roots of f′), sorted. */
export function crit(c: Cub) {
  const D = 4 * c.a * c.a - 12 * c.b;
  if (D <= 1e-12) return [];
  const s = Math.sqrt(D);
  return [(-2 * c.a - s) / 6, (-2 * c.a + s) / 6];
}

const X0 = -4,
  X1 = 4;
function yRange(g: (x: number) => number) {
  let lo = Infinity,
    hi = -Infinity;
  // scale to the middle of the window so the turning points stay visible
  for (let i = 0; i <= 200; i++) {
    const y = g(-3 + (6 * i) / 200);
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  }
  const m = clamp(Math.max(Math.abs(lo), Math.abs(hi)) * 1.15, 4, 60);
  return { y0: -m, y1: m };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: Cub, x0: number, h: number, act: boolean, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const g = f(c),
    dg = df(c);
  const split = H * 0.6;
  const F = frame(W, split, { x0: X0, x1: X1, ...yRange(g) }, [12, 14, 8, 14]);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: niceStep(F.v.y1 - F.v.y0, 5) });
  // where f′ < 0, shade the strip
  for (let i = 0; i < 160; i++) {
    const xa = X0 + ((X1 - X0) * i) / 160,
      xb = X0 + ((X1 - X0) * (i + 1)) / 160;
    if (dg((xa + xb) / 2) < 0) {
      ctx.fillStyle = alpha(C.red, 0.06);
      ctx.fillRect(F.X(xa), F.T, F.X(xb) - F.X(xa) + 0.5, F.H);
    }
  }
  fplot(ctx, F, g, C.blue, 2.8);
  for (const x of crit(c)) {
    const isMax = 6 * x + 2 * c.a < 0;
    mark(ctx, C, F.X(x), F.Y(g(x)), C.red, `${isMax ? "极大" : "极小"} (${fmt(x, 2)}, ${fmt(g(x), 2)})`, { r: 4.5, dy: isMax ? -14 : 18, al: "center", dx: 0 });
  }
  // secant through x0 and x0 + h, and the tangent
  const y0 = g(x0),
    k = dg(x0);
  const ks = (g(x0 + h) - y0) / h;
  fplot(ctx, F, (x) => y0 + k * (x - x0), alpha(C.ink, 0.85), 1.6, [6, 4]);
  if (h > 0.02) {
    fplot(ctx, F, (x) => y0 + ks * (x - x0), C.red, 2);
    mark(ctx, C, F.X(x0 + h), F.Y(g(x0 + h)), C.red, "Q", { r: 4 });
  }
  handle(ctx, C, F.X(x0), F.Y(y0), C.ink, "P", act);
  txt(`f(x) = ${poly([1, "x³"], [c.a, "x²"], [c.b, "x"])}`, F.L + 8, F.T + 14, C.blue, "left", "600 14px " + FF);
  // derivative panel
  const G = frame(W, H - split, { x0: X0, x1: X1, ...yRange(dg) }, [26, 14, 12, 14]);
  ctx.save();
  ctx.translate(0, split);
  plane(ctx, C, G, { xstep: 1, ystep: niceStep(G.v.y1 - G.v.y0, 4), ylab: "y′", labels: true });
  fplot(ctx, G, dg, C.red, 2.4);
  for (const x of crit(c)) mark(ctx, C, G.X(x), G.Y(0), C.red, undefined, { r: 4 });
  ctx.strokeStyle = alpha(C.ink, 0.4);
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1;
  seg(G.X(x0), G.T, G.X(x0), G.T + G.H);
  ctx.setLineDash([]);
  mark(ctx, C, G.X(x0), G.Y(k), C.ink, `f′(${fmt(x0, 1)}) = ${fmt(k, 2)}`, { r: 4 });
  txt(`f′(x) = ${poly([3, "x²"], [2 * c.a, "x"], [c.b, ""])}`, G.L + 8, G.T - 10, C.red, "left", "600 13px " + FF);
  ctx.restore();
}

export type DsHandle = { set: (c: Cub, x0?: number) => void; shrink: () => void };

export function DaoshuSim({ ref }: { ref?: React.Ref<DsHandle> }) {
  const [c, setC] = React.useState<Cub>({ a: 0, b: -3 });
  const [x0, setX0] = React.useState(-2);
  const [h, setH] = React.useState(1.5);
  const [run, setRun] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  useTicker(run, (dt) => {
    const n = h * Math.exp(-dt * 1.6);
    if (n < 0.01) {
      setH(0);
      setRun(false);
    } else setH(n);
  });
  const drag = useDrag<"p">(
    (x, y) => {
      const F = out.current.F;
      if (!F) return null;
      return Math.hypot(x - F.X(x0), y - F.Y(f(c)(x0))) < 26 ? "p" : null;
    },
    (_, x) => {
      const F = out.current.F;
      if (F) setX0(Math.round(clamp(F.ix(x), -3.8, 3.8) * 10) / 10);
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c, x0, h, drag.active !== null, out.current), [c, x0, h, drag.active]);
  React.useImperativeHandle(ref, () => ({
    set(n, x) {
      setC(n);
      if (x !== undefined) setX0(x);
      bringIntoView(rootRef.current);
    },
    shrink() {
      setH(1.5);
      setRun(true);
      bringIntoView(rootRef.current);
    },
  }));
  const k = df(c)(x0);
  const ks = h > 0.005 ? (f(c)(x0 + h) - f(c)(x0)) / h : k;
  const cr = crit(c);
  const mono = cr.length ? `(−∞, ${fmt(cr[0], 2)}) 增，(${fmt(cr[0], 2)}, ${fmt(cr[1], 2)}) 减，(${fmt(cr[1], 2)}, +∞) 增` : "在 R 上单调递增（f′(x) ≥ 0）";
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(440px,42vw,520px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="三次函数、割线与切线，以及导函数图像" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动 P。红色直线是割线 PQ，黑色虚线是切线。淡红色区域里 f′(x) &lt; 0，函数递减。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label={<>a（x² 的系数）</>} ariaLabel="a" display={fmt(c.a)} min={-4.5} max={4.5} step={0.5} value={c.a} onChange={(v) => setC((o) => ({ ...o, a: v }))} />
        <LabeledSlider label={<>b（x 的系数）</>} ariaLabel="b" display={fmt(c.b)} min={-12} max={12} step={1} value={c.b} onChange={(v) => setC((o) => ({ ...o, b: v }))} />
        <LabeledSlider label={<>Δx = h</>} ariaLabel="h" display={fmt(h, 3)} min={0} max={2} step={0.05} value={h} onChange={(v) => (setRun(false), setH(v))} />
        <Button variant="fire" onClick={() => (setH(1.5), setRun(true))}>
          让 h → 0
        </Button>
        <Readout
          cells={[
            { label: "割线斜率", value: fmt(ks, 3), tone: "red" },
            { label: "切线斜率 f′(x₀)", value: fmt(k, 3) },
            { label: "极值点个数", value: String(cr.length) },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">单调性：{mono}</div>
      </div>
    </div>
  );
}
