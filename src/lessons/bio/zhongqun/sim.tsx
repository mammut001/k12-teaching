"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, drawPlot, tone } from "../_kit";

export type Panel = "growth" | "mark";
const N0 = 10;
export const logistic = (t: number, r: number, K: number) => K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
export const expo = (t: number, r: number) => N0 * Math.exp(r * t);
export const TMAX = 30;

/* ---------- growth panel ---------- */
function drawGrowth(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, r: number, K: number, t: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 700;
  const b1 = wide ? { L: 56, T: 40, W: W * 0.55 - 80, H: H - 90 } : { L: 50, T: 40, W: W - 70, H: H * 0.55 - 80 };
  const b2 = wide ? { L: W * 0.55 + 50, T: 40, W: W * 0.45 - 70, H: H - 90 } : { L: 50, T: H * 0.55 + 30, W: W - 70, H: H * 0.45 - 74 };
  const yTop = 1200;
  const { X, Y } = drawPlot(ctx, C, b1, { x0: 0, x1: TMAX, y0: 0, y1: yTop, xlab: "时间", ylab: "种群数量", xstep: 5, ystep: 200 }, [
    { pts: Array.from({ length: 151 }, (_, i) => [(i / 150) * TMAX, Math.min(expo((i / 150) * TMAX, r), yTop * 1.2)] as [number, number]), col: C.blue, w: 2.4, dash: [6, 4] },
    { pts: Array.from({ length: 151 }, (_, i) => [(i / 150) * TMAX, logistic((i / 150) * TMAX, r, K)] as [number, number]), col: C.red, w: 2.8 },
  ]);
  for (const [v, nm] of [
    [K, "K 值"],
    [K / 2, "K/2"],
  ] as [number, string][]) {
    ctx.strokeStyle = alpha(C.red, 0.5);
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(b1.L, Y(v));
    ctx.lineTo(b1.L + b1.W, Y(v));
    ctx.stroke();
    ctx.setLineDash([]);
    txt(nm, b1.L + b1.W - 4, Y(v) - 8, C.red, "right", "600 11px " + FF);
  }
  txt("J 形（理想条件）", X(Math.min(TMAX, Math.log(yTop / N0) / r) * 0.92) - 4, b1.T + 12, C.blue, "right", "600 11px " + FF);
  txt("S 形（资源和空间有限）", b1.L + b1.W, Y(K) + 14, C.red, "right", "600 11px " + FF);
  const N = logistic(t, r, K);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(X(t), Y(N), 5, 0, 7);
  ctx.fill();
  // growth rate of the S curve
  const rate = (tt: number) => r * logistic(tt, r, K) * (1 - logistic(tt, r, K) / K);
  const rmax = (r * K) / 4;
  const p2 = drawPlot(ctx, C, b2, { x0: 0, x1: TMAX, y0: 0, y1: Math.max(10, rmax * 1.25), xlab: "时间", ylab: "S 形增长的增长速率", xstep: 10 }, [
    { pts: Array.from({ length: 151 }, (_, i) => [(i / 150) * TMAX, rate((i / 150) * TMAX)] as [number, number]), col: tone(C, "#7a4bb5", "#b48be8"), w: 2.6 },
  ]);
  const tHalf = Math.log((K - N0) / N0) / r;
  ctx.strokeStyle = alpha(C.mute, 0.7);
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  ctx.beginPath();
  ctx.moveTo(p2.X(tHalf), b2.T);
  ctx.lineTo(p2.X(tHalf), b2.T + b2.H);
  ctx.stroke();
  ctx.setLineDash([]);
  txt("数量为 K/2 时最大", p2.X(tHalf) + 6, b2.T + 14, C.mute, "left", "11px " + FF);
  ctx.fillStyle = tone(C, "#7a4bb5", "#b48be8");
  ctx.beginPath();
  ctx.arc(p2.X(t), p2.Y(rate(t)), 5, 0, 7);
  ctx.fill();
}

