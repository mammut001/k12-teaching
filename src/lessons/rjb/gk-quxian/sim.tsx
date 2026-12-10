"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, G, PlayBar, usePlayback } from "../_gk";

/** A ball runs along a smooth floor into a smooth vertical semicircle (bottom B, top C). */
export type QxCfg = { R: number; v0: number; m: number };
export const EXAM: QxCfg = { R: 0.4, v0: Math.sqrt(5 * G * 0.4), m: 0.2 };

type Phase = "floor" | "circle" | "fly" | "back" | "hit" | "land";
type Sample = { t: number; x: number; y: number; vx: number; vy: number; N: number; ph: Phase };
const STEP = 0.01,
  RUN = 1.6; // metres of floor before B

export function numbers(c: QxCfg) {
  const vC2 = c.v0 * c.v0 - 4 * G * c.R;
  const pass = c.v0 * c.v0 >= 5 * G * c.R - 1e-9;
  const vC = pass ? Math.sqrt(Math.max(0, vC2)) : NaN;
  const tf = Math.sqrt((4 * c.R) / G);
  return { pass, vC, tf, x: pass ? vC * tf : NaN, NB: c.m * G + (c.m * c.v0 * c.v0) / c.R, NC: pass ? (c.m * vC * vC) / c.R - c.m * G : NaN, vmin: Math.sqrt(5 * G * c.R) };
}

/** B is at x = 0; the circle's centre is (0, R). Positions in metres, y up. */
export function simulate(c: QxCfg) {
  const out: Sample[] = [];
  const marks: { t: number; label: string }[] = [];
  const dt = 0.0002;
  let t = 0,
    next = 0;
  const rec = (s: Omit<Sample, "t">) => {
    if (t >= next - 1e-9) {
      out.push({ t, ...s });
      next += STEP;
    }
  };
  // run-up along the floor
  const t0 = RUN / c.v0;
  for (; t < t0; t += dt) rec({ x: -RUN + c.v0 * t, y: 0, vx: c.v0, vy: 0, N: c.m * G, ph: "floor" });
  t = t0;
  // on the circle: φ from the bottom, φ'' = −(g/R) sin φ while the track still pushes
  let ph = 0,
    w = c.v0 / c.R;
  let fly: { x: number; y: number; vx: number; vy: number } | null = null;
  let back = false;
  for (let i = 0; i < 400000; i++) {
    const v = w * c.R;
    // N from energy conservation (exact), so the "just makes it" case is not spoiled by rounding
    const v2 = Math.max(0, c.v0 * c.v0 - 2 * G * c.R * (1 - Math.cos(ph)));
    const N = (c.m * v2) / c.R + c.m * G * Math.cos(ph);
    if (ph >= Math.PI) {
      const vC = Math.sqrt(Math.max(0, c.v0 * c.v0 - 4 * G * c.R));
      fly = { x: 0, y: 2 * c.R, vx: -vC, vy: 0 };
      marks.push({ t, label: "过最高点 C" });
      break;
    }
    if (N < -1e-9 && ph > Math.PI / 2) {
      const vl = Math.sqrt(v2);
      fly = { x: c.R * Math.sin(ph), y: c.R - c.R * Math.cos(ph), vx: vl * Math.cos(ph), vy: vl * Math.sin(ph) };
      marks.push({ t, label: "脱离轨道" });
      break;
    }
    if (ph <= 0 && w < 0) {
      back = true;
      marks.push({ t, label: "滑回 B 点" });
      break;
    }
    rec({ x: c.R * Math.sin(ph), y: c.R - c.R * Math.cos(ph), vx: v * Math.cos(ph), vy: v * Math.sin(ph), N, ph: "circle" });
    // semi-implicit Euler is plenty at this step size
    w += -(G / c.R) * Math.sin(ph) * dt;
    ph += w * dt;
    t += dt;
  }
  if (back) {
    const tb = t;
    for (; t < tb + 1; t += dt) rec({ x: -c.v0 * (t - tb), y: 0, vx: -c.v0, vy: 0, N: c.m * G, ph: "back" });
  } else if (fly) {
    const f0 = { ...fly },
      tf = t;
    let end: Phase = "land";
    for (let i = 0; i < 400000; i++) {
      const s = t - tf;
      const x = f0.x + f0.vx * s,
        y = f0.y + f0.vy * s - 0.5 * G * s * s;
      if (y <= 0) {
        out.push({ t, x, y: 0, vx: f0.vx, vy: f0.vy - G * s, N: 0, ph: "land" });
        break;
      }
      if (s > 0.02 && x > 0 && Math.hypot(x, y - c.R) >= c.R) {
        end = "hit";
        out.push({ t, x, y, vx: f0.vx, vy: f0.vy - G * s, N: 0, ph: "hit" });
        break;
      }
      rec({ x, y, vx: f0.vx, vy: f0.vy - G * s, N: 0, ph: "fly" });
      t += dt;
    }
    marks.push({ t, label: end === "land" ? "落地" : "撞回轨道" });
  }
  return { out, marks, T: t };
}

