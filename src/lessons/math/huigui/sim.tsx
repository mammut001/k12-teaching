"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { drawPlot } from "../../chem/_kit";
import { alpha, clamp, fmt, handle, nearest, useDrag } from "../_kit";

type Pt = [number, number];
export const PRESETS: Record<string, { label: string; pts: Pt[] }> = {
  pos: { label: "强正相关", pts: [[1, 2], [2, 2.6], [3, 3.9], [4, 4.2], [5, 5.6], [6, 6.1], [7, 7.4], [8, 8.1]] },
  weak: { label: "弱相关", pts: [[1, 4], [2, 7], [3, 3], [4, 6], [5, 4.5], [6, 8], [7, 4], [8, 6.5]] },
  neg: { label: "负相关", pts: [[1, 8.5], [2, 7.6], [3, 7.2], [4, 5.5], [5, 5.1], [6, 3.8], [7, 3.1], [8, 1.6]] },
};

/** Least-squares line and correlation coefficient. */
export function fit(pts: Pt[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n,
    my = pts.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0,
    sxx = 0,
    syy = 0;
  for (const [x, y] of pts) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  const b = sxx ? sxy / sxx : 0;
  return { mx, my, b, a: my - b * mx, r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0 };
}
export const chi2 = (a: number, b: number, c: number, d: number) => {
  const n = a + b + c + d;
  const den = (a + b) * (c + d) * (a + c) * (b + d);
  return den ? (n * (a * d - b * c) ** 2) / den : 0;
};
const CRIT: [number, number][] = [
  [0.1, 2.706],
  [0.05, 3.841],
  [0.01, 6.635],
  [0.001, 10.828],
];

type Box = { L: number; T: number; W: number; H: number };
const boxOf = (W: number, H: number): Box => ({ L: 46, T: 22, W: W - 64, H: H - 58 });

function drawScatter(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, pts: Pt[], act: number | null) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, C);
  const box = boxOf(W, H);
  const f = fit(pts);
  const { X, Y } = drawPlot(ctx, C, box, { x0: 0, x1: 10, y0: 0, y1: 10, xlab: "x", ylab: "y", xstep: 1, ystep: 1 }, [
    {
      pts: [
        [0, f.a],
        [10, f.a + 10 * f.b],
      ],
      col: C.red,
      w: 2.4,
    },
  ]);
  // residuals
  ctx.strokeStyle = alpha(C.red, 0.5);
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  for (const [x, y] of pts) {
    ctx.beginPath();
    ctx.moveTo(X(x), Y(y));
    ctx.lineTo(X(x), Y(f.a + f.b * x));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  pts.forEach(([x, y], i) => handle(ctx, C, X(x), Y(y), C.blue, undefined, act === i));
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(X(f.mx), Y(f.my) - 7);
  ctx.lineTo(X(f.mx) + 7, Y(f.my));
  ctx.lineTo(X(f.mx), Y(f.my) + 7);
  ctx.lineTo(X(f.mx) - 7, Y(f.my));
  ctx.fill();
  txt(`(x̄, ȳ) = (${fmt(f.mx, 2)}, ${fmt(f.my, 2)})`, X(f.mx) + 10, Y(f.my) + 16, C.ink, "left", "600 12px " + FF);
  txt(`ŷ = ${fmt(f.b, 3)}x ${f.a < 0 ? "−" : "+"} ${fmt(Math.abs(f.a), 3)}`, box.L + 8, box.T + 10, C.red, "left", "600 14px " + FF);
}

function drawTable(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, t: number[]) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, C);
  const [a, b, c, d] = t;
  const rows: [string, number, number][] = [
    ["喜欢运动", a, b],
    ["不喜欢运动", c, d],
  ];
  const L = 110,
    R = W - 24,
    T = 40;
  const bh = Math.min(60, (H - 120) / 2);
  rows.forEach(([name, y1, y2], i) => {
    const y = T + i * (bh + 34);
    const tot = y1 + y2 || 1;
    const w1 = ((R - L) * y1) / tot;
    ctx.fillStyle = alpha(C.red, 0.55);
    ctx.fillRect(L, y, w1, bh);
    ctx.fillStyle = alpha(C.blue, 0.3);
    ctx.fillRect(L + w1, y, R - L - w1, bh);
    txt(name, L - 8, y + bh / 2, C.ink, "right", "600 13px " + FF);
    txt(`近视 ${fmt((100 * y1) / tot, 1)}%`, L + 6, y + bh / 2, C.ink, "left", "12px " + FF);
  });
  txt("等高堆积条形图：两行红色部分的比例差得越多，越可能有关联。", W / 2, H - 22, C.mute, "center", "12px " + FF);
  txt("红：近视    蓝：不近视", L, 20, C.mute, "left", "12px " + FF);
}

