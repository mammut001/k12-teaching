"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, fplot, frame, handle, mark, plane, useDrag, type Frame } from "../_kit";

export type Base = "x" | "x2" | "x3" | "inv" | "abs" | "sqrt";
const BASE: Record<Base, { label: string; f: (x: number) => number; tex: (u: string) => string }> = {
  x: { label: "y = x", f: (x) => x, tex: (u) => u },
  x2: { label: "y = x²", f: (x) => x * x, tex: (u) => (u === "x" ? "x²" : `${u}²`) },
  x3: { label: "y = x³", f: (x) => x ** 3, tex: (u) => (u === "x" ? "x³" : `${u}³`) },
  inv: { label: "y = 1/x", f: (x) => 1 / x, tex: (u) => `1/${u}` },
  abs: { label: "y = |x|", f: Math.abs, tex: (u) => `|${u.replace(/[()]/g, "")}|` },
  sqrt: { label: "y = √x", f: (x) => (x >= 0 ? Math.sqrt(x) : NaN), tex: (u) => `√${u}` },
};

export type T = { base: Base; a: number; h: number; k: number };
export const fOf = (t: T) => (x: number) => t.a * BASE[t.base].f(x - t.h) + t.k;

export function formula(t: T) {
  const u = t.h === 0 ? "x" : `(x ${t.h > 0 ? "−" : "+"} ${fmt(Math.abs(t.h))})`;
  const core = BASE[t.base].tex(u);
  const coef = t.a === 1 ? "" : t.a === -1 ? "−" : fmt(t.a);
  const k = t.k === 0 ? "" : ` ${t.k > 0 ? "+" : "−"} ${fmt(Math.abs(t.k))}`;
  if (t.base === "inv") return `y = ${t.a < 0 ? "−" : ""}${fmt(Math.abs(t.a))}/${u}${k}`;
  return `y = ${coef}${core}${k}`;
}

/** Domain, range, parity and monotonicity of y = a·f(x − h) + k. */
export function props(t: T) {
  const { base, a, h, k } = t;
  const H = fmt(h),
    K = fmt(k);
  const up = a > 0;
  let dom = "R",
    ran = "R",
    mono = "";
  if (base === "x" || base === "x3") mono = up ? "在 R 上单调递增" : "在 R 上单调递减";
  if (base === "x2" || base === "abs") {
    ran = up ? `[${K}, +∞)` : `(−∞, ${K}]`;
    mono = up ? `(−∞, ${H}] 递减，[${H}, +∞) 递增` : `(−∞, ${H}] 递增，[${H}, +∞) 递减`;
  }
  if (base === "inv") {
    dom = `{x | x ≠ ${H}}`;
    ran = `{y | y ≠ ${K}}`;
    mono = `在 (−∞, ${H}) 和 (${H}, +∞) 上分别${up ? "递减" : "递增"}`;
  }
  if (base === "sqrt") {
    dom = `[${H}, +∞)`;
    ran = up ? `[${K}, +∞)` : `(−∞, ${K}]`;
    mono = `在 [${H}, +∞) 上${up ? "递增" : "递减"}`;
  }
  let parity = "非奇非偶";
  if ((base === "x2" || base === "abs") && h === 0) parity = "偶函数";
  if ((base === "x" || base === "x3" || base === "inv") && h === 0 && k === 0) parity = "奇函数";
  return { dom, ran, mono, parity };
}

