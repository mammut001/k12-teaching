"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { fm } from "@/lib/utils";

import { alpha, G, PlayBar, rad, usePlayback } from "../_gk";

/** A block slides from A down an incline AB, along a floor, and (optionally) is pushed back up. */
export type LiCfg = { th: number; mu1: number; mu2: number; L: number; m: number; push: boolean; F: number };
export const EXAM: LiCfg = { th: 37, mu1: 0.5, mu2: 0.4, L: 4, m: 2, push: false, F: 16 };

type Phase = "down" | "floor" | "push" | "up" | "rest";
type Sample = { t: number; p: number; v: number; a: number; ph: Phase };
type Mark = { t: number; label: string };
const STEP = 0.01;
const NAME: Record<Phase, string> = { down: "沿斜面下滑", floor: "水平面上减速", push: "F 推着回 B", up: "冲上斜面", rest: "静止" };

const sinD = (d: number) => Math.sin(rad(d)),
  cosD = (d: number) => Math.cos(rad(d));

/** The textbook numbers, written out so they can be shown next to the motion. */
export function first(c: LiCfg) {
  const a1 = G * (sinD(c.th) - c.mu1 * cosD(c.th));
  const vB = a1 > 0 ? Math.sqrt(2 * a1 * c.L) : 0;
  const a2 = c.mu2 * G;
  return { a1, vB, a2, x2: (vB * vB) / (2 * a2), t1: a1 > 0 ? vB / a1 : Infinity, t2: vB / a2 };
}

/** Step the motion along the path (p = 0 at A, p = L at B, p > L on the floor); positive v points from A towards C. */
export function simulate(c: LiCfg) {
  const s = sinD(c.th),
    co = cosD(c.th);
  const dt = 0.0005;
  let t = 0,
    p = 0,
    v = 0,
    pushing = false,
    pushed = false,
    last: Phase = "down";
  const out: Sample[] = [];
  const marks: Mark[] = [];
  let next = 0;
  for (let guard = 0; guard < 200000; guard++) {
    const onInc = p < c.L;
    let a = 0;
    if (onInc) {
      const drive = G * s,
        fr = c.mu1 * G * co;
      a = v === 0 ? (drive > fr ? drive - fr : 0) : drive - Math.sign(v) * fr;
    } else {
      const fr = c.mu2 * G,
        Fa = pushing ? -c.F / c.m : 0;
      a = v === 0 ? (Math.abs(Fa) > fr ? Fa + fr : 0) : Fa - Math.sign(v) * fr;
    }
    if (v === 0 && a === 0) {
      if (!onInc && c.push && !pushed && c.F / c.m > c.mu2 * G) {
        pushing = true;
        pushed = true;
        marks.push({ t, label: "加 F" });
        continue;
      }
      out.push({ t, p, v: 0, a: 0, ph: "rest" });
      marks.push({ t, label: onInc ? "停在斜面上" : "停下" });
      break;
    }
    const ph: Phase = onInc ? (v > 0 || (v === 0 && a > 0) ? "down" : "up") : pushing ? "push" : "floor";
    if (t >= next - 1e-9) {
      out.push({ t, p, v, a, ph });
      next += STEP;
    }
    if (ph !== last) {
      if (ph === "floor" && last === "down") marks.push({ t, label: "到 B" });
      if (ph === "down" && last === "up") marks.push({ t, label: "最高点" });
      last = ph;
    }
    let vn = v + a * dt;
    if (v !== 0 && Math.sign(vn) !== Math.sign(v)) vn = 0;
    let pn = p + ((v + vn) / 2) * dt;
    if (pushing && pn <= c.L) {
      pushing = false;
      marks.push({ t, label: "到 B 撤 F" });
    }
    if (pn < 0) {
      pn = 0;
      vn = 0;
    }
    p = pn;
    v = vn;
    t += dt;
    if (t > 30) break;
  }
  return { out, marks, T: t };
}

