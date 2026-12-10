"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, frame, handle, nearest, plane, snap, useDrag, type Frame } from "../_kit";

export type Z = [number, number];
export type Op = "add" | "mul" | "conj";
export const mul = (a: Z, b: Z): Z => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const abs = (a: Z) => Math.hypot(a[0], a[1]);
export const argDeg = (a: Z) => {
  const t = (Math.atan2(a[1], a[0]) * 180) / Math.PI;
  return t < 0 ? t + 360 : t;
};
export const zt = (a: Z) => {
  const [x, y] = a;
  if (Math.abs(y) < 1e-9) return fmt(x);
  const im = Math.abs(Math.abs(y) - 1) < 1e-9 ? "i" : `${fmt(Math.abs(y))}i`;
  if (Math.abs(x) < 1e-9) return (y < 0 ? "−" : "") + im;
  return `${fmt(x)} ${y < 0 ? "−" : "+"} ${im}`;
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, z1: Z, z2: Z, op: Op, act: "1" | "2" | null, out: { F?: Frame }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, arrow } = makePen(ctx, C);
  const F = frame(W, H, { x0: -6, x1: 6, y0: -5, y1: 6 }, [14, 14, 14, 14], true);
  out.F = F;
  plane(ctx, C, F, { xstep: 1, ystep: 1, xlab: "实轴", ylab: "虚轴" });
  const P = (p: Z) => [F.X(p[0]), F.Y(p[1])] as const;
  const vec = (from: Z, to: Z, col: string, w = 3, dash?: number[]) => {
    const [x1, y1] = P(from),
      [x2, y2] = P(to);
    if (dash) ctx.setLineDash(dash);
    arrow(x1, y1, x2, y2, col, w, true);
    ctx.setLineDash([]);
  };
  const arc = (z: Z, r: number, col: string) => {
    const t = (argDeg(z) * Math.PI) / 180;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(F.X(0), F.Y(0), r, 0, -t, true);
    ctx.stroke();
  };
  const inView = (z: Z) => z[0] > F.v.x0 && z[0] < F.v.x1 && z[1] > F.v.y0 && z[1] < F.v.y1;
  if (op === "add") {
    const s: Z = [z1[0] + z2[0], z1[1] + z2[1]];
    vec(z1, s, alpha(C.blue, 0.45), 1.6, [5, 4]);
    vec(z2, s, alpha(C.ink, 0.45), 1.6, [5, 4]);
    vec([0, 0], s, C.red, 3.2);
    const [sx, sy] = P(s);
    txt(`z₁ + z₂ = ${zt(s)}`, sx + 8, sy - 12, C.red, "left", "600 13px " + FF);
  } else if (op === "mul") {
    const p = mul(z1, z2);
    arc(z1, 24, C.ink);
    arc(z2, 34, C.blue);
    arc(p, 46, C.red);
    if (inView(p)) {
      vec([0, 0], p, C.red, 3.2);
      const [px, py] = P(p);
      txt(`z₁z₂ = ${zt(p)}`, px + 8, py - 12, C.red, "left", "600 13px " + FF);
    } else txt(`z₁z₂ = ${zt(p)}（在画面外）`, F.L + 8, F.T + F.H - 12, C.red, "left", "600 13px " + FF);
  } else {
    const c: Z = [z1[0], -z1[1]];
    ctx.strokeStyle = alpha(C.ink, 0.4);
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(...P(z1));
    ctx.lineTo(...P(c));
    ctx.stroke();
    ctx.setLineDash([]);
    vec([0, 0], c, C.red, 3);
    const [cx, cy] = P(c);
    txt(`z̄₁ = ${zt(c)}`, cx + 8, cy + 14, C.red, "left", "600 13px " + FF);
    // the modulus circle
    ctx.strokeStyle = alpha(C.ink, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(F.X(0), F.Y(0), F.X(abs(z1)) - F.X(0), 0, 7);
    ctx.stroke();
  }
  vec([0, 0], z1, C.ink, 3);
  if (op !== "conj") vec([0, 0], z2, C.blue, 3);
  const [ax, ay] = P(z1),
    [bx, by] = P(z2);
  handle(ctx, C, ax, ay, C.ink, `z₁ = ${zt(z1)}`, act === "1");
  if (op !== "conj") handle(ctx, C, bx, by, C.blue, `z₂ = ${zt(z2)}`, act === "2", bx <= ax);
}

