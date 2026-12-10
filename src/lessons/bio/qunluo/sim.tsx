"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { drawPlot } from "../_kit";

export type Rel = "pred" | "comp" | "mutual";
export const REL_NAME: Record<Rel, string> = { pred: "捕食", comp: "种间竞争", mutual: "互利共生" };
export const NAMES: Record<Rel, [string, string]> = {
  pred: ["雪兔（被捕食者）", "猞猁（捕食者）"],
  comp: ["双小核草履虫", "大草履虫"],
  mutual: ["豆科植物", "根瘤菌"],
};
export type Opt = { rel: Rel; together: boolean; c: number };
export const T_END: Record<Rel, number> = { pred: 60, comp: 30, mutual: 30 };

type F = (y: [number, number]) => [number, number];
function rk4(f: F, y0: [number, number], T: number, dt: number) {
  const out: [number, number][] = [y0];
  let y = y0;
  for (let t = 0; t < T; t += dt) {
    const k1 = f(y);
    const k2 = f([y[0] + (dt / 2) * k1[0], y[1] + (dt / 2) * k1[1]]);
    const k3 = f([y[0] + (dt / 2) * k2[0], y[1] + (dt / 2) * k2[1]]);
    const k4 = f([y[0] + dt * k3[0], y[1] + dt * k3[1]]);
    y = [Math.max(0, y[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])), Math.max(0, y[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]))];
    out.push(y);
  }
  return out;
}
export const DT = 0.05;
export function run(o: Opt) {
  const T = T_END[o.rel];
  if (o.rel === "pred") {
    // Lotka–Volterra: prey grows, predators eat prey
    const r = 0.6,
      a = 0.01 * o.c,
      b = 0.5,
      m = 0.4;
    return rk4(([N, P]) => [r * N - a * N * P, b * a * N * P - m * P], [100, 30], T, DT);
  }
  if (o.rel === "comp") {
    const K1 = 200,
      K2 = 120,
      r1 = 0.9,
      r2 = 0.7;
    const beta = o.together ? 1.2 * o.c : 0,
      alpha = o.together ? 0.5 * o.c : 0;
    return rk4(([x, y]) => [r1 * x * (1 - (x + alpha * y) / K1), r2 * y * (1 - (y + beta * x) / K2)], [5, 5], T, DT);
  }
  const K1 = 120,
    K2 = 90,
    g = o.together ? 0.6 * o.c : 0;
  return rk4(([x, y]) => [0.7 * x * (1 - x / (K1 + g * y)), 0.9 * y * (1 - y / (K2 + g * x))], [5, 5], T, DT);
}
export function peaks(o: Opt) {
  const s = run(o);
  const first = (k: 0 | 1) => {
    for (let i = 1; i < s.length - 1; i++) if (s[i][k] > s[i - 1][k] && s[i][k] >= s[i + 1][k]) return i * DT;
    return NaN;
  };
  const last = s[s.length - 1];
  return { p0: first(0), p1: first(1), end: last };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, o: Opt) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const s = run(o);
  const T = T_END[o.rel];
  const ymax = Math.max(...s.map((y) => Math.max(y[0], y[1]))) * 1.15;
  const wide = W >= 700;
  const box = { L: 56, T: wide ? 48 : 68, W: W - 80, H: H - (wide ? 98 : 118) };
  const c0 = C.blue,
    c1 = C.red;
  const step = Math.max(1, Math.round(s.length / 400));
  const pts = (k: 0 | 1) => s.filter((_, i) => i % step === 0).map((y, i) => [i * step * DT, y[k]] as [number, number]);
  const { X } = drawPlot(ctx, C, box, { x0: 0, x1: T, y0: 0, y1: Math.ceil(ymax / 50) * 50, xlab: o.rel === "comp" ? "时间（天）" : "时间", ylab: "种群数量（相对值）", xstep: o.rel === "pred" ? 10 : 5 }, [
    { pts: pts(0), col: c0, w: 2.6 },
    { pts: pts(1), col: c1, w: 2.6 },
  ]);
  const [n0, n1] = NAMES[o.rel];
  txt(`${REL_NAME[o.rel]}${o.rel !== "pred" ? (o.together ? "：混合培养" : "：分开培养（各自单独）") : ""}`, box.L, 16, C.ink, "left", "700 14px " + FF);
  let lx = box.L + (wide ? 240 : 0);
  const ly = wide ? 16 : 34;
  for (const [nm, col] of [
    [n0, c0],
    [n1, c1],
  ] as [string, string][]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + 18, ly);
    ctx.stroke();
    txt(nm, lx + 22, ly, col, "left", "600 12px " + FF);
    ctx.font = "600 12px " + FF;
    lx += 22 + ctx.measureText(nm).width + 16;
  }
  if (o.rel === "pred") {
    const pk = peaks(o);
    if (!Number.isNaN(pk.p0) && !Number.isNaN(pk.p1)) {
      for (const [t, col] of [
        [pk.p0, c0],
        [pk.p1, c1],
      ] as [number, string][]) {
        ctx.strokeStyle = col;
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(X(t), box.T);
        ctx.lineTo(X(t), box.T + box.H);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      txt("先增先减的是被捕食者", X(pk.p1) + 6, box.T + 12, C.mute, "left", "11px " + FF);
    }
  }
}