function at(out: Sample[], t: number) {
  const last = out[out.length - 1];
  return t >= last.t ? last : out[Math.min(out.length - 1, Math.max(0, Math.round(t / STEP)))];
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: LiCfg, sim: ReturnType<typeof simulate>, t: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const s = sinD(c.th),
    co = cosD(c.th);
  const pmax = Math.max(...sim.out.map((q) => q.p));
  const floor = Math.max(3, (pmax - c.L) * 1.15 + 0.6);
  const Hs = Math.round(H * 0.5);
  const k = Math.min((W - 56) / (c.L * co + floor), (Hs - 70) / (c.L * s));
  const ox = 28,
    oy = Hs - 22;
  const P = (q: number) => (q <= c.L ? { x: ox + q * co * k, y: oy - (c.L - q) * s * k } : { x: ox + (c.L * co + q - c.L) * k, y: oy });
  const A = P(0),
    B = P(c.L);
  // ground
  ctx.fillStyle = C.panel;
  ctx.beginPath();
  ctx.moveTo(A.x, A.y);
  ctx.lineTo(B.x, B.y);
  ctx.lineTo(W - 10, oy);
  ctx.lineTo(W - 10, oy + 14);
  ctx.lineTo(ox, oy + 14);
  ctx.lineTo(ox, A.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(A.x, A.y, B.x, B.y);
  seg(B.x, B.y, W - 10, oy);
  txt("A", A.x - 4, A.y - 12, C.ink, "center", "700 14px " + FF);
  txt("B", B.x, oy + 26, C.ink, "center", "700 14px " + FF);
  txt(`μ₁ = ${fm(c.mu1)}`, (A.x + B.x) / 2 + s * 26, (A.y + B.y) / 2 - co * 26, C.mute, "left", "12px " + FF);
  txt(`μ₂ = ${fm(c.mu2)}`, B.x + 50, oy + 26, C.mute, "left", "12px " + FF);
  // angle arc at B
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(B.x, B.y, 26, Math.PI, Math.PI + rad(c.th));
  ctx.stroke();
  txt(`${c.th}°`, B.x - 40, B.y - 9, C.mute, "center", "12px " + FF);
  // trail of the block, one dot every 0.2 s
  const q = at(sim.out, t);
  ctx.fillStyle = alpha(C.red, 0.45);
  for (let tt = 0; tt <= t; tt += 0.2) {
    const r = at(sim.out, tt),
      pt = P(r.p);
    const nx = r.p < c.L ? s : 0,
      ny = r.p < c.L ? co : 1;
    ctx.beginPath();
    ctx.arc(pt.x + nx * 3, pt.y - ny * 3, 2, 0, 7);
    ctx.fill();
  }
  // the block
  const pt = P(q.p),
    onInc = q.p < c.L;
  const ang = onInc ? rad(c.th) : 0;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.rotate(ang);
  ctx.fillStyle = alpha(C.blue, 0.18);
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2;
  ctx.fillRect(-11, -22, 22, 22);
  ctx.strokeRect(-11, -22, 22, 22);
  ctx.restore();
  // velocity and friction arrows along the surface
  const ux = onInc ? co : 1,
    uy = onInc ? s : 0; // unit vector towards C in canvas coordinates (y down)
  const cx = pt.x + (onInc ? s : 0) * 11,
    cy = pt.y - (onInc ? co : 1) * 11;
  if (Math.abs(q.v) > 1e-3) {
    const L = 18 + Math.min(70, Math.abs(q.v) * 12),
      dir = Math.sign(q.v);
    arrow(cx, cy - 22, cx + dir * ux * L, cy - 22 + dir * uy * L, C.ink, 2, true);
    txt("v", cx + dir * ux * L + 8, cy - 30 + dir * uy * L, C.ink, "left", "italic 700 14px serif");
    const fd = -dir;
    arrow(cx, cy + 20, cx + fd * ux * 40, cy + 20 + fd * uy * 40, C.blue, 2.5, true);
    txt("f", cx + fd * ux * 40 + (fd > 0 ? 8 : -8), cy + 30 + fd * uy * 40, C.blue, fd > 0 ? "left" : "right", "italic 700 14px serif");
  }
  if (q.ph === "push") {
    arrow(cx + 50, cy, cx + 16, cy, C.red, 3, true);
    txt(`F = ${c.F} N`, cx + 54, cy, C.red, "left", "600 12px " + FF);
  }
  txt(NAME[q.ph], W - 12, 16, C.ink, "right", "600 13px " + FF);
  txt(`a = ${fm(Math.abs(q.a))} m/s²`, W - 12, 34, C.mute, "right", "12px " + FF);

  // v–t graph
  const box = { x: 46, y: Hs + 26, w: W - 64, h: H - Hs - 52 };
  const vmax = Math.max(1, ...sim.out.map((r) => Math.abs(r.v)));
  const vr = Math.ceil(vmax * 1.15);
  const hasNeg = sim.out.some((r) => r.v < -1e-3);
  const T = Math.max(sim.T, 0.5);
  const g = graph(ctx, C, box, [0, T * 1.04], [hasNeg ? -vr : 0, vr], { xl: "t / s", yl: "v / (m·s⁻¹)，沿 A→C 为正", xs: T > 8 ? 2 : 1, ys: vr > 8 ? 2 : 1 });
  const plot = (upto: number, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    sim.out.forEach((r, i) => {
      if (r.t > upto) return;
      if (i) ctx.lineTo(g.X(r.t), g.Y(r.v));
      else ctx.moveTo(g.X(r.t), g.Y(r.v));
    });
    ctx.stroke();
  };
  plot(Infinity, alpha(C.mute, 0.5), 1.5);
  plot(t, C.red, 2.6);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(g.X(q.t), g.Y(q.v), 4, 0, 7);
  ctx.fill();
  ctx.setLineDash([3, 4]);
  sim.marks.forEach((m, i) => {
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(g.X(m.t), box.y, g.X(m.t), box.y + box.h);
    txt(m.label, g.X(m.t) + 3, box.y + 10 + (i % 2) * 14, C.mute, "left", "11px " + FF);
  });
  ctx.setLineDash([]);
}

export type LiHandle = { go: (c: Partial<LiCfg>) => void };

export function GkLiSim({ ref }: { ref?: React.Ref<LiHandle> }) {
  const [c, setC] = React.useState<LiCfg>(EXAM);
  const sim = React.useMemo(() => simulate(c), [c]);
  const pb = usePlayback(Math.max(0.5, sim.T), 1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { restart } = pb;
  const set = (p: Partial<LiCfg>) => {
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
  const q = at(sim.out, pb.t);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(440px,48vw,560px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="物块从斜面滑下、在水平面上减速，下方画出 v–t 图像" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">g 取 10 m/s²，最大静摩擦力按滑动摩擦力算。v–t 图里每一段直线就是一个过程，斜率就是这一段的加速度。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <PlayBar pb={pb} />
        <Seg label="题目" value={c.push ? "push" : "base"} onChange={(v) => set({ push: v === "push" })} options={[{ value: "base", label: "（1）（2）问：滑下停住" }, { value: "push", label: "（3）问：停下后用 F 推回" }]} />
        <LabeledSlider label="斜面倾角 θ" ariaLabel="倾角" value={c.th} display={`${c.th}°`} min={20} max={60} step={1} onChange={(th) => set({ th })} />
        <LabeledSlider label="斜面 μ₁" ariaLabel="斜面动摩擦因数" value={c.mu1} display={fm(c.mu1)} min={0} max={0.9} step={0.05} onChange={(mu1) => set({ mu1: +mu1.toFixed(2) })} />
        <LabeledSlider label="水平面 μ₂" ariaLabel="水平面动摩擦因数" value={c.mu2} display={fm(c.mu2)} min={0.1} max={0.8} step={0.05} onChange={(mu2) => set({ mu2: +mu2.toFixed(2) })} />
        <LabeledSlider label="斜面长 L" ariaLabel="斜面长" value={c.L} display={`${c.L} m`} min={1} max={10} step={0.5} onChange={(L) => set({ L })} />
        {c.push && <LabeledSlider label={`推力 F（m = ${c.m} kg）`} ariaLabel="推力" value={c.F} display={`${c.F} N`} min={10} max={30} step={1} onChange={(F) => set({ F })} />}
        <Readout
          cols={3}
          cells={[
            { label: "斜面上 a₁", value: f.a1 > 0 ? `${fm(f.a1)} m/s²` : "不下滑", tone: "red" },
            { label: "到 B 的 v_B", value: `${fm(f.vB)} m/s`, tone: "red" },
            { label: "水平面滑行", value: `${fm(f.x2)} m`, tone: "blue" },
            { label: "此刻 v", value: `${fm(q.v)} m/s` },
            { label: "此刻 |a|", value: `${fm(Math.abs(q.a))} m/s²` },
            { label: "走过的路", value: `${fm(q.p)} m` },
          ]}
        />
        {f.a1 <= 0 && <p className="text-[13px] text-carmine">mg sinθ ≤ μ₁mg cosθ：下滑分力推不动最大静摩擦力，物块静止在 A 点。（必修一《相互作用——力》里的临界条件 tanθ = μ）</p>}
        <Button variant="outline" onClick={() => { setC(EXAM); restart(); }}>
          恢复大题数据
        </Button>
      </div>
    </div>
  );
}
