"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, drawPlot, tone } from "../_kit";

/* A teaching model of one hillslope after a rain (all numbers are illustrative, not measured):
   rain soaks in where it falls, and the rest of the water moves downslope over and through the soil,
   so the lower slope collects water from everything above it. */

export type DzCfg = { slope: number; veg: number; rain: number };
const START: DzCfg = { slope: 20, veg: 0.5, rain: 40 };

const N = 60;
/** Blend two #rrggbb colours. */
function mix(a: string, b: string, t: number) {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  const c = [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t));
  return `rgb(${c.join(",")})`;
}
/** Height of the ground (0 at the foot, 1 at the crest) at x ∈ [0, 1] from crest to foot: convex top, steep middle, concave foot. */
const ground = (x: number) => 1 - 1 / (1 + Math.exp(-(x - 0.5) / 0.13));
const G0 = ground(0),
  G1 = ground(1);
const gn = (x: number) => (ground(x) - G1) / (G0 - G1);
/** Local steepness, 0 (flat) … 1 (steepest part of the profile). */
function steep(x: number) {
  const d = (a: number) => (gn(a) - gn(Math.min(1, a + 0.01))) / 0.01;
  return d(x) / d(0.5);
}

export function moisture(c: DzCfg, x: number) {
  const S = c.slope / 35;
  const k = c.rain / 40;
  const base = 10 + 8 * c.veg;
  const local = k * (4 + 4 * c.veg) * (1 - 0.25 * steep(x));
  const conc = k * 14 * Math.pow(x, 1.2) * (0.6 + 0.8 * S) * (1 - 0.45 * c.veg);
  return Math.min(40, base + local + conc);
}
/** Water that leaves the slope as surface runoff (mm), and soil depth (cm) along the slope. */
export const runoff = (c: DzCfg) => c.rain * (0.6 - 0.5 * c.veg) * (0.5 + (0.5 * c.slope) / 35);
export function soilDepth(c: DzCfg, x: number) {
  const S = c.slope / 35;
  return 40 - 22 * steep(x) * S * (1 - 0.6 * c.veg) + 90 * Math.pow(x, 2.5) * (0.4 + 0.6 * S) * (1 - 0.3 * c.veg);
}
export const P_X = 0.06,
  Q_X = 0.5,
  R_X = 0.96;

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DzCfg) {
  const { txt, dot, arrow } = makePen(ctx, C);
  ctx.clearRect(0, 0, W, H);
  const L = 30,
    Rr = W - 24;
  const topH = H * 0.56;
  // vertical exaggeration grows with the slope so steeper slopes look steeper
  const rise = (topH - 70) * (0.45 + (0.55 * c.slope) / 35);
  const X = (x: number) => L + x * (Rr - L);
  const Y = (x: number) => topH - 20 - gn(x) * rise;
  const soilPx = (x: number) => Math.max(8, soilDepth(c, x) * 0.32);

  // bedrock
  ctx.fillStyle = tone(C, "#cfc6b8", "#4a443c");
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0));
  for (let i = 0; i <= N; i++) ctx.lineTo(X(i / N), Y(i / N));
  ctx.lineTo(X(1), topH);
  ctx.lineTo(X(0), topH);
  ctx.closePath();
  ctx.fill();
  // soil band, coloured by its water content
  for (let i = 0; i < N; i++) {
    const a = i / N,
      b = (i + 1) / N;
    const m = moisture(c, (a + b) / 2);
    const w = Math.max(0, Math.min(1, (m - 12) / 26));
    // dry soil is sandy brown, wet soil turns blue
    const dry = tone(C, "#d2b27a", "#8a6f45"),
      wet = tone(C, "#3f78b0", "#4f8fd0");
    ctx.fillStyle = mix(dry, wet, w);
    const b2 = Math.min(1, b + 0.004); // overlap a hair so no seams show
    ctx.beginPath();
    ctx.moveTo(X(a), Y(a));
    ctx.lineTo(X(b2), Y(b2));
    ctx.lineTo(X(b2), Y(b2) + soilPx(b2));
    ctx.lineTo(X(a), Y(a) + soilPx(a));
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(X(0), Y(0));
  for (let i = 1; i <= N; i++) ctx.lineTo(X(i / N), Y(i / N));
  ctx.stroke();
  // vegetation
  const nTree = Math.round(c.veg * 22);
  for (let k = 0; k < nTree; k++) {
    const x = (k + 0.5) / nTree;
    const px = X(x),
      py = Y(x);
    ctx.strokeStyle = tone(C, "#2e7d32", "#7cc47a");
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py - 9);
    ctx.stroke();
    dot(px, py - 11, 4, tone(C, "#3f9142", "#6fbf6c"));
  }
  // rain
  ctx.strokeStyle = alpha(C.blue, 0.55);
  ctx.lineWidth = 1;
  const drops = Math.round(c.rain * 0.9);
  for (let k = 0; k < drops; k++) {
    const x = L + ((k * 97) % 1000) / 1000 * (Rr - L);
    const y = 16 + ((k * 61) % 100) / 100 * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2, y + 7);
    ctx.stroke();
  }
  // surface runoff and flow through the soil
  const ro = runoff(c);
  for (const x of [0.28, 0.5, 0.72]) {
    const a = X(x),
      b = X(x + 0.08);
    arrow(a, Y(x) - 6, b, Y(x + 0.08) - 6, C.blue, 1 + ro / 12, true);
    arrow(a, Y(x) + soilPx(x) * 0.55, b, Y(x + 0.08) + soilPx(x + 0.08) * 0.55, alpha(C.blue, 0.8), 1.4);
  }
  txt("地表径流", X(0.36), Y(0.36) - 22, C.blue, "left", "12px " + FF);
  txt("壤中流", X(0.62) + 10, Y(0.66) + soilPx(0.66) + 10, C.blue, "left", "12px " + FF);
  for (const [name, x] of [
    ["P", P_X],
    ["Q", Q_X],
    ["R", R_X],
  ] as const) {
    dot(X(x), Y(x), 4.5, C.red);
    txt(name, X(x) + (x > 0.9 ? -10 : 10), Y(x) - 12, C.red, "center", "bold 13px " + FF);
  }
  txt("坡顶", X(0) + 2, Y(0) - 14, C.mute, "left", "11px " + FF);
  txt("坡脚", X(1) - 2, topH - 8, C.mute, "right", "11px " + FF);

  // moisture along the slope
  const box = { L: 46, T: topH + 34, W: W - 70, H: H - topH - 66 };
  const pts: [number, number][] = Array.from({ length: N + 1 }, (_, i) => [(100 * i) / N, moisture(c, i / N)]);
  const p0 = drawPlot(ctx, C, box, { x0: 0, x1: 100, y0: 0, y1: 40, xlab: "离坡顶（占坡长 %）", ylab: "土壤含水量 / %", xstep: W < 560 ? 50 : 25, ystep: 10 }, [{ pts, col: C.blue }]);
  const p = { X: (x: number) => p0.X(100 * x), Y: p0.Y };
  for (const [name, x] of [
    ["P", P_X],
    ["Q", Q_X],
    ["R", R_X],
  ] as const) {
    const m = moisture(c, x);
    dot(p.X(x), p.Y(m), 4, C.red);
    txt(`${name} ${fm(m)}%`, p.X(x) + (x > 0.9 ? -6 : 6), p.Y(m) - 12, C.red, x > 0.9 ? "right" : "left", "12px " + FF);
  }
}

