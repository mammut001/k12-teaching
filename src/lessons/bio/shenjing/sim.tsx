"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type Mode = "fiber" | "synapse";
export type Elec = "out" | "inout";
export type Stim = "left" | "mid" | "right";
const V = 0.32; // conduction speed (fraction of width per second)
const DELAY = 0.7; // synaptic delay (s)
const WID = 0.035;
export const T_END = 4.2;

const GEO = {
  fiber: { fibers: [[0.04, 0.96]] as [number, number][], a: 0.33, b: 0.63 },
  synapse: { fibers: [[0.04, 0.47], [0.55, 0.96]] as [number, number][], a: 0.27, b: 0.75 },
};
export const stimX = (m: Mode, s: Stim) => {
  const g = GEO[m];
  return s === "left" ? 0.1 : s === "right" ? 0.88 : (g.a + g.b) / 2;
};

/** Positions of the impulse fronts at time t (each lives on one fiber). */
function fronts(m: Mode, s: Stim, t: number): number[] {
  if (t < 0) return [];
  const x = stimX(m, s);
  const out: number[] = [];
  const g = GEO[m];
  const fi = g.fibers.findIndex(([l, r]) => x >= l && x <= r);
  if (fi < 0) return out;
  const [l, r] = g.fibers[fi];
  for (const dir of [-1, 1]) {
    const f = x + dir * V * t;
    if (f >= l - WID && f <= r + WID) out.push(f);
  }
  // across the synapse: only from the first neuron to the second
  if (m === "synapse" && fi === 0) {
    const reach = (r - x) / V;
    const t2 = t - reach - DELAY;
    if (t2 >= 0) {
      const [l2, r2] = g.fibers[1];
      const f = l2 + V * t2;
      if (f <= r2 + WID) out.push(f);
    }
  }
  return out;
}
/** Depolarisation (0..1) of the membrane at x. */
export function exc(m: Mode, s: Stim, t: number, x: number) {
  let e = 0;
  for (const f of fronts(m, s, t)) e = Math.max(e, Math.exp(-(((x - f) / WID) ** 2)));
  return e;
}
const peakOf = (na: number) => 30 + 61.5 * Math.log10(na);
/** Galvanometer reading: needle angle (−1 left … 1 right) or membrane potential (mV) at a. */
export function reading(m: Mode, el: Elec, s: Stim, na: number, t: number) {
  const g = GEO[m];
  const ea = exc(m, s, t, g.a),
    eb = exc(m, s, t, g.b);
  if (el === "out") return -ea + eb; // the needle swings toward the electrode whose outside is negative
  const peak = peakOf(na);
  const under = exc(m, s, t - 0.25, g.a) * (1 - ea);
  return -70 + (peak + 70) * ea - 10 * under;
}
export function summary(m: Mode, el: Elec, s: Stim, na: number) {
  const dirs: string[] = [];
  let prev = 0;
  let maxV = -70;
  for (let i = 0; i <= 800; i++) {
    const r = reading(m, el, s, na, (i / 800) * T_END);
    if (el === "out") {
      const sgn = r < -0.25 ? -1 : r > 0.25 ? 1 : 0;
      if (sgn !== 0 && sgn !== prev) dirs.push(sgn < 0 ? "左" : "右");
      if (sgn !== 0 || Math.abs(r) < 0.05) prev = sgn;
    } else maxV = Math.max(maxV, r);
  }
  const text = dirs.length === 0 ? "不偏转" : dirs.length === 1 ? `向${dirs[0]}偏转 1 次` : `先向${dirs.join("后向")}`;
  return { n: dirs.length, dirs, peak: maxV, text };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, m: Mode, el: Elec, s: Stim, na: number, t: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const g = GEO[m];
  const X = (x: number) => 14 + x * (W - 28);
  const yF = H * 0.34;
  const th = Math.max(16, H * 0.05);
  const red = C.red,
    blue = C.blue;
  // fibers with charges
  g.fibers.forEach(([l, r], i) => {
    ctx.fillStyle = tone(C, "#fdf2e4", "#2c2620");
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(X(l), yF - th / 2, X(r) - X(l), th, th / 2);
    ctx.fill();
    ctx.stroke();
    const step = W < 500 ? 22 : 26;
    for (let px = X(l) + 10; px < X(r) - 6; px += step) {
      const e = exc(m, s, t, (px - 14) / (W - 28));
      const flip = e > 0.5;
      txt(flip ? "−" : "+", px, yF - th / 2 - 8, flip ? blue : red, "center", "700 13px " + FF);
      txt(flip ? "+" : "−", px, yF + th / 2 + 9, flip ? red : blue, "center", "700 13px " + FF);
      if (e > 0.05) {
        ctx.fillStyle = alpha(tone(C, "#f0b429", "#f0c050"), e * 0.8);
        ctx.fillRect(px - step / 2, yF - th / 2 + 2, step, th - 4);
      }
    }
    if (m === "synapse") txt(i === 0 ? "神经元甲（轴突）" : "神经元乙", (X(l) + X(r)) / 2, yF + th / 2 + 26, C.mute, "center", "11px " + FF);
  });
  if (m === "synapse") {
    // synapse: knob → cleft → postsynaptic membrane
    const xr = X(g.fibers[0][1]),
      xl = X(g.fibers[1][0]);
    ctx.fillStyle = tone(C, "#fdf2e4", "#2c2620");
    ctx.strokeStyle = C.ink;
    ctx.beginPath();
    ctx.arc(xr, yF, th * 0.9, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(xl, yF - th);
    ctx.lineTo(xl, yF + th);
    ctx.stroke();
    // vesicles release when the impulse arrives
    const x0 = stimX(m, s);
    const reach = x0 < g.fibers[0][1] ? (g.fibers[0][1] - x0) / V : Infinity;
    const q = (t - reach) / DELAY;
    for (let k = 0; k < 5; k++) {
      const px = xr + 2 + (xl - xr - 4) * (q > 0 && q < 1.4 ? Math.min(1, q + k * 0.08) : 0) - (q > 0 ? 0 : 6);
      const py = yF + (k - 2) * th * 0.32;
      ctx.fillStyle = q > 0 && q < 1.4 ? tone(C, "#8e44ad", "#c39be0") : alpha(tone(C, "#8e44ad", "#c39be0"), 0.6);
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, 7);
      ctx.fill();
    }
    txt("突触", (xr + xl) / 2, yF - th - 12, C.ink, "center", "600 11px " + FF);
  }
  // stimulus
  const sx = X(stimX(m, s));
  const flash = t >= 0 && t < 0.35;
  ctx.strokeStyle = flash ? tone(C, "#e67e22", "#f0a050") : C.mute;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx - 4, yF + th + 30);
  ctx.lineTo(sx + 3, yF + th + 18);
  ctx.lineTo(sx - 2, yF + th + 18);
  ctx.lineTo(sx + 5, yF + th + 6);
  ctx.stroke();
  txt("刺激", sx, yF + th + 42, C.ink, "center", "600 11px " + FF);
  // electrodes + galvanometer
  const xa = X(g.a),
    xb = X(g.b);
  const gx = (xa + xb) / 2,
    gy = H * 0.1,
    gr = Math.min(40, H * 0.09);
  const r = reading(m, el, s, na, t);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(gx - gr * 0.7, gy + gr * 0.3);
  ctx.lineTo(xa, gy + gr * 0.3);
  ctx.lineTo(xa, el === "out" ? yF - th / 2 - 14 : yF);
  ctx.moveTo(gx + gr * 0.7, gy + gr * 0.3);
  ctx.lineTo(xb, gy + gr * 0.3);
  ctx.lineTo(xb, yF - th / 2 - 14);
  ctx.stroke();
  for (const [x, nm] of [
    [xa, "a"],
    [xb, "b"],
  ] as [number, string][]) {
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(x, nm === "a" && el === "inout" ? yF : yF - th / 2 - 14, 3, 0, 7);
    ctx.fill();
    txt(nm, x - 8, yF - th / 2 - 26, C.ink, "right", "700 13px " + FF);
  }
  if (el === "inout") txt("a 处电极插入膜内", xa + 6, yF + th / 2 + 26, C.mute, "left", "11px " + FF);
  ctx.fillStyle = tone(C, "#ffffff", "#1d2026");
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(gx, gy + gr * 0.3, gr, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const ang = el === "out" ? r * 0.9 : ((r + 70) / 100) * 0.9 - 0.45;
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx, gy + gr * 0.3);
  ctx.lineTo(gx + Math.sin(ang) * gr * 0.9, gy + gr * 0.3 - Math.cos(ang) * gr * 0.9);
  ctx.stroke();
  txt(el === "out" ? "电表" : `${Math.round(r)} mV`, gx, gy + gr * 0.3 + 12, C.ink, "center", "600 11px " + FF);

  // trace
  const box = { L: 46, T: H * 0.66, W: W - 64, H: H * 0.27 };
  const lo = el === "out" ? -1.1 : -90,
    hi = el === "out" ? 1.1 : 50;
  const Yv = (v: number) => box.T + box.H - ((v - lo) / (hi - lo)) * box.H;
  const Xt = (tt: number) => box.L + (tt / T_END) * box.W;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  for (const v of el === "out" ? [-1, 0, 1] : [-70, 0, 30]) {
    ctx.beginPath();
    ctx.moveTo(box.L, Yv(v));
    ctx.lineTo(box.L + box.W, Yv(v));
    ctx.stroke();
    txt(el === "out" ? (v === 0 ? "0" : v < 0 ? "左偏" : "右偏") : `${v}`, box.L - 6, Yv(v), C.mute, "right", "11px " + FF);
  }
  txt(el === "out" ? "电表指针（偏向膜外为负的一侧）" : "a 处膜电位（mV，膜内相对膜外）", box.L, box.T - 10, C.ink, "left", "600 11px " + FF);
  txt("时间 →", box.L + box.W, box.T + box.H + 12, C.mute, "right", "11px " + FF);
  ctx.strokeStyle = el === "out" ? C.red : C.blue;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const tt = Math.max(0, Math.min(T_END, t));
  for (let i = 0; i <= 300; i++) {
    const ti = (i / 300) * tt;
    const v = reading(m, el, s, na, ti);
    if (i) ctx.lineTo(Xt(ti), Yv(v));
    else ctx.moveTo(Xt(ti), Yv(v));
  }
  ctx.stroke();
}

