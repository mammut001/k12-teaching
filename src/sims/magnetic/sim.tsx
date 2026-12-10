"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";
import { sci } from "@/lib/utils";

const E0 = 1.6e-19,
  MP = 1.67e-27;
export const PARTICLES = {
  p: { name: "质子", q: 1, m: 1 },
  a: { name: "α 粒子", q: 2, m: 4 },
  h: { name: "负氢离子 H⁻", q: -1, m: 1 },
} as const;
type Pk = keyof typeof PARTICLES;
type MMode = "lorentz" | "ampere" | "selector";
export type MCfg = { pk: Pk; v: number; B: number; into: boolean; I: number; Bw: number; up: boolean; U: number; vs: number; Bs: number };
export const radius = (c: MCfg) => (PARTICLES[c.pk].m * MP * c.v * 1e6) / (Math.abs(PARTICLES[c.pk].q) * E0 * c.B);
const D_SEL = 0.02; // plate separation in the velocity selector, m

function fieldMarks(ctx: CanvasRenderingContext2D, C: Palette, x0: number, y0: number, x1: number, y1: number, into: boolean) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.blue;
  ctx.globalAlpha = 0.06;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.globalAlpha = 1;
  for (let x = x0 + 18; x < x1; x += 40)
    for (let y = y0 + 18; y < y1; y += 40) {
      if (into) txt("×", x, y, C.blue, "center", "13px " + FF);
      else {
        ctx.fillStyle = C.blue;
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, 7);
        ctx.fill();
      }
    }
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: MMode, c: MCfg, t: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  if (mode === "lorentz") {
    const x0 = 90,
      y0 = H / 2;
    fieldMarks(ctx, C, x0, 0, W, H, c.into);
    txt(c.into ? "磁场垂直纸面向里" : "磁场垂直纸面向外", W - 10, 16, C.blue, "right", "600 12px " + FF);
    const P = PARTICLES[c.pk];
    const r = radius(c),
      sc = (0.32 * H) / 0.1,
      R = r * sc;
    // q v × B for v = +x: B into page → force towards −y (screen up) for q > 0
    const up = (P.q > 0) === c.into;
    const cy = y0 + (up ? -R : R);
    const speed = 110 * c.v; // px per second on screen
    let x: number, y: number, vx: number, vy: number, inField: boolean;
    const path: [number, number][] = [];
    const L = speed * t;
    if (L < x0 - 20) {
      x = 20 + L;
      y = y0;
      vx = 1;
      vy = 0;
      inField = false;
      path.push([20, y0], [x, y]);
    } else {
      path.push([20, y0], [x0, y0]);
      const s = L - (x0 - 20);
      const phiMax = Math.PI;
      const phi = Math.min(phiMax, s / R);
      const pt = (ph: number): [number, number] => [x0 + R * Math.sin(ph), cy + (up ? R * Math.cos(ph) : -R * Math.cos(ph))];
      for (let i = 0; i <= 60; i++) path.push(pt((phi * i) / 60));
      [x, y] = pt(phi);
      vx = Math.cos(phi);
      vy = up ? -Math.sin(phi) : Math.sin(phi);
      inField = phi < phiMax;
      if (!inField) {
        const extra = s - phiMax * R;
        x = x0 - extra;
        path.push([x, y]);
        vx = -1;
        vy = 0;
      }
    }
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    path.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = P.q > 0 ? C.red : C.blue;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, 7);
    ctx.fill();
    txt(P.q > 0 ? "+" : "−", x, y, "#fff", "center", "700 11px " + FF);
    arrow(x, y, x + vx * 40, y + vy * 40, C.ink, 2);
    if (inField && x > x0) {
      // the magnetic force always points to the centre of the circle (x0, cy)
      const d = Math.hypot(x0 - x, cy - y) || 1;
      const ux = (x0 - x) / d,
        uy = (cy - y) / d;
      arrow(x, y, x + ux * 34, y + uy * 34, C.blue, 2.5);
      txt("F", x + ux * 42, y + uy * 42, C.blue, "center", "italic 700 13px serif");
    }
    if (R > 6 && R < 4 * H) {
      ctx.strokeStyle = C.mute;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      seg(x0, cy, x0 + R * 0.7071, cy + (up ? R : -R) * 0.7071);
      ctx.setLineDash([]);
      txt(`r = ${(r * 100).toFixed(1)} cm`, x0 + R * 0.38 + 6, cy + (up ? R : -R) * 0.36, C.mute, "left", "12px " + FF);
    }
    return;
  }
  if (mode === "ampere") {
    const yT = H * 0.25,
      yB = H * 0.75,
      x0 = 60,
      x1 = W - 30;
    fieldMarks(ctx, C, x0 + 40, yT - 30, x1, yB + 30, c.up);
    txt(c.up ? "磁场垂直纸面向里" : "磁场垂直纸面向外", W - 10, 16, C.blue, "right", "600 12px " + FF);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    seg(x0, yT, x1, yT);
    seg(x0, yB, x1, yB);
    // battery at the left end
    ctx.lineWidth = 2;
    seg(x0, yT, x0, H / 2 - 12);
    seg(x0, H / 2 + 12, x0, yB);
    // + terminal (long plate) at the bottom: current goes along the lower rail and up the rod
    seg(x0 - 14, H / 2 + 12, x0 + 14, H / 2 + 12);
    ctx.lineWidth = 5;
    seg(x0 - 7, H / 2 - 12, x0 + 7, H / 2 - 12);
    txt("+", x0 - 22, H / 2 + 12, C.red, "center", "700 13px " + FF);
    const F = c.Bw * c.I * 0.5; // L = 0.5 m
    const m = 0.1;
    const a = F / m;
    // F = IL × B: current up the rod, B into the page → force to the left (left-hand rule)
    const dir = c.up ? -1 : 1;
    const span = x1 - x0 - 140;
    const s = Math.min(span / 2 - 10, 0.5 * a * t * t * 60);
    const rx = x0 + 70 + span / 2 + dir * s;
    ctx.strokeStyle = "#b87333";
    ctx.lineWidth = 6;
    seg(rx, yT - 6, rx, yB + 6);
    arrow(rx + 14, yB - 20, rx + 14, yT + 30, C.red, 2.5);
    txt("I", rx + 22, H / 2, C.red, "left", "italic 700 15px serif");
    arrow(rx, H / 2, rx + dir * Math.min(140, 30 + F * 40), H / 2, C.blue, 3.5, true);
    txt(`F = BIL = ${F.toFixed(2)} N（${dir > 0 ? "向右" : "向左"}）`, Math.max(110, Math.min(W - 110, rx)), yT - 22, C.blue, "center", "600 13px " + FF);
    txt("导体棒长 L = 0.5 m（两导轨间距）", x0, H - 14, C.mute, "left", "12px " + FF);
    return;
  }
  // velocity selector: plates top (+) and bottom (−) → E downward; B into page
  const x0 = 70,
    x1 = W - 40,
    yT = H * 0.3,
    yB = H * 0.7;
  fieldMarks(ctx, C, x0, yT, x1, yB, true);
  ctx.fillStyle = C.red;
  ctx.fillRect(x0, yT - 8, x1 - x0, 8);
  ctx.fillStyle = C.blue;
  ctx.fillRect(x0, yB, x1 - x0, 8);
  txt("+", x0 - 12, yT - 4, C.red, "center", "700 16px " + FF);
  txt("−", x0 - 12, yB + 4, C.blue, "center", "700 16px " + FF);
  const E = c.U / D_SEL;
  const v0 = E / c.Bs;
  // simulate a proton through the plates (scaled)
  const pxPerM = (x1 - x0) / 0.1; // plates 10 cm long
  // math coordinates (y up), B into the page: F = q(v × B) = qB(−vy, vx); electric force qE downwards
  const k = E0 / MP,
    dt = 2e-9,
    tShow = t * 1.2e-6;
  let x = 0,
    y = 0,
    vx = c.vs * 1e5,
    vy = 0,
    tt = 0;
  const pts: [number, number][] = [];
  while (x < 0.1 && Math.abs(y) < D_SEL / 2 && tt < tShow) {
    const ax = -k * c.Bs * vy,
      ay = k * (c.Bs * vx - E);
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    tt += dt;
    pts.push([x0 + x * pxPerM, H / 2 - (y * (yB - yT)) / D_SEL]);
  }
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, H / 2);
  pts.forEach(([a, b]) => ctx.lineTo(a, b));
  ctx.stroke();
  const last = pts[pts.length - 1] ?? [x0, H / 2];
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(last[0], last[1], 6, 0, 7);
  ctx.fill();
  txt(`能直线通过的速度 v = E/B = ${sci(v0, 2)} m/s`, x0, H - 20, C.ink, "left", "600 13px " + FF);
  txt("电场力向下（qE），洛伦兹力向上（qvB）", x0, 20, C.mute, "left", "12px " + FF);
}

