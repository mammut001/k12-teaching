"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, drawPlot, tone } from "../_kit";

/* Climbing a mountain railway: the same height H must be gained whatever the route, so a longer line is a gentler one.
   One electric locomotive: tractive force 600 kN, power 9 600 kW; basic running resistance 2 N per kN of train weight.
   Line speed limit 80 km/h; a helper engine costs 15 minutes to put on at the bottom and take off at the top.
   The numbers are typical orders of magnitude, used for teaching. */
export const F_MAX = 600; // kN
export const POWER = 9600; // kW
export const W0 = 2; // ‰ (N/kN)
export const V_MAX = 80; // km/h
export const HELPER_MIN = 15;
const G = 9.81;

export type ZxCfg = { H: number; D: number; k: number; mass: number };
const START: ZxCfg = { H: 600, D: 20, k: 1, mass: 3000 };

export function climb(c: ZxCfg) {
  const L = c.D * c.k; // km
  const i = c.H / L; // ‰ (m per km)
  const mMax = (F_MAX * 1000) / (G * (W0 + i)); // t: F = m g (w0 + i) with i, w0 in ‰ → kN per t = g (w0 + i)/1000
  const need = (c.mass * G * (W0 + i)) / 1000; // kN
  const locos = Math.max(1, Math.ceil(need / F_MAX - 1e-9));
  const v = Math.min(V_MAX, ((locos * POWER) / need) * 3.6); // km/h
  const run = (L / v) * 60; // min
  const total = run + (locos > 1 ? HELPER_MIN : 0);
  return { L, i, mMax, need, locos, v, run, total, avg: L / (total / 60) };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZxCfg) {
  const { txt, dot, seg } = makePen(ctx, C);
  ctx.clearRect(0, 0, W, H);
  const r = climb(c);
  const wide = W >= 640;
  /* ── plan view ── */
  const pv = wide ? { L: 16, T: 30, W: W * 0.42, H: H - 60 } : { L: 16, T: 30, W: W - 32, H: H * 0.48 };
  ctx.fillStyle = tone(C, "#eef3e6", "#1f2a1c");
  ctx.fillRect(pv.L, pv.T, pv.W, pv.H);
  const yA = pv.T + pv.H - 22,
    yB = pv.T + 22,
    cx = pv.L + pv.W / 2;
  // contours every 100 m
  const nC = Math.floor(c.H / 100);
  for (let k = 1; k <= nC; k++) {
    const y = yA - ((yA - yB) * k * 100) / c.H;
    ctx.strokeStyle = tone(C, "#b79c6a", "#8a7550");
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = pv.L; x <= pv.L + pv.W; x += 6) {
      const yy = y + 4 * Math.sin((x - pv.L) / 23 + k);
      if (x === pv.L) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    txt(`+${k * 100} m`, pv.L + pv.W - 4, y - 8, C.mute, "right", "10px " + FF);
  }
  // straight line (dashed)
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.4;
  seg(cx, yA, cx, yB);
  ctx.setLineDash([]);
  // developed line: a sine path of m half-waves whose length is k times the straight one
  const len = yA - yB;
  const halfWaves = 4;
  const pathLen = (amp: number) => {
    let s = 0,
      px = cx,
      py = yA;
    for (let j = 1; j <= 200; j++) {
      const t = j / 200;
      const x = cx + amp * Math.sin(halfWaves * Math.PI * t),
        y = yA - len * t;
      s += Math.hypot(x - px, y - py);
      px = x;
      py = y;
    }
    return s;
  };
  let lo = 0,
    hi = pv.W * 0.46;
  for (let it = 0; it < 40; it++) {
    const mid = (lo + hi) / 2;
    if (pathLen(mid) < c.k * len) lo = mid;
    else hi = mid;
  }
  const amp = lo;
  const ampOK = pathLen(amp) >= c.k * len * 0.98;
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let j = 0; j <= 200; j++) {
    const t = j / 200;
    const x = cx + amp * Math.sin(halfWaves * Math.PI * t),
      y = yA - len * t;
    if (j === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  dot(cx, yA, 5, C.ink);
  dot(cx, yB, 5, C.ink);
  txt("坡底站", cx + 10, yA + 2, C.ink, "left", "bold 12px " + FF);
  txt("坡顶站", cx + 10, yB - 2, C.ink, "left", "bold 12px " + FF);
  txt(`俯视：红线长 ${fm(r.L)} km，虚线（直线）${c.D} km`, pv.L + 4, pv.T - 12, C.ink, "left", "12px " + FF);
  if (!ampOK) txt("（画面放不下，示意）", pv.L + 4, pv.T + pv.H + 12, C.mute, "left", "11px " + FF);

  /* ── longitudinal profile ── */
  const pr = wide ? { L: pv.L + pv.W + 60, T: 40, W: W - pv.W - 96, H: H * 0.36 } : { L: 50, T: pv.T + pv.H + 44, W: W - 76, H: H * 0.3 };
  const xMax = Math.max(c.D * 2.5, 10) * 1.12;
  const p = drawPlot(ctx, C, pr, { x0: 0, x1: xMax, y0: 0, y1: 1000, xlab: "距离 / km", ylab: "高程（相对坡底）/ m", xstep: wide ? 10 : 20, ystep: 250 }, [
    { pts: [[0, 0], [c.D, c.H]], col: alpha(C.ink, 0.5), dash: [5, 5], w: 1.6 },
    { pts: [[0, 0], [r.L, c.H]], col: C.red, w: 3 },
  ]);
  txt(`坡度 ${fm(r.i)}‰`, p.X(r.L * 0.55) + 8, p.Y(c.H * 0.55) + 14, C.red, "left", "bold 13px " + FF);
  if (c.k > 1.05) txt(`直线 ${fm(c.H / c.D)}‰`, p.X(c.D * 0.5) - 6, p.Y(c.H * 0.5) - 10, C.mute, "right", "12px " + FF);

  /* ── one locomotive's haul vs gradient (wide screens only) ── */
  if (wide) {
    const pl = { L: pr.L, T: pr.T + pr.H + 66, W: pr.W, H: H - pr.T - pr.H - 110 };
    const pts: [number, number][] = Array.from({ length: 41 }, (_, j) => {
      const i = 5 + (j * 43) / 40;
      return [i, (F_MAX * 1000) / (G * (W0 + i))];
    });
    const q = drawPlot(ctx, C, pl, { x0: 5, x1: 48, y0: 0, y1: 9000, xlab: "坡度 / ‰", ylab: "一台机车能拉的最大重量 / t", xstep: 10, ystep: 3000 }, [{ pts, col: C.blue }]);
    const ii = Math.min(48, Math.max(5, r.i));
    dot(q.X(ii), q.Y((F_MAX * 1000) / (G * (W0 + ii))), 5, C.red);
    txt(`${Math.round(r.mMax)} t`, q.X(ii) + 8, q.Y((F_MAX * 1000) / (G * (W0 + ii))) - 10, C.red, "left", "bold 12px " + FF);
  }
}

export type ZxHandle = { go: (c: Partial<ZxCfg>) => void };

export function GkZhanxianSim({ ref }: { ref?: React.Ref<ZxHandle> }) {
  const [c, setC] = React.useState<ZxCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<ZxCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c), [c]);
  const r = climb(c);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(520px,44vw,540px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="山区铁路展线：俯视图中红线是迂回的线路、虚线是直线；纵断面图比较两者的坡度；曲线表示坡度越小，一台机车能拉的重量越大" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">教学示意模型：一台电力机车最大牵引力取 600 kN、功率 9600 kW，基本阻力取 2‰，线路限速 80 km/h，加挂和摘下补机共计 15 分钟。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <LabeledSlider label="两站高差" ariaLabel="高差" value={c.H} display={`${c.H} m`} min={200} max={1000} step={50} onChange={(H) => set({ H })} />
        <LabeledSlider label="两站直线距离" ariaLabel="直线距离" value={c.D} display={`${c.D} km`} min={8} max={30} step={1} onChange={(D) => set({ D })} />
        <LabeledSlider label="线路长度 ÷ 直线距离（展线）" ariaLabel="展线系数" value={c.k} display={`${fm(c.k)} 倍`} min={1} max={2.5} step={0.05} onChange={(k) => set({ k })} />
        <LabeledSlider label="货运列车总重" ariaLabel="列车总重" value={c.mass} display={`${c.mass} t`} min={1500} max={5000} step={100} onChange={(mass) => set({ mass })} />
        <Readout
          cols={2}
          cells={[
            { label: "线路坡度", value: `${fm(r.i)}‰`, tone: "red" },
            { label: "单机最大牵引", value: `${Math.round(r.mMax)} t`, tone: "red" },
            { label: "需要机车", value: r.locos > 1 ? `${r.locos} 台（加补机）` : "1 台", tone: "blue" },
            { label: "上坡速度", value: `${Math.round(r.v)} km/h`, tone: "blue" },
            { label: "爬坡用时", value: `${Math.round(r.total)} 分钟` },
            { label: "平均速度", value: `${Math.round(r.avg)} km/h` },
          ]}
        />
      </div>
    </div>
  );
}
