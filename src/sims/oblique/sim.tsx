"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

const G = 9.81;
type P = { u: number; th: number };
const rad = (d: number) => (d * Math.PI) / 180;
export const flight = (p: P) => {
  const ux = p.u * Math.cos(rad(p.th)),
    uy = p.u * Math.sin(rad(p.th));
  const T = (2 * uy) / G;
  return { ux, uy, T, H: (uy * uy) / (2 * G), R: ux * T };
};
export type ObliqueHandle = { go: (o: { u?: number; th?: number; comp?: boolean; play?: boolean }) => void };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p: P, t: number, o: { comp: boolean; vec: boolean }) {
  const { seg, txt, arrow, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const f = flight(p),
    f2 = flight({ u: p.u, th: 90 - p.th });
  const Rmax = (p.u * p.u) / G;
  const Hmax = Math.max(f.H, o.comp ? f2.H : 0, 1);
  const L = 30,
    B = 36;
  const s = Math.min((W - L - 30) / Math.max(Rmax, 1), (H - B - 40) / Hmax);
  const X = (x: number) => L + x * s,
    Y = (y: number) => H - B - y * s;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(0, Y(0), W, Y(0));
  const step = Rmax > 60 ? 20 : Rmax > 30 ? 10 : 5;
  for (let x = step; X(x) < W - 20; x += step) {
    ctx.lineWidth = 1;
    seg(X(x), Y(0), X(x), Y(0) + 5);
    txt(`${x} m`, X(x), Y(0) + 16, C.mute, "center", "11px " + FF);
  }
  const path = (q: typeof f, t1: number, col: string, dash: boolean) => {
    ctx.setLineDash(dash ? [5, 5] : []);
    ctx.strokeStyle = col;
    ctx.lineWidth = dash ? 1.5 : 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const tt = (t1 * i) / 100;
      const x = q.ux * tt,
        y = q.uy * tt - 0.5 * G * tt * tt;
      if (i) ctx.lineTo(X(x), Y(y));
      else ctx.moveTo(X(x), Y(y));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };
  if (o.comp) path(f2, f2.T, C.mute, true);
  path(f, f.T, C.line, false);
  if (t > 0) path(f, t, C.red, false);
  const x = f.ux * t,
    y = f.uy * t - 0.5 * G * t * t,
    vy = f.uy - G * t;
  // max height marker
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(X(f.R / 2), Y(0), X(f.R / 2), Y(f.H));
  ctx.setLineDash([]);
  txt(`H = ${f.H.toFixed(1)} m`, X(f.R / 2) + 6, Y(f.H) - 12, C.mute, "left", "12px " + FF);
  txt(`R = ${f.R.toFixed(1)} m`, X(f.R), Y(0) - 12, C.mute, "center", "12px " + FF);
  if (o.vec) {
    const k = 3;
    arrow(X(x), Y(y), X(x) + f.ux * k, Y(y), C.blue, 2.5, true);
    if (Math.abs(vy) * k > 3) arrow(X(x), Y(y), X(x), Y(y) - vy * k, C.blue, 2.5, true);
    arrow(X(x), Y(y), X(x) + f.ux * k, Y(y) - vy * k, C.red, 3, true);
  }
  dot(X(x), Y(y), 7, C.red);
  // launch angle arc
  ctx.strokeStyle = C.mute;
  ctx.beginPath();
  ctx.arc(X(0), Y(0), 30, -rad(p.th), 0);
  ctx.stroke();
  txt(`θ = ${p.th}°`, X(0) + 34, Y(0) - 12, C.ink, "left", "12px " + FF);
  if (o.comp) txt(`dashed: ${90 - p.th}°, same range`, W - 12, 18, C.mute, "right", "12px " + FF);
}

export function ObliqueSim({ ref }: { ref?: React.Ref<ObliqueHandle> }) {
  const [p, setP] = React.useState<P>({ u: 20, th: 40 });
  const [t, setT] = React.useState(() => flight({ u: 20, th: 40 }).T * 0.35);
  const [run, setRun] = React.useState(false);
  const [opt, setOpt] = React.useState({ comp: false, vec: true });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const f = flight(p);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, p, t, opt), [p, t, opt]);
  const tRef = React.useRef(t);
  React.useEffect(() => {
    tRef.current = t;
  }, [t]);
  const live = React.useRef(p);
  React.useEffect(() => {
    live.current = p;
  }, [p]);
  React.useEffect(() => {
    if (!run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const end = flight(live.current).T;
      const nt = Math.min(end, tRef.current + d);
      tRef.current = nt;
      setT(nt);
      if (nt >= end) setRun(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      setRun(false);
      setP((prev) => ({ u: o.u ?? prev.u, th: o.th ?? prev.th }));
      if (o.comp !== undefined) setOpt((q) => ({ ...q, comp: o.comp! }));
      setT(0);
      bringIntoView(rootRef.current);
      if (o.play !== false) window.setTimeout(() => setRun(true), 450);
    },
  }));
  const vy = f.uy - G * t;
  const done = t >= f.T - 1e-9;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="A projectile launched at an angle above level ground" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">Level ground, no air resistance, g = 9.81 m s⁻². Blue arrows: horizontal and vertical components of velocity; red: the velocity.</p>
      </div>
      <div className="grid content-start gap-3">
        <div className="flex gap-2">
          <Button variant="fire" size="lg" className="flex-[2]" onClick={() => { if (run) return setRun(false); if (done) setT(0); setRun(true); }}>
            {run ? "Pause" : done ? "Launch again" : "Launch"}
          </Button>
        </div>
        <LabeledSlider label="launch speed u" ariaLabel="u" value={p.u} display={`${p.u} m s⁻¹`} min={5} max={30} step={1} onChange={(u) => { setRun(false); setP({ ...p, u }); setT(0); }} />
        <LabeledSlider label="launch angle θ" ariaLabel="θ" value={p.th} display={`${p.th}°`} min={5} max={85} step={1} onChange={(th) => { setRun(false); setP({ ...p, th }); setT(0); }} />
        <Toggles
          value={opt}
          onChange={(k, on) => setOpt({ ...opt, [k]: on })}
          items={[
            { key: "vec", label: "velocity components" },
            { key: "comp", label: "compare 90° − θ" },
          ]}
        />
        <Readout
          cols={2}
          cells={[
            { label: "u cosθ (horizontal)", value: `${f.ux.toFixed(2)} m s⁻¹`, tone: "blue" },
            { label: "u sinθ (vertical)", value: `${f.uy.toFixed(2)} m s⁻¹`, tone: "blue" },
            { label: "time of flight", value: `${f.T.toFixed(2)} s` },
            { label: "max height", value: `${f.H.toFixed(2)} m` },
            { label: "range", value: `${f.R.toFixed(2)} m`, tone: "red" },
            { label: "vertical v now", value: `${vy.toFixed(2)} m s⁻¹` },
          ]}
        />
      </div>
    </div>
  );
}
