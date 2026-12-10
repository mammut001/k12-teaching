"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, frame, handle, nearest, plane, snap, useDrag, type Frame } from "../_kit";

export type V = [number, number];
export type Op = "add" | "sub" | "dot";
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const len = (a: V) => Math.hypot(a[0], a[1]);
export const angleDeg = (a: V, b: V) => {
  const l = len(a) * len(b);
  return l < 1e-9 ? NaN : (Math.acos(clamp(dot(a, b) / l, -1, 1)) * 180) / Math.PI;
};
const vt = (a: V) => `(${fmt(a[0])}, ${fmt(a[1])})`;

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, a: V, b: V, op: Op, act: "a" | "b" | null, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, arrow, seg } = makePen(ctx, C);
  const F = frame(W, H, { x0: -5, x1: 6, y0: -4, y1: 5 }, [14, 14, 14, 14], true);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: 1 });
  const O: V = [0, 0];
  const P = (p: V) => [F.X(p[0]), F.Y(p[1])] as const;
  const vec = (from: V, to: V, col: string, w = 3, label?: string, dash?: number[]) => {
    const [x1, y1] = P(from),
      [x2, y2] = P(to);
    if (dash) ctx.setLineDash(dash);
    arrow(x1, y1, x2, y2, col, w, true);
    ctx.setLineDash([]);
    if (label) {
      const mx = (x1 + x2) / 2,
        my = (y1 + y2) / 2;
      const nx = -(y2 - y1),
        ny = x2 - x1,
        nl = Math.hypot(nx, ny) || 1;
      txt(label, mx + (nx / nl) * 14, my + (ny / nl) * 14, col, "center", "italic 700 15px " + FF);
    }
  };
  if (op === "add") {
    const s: V = [a[0] + b[0], a[1] + b[1]];
    vec(a, s, alpha(C.ink, 0.45), 1.6, undefined, [5, 4]);
    vec(b, s, alpha(C.blue, 0.45), 1.6, undefined, [5, 4]);
    vec(O, s, C.red, 3.2, "a + b");
  } else if (op === "sub") {
    vec(b, a, C.red, 3.2, "a − b");
    const d: V = [a[0] - b[0], a[1] - b[1]];
    vec(O, d, alpha(C.red, 0.45), 1.8, undefined, [5, 4]);
  } else {
    // projection of a onto b
    const lb = len(b);
    if (lb > 1e-9) {
      const k = dot(a, b) / (lb * lb);
      const pr: V = [b[0] * k, b[1] * k];
      ctx.strokeStyle = alpha(C.ink, 0.5);
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      const [ax, ay] = P(a),
        [px, py] = P(pr);
      seg(ax, ay, px, py);
      ctx.setLineDash([]);
      // the line through b
      const [ex1, ey1] = P([-b[0] * 10, -b[1] * 10]),
        [ex2, ey2] = P([b[0] * 10, b[1] * 10]);
      ctx.strokeStyle = alpha(C.blue, 0.25);
      ctx.lineWidth = 1;
      seg(ex1, ey1, ex2, ey2);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.7;
      seg(F.X(0), F.Y(0), px, py);
      ctx.globalAlpha = 1;
      txt("投影向量", px + 8, py + 14, C.red, "left", "600 12px " + FF);
      // the angle arc
      const t1 = Math.atan2(a[1], a[0]),
        t2 = Math.atan2(b[1], b[0]);
      let d = t2 - t1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(F.X(0), F.Y(0), 26, -t1, -(t1 + d), d > 0);
      ctx.stroke();
      const mid = t1 + d / 2;
      txt("θ", F.X(0) + 40 * Math.cos(mid), F.Y(0) - 40 * Math.sin(mid), C.ink, "center", "italic 14px " + FF);
    }
  }
  vec(O, a, C.ink, 3, "a");
  vec(O, b, C.blue, 3, "b");
  const [ax, ay] = P(a),
    [bx, by] = P(b);
  handle(ctx, C, ax, ay, C.ink, vt(a), act === "a");
  handle(ctx, C, bx, by, C.blue, vt(b), act === "b", bx <= ax);
}

export type XlHandle = { set: (a: V, b: V, op: Op) => void };

export function XiangliangSim({ ref }: { ref?: React.Ref<XlHandle> }) {
  const [a, setA] = React.useState<V>([3, 1]);
  const [b, setB] = React.useState<V>([1, 2]);
  const [op, setOp] = React.useState<Op>("add");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"a" | "b">(
    (x, y) => {
      const F = out.current.F;
      if (!F) return null;
      return nearest(x, y, [
        ["a", F.X(a[0]), F.Y(a[1])],
        ["b", F.X(b[0]), F.Y(b[1])],
      ]);
    },
    (k, x, y) => {
      const F = out.current.F;
      if (!F) return;
      const p: V = [clamp(snap(F.ix(x), 0.5), -4.5, 5.5), clamp(snap(F.iy(y), 0.5), -3.5, 4.5)];
      if (k === "a") setA(p);
      else setB(p);
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, a, b, op, drag.active, out.current), [a, b, op, drag.active]);
  React.useImperativeHandle(ref, () => ({
    set(x, y, o) {
      setA(x);
      setB(y);
      setOp(o);
      bringIntoView(rootRef.current);
    },
  }));
  const th = angleDeg(a, b);
  const pj = len(b) > 1e-9 ? dot(a, b) / len(b) : NaN;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(320px,34vw,420px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="平面直角坐标系中的向量 a 和 b" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动 a、b 的终点（每次移动 0.5 格）。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="运算"
          value={op}
          onChange={setOp}
          options={[
            { value: "add", label: "a + b" },
            { value: "sub", label: "a − b" },
            { value: "dot", label: "数量积 a · b" },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: "a", value: vt(a) },
            { label: "b", value: vt(b), tone: "blue" },
            op === "add"
              ? { label: "a + b", value: vt([a[0] + b[0], a[1] + b[1]]), tone: "red" }
              : op === "sub"
                ? { label: "a − b", value: vt([a[0] - b[0], a[1] - b[1]]), tone: "red" }
                : { label: "a · b", value: fmt(dot(a, b)), tone: "red" },
            { label: "|a|", value: fmt(len(a), 3) },
            { label: "|b|", value: fmt(len(b), 3) },
            { label: "夹角 θ", value: Number.isFinite(th) ? `${fmt(th, 1)}°` : "—" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          {op === "dot" ? (
            <>
              a · b = x₁x₂ + y₁y₂ = {fmt(a[0])}×{fmt(b[0])} + {fmt(a[1])}×{fmt(b[1])} = <b className="text-carmine">{fmt(dot(a, b))}</b>
              <br />a 在 b 上的投影数量 |a|cos θ = {fmt(pj, 3)}
              {Math.abs(dot(a, b)) < 1e-9 && <><br /><b className="text-carmine">a ⊥ b</b></>}
            </>
          ) : op === "add" ? (
            <>平行四边形法则：以 a、b 为邻边，对角线就是 a + b。坐标对应相加。</>
          ) : (
            <>三角形法则：a − b 从 b 的终点指向 a 的终点。坐标对应相减。</>
          )}
        </div>
      </div>
    </div>
  );
}
