"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph, type Box } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, PlayBar, usePlayback } from "../_gk";

/** A rod pulled by a constant force F on smooth rails, then F is removed at time `cut` (in units of τ). */
export type GyCfg = { B: number; L: number; R: number; r: number; m: number; F: number; cut: number };
export const EXAM: GyCfg = { B: 1, L: 0.5, R: 1.5, r: 0.5, m: 0.1, F: 0.5, cut: 6 };

export function model(c: GyCfg) {
  const Rt = c.R + c.r,
    k = (c.B * c.B * c.L * c.L) / Rt; // F_A = k·v
  const tau = c.m / k,
    vm = c.F / k,
    t1 = c.cut * tau;
  const v1 = vm * (1 - Math.exp(-t1 / tau));
  const v = (t: number) => (t < t1 ? vm * (1 - Math.exp(-t / tau)) : v1 * Math.exp(-(t - t1) / tau));
  const x = (t: number) => (t < t1 ? vm * (t - tau * (1 - Math.exp(-t / tau))) : vm * (t1 - tau * (1 - Math.exp(-t1 / tau))) + v1 * tau * (1 - Math.exp(-(t - t1) / tau)));
  const I = (t: number) => (c.B * c.L * v(t)) / Rt;
  const T = t1 + 6 * tau;
  return { Rt, k, tau, vm, t1, v1, v, x, I, T, q: (c.m * v1) / (c.B * c.L), xs: (c.m * v1 * Rt) / (c.B * c.B * c.L * c.L), heat: 0.5 * c.m * v1 * v1 };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: GyCfg, t: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  const M = model(c);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const yT = 34,
    yB = Math.round(H * 0.3),
    x0 = 46,
    x1 = W - 16;
  ctx.fillStyle = alpha(C.blue, 0.06);
  ctx.fillRect(x0 + 26, yT - 12, x1 - x0 - 26, yB - yT + 24);
  for (let x = x0 + 44; x < x1; x += 36) for (let y = yT + 14; y < yB; y += 28) txt("×", x, y, alpha(C.blue, 0.6), "center", "12px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  seg(x0, yT, x1, yT);
  seg(x0, yB, x1, yB);
  ctx.lineWidth = 2;
  const ym = (yT + yB) / 2;
  seg(x0, yT, x0, ym - 20);
  seg(x0, ym + 20, x0, yB);
  ctx.strokeRect(x0 - 7, ym - 20, 14, 40);
  txt(`R = ${fm(c.R)} Ω`, x0 + 12, ym, C.ink, "left", "600 12px " + FF);
  const v = M.v(t),
    x = M.x(t),
    I = M.I(t),
    FA = c.B * I * c.L;
  const span = x1 - x0 - 110;
  const rx = x0 + 90 + ((x / 4) * span) % span; // the rails show 4 m, the rod wraps round
  ctx.strokeStyle = "#b87333";
  ctx.lineWidth = 6;
  seg(rx, yT - 8, rx, yB + 8);
  txt(`r = ${fm(c.r)} Ω`, rx + 6, yT - 16, C.mute, "left", "11px " + FF);
  if (I > 1e-3) arrow(rx - 12, yB - 10, rx - 12, yT + 16, C.red, 2.5);
  if (FA > 1e-4) {
    arrow(rx, ym, rx - Math.min(110, 14 + (FA / Math.max(c.F, 0.05)) * 70), ym, C.blue, 3, true);
    txt("安培力", rx - 18, ym - 14, C.blue, "right", "12px " + FF);
  }
  if (t < M.t1) {
    arrow(rx + 6, ym + 18, rx + 6 + 76, ym + 18, C.red, 3, true);
    txt(`F = ${fm(c.F)} N`, rx + 12, ym + 34, C.red, "left", "600 12px " + FF);
  } else txt("F 已撤去", rx + 10, ym + 22, C.red, "left", "600 12px " + FF);
  txt(`v = ${fm(v)} m/s`, x1 - 4, yB + 22, C.ink, "right", "600 12px " + FF);

  // graphs: v–t and I–t; after F is removed the area under I–t is the charge q
  const wide = W > 640;
  const top = yB + 46,
    gh = wide ? H - top - 30 : (H - top - 60) / 2;
  const b1: Box = wide ? { x: 44, y: top, w: W / 2 - 64, h: gh } : { x: 44, y: top, w: W - 64, h: gh };
  const b2: Box = wide ? { x: W / 2 + 34, y: top, w: W / 2 - 54, h: gh } : { x: 44, y: top + gh + 40, w: W - 64, h: gh };
  const step = (s: number) => (s > 8 ? 2 : s > 4 ? 1 : s > 2 ? 0.5 : s > 1 ? 0.25 : 0.1);
  const vmax = M.vm * 1.15;
  const g1 = graph(ctx, C, b1, [0, M.T], [0, vmax], { xl: "t / s", yl: "v / (m·s⁻¹)", xs: step(M.T), ys: step(vmax), title: "速度" });
  const Imax = (c.B * c.L * M.vm * 1.15) / M.Rt;
  const g2 = graph(ctx, C, b2, [0, M.T], [0, Imax], { xl: "t / s", yl: "I / A", xs: step(M.T), ys: step(Imax), title: "电流：撤力后阴影面积 = q" });
  // shaded area after the cut
  if (t > M.t1) {
    ctx.fillStyle = alpha(C.red, 0.2);
    ctx.beginPath();
    ctx.moveTo(g2.X(M.t1), g2.Y(0));
    for (let i = 0; i <= 120; i++) {
      const s = M.t1 + ((t - M.t1) * i) / 120;
      ctx.lineTo(g2.X(s), g2.Y(M.I(s)));
    }
    ctx.lineTo(g2.X(t), g2.Y(0));
    ctx.closePath();
    ctx.fill();
  }
  for (const [g, f, b] of [
    [g1, M.v, b1],
    [g2, M.I, b2],
  ] as const) {
    ctx.strokeStyle = alpha(C.mute, 0.5);
    ctx.lineWidth = 1.5;
    curve(ctx, b, g.X, g.Y, f, 0, M.T, 300);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2.5;
    curve(ctx, b, g.X, g.Y, f, 0, t, 300);
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(g.X(M.t1), b.y, g.X(M.t1), b.y + b.h);
    ctx.setLineDash([]);
    txt("撤去 F", g.X(M.t1) + 4, b.y + 12, C.mute, "left", "11px " + FF);
  }
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 1.5;
  seg(b1.x, g1.Y(M.vm), b1.x + b1.w, g1.Y(M.vm));
  ctx.setLineDash([]);
  txt(`v_m = ${fm(M.vm)}`, b1.x + b1.w - 4, g1.Y(M.vm) - 9, C.blue, "right", "600 11px " + FF);
}

export type GyHandle = { go: (c: Partial<GyCfg>) => void };

export function GkGanyingSim({ ref }: { ref?: React.Ref<GyHandle> }) {
  const [c, setC] = React.useState<GyCfg>(EXAM);
  const M = model(c);
  const pb = usePlayback(M.T, M.T / 7);
  const { restart } = pb;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<GyCfg>) => {
    setC((o) => ({ ...o, ...p }));
    restart();
  };
  React.useImperativeHandle(ref, () => ({
    go(p) {
      setC({ ...EXAM, ...p });
      restart(true);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c, pb.t), [c, pb.t]);
  const t = pb.t,
    after = t > M.t1;
  const qNow = after ? (c.m * (M.v1 - M.v(t))) / (c.B * c.L) : 0;
  const xNow = after ? M.x(t) - M.x(M.t1) : 0;
  const QNow = after ? 0.5 * c.m * (M.v1 ** 2 - M.v(t) ** 2) : 0;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(480px,50vw,560px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="导体棒在恒力作用下加速到最大速度，撤去拉力后减速，下方是 v–t 和 I–t 图像" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          导轨光滑、间距 L = {fm(c.L)} m，棒的质量 {fm(c.m)} kg、电阻 r = {fm(c.r)} Ω，磁场垂直纸面向里。图上的导轨只画 4 m，棒走出去会从左边再进来。
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <PlayBar pb={pb} />
        <LabeledSlider label="拉力 F" ariaLabel="拉力" value={c.F} display={`${fm(c.F)} N`} min={0.1} max={1} step={0.05} onChange={(F) => set({ F: +F.toFixed(2) })} />
        <LabeledSlider label="磁感应强度 B" ariaLabel="磁感应强度" value={c.B} display={`${fm(c.B)} T`} min={0.5} max={1.5} step={0.1} onChange={(B) => set({ B: +B.toFixed(1) })} />
        <LabeledSlider label="电阻 R" ariaLabel="电阻" value={c.R} display={`${fm(c.R)} Ω`} min={0.5} max={3} step={0.5} onChange={(R) => set({ R })} />
        <LabeledSlider label="何时撤去 F（τ = mR总/B²L²）" ariaLabel="撤去时刻" value={c.cut} display={`${fm(c.cut)} τ = ${fm(M.t1)} s`} min={0.5} max={6} step={0.5} onChange={(cut) => set({ cut })} />
        <Readout
          cols={3}
          cells={[
            { label: "最大速度 v_m", value: `${fm(M.vm)} m/s`, tone: "blue" },
            { label: "撤力时 v", value: `${fm(M.v1)} m/s`, tone: "blue" },
            { label: "此刻 a", value: `${fm(Math.abs(((t < M.t1 ? c.F : 0) - M.k * M.v(t)) / c.m))} m/s²` },
            { label: "撤力后 q", value: `${fm(qNow)} C`, tone: "red" },
            { label: "撤力后 x", value: `${fm(xNow)} m`, tone: "red" },
            { label: "撤力后发热", value: `${fm(QNow)} J`, tone: "red" },
          ]}
        />
        <p className="text-[13px] leading-relaxed">
          撤力后最终：q = mv/(BL) = {fm(M.q)} C，x = qR总/(BL) = {fm(M.xs)} m，总热量 ½mv² = {fm(M.heat)} J，其中 R 上占 R/(R + r)，为 {fm((M.heat * c.R) / M.Rt)} J。
        </p>
      </div>
    </div>
  );
}
