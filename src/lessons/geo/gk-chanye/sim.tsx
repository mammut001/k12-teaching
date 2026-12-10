"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, drawPlot, plainText, tone } from "../_kit";

/* A teaching model of 区位选择: each place gets a 0–10 score for each factor, each kind of industry weights the
   factors differently, and the place with the highest weighted total wins. Scores are illustrative. */

export const FACTORS = ["劳动力", "技术", "市场", "交通", "原料", "能源", "土地"] as const;
export type Kind = "labor" | "tech" | "energy" | "raw";
export const KINDS: { value: Kind; label: string; eg: string; w: number[] }[] = [
  { value: "labor", label: "劳动密集型", eg: "服装、电子组装", w: [0.35, 0.05, 0.15, 0.2, 0.05, 0.05, 0.15] },
  { value: "tech", label: "技术密集型", eg: "芯片设计、无人机研发", w: [0.05, 0.45, 0.15, 0.15, 0.05, 0.05, 0.1] },
  { value: "energy", label: "动力导向型", eg: "电解铝、数据中心", w: [0.1, 0.05, 0.1, 0.1, 0.05, 0.45, 0.15] },
  { value: "raw", label: "原料导向型", eg: "制糖、果蔬加工", w: [0.15, 0.05, 0.1, 0.15, 0.45, 0.05, 0.05] },
];
export const PLACES = ["沿海大城市", "中部县城", "西部能源基地"] as const;
const lerp = (a: number, b: number, t: number) => a + ((b - a) * t) / 20;
/** Factor scores of the three places in year t (0–20). `road`: the inland places get expressways and rail. */
export function scores(t: number, road: boolean): number[][] {
  return [
    [lerp(6, 1, t), 9, 9, 9, 3, 4, lerp(4, 1.5, t)],
    [lerp(8, 6, t), lerp(3, 4, t), lerp(5, 6, t), road ? lerp(4, 7.5, t) : 4, 6, 5, lerp(8, 7, t)],
    [lerp(7, 6, t), lerp(2, 3, t), 3, road ? lerp(2, 5, t) : 2, 5, lerp(9, 9.5, t), 9],
  ];
}
export const totals = (k: Kind, t: number, road: boolean) => {
  const w = KINDS.find((x) => x.value === k)!.w;
  return scores(t, road).map((s) => s.reduce((a, v, i) => a + v * w[i], 0));
};
export const best = (k: Kind, t: number, road: boolean) => {
  const T = totals(k, t, road);
  return T.indexOf(Math.max(...T));
};
/** First whole year in which the best place differs from year 0, or null. */
export function switchYear(k: Kind, road: boolean) {
  const b0 = best(k, 0, road);
  for (let t = 1; t <= 20; t++) if (best(k, t, road) !== b0) return t;
  return null;
}

