"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { sci } from "@/lib/utils";

export const period = (Lm: number, Cp: number) => 2 * Math.PI * Math.sqrt(Lm * 1e-3 * Cp * 1e-12);
const SHOW = 4; // seconds of screen time per oscillation

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, t: number) {
  const { txt, seg, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const ph = (2 * Math.PI * t) / SHOW;
  const q = Math.cos(ph),
    i = -Math.sin(ph); // normalised charge and current
  const narrow = W < 640;
  const x0 = 60,
    x1 = narrow ? W - 60 : W * 0.42,
    y0 = 40,
    y1 = narrow ? H * 0.42 : H - 60;
  // circuit loop
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  const cxp = x0,
    lx = x1,
    my = (y0 + y1) / 2;
  seg(x0, y0, x1, y0);
  seg(x0, y1, x1, y1);
  seg(cxp, y0, cxp, my - 14);
  seg(cxp, my + 14, cxp, y1);
  seg(lx, y0, lx, my - 46);
  seg(lx, my + 46, lx, y1);
  // capacitor plates with charges and field
  ctx.lineWidth = 4;
  seg(cxp - 26, my - 14, cxp + 26, my - 14);
  seg(cxp - 26, my + 14, cxp + 26, my + 14);
  const nq = Math.round(Math.abs(q) * 5);
  for (let k = 0; k < nq; k++) {
    const x = cxp - 20 + k * 10;
    txt(q > 0 ? "+" : "−", x, my - 24, q > 0 ? C.red : C.blue, "center", "700 12px " + FF);
    txt(q > 0 ? "−" : "+", x, my + 24, q > 0 ? C.blue : C.red, "center", "700 12px " + FF);
  }
  if (Math.abs(q) > 0.1) {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1;
    ctx.globalAlpha = Math.abs(q);
    for (let k = -2; k <= 2; k++) seg(cxp + k * 9, my - 10, cxp + k * 9, my + 10);
    ctx.globalAlpha = 1;
  }
  txt("C", cxp - 40, my, C.ink, "center", "italic 700 15px serif");
  // inductor coil with magnetic field
  ctx.strokeStyle = "#b87333";
  ctx.lineWidth = 2.5;
  for (let k = 0; k < 6; k++) {
    ctx.beginPath();
    ctx.arc(lx, my - 38 + k * 15, 8, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  if (Math.abs(i) > 0.1) {
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = Math.abs(i);
    for (const r of [22, 34]) {
      ctx.beginPath();
      ctx.ellipse(lx, my, r, 60, 0, 0, 7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  txt("L", lx + 44, my, C.ink, "center", "italic 700 15px serif");
  if (Math.abs(i) > 0.08) {
    const dir = i > 0 ? 1 : -1;
    arrow((x0 + x1) / 2 - dir * 30, y0, (x0 + x1) / 2 + dir * 30, y0, C.red, 2.5);
    txt("i", (x0 + x1) / 2, y0 - 14, C.red, "center", "italic 700 14px serif");
  }
  // graphs
  const gx = narrow ? 50 : W * 0.5,
    gw = narrow ? W - 70 : W * 0.47,
    gy = narrow ? H * 0.5 : 30,
    gh = narrow ? H * 0.44 : H - 70;
  const box = { x: gx, y: gy, w: gw, h: gh * 0.42 };
  const g = graph(ctx, C, box, [0, 2], [-1.2, 1.2], { xl: "t / T", yl: "q", xs: 0.5, ys: 1, title: "电容器的电荷量 q" });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  curve(ctx, box, g.X, g.Y, (u) => Math.cos(2 * Math.PI * u), 0, 2, 200);
  const box2 = { x: gx, y: gy + gh * 0.56, w: gw, h: gh * 0.42 };
  const g2 = graph(ctx, C, box2, [0, 2], [-1.2, 1.2], { xl: "t / T", yl: "i", xs: 0.5, ys: 1, title: "电路中的电流 i" });
  ctx.strokeStyle = C.blue;
  curve(ctx, box2, g2.X, g2.Y, (u) => -Math.sin(2 * Math.PI * u), 0, 2, 200);
  const u = (t / SHOW) % 2;
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(g.X(u), g.Y(Math.cos(2 * Math.PI * u)), 5, 0, 7);
  ctx.fill();
  ctx.fillStyle = C.blue;
  ctx.beginPath();
  ctx.arc(g2.X(u), g2.Y(-Math.sin(2 * Math.PI * u)), 5, 0, 7);
  ctx.fill();
  txt(`电场能 ${(q * q * 100).toFixed(0)}%`, (x0 + x1) / 2, my - 10, C.red, "center", "600 13px " + FF);
  txt(`磁场能 ${(i * i * 100).toFixed(0)}%`, (x0 + x1) / 2, my + 12, C.blue, "center", "600 13px " + FF);
}

export type LCHandle = { go: (o: { L?: number; C?: number }) => void };

export function LCSim({ ref }: { ref?: React.Ref<LCHandle> }) {
  const [Lm, setL] = React.useState(0.2);
  const [Cp, setCp] = React.useState(200);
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
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, t), [t]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.L !== undefined) setL(o.L);
      if (o.C !== undefined) setCp(o.C);
      setT(0);
      bringIntoView(rootRef.current);
    },
  }));
  const T = period(Lm, Cp),
    f = 1 / T;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="LC 振荡电路：电容器的电荷和线圈的电流周期性变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">真实的振荡快到每秒几十万次，这里把每个周期放慢成 4 秒；改变 L、C 时动画快慢不变，右边读数显示真实的周期和频率。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <LabeledSlider label="线圈自感 L" ariaLabel="L" value={Lm} display={`${Lm.toFixed(2)} mH`} min={0.05} max={2} step={0.05} onChange={setL} />
        <LabeledSlider label="电容 C" ariaLabel="C" value={Cp} display={`${Cp} pF`} min={20} max={500} step={10} onChange={setCp} />
        <Readout
          cols={2}
          cells={[
            { label: "周期 T = 2π√(LC)", value: `${sci(T, 3)} s`, tone: "red" },
            { label: "频率 f = 1/T", value: `${(f / 1e3).toFixed(1)} kHz`, tone: "blue" },
            { label: "发射电磁波的波长 λ = c/f", value: `${(3e8 / f).toFixed(0)} m` },
            { label: "波段", value: 3e8 / f > 200 ? "中波" : "短波" },
          ]}
        />
      </div>
    </div>
  );
}
