"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, frame, handle, mark, nearest, plane, poly, snap, useDrag, type Frame } from "../_kit";

type V = [number, number];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Line through P and Q as Ax + By + C = 0 with small integer coefficients when possible. */
export function lineOf(P: V, Q: V) {
  let A = Q[1] - P[1],
    B = -(Q[0] - P[0]);
  let C = -(A * P[0] + B * P[1]);
  // points snap to 0.5, so doubling makes everything an integer
  [A, B, C] = [A * 2, B * 2, C * 2].map((x) => Math.round(x));
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1;
  [A, B, C] = [A / g, B / g, C / g];
  if (A < 0 || (A === 0 && B < 0)) [A, B, C] = [-A, -B, -C];
  return { A, B, C };
}
export function relation(d: number, r: number) {
  if (Math.abs(d - r) < 1e-9) return "相切";
  return d < r ? "相交" : "相离";
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, P: V, Q: V, O: V, r: number, act: string | null, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const F = frame(W, H, { x0: -6, x1: 7, y0: -5, y1: 6 }, [14, 14, 14, 14], true);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: 1 });
  const L = lineOf(P, Q);
  // the circle
  ctx.fillStyle = alpha(C.blue, 0.06);
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(F.X(O[0]), F.Y(O[1]), F.X(r) - F.X(0), 0, 7);
  ctx.fill();
  ctx.stroke();
  // the line, extended across the view
  const dir: V = [Q[0] - P[0], Q[1] - P[1]];
  const len = Math.hypot(...dir) || 1;
  const u: V = [dir[0] / len, dir[1] / len];
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.4;
  seg(F.X(P[0] - u[0] * 30), F.Y(P[1] - u[1] * 30), F.X(P[0] + u[0] * 30), F.Y(P[1] + u[1] * 30));
  // perpendicular from the centre
  const n = Math.hypot(L.A, L.B);
  const s = (L.A * O[0] + L.B * O[1] + L.C) / n;
  const d = Math.abs(s);
  const foot: V = [O[0] - (s * L.A) / n, O[1] - (s * L.B) / n];
  ctx.strokeStyle = C.red;
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.8;
  seg(F.X(O[0]), F.Y(O[1]), F.X(foot[0]), F.Y(foot[1]));
  ctx.setLineDash([]);
  txt(`d = ${fmt(d, 3)}`, (F.X(O[0]) + F.X(foot[0])) / 2 + 8, (F.Y(O[1]) + F.Y(foot[1])) / 2, C.red, "left", "600 13px " + FF);
  mark(ctx, C, F.X(foot[0]), F.Y(foot[1]), C.red, undefined, { r: 3.5 });
  if (d < r - 1e-9) {
    const h = Math.sqrt(r * r - d * d);
    const a: V = [foot[0] - u[0] * h, foot[1] - u[1] * h],
      b: V = [foot[0] + u[0] * h, foot[1] + u[1] * h];
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 4;
    seg(F.X(a[0]), F.Y(a[1]), F.X(b[0]), F.Y(b[1]));
    mark(ctx, C, F.X(a[0]), F.Y(a[1]), C.red, undefined, { r: 4 });
    mark(ctx, C, F.X(b[0]), F.Y(b[1]), C.red, undefined, { r: 4 });
  }
  handle(ctx, C, F.X(P[0]), F.Y(P[1]), C.ink, `A(${fmt(P[0])}, ${fmt(P[1])})`, act === "P");
  handle(ctx, C, F.X(Q[0]), F.Y(Q[1]), C.ink, `B(${fmt(Q[0])}, ${fmt(Q[1])})`, act === "Q", Q[0] < P[0]);
  handle(ctx, C, F.X(O[0]), F.Y(O[1]), C.blue, `圆心 (${fmt(O[0])}, ${fmt(O[1])})`, act === "O");
  txt(`l：${poly([L.A, "x"], [L.B, "y"], [L.C, ""])} = 0`, F.L + 8, F.T + 14, C.ink, "left", "600 14px " + FF);
  const xs = O[0] === 0 ? "x²" : `(x ${O[0] > 0 ? "−" : "+"} ${fmt(Math.abs(O[0]))})²`;
  const ys = O[1] === 0 ? "y²" : `(y ${O[1] > 0 ? "−" : "+"} ${fmt(Math.abs(O[1]))})²`;
  txt(`⊙：${xs} + ${ys} = ${fmt(r * r, 3)}`, F.L + 8, F.T + 34, C.blue, "left", "600 14px " + FF);
}

export type ZxyHandle = { set: (P: V, Q: V, O: V, r: number) => void };

export function ZhixianyuanSim({ ref }: { ref?: React.Ref<ZxyHandle> }) {
  const [P, setP] = React.useState<V>([-3, 4]);
  const [Q, setQ] = React.useState<V>([5, -2]);
  const [O, setO] = React.useState<V>([1, 2]);
  const [r, setR] = React.useState(3);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"P" | "Q" | "O">(
    (x, y) => {
      const F = out.current.F;
      if (!F) return null;
      return nearest(x, y, [
        ["P", F.X(P[0]), F.Y(P[1])],
        ["Q", F.X(Q[0]), F.Y(Q[1])],
        ["O", F.X(O[0]), F.Y(O[1])],
      ]);
    },
    (k, x, y) => {
      const F = out.current.F;
      if (!F) return;
      const p: V = [clamp(snap(F.ix(x), 0.5), -5.5, 6.5), clamp(snap(F.iy(y), 0.5), -4.5, 5.5)];
      if (k === "P") {
        if (p[0] !== Q[0] || p[1] !== Q[1]) setP(p);
      } else if (k === "Q") {
        if (p[0] !== P[0] || p[1] !== P[1]) setQ(p);
      } else setO(p);
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, P, Q, O, r, drag.active, out.current), [P, Q, O, r, drag.active]);
  React.useImperativeHandle(ref, () => ({
    set(a, b, o, rr) {
      setP(a);
      setQ(b);
      setO(o);
      setR(rr);
      bringIntoView(rootRef.current);
    },
  }));
  const L = lineOf(P, Q);
  const d = Math.abs(L.A * O[0] + L.B * O[1] + L.C) / Math.hypot(L.A, L.B);
  const rel = relation(+d.toFixed(9), r);
  const k = L.B === 0 ? NaN : -L.A / L.B;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(320px,34vw,420px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="直线与圆的位置关系" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动 A、B 改变直线，拖动圆心移动圆（每次 0.5 格）。红色虚线是圆心到直线的距离 d。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label={<>半径 <i>r</i></>} ariaLabel="半径 r" display={fmt(r, 2)} min={0.5} max={5} step={0.1} value={r} onChange={(v) => setR(Math.round(v * 10) / 10)} />
        <Readout
          cells={[
            { label: "斜率 k", value: Number.isFinite(k) ? fmt(k, 3) : "不存在" },
            { label: "距离 d", value: fmt(d, 3), tone: "red" },
            { label: "位置关系", value: rel, tone: rel === "相切" ? "red" : undefined },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          d = |{fmt(L.A)}×{fmt(O[0])} + {fmt(L.B)}×{fmt(O[1])} + {fmt(L.C)}| / √({fmt(L.A)}² + {fmt(L.B)}²) = {fmt(d, 3)}
          {d < r && (
            <>
              <br />
              弦长 = 2√(r² − d²) = <b className="text-carmine">{fmt(2 * Math.sqrt(r * r - d * d), 3)}</b>
            </>
          )}
        </div>
        <p className="text-sm text-muted-foreground">d &lt; r 相交，d = r 相切，d &gt; r 相离。</p>
      </div>
    </div>
  );
}
