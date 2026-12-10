"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, clamp, fmt, fplot, frame, handle, mark, plane, useDrag, type Frame } from "../_kit";

/* ───────────── exponential & logarithm ───────────── */

function drawExp(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, a: number, px: number, act: boolean, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, C);
  const F = frame(W, H, { x0: -4, x1: 5, y0: -4, y1: 5 }, [14, 14, 14, 14], true);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: 1 });
  fplot(ctx, F, (x) => x, alpha(C.mute, 0.9), 1.2, [5, 4]);
  fplot(ctx, F, (x) => a ** x, C.blue, 2.8);
  fplot(ctx, F, (x) => (x > 0 ? Math.log(x) / Math.log(a) : NaN), C.red, 2.8);
  mark(ctx, C, F.X(0), F.Y(1), C.blue, "(0, 1)", { r: 4, al: "right", dx: -8, dy: -8 });
  mark(ctx, C, F.X(1), F.Y(0), C.red, "(1, 0)", { r: 4, dy: 16 });
  const py = a ** px;
  if (py < F.v.y1) {
    ctx.strokeStyle = alpha(C.ink, 0.4);
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(F.X(px), F.Y(py));
    ctx.lineTo(F.X(py), F.Y(px));
    ctx.stroke();
    ctx.setLineDash([]);
    handle(ctx, C, F.X(px), F.Y(py), C.blue, `P(${fmt(px, 1)}, ${fmt(py, 2)})`, act);
    if (py < F.v.x1) mark(ctx, C, F.X(py), F.Y(px), C.red, `Q(${fmt(py, 2)}, ${fmt(px, 1)})`, { dy: 16 });
  }
  const A = fmt(a);
  txt(`y = ${A}ˣ`, F.L + 8, F.T + 14, C.blue, "left", "600 14px " + FF);
  txt(`y = log${sub(A)} x`, F.L + 8, F.T + 34, C.red, "left", "600 14px " + FF);
  txt("y = x", F.X(4.2), F.Y(4.6), C.mute, "center", "italic 12px " + FF);
}
const SUBS: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", ".": "." };
const sub = (s: string) => [...s].map((c) => SUBS[c] ?? c).join("");

/* ───────────── bisection ───────────── */

export type Fn = "ln" | "cube" | "exp2" | "sq";
export const FNS: Record<Fn, { label: string; f: (x: number) => number; a: number; b: number; view: [number, number, number, number] }> = {
  ln: { label: "ln x + 2x − 6", f: (x) => Math.log(x) + 2 * x - 6, a: 2, b: 3, view: [0, 4, -4, 3] },
  cube: { label: "x³ + x − 3", f: (x) => x ** 3 + x - 3, a: 1, b: 2, view: [-0.5, 2.5, -4, 8] },
  exp2: { label: "2ˣ + x − 4", f: (x) => 2 ** x + x - 4, a: 1, b: 2, view: [-0.5, 2.6, -4, 3] },
  sq: { label: "x² − 2", f: (x) => x * x - 2, a: 1, b: 2, view: [-0.5, 2.5, -3, 3] },
};
export type Step = { a: number; b: number; m: number; fm: number };

export function bisect(fn: Fn, n: number) {
  const { f } = FNS[fn];
  let a = FNS[fn].a,
    b = FNS[fn].b;
  const steps: Step[] = [];
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2,
      fm = f(m);
    steps.push({ a, b, m, fm });
    if (f(a) * fm <= 0) b = m;
    else a = m;
  }
  return { a, b, steps };
}

function drawBis(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, fn: Fn, n: number) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const [x0, x1, y0, y1] = FNS[fn].view;
  const F = frame(W, H, { x0, x1, y0, y1 }, [14, 14, 14, 14]);
  plane(ctx, C, F, { xstep: 0.5 });
  const { a, b } = bisect(fn, n);
  ctx.fillStyle = alpha(C.red, 0.12);
  ctx.fillRect(F.X(a), F.T, F.X(b) - F.X(a), F.H);
  fplot(ctx, F, FNS[fn].f, C.blue, 2.6);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 5;
  seg(F.X(a), F.Y(0), F.X(b), F.Y(0));
  const f = FNS[fn].f;
  mark(ctx, C, F.X(a), F.Y(f(a)), C.red, `f(${fmt(a, 4)}) ${f(a) < 0 ? "< 0" : "> 0"}`, { r: 4, al: "right", dx: -8 });
  mark(ctx, C, F.X(b), F.Y(f(b)), C.red, `f(${fmt(b, 4)}) ${f(b) < 0 ? "< 0" : "> 0"}`, { r: 4 });
  txt(`f(x) = ${FNS[fn].label}`, F.L + 24, F.T + 14, C.blue, "left", "600 14px " + FF);
  txt(`零点所在区间：(${fmt(a, 4)}, ${fmt(b, 4)})，长度 ${fmt(b - a, 4)}`, F.L + 24, F.T + 34, C.red, "left", "13px " + FF);
}