const VIEW = { x0: -6, x1: 6, y0: -5, y1: 5 };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, t: T, x0: number, act: boolean, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const F = frame(W, H, VIEW, [14, 14, 14, 14], true);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: 1 });
  fplot(ctx, F, BASE[t.base].f, alpha(C.mute, 0.8), 1.6, [5, 4]);
  const f = fOf(t);
  if (t.base === "inv") {
    ctx.strokeStyle = alpha(C.blue, 0.5);
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1.2;
    seg(F.X(t.h), F.T, F.X(t.h), F.T + F.H);
    seg(F.L, F.Y(t.k), F.L + F.W, F.Y(t.k));
    ctx.setLineDash([]);
  }
  fplot(ctx, F, f, C.blue, 2.8);
  // P and its mirror Q at −x: on the curve ⇔ parity
  const y0 = f(x0),
    y1 = f(-x0);
  const p = props(t);
  if (Number.isFinite(y0) && y0 > F.v.y0 && y0 < F.v.y1) {
    ctx.strokeStyle = alpha(C.ink, 0.35);
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    seg(F.X(x0), F.Y(0), F.X(x0), F.Y(y0));
    ctx.setLineDash([]);
    handle(ctx, C, F.X(x0), F.Y(y0), C.red, `P(${fmt(x0, 1)}, ${fmt(y0, 2)})`, act);
    const mirror = p.parity === "偶函数" ? y0 : p.parity === "奇函数" ? -y0 : NaN;
    if (Number.isFinite(mirror)) {
      mark(ctx, C, F.X(-x0), F.Y(mirror), C.red, `(${fmt(-x0, 1)}, ${fmt(mirror, 2)})`, { hollow: true, al: "right", dx: -10 });
      ctx.strokeStyle = alpha(C.red, 0.45);
      ctx.setLineDash([4, 4]);
      seg(F.X(x0), F.Y(y0), F.X(-x0), F.Y(mirror));
      ctx.setLineDash([]);
    } else if (Number.isFinite(y1) && y1 > F.v.y0 && y1 < F.v.y1 && Math.abs(x0) > 0.05) {
      mark(ctx, C, F.X(-x0), F.Y(y1), C.mute, `f(${fmt(-x0, 1)}) = ${fmt(y1, 2)}`, { r: 4, al: "right", dx: -10 });
    }
  }
  txt(formula(t), F.L + 8, F.T + 14, C.blue, "left", "600 14px " + FF);
  txt("虚线：原函数", F.L + 8, F.T + 34, C.mute, "left", "12px " + FF);
}

export type HanshuHandle = { set: (t: T) => void };

export function HanshuSim({ ref }: { ref?: React.Ref<HanshuHandle> }) {
  const [t, setT] = React.useState<T>({ base: "x2", a: 1, h: 0, k: 0 });
  const [x0, setX0] = React.useState(1.5);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"p">(
    (px, py) => {
      const F = out.current.F;
      if (!F) return null;
      const y = fOf(t)(x0);
      return Number.isFinite(y) && Math.hypot(px - F.X(x0), py - F.Y(y)) < 26 ? "p" : null;
    },
    (_, px) => {
      const F = out.current.F;
      if (F) setX0(Math.round(clamp(F.ix(px), F.v.x0 + 0.2, F.v.x1 - 0.2) * 10) / 10);
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, t, x0, drag.active !== null, out.current), [t, x0, drag.active]);
  React.useImperativeHandle(ref, () => ({
    set(n) {
      setT(n);
      setX0(n.base === "sqrt" ? n.h + 2 : n.base === "inv" ? n.h + 1.5 : 1.5);
      bringIntoView(rootRef.current);
    },
  }));
  const p = props(t);
  const up = (u: Partial<T>) => setT((o) => ({ ...o, ...u }));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(320px,34vw,420px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={`${formula(t)} 的图像`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动红点 P。空心点是它关于 y 轴或原点的对称点：落在曲线上，函数就是偶函数或奇函数。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="基本函数" value={t.base} onChange={(b) => up({ base: b })} options={(Object.keys(BASE) as Base[]).map((b) => ({ value: b, label: BASE[b].label }))} />
        <LabeledSlider label={<>纵向伸缩 <i>a</i></>} ariaLabel="a" display={fmt(t.a)} min={-2} max={2} step={0.5} value={t.a} onChange={(v) => up({ a: v === 0 ? (t.a > 0 ? -0.5 : 0.5) : v })} />
        <LabeledSlider label={<>左右平移 <i>h</i></>} ariaLabel="h" display={fmt(t.h)} min={-3} max={3} step={0.5} value={t.h} onChange={(v) => up({ h: v })} />
        <LabeledSlider label={<>上下平移 <i>k</i></>} ariaLabel="k" display={fmt(t.k)} min={-3} max={3} step={0.5} value={t.k} onChange={(v) => up({ k: v })} />
        <Readout
          cols={2}
          cells={[
            { label: "定义域", value: p.dom },
            { label: "值域", value: p.ran },
            { label: "奇偶性", value: p.parity, tone: p.parity === "非奇非偶" ? undefined : "red" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">单调性：{p.mono}</div>
      </div>
    </div>
  );
}