export type HgHandle = { preset: (k: string) => void; table: (t: number[]) => void };

export function HuiguiSim({ ref }: { ref?: React.Ref<HgHandle> }) {
  const [mode, setMode] = React.useState<"reg" | "chi">("reg");
  const [pts, setPts] = React.useState<Pt[]>(PRESETS.pos.pts);
  const [tb, setTb] = React.useState([20, 30, 35, 25]);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const size = React.useRef({ W: 700, H: 380 });
  const drag = useDrag<number>(
    (x, y) => {
      if (mode !== "reg") return null;
      const box = boxOf(size.current.W, size.current.H);
      return nearest(
        x,
        y,
        pts.map((p, i) => [i, box.L + (p[0] / 10) * box.W, box.T + box.H - (p[1] / 10) * box.H] as [number, number, number]),
      );
    },
    (i, x, y) => {
      const box = boxOf(size.current.W, size.current.H);
      const p: Pt = [Math.round(clamp(((x - box.L) / box.W) * 10, 0.2, 9.8) * 10) / 10, Math.round(clamp(((box.T + box.H - y) / box.H) * 10, 0.2, 9.8) * 10) / 10];
      setPts((o) => o.map((q, j) => (j === i ? p : q)));
    },
  );
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      size.current = { W, H };
      if (mode === "reg") drawScatter(ctx, W, H, C, pts, drag.active);
      else drawTable(ctx, W, H, C, tb);
    },
    [mode, pts, tb, drag.active],
  );
  React.useImperativeHandle(ref, () => ({
    preset(k) {
      setMode("reg");
      setPts(PRESETS[k].pts);
      bringIntoView(rootRef.current);
    },
    table(t) {
      setMode("chi");
      setTb(t);
      bringIntoView(rootRef.current);
    },
  }));
  const f = fit(pts);
  const x2 = chi2(tb[0], tb[1], tb[2], tb[3]);
  const sig = CRIT.filter(([, v]) => x2 >= v).pop();
  const names = ["a：喜欢运动且近视", "b：喜欢运动不近视", "c：不喜欢运动且近视", "d：不喜欢运动不近视"];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} {...drag.props} className={"relative h-[clamp(320px,34vw,420px)] overflow-hidden rounded-lg border bg-background" + (mode === "reg" ? " touch-none" : "")}>
          <canvas ref={canvasRef} role="img" aria-label={mode === "reg" ? "散点图与回归直线" : "2×2 列联表的等高堆积条形图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{mode === "reg" ? "拖动蓝点。红线是最小二乘回归直线，虚线是残差。回归直线总经过中心点 (x̄, ȳ)。" : "调整列联表的四个数，看 χ² 怎样变化。"}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={mode}
          onChange={setMode}
          options={[
            { value: "reg", label: "回归分析" },
            { value: "chi", label: "独立性检验" },
          ]}
        />
        {mode === "reg" ? (
          <>
            <Seg label="换一组数据" value={null} onChange={(k: string) => setPts(PRESETS[k].pts)} options={Object.keys(PRESETS).map((k) => ({ value: k, label: PRESETS[k].label }))} />
            <Readout
              cells={[
                { label: "b̂（斜率）", value: fmt(f.b, 3), tone: "red" },
                { label: "â（截距）", value: fmt(f.a, 3), tone: "red" },
                { label: "相关系数 r", value: fmt(f.r, 3), tone: "blue" },
              ]}
            />
            <div className="rounded-lg bg-panel p-3 text-[15px]">
              {Math.abs(f.r) > 0.75 ? "线性相关性很强" : Math.abs(f.r) > 0.3 ? "有一定的线性相关性" : "线性相关性很弱"}，{f.r > 0 ? "正相关" : "负相关"}。|r| 越接近 1，点越贴近一条直线。
            </div>
          </>
        ) : (
          <>
            {names.map((nm, i) => (
              <LabeledSlider key={nm} label={nm} ariaLabel={nm} display={String(tb[i])} min={1} max={60} step={1} value={tb[i]} onChange={(v) => setTb((o) => o.map((x, j) => (j === i ? v : x)))} />
            ))}
            <Readout
              cols={2}
              cells={[
                { label: "χ²", value: fmt(x2, 3), tone: "red" },
                { label: "结论", value: sig ? `α = ${sig[0]} 下有关` : "不能认为有关" },
              ]}
            />
            <p className="text-sm text-muted-foreground">χ² = n(ad − bc)² / [(a + b)(c + d)(a + c)(b + d)]。临界值：α = 0.1 时 2.706，0.05 时 3.841，0.01 时 6.635。</p>
          </>
        )}
      </div>
    </div>
  );
}