const at = (out: Sample[], t: number) => {
  const last = out[out.length - 1];
  return t >= last.t ? last : out[Math.min(out.length - 1, Math.max(0, Math.round(t / STEP)))];
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QxCfg, sim: ReturnType<typeof simulate>, t: number) {
  const { txt, arrow, seg, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const minX = Math.min(-RUN, ...sim.out.map((s) => s.x)) - 0.25;
  const maxX = c.R + 0.35;
  const k = Math.min((W - 40) / (maxX - minX), (H - 126) / (2 * c.R + 0.2));
  const oy = H - 62;
  const ox = 20 + (-minX * k + (W - 40 - (maxX - minX) * k) / 2);
  const X = (x: number) => ox + x * k,
    Y = (y: number) => oy - y * k;
  // floor and track
  ctx.fillStyle = C.panel;
  ctx.fillRect(10, oy, W - 20, 14);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(10, oy, X(0) + 2, oy);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(X(0), Y(c.R), c.R * k, Math.PI / 2, -Math.PI / 2, true);
  ctx.stroke();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(X(0), Y(0), X(0), Y(2 * c.R));
  ctx.setLineDash([]);
  dot(X(0), Y(c.R), 2.5, C.mute);
  txt("B", X(0) - 10, oy + 22, C.ink, "center", "700 14px " + FF);
  txt("C", X(0) - 12, Y(2 * c.R) - 10, C.ink, "center", "700 14px " + FF);
  txt("A", X(-RUN), oy + 22, C.ink, "center", "700 14px " + FF);
  txt(`R = ${fm(c.R)} m`, X(0) + 8, Y(c.R) - 8, C.mute, "left", "12px " + FF);
  // strobe dots every 0.04 s
  const q = at(sim.out, t);
  ctx.fillStyle = alpha(C.red, 0.4);
  const inward = (r: Sample) => {
    if (r.ph !== "circle") return { x: X(r.x), y: Y(r.y) - 7 };
    const ang = Math.atan2(r.y - c.R, r.x);
    return { x: X(r.x) - 7 * Math.cos(ang), y: Y(r.y) + 7 * Math.sin(ang) };
  };
  for (let tt = 0; tt < t; tt += 0.04) {
    const r = inward(at(sim.out, tt));
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.2, 0, 7);
    ctx.fill();
  }
  // landing mark
  const end = sim.out[sim.out.length - 1];
  if (end.ph === "land" && t >= end.t - 1e-6) {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.5;
    seg(X(end.x), oy + 36, X(0), oy + 36);
    seg(X(end.x), oy + 31, X(end.x), oy + 41);
    seg(X(0), oy + 31, X(0), oy + 41);
    txt(`落点距 B：${fm(-end.x)} m`, (X(end.x) + X(0)) / 2, oy + 52, C.red, "center", "600 12px " + FF);
  }
  // the ball, drawn on top of the track (offset 7 px inward along the normal)
  const { x: bx, y: by } = inward(q);
  dot(bx, by, 7, alpha(C.blue, 0.25), C.blue);
  const sp = Math.hypot(q.vx, q.vy);
  if (sp > 0.05) {
    const L = 16 + sp * 9;
    arrow(bx, by, bx + (q.vx / sp) * L, by - (q.vy / sp) * L, C.ink, 2, true);
  }
  if (q.ph === "circle") {
    // the track's push points to the centre
    const dx = X(0) - bx,
      dy = Y(c.R) - by,
      d = Math.hypot(dx, dy);
    const L = Math.min(c.R * k * 0.8, 6 + (q.N / (c.m * G)) * 10);
    if (q.N > 1e-3) arrow(bx, by, bx + (dx / d) * L, by + (dy / d) * L, C.blue, 2.5, true);
  }
  arrow(bx, by, bx, by + 14 + 10, alpha(C.mute, 0.9), 1.5);
  const label: Record<Phase, string> = { floor: "沿水平面运动", circle: "在半圆轨道上：N + 重力的径向分力提供向心力", fly: "离开轨道，只受重力：抛体运动", back: "没到顶就停下，沿轨道滑回", hit: "斜抛后撞回轨道", land: "落地" };
  txt(label[q.ph], 12, 16, C.ink, "left", "600 13px " + FF);
  txt(q.ph === "circle" ? `轨道弹力 N = ${fm(q.N)} N（蓝色箭头）` : `速度 ${fm(sp)} m/s`, 12, 36, q.ph === "circle" ? C.blue : C.mute, "left", "12px " + FF);
}

