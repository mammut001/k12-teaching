"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawPlot, sig, tone } from "../_kit";

/** light klx, CO₂ ppm (μmol/mol), temperature ℃ */
export type Env = { I: number; C: number; T: number };
export const START: Env = { I: 20, C: 400, T: 25 };
const ALPHA = 1.5;
/** Photosynthesis is best at 25 ℃, respiration at 30 ℃ (the usual textbook assumption). */
export const Pmax = (e: Env) => 36 * (e.C / (e.C + 400)) * Math.exp(-(((e.T - 25) / 9) ** 2));
export const Resp = (e: Env) => 2.6 * Math.exp(-(((e.T - 30) / 14) ** 2));
export const gross = (e: Env, I = e.I) => Pmax(e) * (1 - Math.exp((-ALPHA * I) / Pmax(e)));
export const net = (e: Env, I = e.I) => gross(e, I) - Resp(e);
export const comp = (e: Env) => (Resp(e) >= Pmax(e) ? Infinity : (-Pmax(e) / ALPHA) * Math.log(1 - Resp(e) / Pmax(e)));
export const sat = (e: Env) => (3 * Pmax(e)) / ALPHA;

function arrowPath(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, col: string) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = col;
  ctx.fillStyle = col;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 9 * Math.cos(a - 0.4), y2 - 9 * Math.sin(a - 0.4));
  ctx.lineTo(x2 - 9 * Math.cos(a + 0.4), y2 - 9 * Math.sin(a + 0.4));
  ctx.fill();
}

