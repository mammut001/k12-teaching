"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

export const G = 9.81;
const DIST = 5;
type WMode = "pull" | "lift";
export type Pull = { F: number; th: number; m: number; mu: number };
export type Lift = { m: number; v: number };

export function pullState(p: Pull, t: number) {
  const r = (p.th * Math.PI) / 180;
  const N = Math.max(0, p.m * G - p.F * Math.sin(r));
  const fr = p.mu * N;
  const a = Math.max(0, (p.F * Math.cos(r) - fr) / p.m);
  const tEnd = a > 0 ? Math.sqrt((2 * DIST) / a) : 0;
  const tt = Math.min(t, tEnd);
  const s = 0.5 * a * tt * tt,
    v = a * tt;
  return { a, s, v, N, fr, WF: p.F * Math.cos(r) * s, Wf: -fr * s, KE: 0.5 * p.m * v * v, P: p.F * Math.cos(r) * v, done: t >= tEnd, r };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: WMode, p: Pull, l: Lift, t: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  if (mode === "pull") {
    const st = pullState(p, t);
    const x0 = 40,
      sx = (W - 140) / DIST,
      gy = H * 0.46;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    seg(20, gy, W - 20, gy);
    for (let i = 0; i <= DIST; i++) {
      ctx.lineWidth = 1;
      seg(x0 + i * sx, gy, x0 + i * sx, gy + 6);
      txt(`${i} m`, x0 + i * sx, gy + 16, C.mute, "center", "11px " + FF);
    }
    const bw = 56,
      bh = 44,
      bx = x0 + st.s * sx;
    ctx.fillStyle = C.panel;
    ctx.fillRect(bx, gy - bh, bw, bh);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, gy - bh, bw, bh);
    txt(`${p.m} kg`, bx + bw / 2, gy - bh / 2, C.ink, "center", "600 12px " + FF);
    const cx = bx + bw,
      cy = gy - bh / 2;
    const L = 30 + p.F * 1.6;
    arrow(cx, cy, cx + L * Math.cos(st.r), cy - L * Math.sin(st.r), C.red, 3, true);
    txt(`F = ${p.F} N`, cx + L * Math.cos(st.r) + 6, cy - L * Math.sin(st.r) - 8, C.red, "left", "600 12px " + FF);
    if (p.th > 0) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 1;
      seg(cx, cy, cx + L * Math.cos(st.r), cy);
      ctx.setLineDash([]);
      txt(`${p.th}°`, cx + 22, cy - 8, C.red, "left", "12px " + FF);
    }
    if (st.fr > 0.01) {
      arrow(bx, gy - 4, bx - 20 - st.fr * 1.6, gy - 4, C.blue, 2.5, true);
      txt(`f = ${st.fr.toFixed(1)} N`, bx - 24 - st.fr * 1.6, gy - 18, C.blue, "right", "12px " + FF);
    }
    // energy bars
    const by = gy + 60,
      bh2 = H - by - 34;
    const max = Math.max(pullState(p, 1e9).WF, 1);
    const items = [
      { v: st.WF, c: C.red, n: "W_F = Fs cosθ" },
      { v: st.Wf, c: C.blue, n: "W_friction" },
      { v: st.KE, c: C.ink, n: "ΔKE" },
    ];
    const base = by + bh2 * 0.75,
      sc = (bh2 * 0.72) / max;
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(40, base, W - 40, base);
    const gw = (W - 80) / 3;
    items.forEach((it, i) => {
      const x = 40 + i * gw + gw / 2 - 22,
        h = it.v * sc;
      ctx.fillStyle = it.c;
      ctx.fillRect(x, h >= 0 ? base - h : base, 44, Math.abs(h));
      txt(`${it.n}`, x + 22, base + (h >= 0 ? 14 : -14) + (h < 0 ? 0 : 0), C.ink, "center", "600 12px " + FF);
      txt(`${it.v.toFixed(1)} J`, x + 22, h >= 0 ? base - h - 10 : base - h + 12, it.c, "center", "600 12px " + FF);
    });
    txt("W_F + W_friction = ΔKE", W - 40, by - 6, C.mute, "right", "12px " + FF);
    if (st.a === 0) txt("The pull is not enough to overcome friction: no work is done on the crate.", 20, 20, C.red, "left", "600 13px " + FF);
    return;
  }
  // lift
  const top = 36,
    bot = H - 40,
    sy = (bot - top - 60) / DIST;
  const h = Math.min(DIST, l.v * t);
  const mx = W * 0.35;
  ctx.fillStyle = C.ink;
  ctx.fillRect(mx - 40, top - 16, 80, 16);
  ctx.beginPath();
  ctx.arc(mx, top + 10, 16, 0, 7);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  txt("motor", mx + 24, top + 10, C.ink, "left", "600 12px " + FF);
  const ly = bot - 40 - h * sy;
  ctx.lineWidth = 1.5;
  seg(mx + 16, top + 10, mx + 16, ly);
  ctx.fillStyle = C.panel;
  ctx.fillRect(mx - 10, ly, 52, 40);
  ctx.strokeRect(mx - 10, ly, 52, 40);
  txt(`${l.m} kg`, mx + 16, ly + 20, C.ink, "center", "600 12px " + FF);
  seg(20, bot, W - 20, bot);
  for (let i = 0; i <= DIST; i++) {
    const y = bot - 40 - i * sy + 40;
    ctx.lineWidth = 1;
    seg(mx - 70, y, mx - 62, y);
    txt(`${i} m`, mx - 76, y, C.mute, "right", "11px " + FF);
  }
  arrow(mx + 52, ly + 30, mx + 52, ly - 10, C.red, 2.5);
  txt(`v = ${l.v} m s⁻¹ (constant)`, mx + 60, ly + 4, C.red, "left", "600 12px " + FF);
  const P = l.m * G * l.v;
  const px = W * 0.68;
  txt(`P = mgv = ${P.toFixed(0)} W`, px, H * 0.3, C.ink, "left", "700 16px " + FF);
  txt(`W = mgh = ${(l.m * G * h).toFixed(0)} J`, px, H * 0.3 + 28, C.blue, "left", "600 14px " + FF);
  txt(`t = ${Math.min(t, DIST / l.v).toFixed(2)} s`, px, H * 0.3 + 52, C.mute, "left", "600 14px " + FF);
}