export type SjHandle = { run: (s: { mode?: Mode; elec?: Elec; stim?: Stim; na?: number }) => void };

export function ShenjingSim({ ref }: { ref?: React.Ref<SjHandle> }) {
  const [mode, setMode] = React.useState<Mode>("fiber");
  const [elec, setElec] = React.useState<Elec>("out");
  const [stim, setStim] = React.useState<Stim>("left");
  const [na, setNa] = React.useState(1);
  const [t, setT] = React.useState(-1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const running = t >= 0 && t < T_END;
  useTicker(running, (dt) => setT((x) => Math.min(T_END, x + dt)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, elec, stim, na, t), [mode, elec, stim, na, t]);
  React.useImperativeHandle(ref, () => ({
    run(s) {
      if (s.mode) setMode(s.mode);
      if (s.elec) setElec(s.elec);
      if (s.stim) setStim(s.stim);
      if (s.na !== undefined) setNa(s.na);
      setT(0);
      bringIntoView(rootRef.current);
    },
  }));
  const reset = () => setT(-1);
  const sum = summary(mode, elec, stim, na);
  const done = t >= T_END;
  const stimOpts: { value: Stim; label: string }[] =
    mode === "fiber"
      ? [
          { value: "left", label: "a 左侧" },
          { value: "mid", label: "a、b 正中间" },
          { value: "right", label: "b 右侧" },
        ]
      : [
          { value: "left", label: "神经元甲" },
          { value: "right", label: "神经元乙" },
        ];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[440px] overflow-hidden rounded-lg border bg-background lg:h-[440px]">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={done ? (elec === "out" ? `电表偏转 ${sum.n} 次：${sum.text}` : `a 处动作电位峰值约 ${Math.round(sum.peak)} mV`) : "神经纤维与电表"}
            className="absolute inset-0 size-full"
          />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">黄色是兴奋部位：膜电位由“外正内负”变为“外负内正”。电表两极都接在膜外时，指针偏向膜外为负电位的一侧。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="装置"
          value={mode}
          options={[
            { value: "fiber" as Mode, label: "一条神经纤维" },
            { value: "synapse" as Mode, label: "两个神经元（含突触）" },
          ]}
          onChange={(v) => (setMode(v), setStim(v === "synapse" && stim === "mid" ? "left" : stim), reset())}
        />
        <Seg
          label="电表接法"
          value={elec}
          options={[
            { value: "out" as Elec, label: "a、b 都在膜外" },
            { value: "inout" as Elec, label: "a 膜内、b 膜外" },
          ]}
          onChange={(v) => (setElec(v), reset())}
        />
        <Seg label="刺激位置" value={stim} options={stimOpts} onChange={(v) => (setStim(v), reset())} />
        {elec === "inout" ? (
          <Seg
            label="膜外 Na⁺ 浓度"
            value={na}
            options={[
              { value: 1, label: "正常" },
              { value: 0.5, label: "降为 1/2" },
              { value: 0.25, label: "降为 1/4" },
            ]}
            onChange={(v) => (setNa(v), reset())}
          />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setT(0)}>{running ? "重新刺激" : "给一个刺激"}</Button>
        </div>
        <Readout
          cells={
            elec === "out"
              ? [
                  { label: "偏转次数", value: done ? String(sum.n) : "—", tone: "red" },
                  { label: "偏转方向", value: done ? sum.text : "—" },
                ]
              : [
                  { label: "静息电位", value: "−70 mV", tone: "blue" },
                  { label: "动作电位峰值", value: done ? `${Math.round(sum.peak)} mV` : "—", tone: "red" },
                ]
          }
          cols={2}
        />
      </div>
    </div>
  );
}
