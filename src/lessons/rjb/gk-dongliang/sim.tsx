"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, G, PlayBar, usePlayback } from "../_gk";

/** A slides down a smooth curve from height h and hits B, which waits at the foot O; the floor right of O is rough. */
export type DlCfg = { h: number; m1: number; m2: number; mu: number; elastic: boolean };
export const EXAM: DlCfg = { h: 0.8, m1: 1, m2: 3, mu: 0.2, elastic: true };
const RQ = 1.5; // radius of the quarter-circle curve, m

export function first(c: DlCfg) {
  const v0 = Math.sqrt(2 * G * c.h);
  const M = c.m1 + c.m2;
  const vA = c.elastic ? ((c.m1 - c.m2) / M) * v0 : (c.m1 / M) * v0;
  const vB = c.elastic ? ((2 * c.m1) / M) * v0 : (c.m1 / M) * v0;
  const lost = 0.5 * c.m1 * v0 * v0 - 0.5 * c.m1 * vA * vA - 0.5 * c.m2 * vB * vB;
  return { v0, vA, vB, lost, xB: (vB * vB) / (2 * c.mu * G), hA: vA < 0 ? (vA * vA) / (2 * G) : 0 };
}

type Sample = { t: number; sA: number; vA: number; xB: number; vB: number; Q: number; lost: number };
const STEP = 0.01;

const height = (s: number) => (s < 0 ? RQ * (1 - Math.cos(-s / RQ)) : 0);

export function simulate(c: DlCfg) {
  const out: Sample[] = [];
  const marks: { t: number; label: string }[] = [];
  const dt = 0.0005;
  const a0 = Math.acos(1 - c.h / RQ);
  let sA = -RQ * a0,
    vA = 0,
    xB = 0,
    vB = 0,
    t = 0,
    Q = 0,
    lost = 0,
    next = 0,
    hits = 0;
  const fr = c.mu * G;
  const slide = (v: number, a: number) => {
    const n = v + a * dt;
    return v !== 0 && Math.sign(n) !== Math.sign(v) ? 0 : n;
  };
  for (let i = 0; i < 80000; i++) {
    if (t >= next - 1e-9) {
      out.push({ t, sA, vA, xB, vB, Q, lost });
      next += STEP;
    }
    // collision when A reaches B and is faster
    if (sA >= xB - 1e-9 && vA > vB + 1e-9 && vA - vB < 0.02) vA = vB; // only just touching: no real collision
    if (sA >= xB - 1e-9 && vA > vB + 1e-9) {
      const M = c.m1 + c.m2,
        e = c.elastic ? 1 : 0;
      const nA = ((c.m1 - e * c.m2) * vA + (1 + e) * c.m2 * vB) / M;
      const nB = ((c.m2 - e * c.m1) * vB + (1 + e) * c.m1 * vA) / M;
      lost += 0.5 * c.m1 * vA * vA + 0.5 * c.m2 * vB * vB - 0.5 * c.m1 * nA * nA - 0.5 * c.m2 * nB * nB;
      vA = nA;
      vB = nB;
      hits++;
      marks.push({ t, label: hits === 1 ? "碰撞" : `第 ${hits} 次碰撞` });
    }
    const aA = sA < 0 ? G * Math.sin(-sA / RQ) : vA === 0 ? 0 : -Math.sign(vA) * fr;
    const aB = vB === 0 ? 0 : -Math.sign(vB) * fr;
    if (sA >= 0 && vA === 0 && vB === 0) break;
    const nA = sA < 0 ? vA + aA * dt : slide(vA, aA);
    const nB = slide(vB, aB);
    const dA = ((vA + nA) / 2) * dt,
      dB = ((vB + nB) / 2) * dt;
    if (sA >= 0) Q += c.m1 * fr * Math.abs(dA);
    Q += c.m2 * fr * Math.abs(dB);
    sA = Math.min(sA + dA, xB + dB);
    xB += dB;
    vA = nA;
    vB = nB;
    t += dt;
    if (t > 25) break;
  }
  out.push({ t, sA, vA: 0, xB, vB: 0, Q, lost });
  return { out, marks, T: t };
}