export type WorkHandle = { go: (o: { mode?: WMode; pull?: Partial<Pull>; lift?: Partial<Lift> }) => void };

export function WorkSim({ ref }: { ref?: React.Ref<WorkHandle> }) {
  const [mode, setMode] = React.useState<WMode>("pull");
  const [p, setP] = React.useState<Pull>({ F: 40, th: 30, m: 10, mu: 0.2 });
  const [l, setL] = React.useState<Lift>({ m: 20, v: 0.5 });
  const [t, setT] = React.useState(0);
  const [run, setRun] = React.useState(true);
  const tRef = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    tRef.current = t;
  }, [t]);
  const tEnd = mode === "pull" ? (pullState(p, 0).a > 0 ? Math.sqrt((2 * DIST) / pullState(p, 0).a) : 0) : DIST / l.v;
  React.useEffect(() => {
    if (!run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const nt = tRef.current + d;
      tRef.current = nt;
      setT(nt);
      if (nt >= tEnd) return setRun(false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, tEnd]);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, p, l, t), [mode, p, l, t]);
  const restart = () => {
    tRef.current = 0;
    setT(0);
    setRun(true);
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.pull) setP((x) => ({ ...x, ...o.pull }));
      if (o.lift) setL((x) => ({ ...x, ...o.lift }));
      restart();
      bringIntoView(rootRef.current);
    },
  }));
  const st = pullState(p, t);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,36vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="Work done by a pulling force on a crate, or by a motor lifting a load" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">g = 9.81 m s⁻². 只有沿位移方向的力的分量做功；功率是做功的快慢。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Button variant="fire" size="lg" onClick={restart}>
          Run again
        </Button>
        <Seg label="Situation" value={mode} onChange={(m) => { setMode(m); restart(); }} options={[{ value: "pull", label: "Pulling a crate" }, { value: "lift", label: "Motor lifting a load" }]} />
        {mode === "pull" ? (
          <>
            <LabeledSlider label="pulling force F" ariaLabel="F" value={p.F} display={`${p.F} N`} min={0} max={80} step={2} onChange={(F) => { setP({ ...p, F }); restart(); }} />
            <LabeledSlider label="angle above horizontal θ" ariaLabel="theta" value={p.th} display={`${p.th}°`} min={0} max={80} step={5} onChange={(th) => { setP({ ...p, th }); restart(); }} />
            <Seg label="Floor" value={p.mu} onChange={(mu) => { setP({ ...p, mu }); restart(); }} options={[{ value: 0, label: "frictionless" }, { value: 0.2, label: "μ = 0.2" }, { value: 0.4, label: "μ = 0.4" }]} />
            <Readout
              cols={2}
              cells={[
                { label: "distance s", value: `${st.s.toFixed(2)} m` },
                { label: "speed v", value: `${st.v.toFixed(2)} m s⁻¹` },
                { label: "work by F", value: `${st.WF.toFixed(1)} J`, tone: "red" },
                { label: "power P = Fv cosθ", value: `${st.P.toFixed(1)} W`, tone: "blue" },
              ]}
            />
          </>
        ) : (
          <>
            <LabeledSlider label="mass m" ariaLabel="m" value={l.m} display={`${l.m} kg`} min={5} max={50} step={5} onChange={(m) => { setL({ ...l, m }); restart(); }} />
            <LabeledSlider label="lifting speed v" ariaLabel="v" value={l.v} display={`${l.v} m s⁻¹`} min={0.2} max={2} step={0.1} onChange={(v) => { setL({ ...l, v: +v.toFixed(1) }); restart(); }} />
            <Readout
              cols={2}
              cells={[
                { label: "power P = mgv", value: `${(l.m * G * l.v).toFixed(0)} W`, tone: "red" },
                { label: "time to lift 5 m", value: `${(DIST / l.v).toFixed(1)} s` },
                { label: "work W = mgh (5 m)", value: `${(l.m * G * DIST).toFixed(0)} J`, tone: "blue" },
                { label: "P = W/t", value: `${((l.m * G * DIST) / (DIST / l.v)).toFixed(0)} W` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