export type FsHandle = { set: (a: Z, b: Z, op: Op) => void };

export function FushuSim({ ref }: { ref?: React.Ref<FsHandle> }) {
  const [z1, setZ1] = React.useState<Z>([2, 1]);
  const [z2, setZ2] = React.useState<Z>([1, 1]);
  const [op, setOp] = React.useState<Op>("mul");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"1" | "2">(
    (x, y) => {
      const F = out.current.F;
      if (!F) return null;
      const pts: ["1" | "2", number, number][] = [["1", F.X(z1[0]), F.Y(z1[1])]];
      if (op !== "conj") pts.push(["2", F.X(z2[0]), F.Y(z2[1])]);
      return nearest(x, y, pts);
    },
    (k, x, y) => {
      const F = out.current.F;
      if (!F) return;
      const lim = op === "mul" ? 2.5 : 4.5;
      const p: Z = [clamp(snap(F.ix(x), 0.5), -lim, lim), clamp(snap(F.iy(y), 0.5), -lim, lim)];
      if (k === "1") setZ1(p);
      else setZ2(p);
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, z1, z2, op, drag.active, out.current), [z1, z2, op, drag.active]);
  React.useImperativeHandle(ref, () => ({
    set(a, b, o) {
      setZ1(a);
      setZ2(b);
      setOp(o);
      bringIntoView(rootRef.current);
    },
  }));
  const p = mul(z1, z2);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(320px,34vw,420px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="复平面上的复数 z₁、z₂" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动 z₁、z₂（每次 0.5 格）。乘法模式下圆弧表示辐角。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          label="运算"
          value={op}
          onChange={setOp}
          options={[
            { value: "add", label: "加法" },
            { value: "mul", label: "乘法" },
            { value: "conj", label: "共轭与模" },
          ]}
        />
        {op === "mul" ? (
          <>
            <Readout
              cells={[
                { label: "|z₁|", value: fmt(abs(z1), 3) },
                { label: "|z₂|", value: fmt(abs(z2), 3), tone: "blue" },
                { label: "|z₁z₂|", value: fmt(abs(p), 3), tone: "red" },
                { label: "arg z₁", value: `${fmt(argDeg(z1), 1)}°` },
                { label: "arg z₂", value: `${fmt(argDeg(z2), 1)}°`, tone: "blue" },
                { label: "arg z₁z₂", value: abs(p) < 1e-9 ? "—" : `${fmt(argDeg(p), 1)}°`, tone: "red" },
              ]}
            />
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              ({zt(z1)})({zt(z2)}) = <b className="text-carmine">{zt(p)}</b>
              <br />
              模相乘：{fmt(abs(z1), 3)} × {fmt(abs(z2), 3)} = {fmt(abs(z1) * abs(z2), 3)}；辐角相加（差 360° 的整数倍）。
            </div>
          </>
        ) : op === "add" ? (
          <div className="rounded-lg bg-panel p-3 text-[15px]">
            ({zt(z1)}) + ({zt(z2)}) = <b className="text-carmine">{zt([z1[0] + z2[0], z1[1] + z2[1]])}</b>
            <br />和向量加法一样：实部加实部，虚部加虚部。
          </div>
        ) : (
          <div className="rounded-lg bg-panel p-3 text-[15px]">
            z₁ = {zt(z1)}，z̄₁ = <b className="text-carmine">{zt([z1[0], -z1[1]])}</b>，两者关于实轴对称。
            <br />
            |z₁| = √({fmt(z1[0])}² + {fmt(z1[1])}²) = {fmt(abs(z1), 3)}，z₁ · z̄₁ = |z₁|² = {fmt(abs(z1) ** 2)}。
          </div>
        )}
      </div>
    </div>
  );
}