const at = (out: Sample[], t: number) => {
  const last = out[out.length - 1];
  return t >= last.t ? last : out[Math.min(out.length - 1, Math.max(0, Math.round(t / STEP)))];
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DlCfg, sim: ReturnType<typeof simulate>, t: number) {
  const { txt, seg, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const q = at(sim.out, t);
  const xmax = Math.max(1.5, ...sim.out.map((s) => s.xB)) + 0.5;
  const Hs = Math.round(H * 0.56);
  const k = Math.min((W - 40) / (RQ + xmax), (Hs - 60) / RQ);
  const ox = 20 + RQ * k,
    oy = Hs - 24;
  const X = (x: number) => ox + x * k,
    Y = (y: number) => oy - y * k;
  // curve (smooth) and floor (rough on the right)
  ctx.fillStyle = C.panel;
  ctx.beginPath();
  ctx.moveTo(X(-RQ), Y(RQ));
  ctx.arc(X(-0), Y(RQ), RQ * k, Math.PI, Math.PI / 2, true);
  ctx.lineTo(W - 10, oy);
  ctx.lineTo(W - 10, oy + 14);
  ctx.lineTo(X(-RQ), oy + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(X(0), Y(RQ), RQ * k, Math.PI, Math.PI / 2, true);
  ctx.stroke();
  seg(X(0), oy, W - 10, oy);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  for (let x = X(0) + 6; x < W - 12; x += 9) seg(x, oy + 2, x - 5, oy + 8);
  txt("O", X(0), oy + 24, C.ink, "center", "700 14px " + FF);
  txt(`光滑`, X(-RQ * 0.55), Y(RQ * 0.25), C.mute, "center", "12px " + FF);
  txt(`粗糙 μ = ${fm(c.mu)}`, X(0) + 70, oy + 24, C.mute, "left", "12px " + FF);
  // release height
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  const s0 = -RQ * Math.acos(1 - c.h / RQ);
  const p0 = { x: -RQ * Math.sin(-s0 / RQ), y: c.h };
  seg(X(p0.x), Y(c.h), X(p0.x), oy);
  ctx.setLineDash([]);
  txt(`h = ${fm(c.h)} m`, X(p0.x) + 6, Y(c.h / 2), C.mute, "left", "12px " + FF);
  // blocks: A sits left of its front point, B right of its back point
  const sz = (m: number) => 14 + m * 4;
  const posA = q.sA < 0 ? { x: -RQ * Math.sin(-q.sA / RQ), y: height(q.sA) } : { x: q.sA, y: 0 };
  const angA = q.sA < 0 ? -q.sA / RQ : 0;
  const box = (x: number, y: number, ang: number, s: number, col: string, label: string, left: boolean) => {
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.rotate(ang);
    ctx.fillStyle = alpha(col, 0.18);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    const x0 = left ? -s : 0;
    ctx.fillRect(x0, -s, s, s);
    ctx.strokeRect(x0, -s, s, s);
    ctx.restore();
    const dx = left ? -s / 2 : s / 2,
      dy = -s / 2;
    txt(label, X(x) + dx * Math.cos(ang) - dy * Math.sin(ang), Y(y) + dx * Math.sin(ang) + dy * Math.cos(ang), col, "center", "700 13px " + FF);
  };
  box(posA.x, posA.y, angA, sz(c.m1), C.blue, "A", true);
  box(q.xB, 0, 0, sz(c.m2), C.red, "B", false);
  const va = (x: number, y: number, v: number, col: string) => {
    if (Math.abs(v) < 0.02) return;
    arrow(X(x), Y(y) - 46, X(x) + Math.sign(v) * (14 + Math.abs(v) * 14), Y(y) - 46, col, 2, true);
    txt(`${fm(Math.abs(v))} m/s`, X(x) + Math.sign(v) * 8, Y(y) - 60, col, v > 0 ? "left" : "right", "600 12px " + FF);
  };
  va(posA.x - sz(c.m1) / (2 * k), posA.y, q.vA, C.blue);
  va(q.xB + sz(c.m2) / (2 * k), 0, q.vB, C.red);
  // energy bars
  const KA = 0.5 * c.m1 * q.vA * q.vA,
    PA = c.m1 * G * height(q.sA),
    KB = 0.5 * c.m2 * q.vB * q.vB;
  const E0 = c.m1 * G * c.h;
  const bars = [
    { n: "A 的势能", v: PA, col: alpha(C.blue, 0.45) },
    { n: "A 的动能", v: KA, col: C.blue },
    { n: "B 的动能", v: KB, col: C.red },
    { n: "摩擦生热", v: q.Q, col: C.mute },
    { n: "碰撞损失", v: q.lost, col: alpha(C.red, 0.4) },
  ];
  const bx = 56,
    by = Hs + 22,
    bw = W - 76,
    bh = H - Hs - 52;
  txt(`能量去哪了（总量 m₁gh = ${fm(E0)} J）`, bx, by - 6, C.ink, "left", "600 13px " + FF);
  const rowH = bh / bars.length;
  bars.forEach((b, i) => {
    const y = by + 8 + i * rowH;
    txt(b.n, bx - 4 + 52, y + rowH / 2 - 2, C.ink, "right", "12px " + FF);
    const L = ((bw - 120) * b.v) / Math.max(E0, 1e-9);
    ctx.fillStyle = b.col;
    ctx.fillRect(bx + 56, y + 3, Math.max(0, L), rowH - 9);
    txt(`${fm(b.v)} J`, bx + 62 + Math.max(0, L), y + rowH / 2 - 2, C.mute, "left", "12px " + FF);
  });
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  seg(bx + 56 + (bw - 120), by + 6, bx + 56 + (bw - 120), by + bh);
  ctx.setLineDash([]);
  const mom = c.m1 * q.vA + c.m2 * q.vB;
  txt(q.sA >= 0 ? `A、B 总动量 ${fm(mom)} kg·m/s（向右为正）` : "A 在光滑曲面上：只有重力做功，机械能守恒", 12, 16, C.ink, "left", "600 13px " + FF);
}

export type DlHandle = { go: (c: Partial<DlCfg>) => void };

export function GkDongliangSim({ ref }: { ref?: React.Ref<DlHandle> }) {
  const [c, setC] = React.useState<DlCfg>(EXAM);
  const sim = React.useMemo(() => simulate(c), [c]);
  const pb = usePlayback(Math.max(0.5, sim.T), 0.8);
  const { restart } = pb;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<DlCfg>) => {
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
  const f = first(c);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(440px,48vw,560px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="滑块从光滑曲面滑下与静止物块碰撞，下方是能量条" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">曲面光滑，O 点右侧水平面粗糙（A、B 的动摩擦因数相同），g 取 10 m/s²。下面的能量条加起来总等于 m₁gh。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <PlayBar pb={pb} />
        <Seg label="碰撞类型" value={c.elastic ? "e" : "s"} onChange={(v) => set({ elastic: v === "e" })} options={[{ value: "e", label: "弹性碰撞" }, { value: "s", label: "碰后粘在一起" }]} />
        <LabeledSlider label="释放高度 h" ariaLabel="释放高度" value={c.h} display={`${fm(c.h)} m`} min={0.2} max={1.4} step={0.05} onChange={(h) => set({ h: +h.toFixed(2) })} />
        <LabeledSlider label="A 的质量 m₁" ariaLabel="A 的质量" value={c.m1} display={`${c.m1} kg`} min={1} max={4} step={1} onChange={(m1) => set({ m1 })} />
        <LabeledSlider label="B 的质量 m₂" ariaLabel="B 的质量" value={c.m2} display={`${c.m2} kg`} min={1} max={4} step={1} onChange={(m2) => set({ m2 })} />
        <LabeledSlider label="水平面 μ" ariaLabel="动摩擦因数" value={c.mu} display={fm(c.mu)} min={0.1} max={0.6} step={0.05} onChange={(mu) => set({ mu: +mu.toFixed(2) })} />
        <Readout
          cols={3}
          cells={[
            { label: "碰前 v₀", value: `${fm(f.v0)} m/s`, tone: "blue" },
            { label: "碰后 A", value: `${fm(f.vA)} m/s`, tone: "blue" },
            { label: "碰后 B", value: `${fm(f.vB)} m/s`, tone: "red" },
            { label: "B 滑行", value: `${fm(f.xB)} m`, tone: "red" },
            { label: "A 回升高度", value: `${fm(f.hA)} m` },
            { label: "碰撞损失", value: `${fm(f.lost)} J` },
          ]}
        />
        <p className="text-[13px]">速度以向右为正。弹性碰撞：m₁ &lt; m₂ 时 A 被弹回，m₁ = m₂ 时交换速度，m₁ &gt; m₂ 时 A 继续向前。</p>
      </div>
    </div>
  );
}
