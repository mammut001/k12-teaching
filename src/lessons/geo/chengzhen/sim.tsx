"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, plainText } from "../_kit";

/* ---------------- bid-rent model ---------------- */

export type Use = { key: string; name: string; a: number; b: number; col: string };
export const USES: Use[] = [
  { key: "c", name: "商业区", a: 100, b: 25, col: "#d0352b" },
  { key: "r", name: "住宅区", a: 60, b: 10, col: "#e0a030" },
  { key: "i", name: "工业区", a: 40, b: 5, col: "#7d6fb0" },
  { key: "f", name: "农业用地", a: 20, b: 1, col: "#5f9a4a" },
];
/** Bid rent of a use at distance d (km) when transport improvement f (0…1) flattens the slopes. */
export const rent = (u: Use, d: number, f: number) => u.a - u.b * (1 - 0.4 * f) * d;
export function rings(f: number) {
  const out: { use: Use; from: number; to: number }[] = [];
  let d = 0;
  let cur = USES[0];
  for (let k = 1; k < USES.length; k++) {
    const nx = USES[k];
    const x = (cur.a - nx.a) / ((cur.b - nx.b) * (1 - 0.4 * f));
    out.push({ use: cur, from: d, to: x });
    d = x;
    cur = nx;
  }
  out.push({ use: cur, from: d, to: Infinity });
  return out;
}

/* ---------------- urbanisation ---------------- */

export const urbanRate = (t: number) => 0.05 + 0.82 / (1 + Math.exp(-0.06 * (t - 100)));
export const urbanStage = (u: number) => (u < 0.3 ? "初期阶段" : u < 0.7 ? "中期（加速）阶段" : "后期阶段");

type Mode = "rent" | "urban";
export type CzCfg = { mode: Mode; f: number; t: number };
export const START: CzCfg = { mode: "rent", f: 0, t: 100 };

function drawRent(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CzCfg) {
  const { txt, seg } = makePen(ctx, C);
  const narrow = W < 640;
  const R = rings(c.f);
  const edge = R[R.length - 2].to;
  const DMAX = 9;
  // ring map
  const mapR = narrow ? Math.min(W * 0.42, H * 0.22) : Math.min(W * 0.2, H * 0.4);
  const mcx = narrow ? W / 2 : W * 0.24,
    mcy = narrow ? mapR + 30 : H * 0.52;
  const k = mapR / DMAX;
  [...R].reverse().forEach((g) => {
    ctx.fillStyle = alpha(g.use.col, 0.75);
    ctx.beginPath();
    ctx.arc(mcx, mcy, Math.min(DMAX, g.to) * k, 0, 7);
    ctx.fill();
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(mcx, mcy, edge * k, 0, 7);
  ctx.stroke();
  plainText(ctx, "市中心", mcx, mcy, "#ffffff", "center", "700 11px " + FF);
  txt(`城市半径约 ${fm(edge)} km`, mcx, mcy + mapR + 14, C.ink, "center", "600 12px " + FF);
  // bid-rent graph
  const box = narrow ? { x: 46, y: mcy + mapR + 58, w: W - 60, h: H - (mcy + mapR + 58) - 30 } : { x: W * 0.5, y: 40, w: W * 0.46, h: H - 90 };
  const X = (d: number) => box.x + (d / DMAX) * box.w,
    Y = (v: number) => box.y + box.h - (v / 110) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let d = 0; d <= DMAX; d += 3) txt(`${d}`, X(d), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let v = 0; v <= 100; v += 50) txt(`${v}`, box.x - 6, Y(v), C.mute, "right", "11px " + FF);
  // shaded envelope by winning use
  R.forEach((g) => {
    ctx.fillStyle = alpha(g.use.col, 0.18);
    const to = Math.min(DMAX, g.to);
    if (to > g.from) ctx.fillRect(X(g.from), box.y, X(to) - X(g.from), box.h);
  });
  USES.forEach((u) => {
    ctx.strokeStyle = u.col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= 90; i++) {
      const d = (DMAX * i) / 90;
      const v = rent(u, d, c.f);
      if (v < 0) break;
      if (started) ctx.lineTo(X(d), Y(v));
      else {
        ctx.moveTo(X(d), Y(v));
        started = true;
      }
    }
    ctx.stroke();
    txt(u.name, X(0) + 4, Y(u.a) - 8, u.col, "left", "700 11px " + FF);
  });
  R.slice(0, -1).forEach((g) => {
    ctx.strokeStyle = alpha(C.ink, 0.5);
    ctx.setLineDash([4, 4]);
    seg(X(g.to), box.y, X(g.to), box.y + box.h);
    ctx.setLineDash([]);
  });
  txt("距市中心 / km", box.x + box.w, box.y + box.h + 26, C.ink, "right", "600 11px " + FF);
  txt("各类用地愿意支付的地租（相对值）", box.x, box.y - 12, C.ink, "left", "600 12px " + FF);
}