/* ---------- mark–recapture panel ---------- */
export const TRUE_N = 240;
type Mark = { marked: Set<number>; lost: Set<number>; seed: number; caught: number[]; history: number[] };
const rnd = (seed: number, i: number) => {
  const v = Math.sin(seed * 91.7 + i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
function drawMark(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, m: Mark) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 700;
  const pond = wide ? { x: 16, y: 30, w: W * 0.6, h: H - 46 } : { x: 10, y: 30, w: W - 20, h: H * 0.6 };
  ctx.fillStyle = alpha(tone(C, "#7fb8e0", "#2f5f86"), 0.35);
  ctx.beginPath();
  ctx.ellipse(pond.x + pond.w / 2, pond.y + pond.h / 2, pond.w / 2, pond.h / 2, 0, 0, 7);
  ctx.fill();
  txt(`池塘里的鱼（实际 ${TRUE_N} 条，调查者并不知道）`, pond.x, 14, C.ink, "left", "600 12px " + FF);
  const caught = new Set(m.caught);
  for (let i = 0; i < TRUE_N; i++) {
    // uniform point inside the ellipse
    const a = rnd(m.seed, i) * Math.PI * 2,
      rr = Math.sqrt(rnd(m.seed + 7, i)) * 0.9;
    const x = pond.x + pond.w / 2 + Math.cos(a) * rr * (pond.w / 2),
      y = pond.y + pond.h / 2 + Math.sin(a) * rr * (pond.h / 2);
    const mk = m.marked.has(i) && !m.lost.has(i);
    ctx.fillStyle = mk ? C.red : tone(C, "#55606e", "#aab4c0");
    ctx.beginPath();
    ctx.ellipse(x, y, 4.5, 2.6, a, 0, 7);
    ctx.fill();
    if (caught.has(i)) {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, 7);
      ctx.stroke();
    }
  }
  // history of estimates
  const hb = wide ? { L: pond.x + pond.w + 40, T: 46, W: W - pond.x - pond.w - 56, H: H - 90 } : { L: 46, T: pond.y + pond.h + 40, W: W - 62, H: H - pond.y - pond.h - 70 };
  const n = m.history.length;
  const { X, Y } = drawPlot(ctx, C, hb, { x0: 0, x1: Math.max(10, n + 1), y0: 0, y1: 600, xlab: "第几次重捕", ylab: "估算值 N", xstep: 5, ystep: 200 }, []);
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(hb.L, Y(TRUE_N));
  ctx.lineTo(hb.L + hb.W, Y(TRUE_N));
  ctx.stroke();
  ctx.setLineDash([]);
  txt(`实际 ${TRUE_N}`, hb.L + hb.W, Y(TRUE_N) - 8, C.mute, "right", "11px " + FF);
  m.history.forEach((v, i) => {
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(X(i + 1), Y(Math.min(v, 600)), 4, 0, 7);
    ctx.fill();
  });
  if (n) {
    const avg = m.history.reduce((s, v) => s + v, 0) / n;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hb.L, Y(Math.min(avg, 600)));
    ctx.lineTo(hb.L + hb.W, Y(Math.min(avg, 600)));
    ctx.stroke();
    txt(`平均 ${Math.round(avg)}`, hb.L + 4, Y(Math.min(avg, 600)) - 8, C.red, "left", "600 11px " + FF);
  }
}

export type ZqHandle = { set: (s: { panel?: Panel; r?: number; K?: number; t?: number; drop?: boolean; runs?: number }) => void };
const M_FIRST = 40,
  N_SECOND = 50;