export type QlHandle = { set: (o: Partial<Opt>) => void };

export function QunluoSim({ ref }: { ref?: React.Ref<QlHandle> }) {
  const [o, setO] = React.useState<Opt>({ rel: "pred", together: true, c: 1 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, o), [o]);
  React.useImperativeHandle(ref, () => ({
    set(p) {
      setO({ rel: "pred", together: true, c: 1, ...p });
      bringIntoView(rootRef.current);
    },
  }));
  const pk = peaks(o);
  const [n0, n1] = NAMES[o.rel];
  const cells =
    o.rel === "pred"
      ? [
          { label: "被捕食者第一次峰值", value: Number.isNaN(pk.p0) ? "—" : `第 ${pk.p0.toFixed(1)} 时`, tone: "blue" as const },
          { label: "捕食者第一次峰值", value: Number.isNaN(pk.p1) ? "—" : `第 ${pk.p1.toFixed(1)} 时`, tone: "red" as const },
        ]
      : [
          { label: `${n0}（最终）`, value: String(Math.round(pk.end[0])), tone: "blue" as const },
          { label: `${n1}（最终）`, value: pk.end[1] < 1 ? "消失" : String(Math.round(pk.end[1])), tone: "red" as const },
        ];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[420px] overflow-hidden rounded-lg border bg-background">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`${REL_NAME[o.rel]}：${o.rel === "pred" ? `被捕食者先在 ${pk.p0.toFixed(1)} 达到峰值，捕食者在 ${pk.p1.toFixed(1)}` : `${n0} 最终 ${Math.round(pk.end[0])}，${n1} 最终 ${Math.round(pk.end[1])}`}`}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {o.rel === "pred"
            ? "捕食者与被捕食者的数量交替波动：被捕食者多了，捕食者随之增多；捕食者多了，被捕食者减少……模型为示意。"
            : o.rel === "comp"
              ? "高斯的草履虫实验（示意）：两种草履虫分开培养都呈“S”形增长；混合培养时争夺同样的食物，大草履虫逐渐被淘汰。"
              : "豆科植物为根瘤菌提供有机养料，根瘤菌为豆科植物固氮：在一起时两者都长得更好，数量变化大体同步。"}
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="种间关系" value={o.rel} options={(Object.keys(REL_NAME) as Rel[]).map((r) => ({ value: r, label: REL_NAME[r] }))} onChange={(r) => setO({ ...o, rel: r, c: 1 })} />
        {o.rel !== "pred" ? (
          <Seg
            label="培养方式"
            value={o.together ? "y" : "n"}
            options={[
              { value: "n", label: "分开培养" },
              { value: "y", label: "放在一起" },
            ]}
            onChange={(v) => setO({ ...o, together: v === "y" })}
          />
        ) : null}
        <LabeledSlider
          label={o.rel === "pred" ? "捕食效率" : o.rel === "comp" ? "竞争强度（生态位重叠程度）" : "互利程度"}
          value={Math.round(o.c * 100)}
          display={`${Math.round(o.c * 100)}%`}
          min={o.rel === "pred" ? 60 : 0}
          max={150}
          step={10}
          onChange={(v) => setO({ ...o, c: v / 100 })}
          ariaLabel="作用强度"
        />
        <Readout cells={cells} cols={2} />
      </div>
    </div>
  );
}