/** Gas exchange of one mesophyll cell: chloroplast (left) and mitochondrion (right). */
function drawCell(ctx: CanvasRenderingContext2D, C: Palette, box: { x: number; y: number; w: number; h: number }, e: Env) {
  const { txt } = makePen(ctx, C);
  const P = gross(e),
    R = Resp(e);
  const cx = box.x + box.w / 2,
    cy = box.y + box.h / 2 + 6;
  const cw = Math.min(box.w - 40, 230),
    ch = Math.min(box.h - 100, 130);
  ctx.fillStyle = tone(C, "#f5f9ee", "#1d2a1d");
  ctx.strokeStyle = tone(C, "#6a8f3c", "#8ab35a");
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 12);
  ctx.fill();
  ctx.stroke();
  const chl = { x: cx - cw * 0.24, y: cy },
    mit = { x: cx + cw * 0.24, y: cy };
  ctx.fillStyle = tone(C, "#a8d59a", "#2f5a2a");
  ctx.beginPath();
  ctx.ellipse(chl.x, chl.y, cw * 0.17, ch * 0.2, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = tone(C, "#4f9a3a", "#6cc456");
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = tone(C, "#fbe0c4", "#4a3220");
  ctx.beginPath();
  ctx.ellipse(mit.x, mit.y, cw * 0.13, ch * 0.14, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = tone(C, "#e08a3a", "#e89a52");
  ctx.stroke();
  txt("叶绿体", chl.x, chl.y, C.ink, "center", "600 12px " + FF);
  txt("线粒体", mit.x, mit.y, C.ink, "center", "600 12px " + FF);
  const co2 = C.red,
    o2 = C.blue;
  const top = cy - ch / 2,
    bot = cy + ch / 2;
  const eps = 0.05;
  // between the organelles
  if (P > eps) {
    arrowPath(ctx, mit.x - cw * 0.13, mit.y - 10, chl.x + cw * 0.17, chl.y - 10, co2);
    arrowPath(ctx, chl.x + cw * 0.17, chl.y + 10, mit.x - cw * 0.13, mit.y + 10, o2);
    txt("CO₂", (chl.x + mit.x) / 2, chl.y - 20, co2, "center", "600 11px " + FF);
    txt("O₂", (chl.x + mit.x) / 2, chl.y + 21, o2, "center", "600 11px " + FF);
  }
  const N = P - R;
  if (N > eps) {
    // takes in CO₂ from outside, gives O₂ out
    arrowPath(ctx, chl.x, top - 34, chl.x, chl.y - ch * 0.2, co2);
    txt("CO₂", chl.x + 6, top - 26, co2, "left", "600 12px " + FF);
    arrowPath(ctx, chl.x - 18, chl.y + ch * 0.2, chl.x - 18, bot + 34, o2);
    txt("O₂", chl.x - 12, bot + 26, o2, "left", "600 12px " + FF);
  } else if (N < -eps) {
    // still breathes out CO₂, breathes in O₂
    arrowPath(ctx, mit.x, mit.y - ch * 0.14, mit.x, top - 34, co2);
    txt("CO₂", mit.x + 6, top - 26, co2, "left", "600 12px " + FF);
    arrowPath(ctx, mit.x + 18, bot + 34, mit.x + 18, mit.y + ch * 0.14, o2);
    txt("O₂", mit.x + 24, bot + 26, o2, "left", "600 12px " + FF);
  }
  const msg = P <= eps ? "黑暗：只有细胞呼吸，吸收 O₂、放出 CO₂" : Math.abs(N) <= eps ? "光合 = 呼吸：与外界没有气体交换" : N > 0 ? "光合 > 呼吸：从外界吸收 CO₂、放出 O₂" : "光合 < 呼吸：仍从外界吸收 O₂、放出 CO₂";
  txt(msg, cx, box.y + box.h - 4, C.ink, "center", "600 12px " + FF);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, e: Env, ref: Env | null) {
  const { txt, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 680;
  const plot = wide ? { L: 52, T: 34, W: W * 0.6 - 76, H: H - 74 } : { L: 46, T: 30, W: W - 66, H: H * 0.56 - 58 };
  const cellBox = wide ? { x: W * 0.6, y: 10, w: W * 0.4 - 10, h: H - 20 } : { x: 0, y: H * 0.56, w: W, h: H * 0.44 - 8 };
  const xs = Array.from({ length: 101 }, (_, i) => (i / 100) * 50);
  const series = [];
  if (ref) series.push({ pts: xs.map((I) => [I, net(ref, I)] as [number, number]), col: alpha(C.mute, 0.8), w: 1.8, dash: [5, 4] });
  series.push({ pts: xs.map((I) => [I, net(e, I)] as [number, number]), col: C.red, w: 2.6 });
  const { X, Y } = drawPlot(ctx, C, plot, { x0: 0, x1: 50, y0: -6, y1: 26, xlab: "光照强度 / klx", ylab: "CO₂ 吸收速率 / (mg·dm⁻²·h⁻¹)", xstep: 10, ystep: 5 }, series);
  // zero line
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(plot.L, Y(0));
  ctx.lineTo(plot.L + plot.W, Y(0));
  ctx.stroke();
  // respiration: intercept
  txt("呼吸速率", plot.L + 8, Y(-Resp(e)) + 11, C.mute, "left", "11px " + FF);
  dot(X(0), Y(-Resp(e)), 3.5, C.ink);
  const ic = comp(e),
    is = sat(e);
  if (ic < 50) {
    dot(X(ic), Y(0), 4.5, C.bg, C.blue);
    txt("光补偿点", X(ic) + 6, Y(0) + 14, C.blue, "left", "600 11px " + FF);
  }
  if (is < 50) {
    ctx.strokeStyle = alpha(C.blue, 0.6);
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(X(is), Y(net(e, is)));
    ctx.lineTo(X(is), Y(0));
    ctx.stroke();
    ctx.setLineDash([]);
    dot(X(is), Y(net(e, is)), 4.5, C.bg, C.blue);
    txt("光饱和点", X(is), Y(net(e, is)) - 12, C.blue, "center", "600 11px " + FF);
  }
  // current light
  dot(X(e.I), Y(net(e)), 6, C.red);
  // gross = net + respiration bracket
  if (e.I > 0) {
    const x = X(e.I) + 10;
    ctx.strokeStyle = alpha(C.red, 0.5);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, Y(net(e)));
    ctx.lineTo(x + 4, Y(net(e)));
    ctx.lineTo(x + 4, Y(-Resp(e)));
    ctx.lineTo(x, Y(-Resp(e)));
    ctx.stroke();
    txt("总光合", x + 8, Y((net(e) - Resp(e)) / 2), C.red, "left", "11px " + FF);
  }
  drawCell(ctx, C, cellBox, e);
}

export type GhHandle = { set: (e: Partial<Env>, keepRef?: boolean) => void };

export function GuangheSim({ ref }: { ref?: React.Ref<GhHandle> }) {
  const [e, setE] = React.useState<Env>(START);
  const [base, setBase] = React.useState<Env | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, e, base), [e, base]);
  React.useImperativeHandle(ref, () => ({
    set(p, keepRef = true) {
      setBase(keepRef ? START : null);
      setE({ ...START, ...p });
      bringIntoView(rootRef.current);
    },
  }));
  const ic = comp(e);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[540px] overflow-hidden rounded-lg border bg-background lg:h-[440px]">
          <canvas ref={canvasRef} role="img" aria-label={`净光合速率随光照强度变化的曲线：光照 ${e.I} klx，净光合速率 ${sig(net(e))}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">纵轴是 CO₂ 吸收速率，即净光合速率；曲线与纵轴的交点表示呼吸速率。虚线是改动前（25 ℃、0.04% CO₂）的曲线。</p>
      </div>
      <div className="grid content-start gap-4">
        <LabeledSlider label="光照强度" value={e.I} display={`${e.I} klx`} min={0} max={50} step={0.5} onChange={(I) => setE({ ...e, I })} ariaLabel="光照强度" />
        <LabeledSlider label="CO₂ 浓度" value={e.C} display={`${(e.C / 10000).toFixed(2)}%`} min={100} max={1200} step={50} onChange={(C) => (setBase(base ?? START), setE({ ...e, C }))} ariaLabel="CO₂ 浓度" />
        <LabeledSlider label="温度" value={e.T} display={`${e.T} ℃`} min={10} max={40} step={1} onChange={(T) => (setBase(base ?? START), setE({ ...e, T }))} ariaLabel="温度" />
        <Readout
          cells={[
            { label: "总光合速率", value: sig(gross(e)), tone: "red" },
            { label: "呼吸速率", value: sig(Resp(e)) },
            { label: "净光合速率", value: sig(net(e)), tone: "red" },
            { label: "光补偿点", value: Number.isFinite(ic) ? `${sig(ic, 2)} klx` : "无", tone: "blue" },
            { label: "光饱和点", value: sat(e) <= 50 ? `${sig(sat(e), 2)} klx` : "> 50 klx", tone: "blue" },
          ]}
        />
        <p className="text-sm text-muted-foreground">单位均为 mg CO₂·dm⁻²·h⁻¹。模型设定光合作用最适温度 25 ℃、呼吸作用最适温度 30 ℃。</p>
      </div>
    </div>
  );
}
