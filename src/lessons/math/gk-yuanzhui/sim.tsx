"use client";

import * as React from "react";

import { LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, fmt, frame, mark, plane } from "../_kit";

/** x²/4 + y²/3 = 1, F(1, 0); the line through F is x = my + 1 with m = cot θ. */
const a2 = 4,
  b2 = 3,
  c = 1;
export function chord(deg: number) {
  const th = (deg * Math.PI) / 180;
  const m = Math.cos(th) / Math.sin(th);
  // (b²m² + a²)y² + 2b²cm·y − b⁴ = 0
  const A = b2 * m * m + a2,
    B = 2 * b2 * c * m,
    Cc = -b2 * b2;
  const s = -B / A,
    p = Cc / A;
  const d = Math.sqrt(s * s - 4 * p);
  const y1 = (s - d) / 2,
    y2 = (s + d) / 2;
  return { m, A, s, p, P: [m * y1 + c, y1] as const, Q: [m * y2 + c, y2] as const, len: Math.sqrt(1 + m * m) * d, S: 0.5 * c * d };
}
const Sof = (m: number) => (6 * Math.sqrt(m * m + 1)) / (3 * m * m + 4);

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, deg: number) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, Cl);
  const wide = W > 600;
  const gw = wide ? W * 0.62 : W;
  const gh = wide ? H : H * 0.64;
  const F = frame(gw, gh, { x0: -2.6, x1: 2.8, y0: -2.2, y1: 2.2 }, [12, 12, 12, 12], true);
  plane(ctx, Cl, F, { xstep: 1, ystep: 1 });
  ctx.strokeStyle = Cl.blue;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(F.X(0), F.Y(0), F.X(2) - F.X(0), F.X(Math.sqrt(3)) - F.X(0), 0, 0, 7);
  ctx.stroke();
  const ch = chord(deg);
  const th = (deg * Math.PI) / 180;
  ctx.strokeStyle = alpha(Cl.ink, 0.6);
  ctx.lineWidth = 1.4;
  seg(F.X(c - 4 * Math.cos(th)), F.Y(-4 * Math.sin(th)), F.X(c + 4 * Math.cos(th)), F.Y(4 * Math.sin(th)));
  ctx.fillStyle = alpha(Cl.red, 0.16);
  ctx.beginPath();
  ctx.moveTo(F.X(0), F.Y(0));
  ctx.lineTo(F.X(ch.P[0]), F.Y(ch.P[1]));
  ctx.lineTo(F.X(ch.Q[0]), F.Y(ch.Q[1]));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = Cl.red;
  ctx.lineWidth = 3;
  seg(F.X(ch.P[0]), F.Y(ch.P[1]), F.X(ch.Q[0]), F.Y(ch.Q[1]));
  mark(ctx, Cl, F.X(ch.P[0]), F.Y(ch.P[1]), Cl.red, "B", { r: 4.5, dy: 14 });
  mark(ctx, Cl, F.X(ch.Q[0]), F.Y(ch.Q[1]), Cl.red, "A", { r: 4.5 });
  mark(ctx, Cl, F.X(c), F.Y(0), Cl.ink, "F", { r: 4, dy: 14, dx: 6 });
  txt("x²/4 + y²/3 = 1", F.L + 6, F.T + 12, Cl.blue, "left", "600 13px " + FF);
  // S as a function of m
  const L = wide ? gw + 20 : 46,
    T = wide ? 40 : gh + 30,
    w = wide ? W - gw - 36 : W - 62,
    h = wide ? H - 90 : H - gh - 62;
  const X = (m: number) => L + ((m + 3) / 6) * w,
    Y = (s: number) => T + h - (s / 1.7) * h;
  ctx.strokeStyle = Cl.ink;
  ctx.lineWidth = 1.2;
  seg(L, T + h, L + w, T + h);
  seg(X(0), T - 4, X(0), T + h);
  ctx.strokeStyle = Cl.grid;
  ctx.lineWidth = 1;
  seg(L, Y(1.5), L + w, Y(1.5));
  txt("1.5", X(0) - 4, Y(1.5), Cl.mute, "right", "11px " + FF);
  for (const m of [-3, -2, -1, 1, 2, 3]) txt(String(m), X(m), T + h + 12, Cl.mute, "center", "11px " + FF);
  txt("m", L + w, T + h + 24, Cl.mute, "right", "italic 12px " + FF);
  txt("S(m)", X(0) + 6, T - 6, Cl.mute, "left", "italic 12px " + FF);
  ctx.strokeStyle = Cl.red;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const m = -3 + (6 * i) / 120;
    if (i) ctx.lineTo(X(m), Y(Sof(m)));
    else ctx.moveTo(X(m), Y(Sof(m)));
  }
  ctx.stroke();
  if (Math.abs(ch.m) <= 3) mark(ctx, Cl, X(ch.m), Y(ch.S), Cl.red, undefined, { r: 5 });
}

export function GkYuanzhuiSim() {
  const [deg, setDeg] = React.useState(60);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, deg), [deg]);
  const ch = chord(deg);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,34vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="绕焦点旋转的直线与椭圆相交，以及面积随 m 的变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">设直线为 x = my + 1（m = cot θ），它能表示竖直的直线，只是不能表示 x 轴本身。右边（手机上在下面）是面积 S 随 m 的变化。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label="直线的倾斜角 θ" ariaLabel="倾斜角" display={`${deg}°`} min={10} max={170} step={5} value={deg} onChange={setDeg} />
        <Readout
          cols={2}
          cells={[
            { label: "m", value: fmt(ch.m, 3) },
            { label: "y₁ + y₂", value: fmt(ch.s, 3) },
            { label: "y₁y₂", value: fmt(ch.p, 3) },
            { label: "|AB|", value: fmt(ch.len, 3), tone: "blue" },
            { label: "△OAB 面积", value: fmt(ch.S, 4), tone: "red" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px] leading-relaxed">
          S = ½·|OF|·|y₁ − y₂| = 6√(m² + 1) / (3m² + 4)。令 t = √(m² + 1) ≥ 1，S = 6 / (3t + 1/t)，在 t = 1（m = 0，直线竖直）时最大，为 3/2。
        </div>
      </div>
    </div>
  );
}
