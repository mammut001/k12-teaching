"use client";

import * as React from "react";

import { Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, clamp, fmt, frame, handle, useDrag, type Frame } from "../_kit";

/** a = BC = 2√3, A = 60°, so the circumradius is 2 and A runs along the major arc. */
const S3 = Math.sqrt(3);
const B = [-S3, 0] as const,
  C = [S3, 0] as const,
  O = [0, 1] as const,
  R = 2;
const LO = -28,
  HI = 208;
export function tri(deg: number) {
  const t = (deg * Math.PI) / 180;
  const A = [O[0] + R * Math.cos(t), O[1] + R * Math.sin(t)] as const;
  const b = Math.hypot(A[0] - C[0], A[1] - C[1]),
    c = Math.hypot(A[0] - B[0], A[1] - B[1]),
    a = 2 * S3;
  const angB = (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI;
  return { A, a, b, c, angB, P: a + b + c, S: 0.5 * b * c * Math.sin(Math.PI / 3) };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, deg: number, act: boolean, out: { F?: Frame }) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, Cl);
  const F = frame(W, H, { x0: -3.2, x1: 3.2, y0: -0.9, y1: 3.4 }, [16, 16, 16, 16], true);
  out.F = F;
  const X = (p: readonly [number, number]) => [F.X(p[0]), F.Y(p[1])] as const;
  // circumcircle: the usable arc solid, the rest dashed
  const rp = F.X(R) - F.X(0);
  ctx.strokeStyle = alpha(Cl.mute, 0.5);
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(F.X(O[0]), F.Y(O[1]), rp, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = alpha(Cl.blue, 0.6);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(F.X(O[0]), F.Y(O[1]), rp, (-HI * Math.PI) / 180, (-LO * Math.PI) / 180);
  ctx.stroke();
  const t = tri(deg);
  ctx.fillStyle = alpha(Cl.red, 0.08);
  ctx.beginPath();
  ctx.moveTo(...X(t.A));
  ctx.lineTo(...X(B));
  ctx.lineTo(...X(C));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = Cl.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  const mid = (p: readonly [number, number], q: readonly [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
  const lab = (p: readonly [number, number], s: string, dx: number, dy: number, col = Cl.ink) => {
    const [x, y] = X(p);
    txt(s, x + dx, y + dy, col, "center", "italic 600 14px " + FF);
  };
  lab(B, "B", -12, 12);
  lab(C, "C", 12, 12);
  lab(mid(B, C), `a = 2√3`, 0, 16, Cl.mute);
  const [mx1, my1] = X(mid(t.A, C)),
    [mx2, my2] = X(mid(t.A, B));
  txt(`b = ${fmt(t.b, 2)}`, mx1 + 10, my1, Cl.red, "left", "600 13px " + FF);
  txt(`c = ${fmt(t.c, 2)}`, mx2 - 10, my2, Cl.red, "right", "600 13px " + FF);
  // the 60° angle at A
  const [ax, ay] = X(t.A);
  const u1 = Math.atan2(-(B[1] - t.A[1]), B[0] - t.A[0]),
    u2 = Math.atan2(-(C[1] - t.A[1]), C[0] - t.A[0]);
  ctx.strokeStyle = Cl.ink;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(ax, ay, 20, Math.min(-u1, -u2), Math.max(-u1, -u2));
  ctx.stroke();
  seg(F.X(O[0]) - 3, F.Y(O[1]), F.X(O[0]) + 3, F.Y(O[1]));
  txt("O", F.X(O[0]) + 8, F.Y(O[1]) - 8, Cl.mute, "left", "italic 12px " + FF);
  handle(ctx, Cl, ax, ay, Cl.red, "A", act);
  txt("A = 60° 固定，A 只能在蓝色圆弧上动", F.L + 4, F.T + 4, Cl.mute, "left", "12px " + FF);
}

export function GkSjxSim() {
  const [deg, setDeg] = React.useState(130);
  const out = React.useRef<{ F?: Frame }>({});
  const drag = useDrag<"A">(
    (x, y) => {
      const F = out.current.F;
      if (!F) return null;
      const t = tri(deg);
      return Math.hypot(x - F.X(t.A[0]), y - F.Y(t.A[1])) < 28 ? "A" : null;
    },
    (_, x, y) => {
      const F = out.current.F;
      if (!F) return;
      let d = (Math.atan2(F.iy(y) - O[1], F.ix(x) - O[0]) * 180) / Math.PI;
      if (d < -90) d += 360;
      setDeg(Math.round(clamp(d, LO, HI)));
    },
  );
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, deg, drag.active !== null, out.current), [deg, drag.active]);
  const t = tri(deg);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} {...drag.props} className="relative h-[clamp(300px,30vw,380px)] touch-none overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="边 a 与角 A 固定时，顶点 A 在外接圆弧上移动" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">拖动 A。一边和它的对角固定，A 就在外接圆（半径 R = a / 2sin A = 2）上移动。</p>
      </div>
      <div className="grid content-start gap-3">
        <Readout
          cols={2}
          cells={[
            { label: "角 B", value: `${fmt(t.angB, 1)}°` },
            { label: "bc", value: fmt(t.b * t.c, 3) },
            { label: "周长", value: fmt(t.P, 3), tone: "red" },
            { label: "面积", value: fmt(t.S, 3), tone: "red" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          周长 ∈ (4√3, 6√3] ≈ (6.93, 10.39]，面积 ∈ (0, 3√3] ≈ (0, 5.20]。
          <br />
          两者都在 b = c（等边三角形）时最大；A 靠近 B 或 C 时，三角形“压扁”，取不到端点值。
        </div>
      </div>
    </div>
  );
}