export type DzHandle = { go: (c: Partial<DzCfg>) => void };

export function GkDengzhiSim({ ref }: { ref?: React.Ref<DzHandle> }) {
  const [c, setC] = React.useState<DzCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<DzCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c), [c]);
  const mP = moisture(c, P_X),
    mQ = moisture(c, Q_X),
    mR = moisture(c, R_X);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(500px,46vw,560px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="坡面剖面：降雨后水分沿坡面和土层向下运动，土壤颜色越蓝表示越湿；下方曲线是从坡顶到坡脚的土壤含水量" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">教学示意模型：数值只用来比较大小和趋势，不是实测数据。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <LabeledSlider label="坡度" ariaLabel="坡度" value={c.slope} display={`${c.slope}°`} min={5} max={35} step={1} onChange={(slope) => set({ slope })} />
        <LabeledSlider label="植被覆盖率" ariaLabel="植被覆盖率" value={c.veg} display={`${Math.round(c.veg * 100)}%`} min={0} max={1} step={0.05} onChange={(veg) => set({ veg })} />
        <LabeledSlider label="一场降雨" ariaLabel="降雨量" value={c.rain} display={`${c.rain} mm`} min={10} max={80} step={5} onChange={(rain) => set({ rain })} />
        <Readout
          cols={3}
          cells={[
            { label: "P 坡顶", value: `${fm(mP)}%` },
            { label: "Q 坡腰", value: `${fm(mQ)}%` },
            { label: "R 坡脚", value: `${fm(mR)}%`, tone: "blue" },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: "坡脚比坡顶湿", value: `${fm(mR / mP)} 倍`, tone: "red" },
            { label: "流出坡面的径流", value: `${fm(runoff(c))} mm`, tone: "blue" },
            { label: "坡顶土层", value: `${Math.round(soilDepth(c, P_X))} cm` },
            { label: "坡脚土层", value: `${Math.round(soilDepth(c, R_X))} cm` },
          ]}
        />
        <p className="text-[14px] text-muted-foreground">
          坡度{c.slope > 25 ? "陡" : c.slope < 12 ? "缓" : "适中"}，植被{c.veg >= 0.6 ? "茂密" : c.veg <= 0.25 ? "稀疏" : "一般"}：水分从坡上往坡下“搬家”，坡脚收的是整面坡的水。
        </p>
      </div>
    </div>
  );
}