export function ZhongqunSim({ ref }: { ref?: React.Ref<ZqHandle> }) {
  const [panel, setPanel] = React.useState<Panel>("growth");
  const [r, setR] = React.useState(0.4);
  const [K, setK] = React.useState(800);
  const [t, setT] = React.useState(10);
  const [drop, setDrop] = React.useState(false);
  const [mk, setMk] = React.useState<Mark>({ marked: new Set(), lost: new Set(), seed: 1, caught: [], history: [] });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => (panel === "growth" ? drawGrowth(ctx, W, H, C, r, K, t) : drawMark(ctx, W, H, C, mk)),
    [panel, r, K, t, mk],
  );
  const sample = (k: number) => {
    const ids = Array.from({ length: TRUE_N }, (_, i) => i);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids.slice(0, k);
  };
  const markFirst = (dropMarks = drop) => {
    const first = sample(M_FIRST);
    const lost = new Set(dropMarks ? first.filter((_, i) => i % 2 === 0) : []);
    return { marked: new Set(first), lost, seed: Math.random() * 1000, caught: first, history: [] as number[] };
  };
  const recapture = (base: Mark, times = 1) => {
    let m = base;
    for (let k = 0; k < times; k++) {
      const c = sample(N_SECOND);
      const hit = c.filter((i) => m.marked.has(i) && !m.lost.has(i)).length;
      const est = hit ? (M_FIRST * N_SECOND) / hit : 999;
      m = { ...m, seed: Math.random() * 1000, caught: c, history: [...m.history, est] };
    }
    return m;
  };
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.panel) setPanel(s.panel);
      if (s.r !== undefined) setR(s.r);
      if (s.K !== undefined) setK(s.K);
      if (s.t !== undefined) setT(s.t);
      if (s.drop !== undefined) setDrop(s.drop);
      if (s.runs) setMk(recapture(markFirst(s.drop ?? drop), s.runs));
      bringIntoView(rootRef.current);
    },
  }));
  const N = logistic(t, r, K);
  const last = mk.history.length ? mk.history[mk.history.length - 1] : null;
  const hitLast = mk.caught.filter((i) => mk.marked.has(i) && !mk.lost.has(i)).length;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[620px] overflow-hidden rounded-lg border bg-background lg:h-[440px]">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={panel === "growth" ? `S 形增长，K = ${K}，第 ${t} 个单位时间种群数量约 ${Math.round(N)}` : `标记重捕：已重捕 ${mk.history.length} 次${last ? `，最近一次估算 ${Math.round(last)}` : ""}`}
            className="absolute inset-0 size-full"
          />
        </div>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="看什么"
          value={panel}
          options={[
            { value: "growth" as Panel, label: "种群增长曲线" },
            { value: "mark" as Panel, label: "标记重捕法" },
          ]}
          onChange={setPanel}
        />
        {panel === "growth" ? (
          <>
            <LabeledSlider label="增长率 r" value={Math.round(r * 100)} display={r.toFixed(2)} min={10} max={100} step={5} onChange={(v) => setR(v / 100)} ariaLabel="增长率" />
            <LabeledSlider label="环境容纳量 K" value={K} display={String(K)} min={200} max={1000} step={50} onChange={setK} ariaLabel="环境容纳量" />
            <LabeledSlider label="时间" value={t} display={String(t)} min={0} max={TMAX} step={1} onChange={setT} ariaLabel="时间" />
            <Readout
              cells={[
                { label: "S 形：数量", value: String(Math.round(N)), tone: "red" },
                { label: "增长速率", value: (r * N * (1 - N / K)).toFixed(1) },
                { label: "N / K", value: (N / K).toFixed(2) },
              ]}
              cols={3}
            />
          </>
        ) : (
          <>
            <Seg
              label="标记物"
              value={drop ? "y" : "n"}
              options={[
                { value: "n", label: "不脱落" },
                { value: "y", label: "一半脱落" },
              ]}
              onChange={(v) => (setDrop(v === "y"), setMk({ marked: new Set(), lost: new Set(), seed: 1, caught: [], history: [] }))}
            />
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setMk(markFirst())}>① 捕获 {M_FIRST} 条并标记、放回</Button>
              <Button variant="outline" onClick={() => setMk(recapture(mk))} disabled={!mk.marked.size}>
                ② 重捕 {N_SECOND} 条
              </Button>
              <Button variant="outline" onClick={() => setMk(recapture(mk, 10))} disabled={!mk.marked.size}>
                再重捕 10 次
              </Button>
            </div>
            <Readout
              cells={[
                { label: "标记数 M", value: mk.marked.size ? String(M_FIRST) : "—" },
                { label: "重捕中有标记 m", value: last ? String(hitLast) : "—", tone: "red" },
                { label: "估算 N = M·n/m", value: last ? (last >= 999 ? "无法估算" : String(Math.round(last))) : "—" },
              ]}
              cols={3}
            />
            <p className="text-[13px] text-muted-foreground">红色的是带标记的鱼，黑圈是这一次捕到的。每次重捕的结果都有偶然性，多次的平均值更接近实际。</p>
          </>
        )}
      </div>
    </div>
  );
}