function drawUrban(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CzCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 50, y: 40, w: W - 70, h: H - 90 };
  const X = (t: number) => box.x + (t / 200) * box.w,
    Y = (u: number) => box.y + box.h - u * box.h;
  ctx.fillStyle = alpha(C.blue, 0.06);
  ctx.fillRect(box.x, Y(0.7), box.w, Y(0.3) - Y(0.7));
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  [0.3, 0.7].forEach((u) => {
    ctx.strokeStyle = alpha(C.ink, 0.4);
    ctx.setLineDash([4, 4]);
    seg(box.x, Y(u), box.x + box.w, Y(u));
    ctx.setLineDash([]);
  });
  for (let u = 0; u <= 1; u += 0.2) txt(`${Math.round(u * 100)}%`, box.x - 6, Y(u), C.mute, "right", "11px " + FF);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i), Y(urbanRate(i)));
  ctx.stroke();
  dot(X(c.t), Y(urbanRate(c.t)), 6, C.red, "#ffffff");
  txt("初期：缓慢", X(30), Y(0.3) + 16, C.ink, "center", "600 12px " + FF);
  txt("中期：加速", X(100), Y(0.5) - 2, C.ink, "left", "600 12px " + FF);
  txt("后期：放缓", X(170), Y(0.7) - 30, C.ink, "center", "600 12px " + FF);
  txt("城镇化率", box.x, box.y - 12, C.ink, "left", "600 12px " + FF);
  txt("时间 →", box.x + box.w, box.y + box.h + 14, C.ink, "right", "600 12px " + FF);
  txt("城镇化进程的“S”形曲线（示意）", box.x + box.w, box.y - 12, C.mute, "right", "12px " + FF);
}

export type CzHandle = { go: (c: Partial<CzCfg>) => void };

export function ChengzhenSim({ ref }: { ref?: React.Ref<CzHandle> }) {
  const [c, setC] = React.useState<CzCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<CzCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "rent") drawRent(ctx, W, H, C, c);
      else drawUrban(ctx, W, H, C, c);
    },
    [c],
  );
  const R = rings(c.f);
  const u = urbanRate(c.t);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[600px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "rent" ? "地租曲线与城市功能区示意图" : "城镇化进程曲线示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型：假设城市建在均质平原上，只考虑到市中心的距离。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "rent", label: "地租与功能区" }, { value: "urban", label: "城镇化进程" }]} />
        {c.mode === "rent" ? (
          <>
            <LabeledSlider label="交通条件改善" ariaLabel="交通改善" value={c.f} display={c.f < 0.05 ? "原状" : `${Math.round(c.f * 100)}%`} min={0} max={1} step={0.05} onChange={(f) => set({ f })} />
            <Readout
              cols={2}
              cells={[
                { label: "商业区半径", value: `${fm(R[0].to)} km`, tone: "red" },
                { label: "住宅区外缘", value: `${fm(R[1].to)} km` },
                { label: "城市边缘", value: `${fm(R[2].to)} km`, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">商业需要最好的通达度，付租能力最强，但随距离下降最快，所以占据市中心；住宅次之；工业需要大片土地、对通达度要求较低，在外围。交通改善后，曲线变平缓，城市用地向外扩展。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="时间" ariaLabel="时间" value={c.t} display={urbanStage(u)} min={0} max={200} step={1} onChange={(t) => set({ t })} />
            <Readout cols={2} cells={[{ label: "城镇化率", value: `${fm(u * 100)}%`, tone: "red" }, { label: "所处阶段", value: urbanStage(u), tone: "blue" }]} />
            <p className="text-[14px] leading-relaxed">
              {u < 0.3
                ? "初期：农业占主导，城镇化水平低、发展慢。"
                : u < 0.7
                  ? "中期：工业化带动人口和产业快速向城市集聚，城镇化加速，也容易出现交通拥堵、环境污染、住房紧张等问题。"
                  : "后期：城镇化水平高，增速放缓；可能出现郊区城镇化和逆城镇化——人口和产业从中心城区向郊区、小城镇迁移。"}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