export type QxHandle = { go: (c: Partial<QxCfg>) => void };

export function GkQuxianSim({ ref }: { ref?: React.Ref<QxHandle> }) {
  const [c, setC] = React.useState<QxCfg>(EXAM);
  const sim = React.useMemo(() => simulate(c), [c]);
  const pb = usePlayback(Math.max(0.5, sim.T), 0.6);
  const { restart } = pb;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<QxCfg>) => {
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
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c, sim, pb.t), [c, sim, pb.t]);
  const n = numbers(c);
  const exact = Math.abs(c.v0 - n.vmin) < 1e-6;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,44vw,500px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="小球冲上竖直半圆轨道，过最高点后做平抛运动" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">水平面和半圆轨道都光滑，g 取 10 m/s²。动画放慢到 0.6 倍。红点每 0.04 s 一个。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <PlayBar pb={pb} />
        <Seg
          label="按大题的数据"
          value={exact && c.R === 0.4 ? "a" : c.v0 === 5 && c.R === 0.4 ? "b" : null}
          onChange={(v) => set(v === "a" ? { R: 0.4, v0: Math.sqrt(5 * G * 0.4), m: 0.2 } : { R: 0.4, v0: 5, m: 0.2 })}
          options={[
            { value: "a", label: "（1）（2）问：恰好过 C" },
            { value: "b", label: "（3）问：v₀ = 5 m/s" },
          ]}
        />
        <LabeledSlider label="初速度 v₀" ariaLabel="初速度" value={c.v0} display={`${c.v0.toFixed(2)} m/s`} min={1} max={8} step={0.05} onChange={(v0) => set({ v0 })} />
        <LabeledSlider label="半径 R" ariaLabel="半径" value={c.R} display={`${fm(c.R)} m`} min={0.2} max={0.9} step={0.05} onChange={(R) => set({ R: +R.toFixed(2) })} />
        <LabeledSlider label="质量 m" ariaLabel="质量" value={c.m} display={`${fm(c.m)} kg`} min={0.1} max={1} step={0.1} onChange={(m) => set({ m: +m.toFixed(1) })} />
        <Readout
          cols={2}
          cells={[
            { label: "过 C 至少要 v₀ = √(5gR)", value: `${n.vmin.toFixed(2)} m/s`, tone: "blue" },
            { label: "B 点轨道弹力 N_B", value: `${fm(n.NB)} N`, tone: "blue" },
            { label: "C 点速度 v_C", value: n.pass ? `${n.vC.toFixed(2)} m/s` : "到不了 C", tone: "red" },
            { label: "落点到 B 的距离", value: n.pass ? `${n.x.toFixed(2)} m` : "—", tone: "red" },
          ]}
        />
        <p className="text-[13px]">
          {n.pass
            ? `过 C 点：N_C = mv_C²/R − mg = ${fm(n.NC)} N。${Math.abs(n.NC) < 1e-6 ? "N_C = 0，只有重力提供向心力，正是“恰好通过”。" : ""}`
            : c.v0 * c.v0 <= 2 * G * c.R
              ? "v₀² ≤ 2gR：还没到圆心那么高速度就减为零，沿轨道滑回去，不会脱轨。"
              : "2gR < v₀² < 5gR：在上半圆某处轨道弹力先减到零，小球离开轨道做斜抛。"}
        </p>
      </div>
    </div>
  );
}
