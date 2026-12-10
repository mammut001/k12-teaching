"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, fmt } from "../_kit";

export type Shape = "sym" | "right" | "left";
const SHAPE: Record<Shape, string> = { sym: "大致对称", right: "右偏（右边拖尾）", left: "左偏（左边拖尾）" };
const LO = 40,
  HI = 100;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** 200 deterministic scores in [40, 100). */
export function data(shape: Shape) {
  const r = rng(shape === "sym" ? 7 : shape === "right" ? 11 : 23);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const out: number[] = [];
  while (out.length < 200) {
    let x: number;
    if (shape === "sym") x = 72 + 10 * gauss();
    else {
      // a gamma-like tail from the sum of exponentials
      const e = -Math.log(1 - r()) - Math.log(1 - r());
      x = shape === "right" ? 50 + 9 * e : 96 - 9 * e;
    }
    x = Math.round(x);
    if (x >= LO && x < HI) out.push(x);
  }
  return out;
}

/** Frequencies per group and the histogram estimates. */
export function hist(xs: number[], w: number, p: number) {
  const n = xs.length,
    k = (HI - LO) / w;
  const f = Array.from({ length: k }, () => 0);
  for (const x of xs) f[Math.min(k - 1, Math.floor((x - LO) / w))]++;
  const fr = f.map((c) => c / n);
  const mean = fr.reduce((s, q, i) => s + q * (LO + (i + 0.5) * w), 0);
  const quant = (q: number) => {
    let acc = 0;
    for (let i = 0; i < k; i++) {
      if (acc + fr[i] >= q - 1e-12 && fr[i] > 0) return LO + i * w + ((q - acc) / fr[i]) * w;
      acc += fr[i];
    }
    return HI;
  };
  const top = fr.indexOf(Math.max(...fr));
  return { fr, mean, median: quant(0.5), pct: quant(p / 100), mode: LO + (top + 0.5) * w };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, shape: Shape, w: number, p: number) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const xs = data(shape);
  const h = hist(xs, w, p);
  const L = 54,
    R = W - 18,
    T = 40,
    B = H - 40;
  const ymax = (Math.ceil((Math.max(...h.fr) / w) * 200) / 200) * 1.15;
  const X = (x: number) => L + ((x - LO) / (HI - LO)) * (R - L);
  const Y = (y: number) => B - (y / ymax) * (B - T);
  // grid & axes
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  const ys = ymax > 0.04 ? 0.01 : 0.005;
  for (let y = ys; y < ymax; y += ys) {
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    seg(L, Y(y), R, Y(y));
    txt(fmt(y, 3), L - 6, Y(y), C.mute, "right", "11px " + FF);
  }
  // the p-th percentile area
  ctx.fillStyle = alpha(C.ink, 0.07);
  h.fr.forEach((q, i) => {
    const x0 = LO + i * w,
      x1 = Math.min(x0 + w, h.pct);
    if (x1 > x0) ctx.fillRect(X(x0), Y(q / w), X(x1) - X(x0), B - Y(q / w));
  });
  // bars
  h.fr.forEach((q, i) => {
    const x0 = X(LO + i * w),
      x1 = X(LO + (i + 1) * w);
    ctx.fillStyle = alpha(C.blue, 0.22);
    ctx.fillRect(x0, Y(q / w), x1 - x0, B - Y(q / w));
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x0, Y(q / w), x1 - x0, B - Y(q / w));
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  seg(L, B, R, B);
  seg(L, T - 14, L, B);
  for (let x = LO; x <= HI; x += 10) txt(String(x), X(x), B + 13, C.mute, "center", "11px " + FF);
  txt("成绩", R, B + 28, C.mute, "right", "12px " + FF);
  txt("频率/组距", L - 4, T - 24, C.mute, "left", "12px " + FF);
  const vline = (x: number, col: string, label: string, row: number, dash: number[] = []) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.setLineDash(dash);
    seg(X(x), T - 6 + row * 14, X(x), B);
    ctx.setLineDash([]);
    const right = X(x) > W - 140;
    txt(label, X(x) + (right ? -5 : 5), T - 6 + row * 14, col, right ? "right" : "left", "600 12px " + FF);
  };
  vline(h.mean, C.blue, `平均数 ≈ ${fmt(h.mean, 1)}`, 0);
  vline(h.median, C.red, `中位数 ≈ ${fmt(h.median, 1)}`, 1);
  vline(h.pct, C.ink, `第 ${p} 百分位数 ≈ ${fmt(h.pct, 1)}`, 2, [5, 4]);
}

export type TjHandle = { set: (shape: Shape, w?: number, p?: number) => void };

export function TongjiSim({ ref }: { ref?: React.Ref<TjHandle> }) {
  const [shape, setShape] = React.useState<Shape>("sym");
  const [w, setW] = React.useState(10);
  const [p, setP] = React.useState(80);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, shape, w, p), [shape, w, p]);
  React.useImperativeHandle(ref, () => ({
    set(s, ww, pp) {
      setShape(s);
      if (ww) setW(ww);
      if (pp) setP(pp);
      bringIntoView(rootRef.current);
    },
  }));
  const xs = React.useMemo(() => data(shape), [shape]);
  const h = hist(xs, w, p);
  const sorted = [...xs].sort((a, b) => a - b);
  const rawMean = xs.reduce((s, x) => s + x, 0) / xs.length;
  const rawMed = (sorted[99] + sorted[100]) / 2;
  const v = xs.reduce((s, x) => s + (x - rawMean) ** 2, 0) / xs.length;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,400px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="200 名学生成绩的频率分布直方图" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">200 名学生的成绩。每个矩形的面积 = 该组的频率，所有面积加起来是 1。灰色区域的面积是 p%。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="数据的形状" value={shape} onChange={setShape} options={(Object.keys(SHAPE) as Shape[]).map((s) => ({ value: s, label: SHAPE[s] }))} />
        <Seg
          label="组距"
          value={w}
          onChange={setW}
          options={[
            { value: 5, label: "5 分" },
            { value: 10, label: "10 分" },
          ]}
        />
        <LabeledSlider label="百分位 p" ariaLabel="百分位 p" display={`${p}%`} min={5} max={95} step={5} value={p} onChange={setP} />
        <Readout
          cells={[
            { label: "平均数（估计）", value: fmt(h.mean, 1), tone: "blue" },
            { label: "中位数（估计）", value: fmt(h.median, 1), tone: "red" },
            { label: "众数（估计）", value: fmt(h.mode, 1) },
          ]}
        />
        <p className="text-sm text-muted-foreground">
          用原始数据算：平均数 {fmt(rawMean, 1)}，中位数 {fmt(rawMed, 1)}，方差 {fmt(v, 1)}，标准差 {fmt(Math.sqrt(v), 1)}。
          {shape === "right" ? "右偏时平均数被大的数拉向右边，比中位数大。" : shape === "left" ? "左偏时平均数比中位数小。" : "大致对称时，平均数和中位数差不多。"}
        </p>
      </div>
    </div>
  );
}