export type MagHandle = { go: (o: { mode?: MMode; c?: Partial<MCfg> }) => void };

export function MagneticSim({ ref }: { ref?: React.Ref<MagHandle> }) {
  const [mode, setMode] = React.useState<MMode>("lorentz");
  const [c, setC] = React.useState<MCfg>({ pk: "p", v: 1, B: 0.1, into: true, I: 2, Bw: 0.5, up: true, U: 200, vs: 1, Bs: 0.1 });
  const [t, setT] = React.useState(0);
  const tRef = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      tRef.current = Math.min(30, tRef.current + d);
      setT(tRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, c, t), [mode, c, t]);
  const restart = () => {
    tRef.current = 0;
    setT(0);
  };
  const set = (p: Partial<MCfg>) => {
    setC({ ...c, ...p });
    restart();
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.c) setC((p) => ({ ...p, ...o.c }));
      restart();
      bringIntoView(rootRef.current);
    },
  }));
  const P = PARTICLES[c.pk];
  const r = radius(c);
  const Tp = (2 * Math.PI * P.m * MP) / (Math.abs(P.q) * E0 * c.B);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(320px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label="带电粒子与通电导体在磁场中的受力" className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        <Button variant="fire" size="lg" onClick={restart}>
          再来一次
        </Button>
        <Seg label="实验" value={mode} onChange={(m) => { setMode(m); restart(); }} options={[{ value: "lorentz", label: "洛伦兹力" }, { value: "ampere", label: "安培力" }, { value: "selector", label: "速度选择器" }]} />
        {mode === "lorentz" && (
          <>
            <Seg label="粒子" value={c.pk} onChange={(pk) => set({ pk })} options={(Object.keys(PARTICLES) as Pk[]).map((k) => ({ value: k, label: PARTICLES[k].name }))} />
            <LabeledSlider label="速度 v" ariaLabel="v" value={c.v} display={`${c.v.toFixed(1)}×10⁶ m/s`} min={0.3} max={3} step={0.1} onChange={(v) => set({ v })} />
            <LabeledSlider label="磁感应强度 B" ariaLabel="B" value={c.B} display={`${c.B.toFixed(2)} T`} min={0.05} max={0.5} step={0.01} onChange={(B) => set({ B })} />
            <Seg label="磁场方向" value={c.into ? "in" : "out"} onChange={(v) => set({ into: v === "in" })} options={[{ value: "in", label: "向里 ×" }, { value: "out", label: "向外 ·" }]} />
            <Readout
              cols={2}
              cells={[
                { label: "洛伦兹力 F = qvB", value: `${sci(Math.abs(P.q) * E0 * c.v * 1e6 * c.B, 2)} N`, tone: "blue" },
                { label: "半径 r = mv/(qB)", value: `${(r * 100).toFixed(1)} cm`, tone: "red" },
                { label: "周期 T = 2πm/(qB)", value: `${sci(Tp, 2)} s` },
                { label: "离开磁场处（距入射点）", value: `${(P.q > 0) === c.into ? "上方" : "下方"} ${(2 * r * 100).toFixed(1)} cm` },
              ]}
            />
          </>
        )}
        {mode === "ampere" && (
          <>
            <LabeledSlider label="电流 I" ariaLabel="I" value={c.I} display={`${c.I.toFixed(1)} A`} min={0.5} max={5} step={0.5} onChange={(I) => set({ I })} />
            <LabeledSlider label="磁感应强度 B" ariaLabel="Bw" value={c.Bw} display={`${c.Bw.toFixed(2)} T`} min={0.1} max={1} step={0.05} onChange={(Bw) => set({ Bw })} />
            <Seg label="磁场方向" value={c.up ? "in" : "out"} onChange={(v) => set({ up: v === "in" })} options={[{ value: "in", label: "向里 ×" }, { value: "out", label: "向外 ·" }]} />
            <Readout cols={2} cells={[{ label: "安培力 F = BIL", value: `${(c.Bw * c.I * 0.5).toFixed(2)} N`, tone: "blue" }, { label: "方向（左手定则）", value: c.up ? "向左" : "向右" }]} />
          </>
        )}
        {mode === "selector" && (
          <>
            <LabeledSlider label="质子速度 v" ariaLabel="vs" value={c.vs} display={`${c.vs.toFixed(2)}×10⁵ m/s`} min={0.3} max={3} step={0.05} onChange={(vs) => set({ vs })} />
            <LabeledSlider label="两板电压 U（间距 2 cm）" ariaLabel="U" value={c.U} display={`${c.U} V`} min={50} max={400} step={10} onChange={(U) => set({ U })} />
            <LabeledSlider label="磁感应强度 B" ariaLabel="Bs" value={c.Bs} display={`${c.Bs.toFixed(2)} T`} min={0.05} max={0.2} step={0.01} onChange={(Bs) => set({ Bs })} />
            <Readout cols={2} cells={[{ label: "E = U/d", value: `${sci(c.U / D_SEL, 2)} V/m` }, { label: "v₀ = E/B", value: `${sci(c.U / D_SEL / c.Bs, 2)} m/s`, tone: "red" }]} />
          </>
        )}
      </div>
    </div>
  );
}
