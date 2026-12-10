"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

const g = 9.8;
type SMode = "spring" | "pendulum" | "resonance";
export type Osc = { m: number; k: number; A: number; damp: boolean; L: number; th: number; f: number; heavy: boolean };

export const period = (o: Osc, mode: SMode) => (mode === "pendulum" ? 2 * Math.PI * Math.sqrt(o.L / g) : 2 * Math.PI * Math.sqrt(o.m / o.k));
const F0 = 1; // resonance: natural frequency fixed at 1 Hz
const gam = (heavy: boolean) => (heavy ? 0.9 : 0.25);
export function respAmp(f: number, heavy: boolean) {
  const w0 = 2 * Math.PI * F0,
    w = 2 * Math.PI * f,
    y = gam(heavy);
  return 4 / Math.sqrt((w0 * w0 - w * w) ** 2 + (2 * y * w) ** 2); // metres-ish, scaled for display
}

/** Displacement (m, or rad for the pendulum) at time t. */
function disp(o: Osc, mode: SMode, t: number) {
  if (mode === "pendulum") return ((o.th * Math.PI) / 180) * Math.cos((2 * Math.PI * t) / period(o, mode));
  if (mode === "resonance") {
    const w = 2 * Math.PI * o.f,
      w0 = 2 * Math.PI * F0,
      y = gam(o.heavy);
    const ph = Math.atan2(2 * y * w, w0 * w0 - w * w);
    return respAmp(o.f, o.heavy) * 0.06 * Math.cos(w * t - ph);
  }
  const w = (2 * Math.PI) / period(o, mode);
  const decay = o.damp ? Math.exp(-0.25 * t) : 1;
  return o.A * decay * Math.cos(w * t);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: SMode, o: Osc, t: number) {
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const T = period(o, mode);
  const x = disp(o, mode, t);
  const dt = 1e-3;
  const v = (disp(o, mode, t + dt) - disp(o, mode, t - dt)) / (2 * dt);
  const topH = H * 0.42;
  if (mode === "pendulum") {
    const px = W / 2,
      py = 16,
      Lp = Math.min(topH - 30, 60 + o.L * 70);
    ctx.fillStyle = C.ink;
    ctx.fillRect(px - 40, py - 6, 80, 6);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(px, py, px, py + Lp + 16);
    ctx.setLineDash([]);
    const bx = px + Lp * Math.sin(x),
      by = py + Lp * Math.cos(x);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    seg(px, py, bx, by);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(bx, by, 11, 0, 7);
    ctx.fill();
    txt(`L = ${o.L.toFixed(2)} m`, px + 50, py + 20, C.mute, "left", "12px " + FF);
  } else {
    const wallX = 30,
      eq = W * 0.5,
      cy = topH * 0.55,
      sc = Math.min(mode === "resonance" ? 900 : 1600, W * 3);
    const bxp = eq + x * sc;
    ctx.fillStyle = C.ink;
    ctx.fillRect(wallX - 8, cy - 40, 8, 80);
    if (mode === "resonance") {
      // a driver: a wheel turning at the driving frequency, moving the spring's end
      const dx = 10 * Math.cos(2 * Math.PI * o.f * t);
      ctx.strokeStyle = C.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wallX + 14, cy - 54, 12, 0, 7);
      ctx.stroke();
      seg(wallX + 14, cy - 54, wallX + 14 + 12 * Math.cos(2 * Math.PI * o.f * t), cy - 54 + 12 * Math.sin(2 * Math.PI * o.f * t));
      txt(`驱动 ${o.f.toFixed(2)} Hz`, wallX + 32, cy - 54, C.blue, "left", "12px " + FF);
      ctx.fillStyle = C.blue;
      ctx.fillRect(wallX + dx, cy - 14, 6, 28);
    }
    const sx0 = wallX + (mode === "resonance" ? 10 * Math.cos(2 * Math.PI * o.f * t) + 6 : 0);
    const bw = 40 + (mode === "spring" ? o.m * 10 : 10);
    const ex = bxp - bw / 2;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx0, cy);
    const n = 14;
    for (let i = 1; i < n; i++) ctx.lineTo(sx0 + ((ex - sx0) * i) / n, cy + (i % 2 ? -10 : 10));
    ctx.lineTo(ex, cy);
    ctx.stroke();
    ctx.fillStyle = C.panel;
    ctx.fillRect(ex, cy - bw / 2, bw, bw);
    ctx.strokeRect(ex, cy - bw / 2, bw, bw);
    ctx.strokeStyle = C.ink;
    seg(20, cy + bw / 2, W - 20, cy + bw / 2);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(eq, cy - 50, eq, cy + bw / 2);
    ctx.setLineDash([]);
    txt("O", eq, cy - 58, C.mute, "center", "12px " + FF);
    if (mode === "spring") {
      const w = Math.sqrt(o.k / o.m),
        a = -w * w * x;
      const lv = (60 * v) / (o.A * w),
        la = (60 * a) / (o.A * w * w);
      if (Math.abs(lv) > 4) arrow(bxp, cy - bw / 2 - 12, bxp + lv, cy - bw / 2 - 12, C.red, 2.5);
      if (Math.abs(la) > 4) arrow(bxp, cy + bw / 2 + 14, bxp + la, cy + bw / 2 + 14, C.blue, 2.5);
      if (Math.abs(lv) > 4) txt("v", bxp + lv + (lv > 0 ? 8 : -14), cy - bw / 2 - 12, C.red, "left", "italic 15px serif");
      if (Math.abs(la) > 4) txt("a", bxp + la + (la > 0 ? 8 : -14), cy + bw / 2 + 14, C.blue, "left", "italic 15px serif");
    }
  }
  // lower graph
  const box = { x: 56, y: topH + 26, w: W - 80, h: H - topH - 54 };
  if (mode === "resonance") {
    const gph = graph(ctx, C, box, [0, 2], [0, 1.5], { xl: "f / Hz", yl: "振幅（相对值）", xs: 0.25, ys: 0.5, title: "受迫振动的振幅 – 驱动力频率（共振曲线）" });
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    curve(ctx, box, gph.X, gph.Y, (f) => respAmp(f, !o.heavy), 0.05, 2, 300);
    ctx.setLineDash([]);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2.5;
    curve(ctx, box, gph.X, gph.Y, (f) => respAmp(f, o.heavy), 0.05, 2, 300);
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(gph.X(o.f), gph.Y(respAmp(o.f, o.heavy)), 6, 0, 7);
    ctx.fill();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = C.blue;
    seg(gph.X(F0), box.y, gph.X(F0), box.y + box.h);
    ctx.setLineDash([]);
    txt("固有频率 f₀ = 1 Hz", gph.X(F0) + 6, box.y + 14, C.blue, "left", "12px " + FF);
    return;
  }
  const win = Math.max(4 * T, 4),
    t0 = Math.max(0, t - win * 0.85);
  const amp = mode === "pendulum" ? (o.th * Math.PI) / 180 : 0.1;
  const gph = graph(ctx, C, box, [t0, t0 + win], [-amp * 1.15, amp * 1.15], {
    xl: "t / s",
    yl: mode === "pendulum" ? "θ" : "x",
    xs: win > 12 ? 2 : 1,
    ys: amp / 2,
    title: mode === "pendulum" ? "摆角–时间图像" : "位移–时间图像（x 单位 m）",
  });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.2;
  curve(ctx, box, gph.X, gph.Y, (tt) => disp(o, mode, tt), t0, Math.max(t0, t), 400);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(gph.X(t), gph.Y(x), 5, 0, 7);
  ctx.fill();
}