export type CyCfg = { kind: Kind; year: number; road: boolean };
const START: CyCfg = { kind: "labor", year: 0, road: true };
const COLS = ["#c0504d", "#7a5aa6", "#2f7fb5", "#3c9b6a", "#c68a2b", "#d06aa0", "#8a8a8a"];
const COLS_D = ["#e07b78", "#a98bd6", "#6fb0e0", "#6cc496", "#e3b35a", "#e597c2", "#b0b0b0"];

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CyCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  ctx.clearRect(0, 0, W, H);
  const k = KINDS.find((x) => x.value === c.kind)!;
  const S = scores(c.year, c.road);
  const T = totals(c.kind, c.year, c.road);
  const b = T.indexOf(Math.max(...T));
  const narrow = W < 560;
  const L = narrow ? 92 : 118,
    R = W - 56;
  const top = 34,
    rowH = narrow ? 46 : 52;
  txt(`各地的加权得分（满分 10）· ${k.label}：${k.eg}`, 12, 14, C.ink, "left", "bold 13px " + FF);
  for (let i = 0; i < 3; i++) {
    const y = top + i * rowH + 10;
    if (i === b) {
      ctx.fillStyle = alpha(C.red, 0.08);
      ctx.fillRect(6, y - 8, W - 12, rowH - 6);
    }
    txt(PLACES[i], L - 8, y + 12, i === b ? C.red : C.ink, "right", (i === b ? "bold " : "") + (narrow ? "12px " : "13px ") + FF);
    let x = L;
    S[i].forEach((v, j) => {
      const wdt = (v * k.w[j] * (R - L)) / 10;
      ctx.fillStyle = tone(C, COLS[j], COLS_D[j]);
      ctx.fillRect(x, y, wdt, 24);
      if (wdt > 30) plainText(ctx, FACTORS[j], x + wdt / 2, y + 12, "#fff", "center", "11px " + FF);
      x += wdt;
    });
    txt(fm(T[i]), x + 6, y + 12, i === b ? C.red : C.ink, "left", "bold 13px " + FF);
  }
  // weights
  const wy = top + 3 * rowH + 14;
  txt("这类产业看重：", 12, wy, C.mute, "left", "12px " + FF);
  let wx = narrow ? 12 : 104;
  let wy2 = narrow ? wy + 18 : wy;
  k.w.forEach((w, j) => {
    const s = `${FACTORS[j]} ${Math.round(w * 100)}%`;
    ctx.font = (w >= 0.3 ? "bold " : "") + "12px " + FF;
    const tw = ctx.measureText(s).width;
    if (wx + tw + 16 > W - 8) {
      wx = narrow ? 12 : 104;
      wy2 += 18;
    }
    dot(wx + 5, wy2, 5, tone(C, COLS[j], COLS_D[j]));
    txt(s, wx + 13, wy2, w >= 0.3 ? C.ink : C.mute, "left", (w >= 0.3 ? "bold " : "") + "12px " + FF);
    wx += tw + 26;
  });

  // totals over the years
  const box = { L: 44, T: wy2 + 42, W: W - 70, H: H - wy2 - 82 };
  const series = [0, 1, 2].map((i) => ({
    pts: Array.from({ length: 41 }, (_, s) => [s / 2, totals(c.kind, s / 2, c.road)[i]] as [number, number]),
    col: [C.red, C.blue, tone(C, "#3c9b6a", "#6cc496")][i],
  }));
  const p = drawPlot(ctx, C, box, { x0: 0, x1: 20, y0: 3, y1: 8, xlab: "年", ylab: "加权得分", xstep: 5, ystep: 1 }, series);
  ctx.strokeStyle = C.ink;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  seg(p.X(c.year), box.T, p.X(c.year), box.T + box.H);
  ctx.setLineDash([]);
  series.forEach((s, i) => {
    const end = s.pts[s.pts.length - 1];
    txt(PLACES[i].slice(0, 2), p.X(20) + 4, p.Y(end[1]), s.col, "left", "11px " + FF);
  });
  const sw = switchYear(c.kind, c.road);
  if (sw !== null) {
    dot(p.X(sw), p.Y(totals(c.kind, sw, c.road)[best(c.kind, sw, c.road)]), 5, C.red);
    txt(`第 ${fm(sw)} 年前后转移`, p.X(sw) + 8, p.Y(totals(c.kind, sw, c.road)[best(c.kind, sw, c.road)]) - 14, C.red, "left", "bold 12px " + FF);
  }
}

export type CyHandle = { go: (c: Partial<CyCfg>) => void };

export function GkChanyeSim({ ref }: { ref?: React.Ref<CyHandle> }) {
  const [c, setC] = React.useState<CyCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<CyCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c), [c]);
  const k = KINDS.find((x) => x.value === c.kind)!;
  const main = FACTORS[k.w.indexOf(Math.max(...k.w))];
  const b = best(c.kind, c.year, c.road);
  const sw = switchYear(c.kind, c.road);
  const S = scores(c.year, c.road);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(500px,44vw,540px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="三地区位条件的加权得分：上方为每地按因素分段的得分条，下方为二十年间三地得分的变化曲线" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">教学示意模型：得分和权重是为了说明道理而设的，不是统计数据。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="产业类型" value={c.kind} onChange={(kind) => set({ kind })} options={KINDS.map((x) => ({ value: x.value, label: x.label }))} />
        <LabeledSlider label="时间" ariaLabel="年份" value={c.year} display={`第 ${c.year} 年`} min={0} max={20} step={1} onChange={(year) => set({ year })} />
        <p className="text-[14px] text-muted-foreground">二十年里，沿海大城市工资和地价不断上涨；中西部的交通在改善。</p>
        <Toggles items={[{ key: "road", label: "中西部修通高速公路和铁路" }]} value={{ road: c.road }} onChange={(_, road) => set({ road })} />
        <Readout
          cols={2}
          cells={[
            { label: "主导区位因素", value: main, tone: "red" },
            { label: "此时最优布局", value: PLACES[b], tone: "red" },
            { label: "最优地点变化", value: sw === null ? "不变" : `第 ${fm(sw)} 年`, tone: "blue" },
            { label: "沿海劳动力得分", value: fm(S[0][0]), tone: "blue" },
          ]}
        />
      </div>
    </div>
  );
}