/* ───────────── component ───────────── */

export type ZhishuHandle = { base: (a: number) => void; bis: (fn: Fn) => void };

export function ZhishuSim({ ref }: { ref?: React.Ref<ZhishuHandle> }) {
  const [mode, setMode] = React.useState<"exp" | "bis">("exp");
  const [a, setA] = React.useState(2);
  const [px, setPx] = React.useState(1);
  const [fn, setFn] = React.useState<Fn>("ln");
  const [n, setN] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"p">(
    (x, y) => {
      const F = out.current.F;
      if (mode !== "exp" || !F) return null;
      return Math.hypot(x - F.X(px), y - F.Y(a ** px)) < 26 ? "p" : null;
    },
    (_, x) => {
      const F = out.current.F;
      if (F) setPx(Math.round(clamp(F.ix(x), -3.5, 4) * 10) / 10);
    },
  );
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (mode === "exp" ? drawExp(ctx, W, H, C, a, px, drag.active !== null, out.current) : drawBis(ctx, W, H, C, fn, n)),
    [mode, a, px, fn, n, drag.active],
  );
  React.useImperativeHandle(ref, () => ({
    base(x) {
      setMode("exp");
      setA(x);
      bringIntoView(rootRef.current);
    },
    bis(f) {
      setMode("bis");
      setFn(f);
      setN(0);
      bringIntoView(rootRef.current);
    },
  }));
  const { steps, a: lo, b: hi } = bisect(fn, n);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className={"relative h-[clamp(320px,34vw,420px)] overflow-hidden rounded-lg border bg-background" + (mode === "exp" ? " touch-none" : "")}>
          <canvas ref={canvasRef} role="img" aria-label={mode === "exp" ? "指数函数与对数函数的图像" : "用二分法求函数零点"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{mode === "exp" ? "拖动 P：它关于直线 y = x 的对称点 Q 总在对数函数的图像上。" : "每按一次，区间长度减半。端点函数值异号，区间里就有零点。"}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "exp", label: "指数与对数" },
            { value: "bis", label: "二分法求零点" },
          ]}
        />
        {mode === "exp" ? (
          <>
            <LabeledSlider label={<>底数 <i>a</i></>} ariaLabel="底数 a" display={fmt(a)} min={0.2} max={4} step={0.1} value={a} onChange={(v) => setA(Math.abs(v - 1) < 0.05 ? (a > 1 ? 0.9 : 1.1) : Math.round(v * 10) / 10)} />
            <Readout
              cols={2}
              cells={[
                { label: "y = aˣ", value: a > 1 ? "在 R 上递增" : "在 R 上递减", tone: "blue" },
                { label: "y = logₐ x", value: a > 1 ? "在 (0, +∞) 递增" : "在 (0, +∞) 递减", tone: "red" },
                { label: "定义域 / 值域", value: "R / (0, +∞)" },
                { label: "定义域 / 值域", value: "(0, +∞) / R" },
              ]}
            />
            <p className="text-sm text-muted-foreground">互为反函数：图像关于 y = x 对称。a &gt; 1 时都递增，0 &lt; a &lt; 1 时都递减。</p>
          </>
        ) : (
          <>
            <Seg label="函数" value={fn} onChange={(f) => (setFn(f), setN(0))} options={(Object.keys(FNS) as Fn[]).map((f) => ({ value: f, label: FNS[f].label }))} />
            <div className="flex gap-2">
              <Button variant="fire" onClick={() => setN((k) => Math.min(12, k + 1))}>
                取中点，二分一次
              </Button>
              <Button variant="outline" onClick={() => setN(0)}>
                重来
              </Button>
            </div>
            <div className="max-h-[220px] overflow-auto rounded-lg bg-panel p-3 text-sm tabular-nums">
              {steps.length === 0 ? (
                <p className="text-muted-foreground">
                  初始区间 ({FNS[fn].a}, {FNS[fn].b})：f({FNS[fn].a}) = {fmt(FNS[fn].f(FNS[fn].a), 3)}，f({FNS[fn].b}) = {fmt(FNS[fn].f(FNS[fn].b), 3)}，异号。
                </p>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="text-muted-foreground">
                      <th className="text-left font-normal">次</th>
                      <th className="text-left font-normal">中点 m</th>
                      <th className="text-left font-normal">f(m)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {steps.map((s, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td>
                        <td>{fmt(s.m, 5)}</td>
                        <td className={s.fm < 0 ? "text-prussian" : "text-carmine"}>{fmt(s.fm, 4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <p className="text-sm">
              {hi - lo < 0.1 ? (
                <>
                  区间长度 {fmt(hi - lo, 4)} &lt; 0.1，精确度达到 0.1：近似解可取 <b className="text-carmine">{fmt((lo + hi) / 2, 2)}</b>。
                </>
              ) : (
                <>当前区间长度 {fmt(hi - lo, 4)}，还没达到精确度 0.1。</>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