export type ShmHandle = { go: (o: { mode?: SMode; o?: Partial<Osc> }) => void };

export function ShmSim({ ref }: { ref?: React.Ref<ShmHandle> }) {
  const [mode, setMode] = React.useState<SMode>("spring");
  const [o, setO] = React.useState<Osc>({ m: 0.5, k: 20, A: 0.08, damp: false, L: 1, th: 10, f: 0.6, heavy: false });
  const [t, setT] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      setT((x) => x + d);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, o, t), [mode, o, t]);
  const set = (p: Partial<Osc>) => {
    setO({ ...o, ...p });
    setT(0);
  };
  React.useImperativeHandle(ref, () => ({
    go(x) {
      if (x.mode) setMode(x.mode);
      if (x.o) setO((p) => ({ ...p, ...x.o }));
      setT(0);
      bringIntoView(rootRef.current);
    },
  }));
  const T = period(o, mode);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,42vw,480px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="弹簧振子、单摆或受迫振动，以及对应的图像" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">红色箭头是速度，蓝色箭头是加速度（总指向平衡位置 O）。单摆 g 取 9.8 m/s²，摆角很小。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="振动系统" value={mode} onChange={(m) => { setMode(m); setT(0); }} options={[{ value: "spring", label: "弹簧振子" }, { value: "pendulum", label: "单摆" }, { value: "resonance", label: "受迫振动与共振" }]} />
        {mode === "spring" && (
          <>
            <LabeledSlider label="振子质量 m" ariaLabel="m" value={o.m} display={`${o.m} kg`} min={0.1} max={2} step={0.1} onChange={(m) => set({ m: +m.toFixed(1) })} />
            <LabeledSlider label="劲度系数 k" ariaLabel="k" value={o.k} display={`${o.k} N/m`} min={5} max={80} step={5} onChange={(k) => set({ k })} />
            <LabeledSlider label="振幅 A" ariaLabel="A" value={o.A} display={`${(o.A * 100).toFixed(0)} cm`} min={0.02} max={0.1} step={0.01} onChange={(A) => set({ A })} />
            <Seg label="阻尼" value={o.damp ? "y" : "n"} onChange={(v) => set({ damp: v === "y" })} options={[{ value: "n", label: "无阻尼" }, { value: "y", label: "有阻尼" }]} />
          </>
        )}
        {mode === "pendulum" && (
          <>
            <LabeledSlider label="摆长 L" ariaLabel="L" value={o.L} display={`${o.L.toFixed(2)} m`} min={0.25} max={2.5} step={0.05} onChange={(L) => set({ L })} />
            <LabeledSlider label="最大摆角" ariaLabel="theta" value={o.th} display={`${o.th}°`} min={3} max={15} step={1} onChange={(th) => set({ th })} />
          </>
        )}
        {mode === "resonance" && (
          <>
            <LabeledSlider label="驱动力频率 f" ariaLabel="f" value={o.f} display={`${o.f.toFixed(2)} Hz`} min={0.1} max={2} step={0.05} onChange={(f) => setO({ ...o, f })} />
            <Seg label="阻尼" value={o.heavy ? "y" : "n"} onChange={(v) => setO({ ...o, heavy: v === "y" })} options={[{ value: "n", label: "阻尼小" }, { value: "y", label: "阻尼大" }]} />
          </>
        )}
        <Readout
          cols={2}
          cells={
            mode === "resonance"
              ? [
                  { label: "振动频率", value: `${o.f.toFixed(2)} Hz`, tone: "red" },
                  { label: "固有频率", value: "1.00 Hz", tone: "blue" },
                ]
              : [
                  { label: mode === "pendulum" ? "周期 T = 2π√(L/g)" : "周期 T = 2π√(m/k)", value: `${T.toFixed(2)} s`, tone: "red" },
                  { label: "频率 f = 1/T", value: `${(1 / T).toFixed(2)} Hz`, tone: "blue" },
                ]
          }
        />
      </div>
    </div>
  );
}
