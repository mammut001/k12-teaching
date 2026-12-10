"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

const G = 9.81;
export const FLUIDS = {
  glycerol: { en: "glycerol", rho: 1260, eta20: 1.41 },
  castor: { en: "castor oil", rho: 960, eta20: 0.99 },
} as const;
export const BALLS = { steel: { en: "steel", rho: 7800 }, glass: { en: "glass", rho: 2500 } } as const;
type Fluid = keyof typeof FLUIDS;
type Ball = keyof typeof BALLS;
type DMode = "stokes" | "sky";
export type FCfg = { fluid: Fluid; ball: Ball; r: number; T: number; m: number; chute: boolean };
const TUBE = 0.5; // m of liquid
const BAND1 = 0.15,
  BAND2 = 0.45;
export const eta = (c: FCfg) => FLUIDS[c.fluid].eta20 * Math.exp(-0.075 * (c.T - 20));

/** Sphere in a viscous liquid: m dv/dt = W − U − 6πηrv. Returns state at time t (analytic). */
export function stokes(c: FCfg, t: number) {
  const r = c.r * 1e-3,
    Vb = (4 / 3) * Math.PI * r ** 3;
  const m = BALLS[c.ball].rho * Vb;
  const W = m * G,
    U = FLUIDS[c.fluid].rho * Vb * G,
    b = 6 * Math.PI * eta(c) * r;
  const vt = (W - U) / b,
    tau = m / b;
  const v = vt * (1 - Math.exp(-t / tau));
  const y = vt * (t - tau * (1 - Math.exp(-t / tau)));
  return { v, y, vt, tau, W, U, D: b * v };
}

/** Skydiver with drag kv²; the parachute raises k from 0.25 to 30 (opening over ~2 s). */
export function skyStep(s: { v: number; y: number; t: number; k: number }, m: number, chute: boolean, dt: number) {
  const k = chute ? Math.min(30, s.k + 15 * dt) : 0.25;
  const a = G - (k * s.v * s.v * Math.sign(s.v)) / m;
  const v = s.v + a * dt;
  return { v, y: s.y + v * dt, t: s.t + dt, k };
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: DMode, c: FCfg, t: number, sky: { v: number; y: number; t: number; k: number }, hist: [number, number][]) {
  const { txt, arrow, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const colW = Math.min(150, W * 0.28);
  const gbox = { x: colW + 70, y: 34, w: W - colW - 96, h: H - 74 };
  if (mode === "stokes") {
    const s = stokes(c, t);
    const top = 30,
      bot = H - 24,
      sc = (bot - top) / TUBE;
    const tx = colW / 2 + 20;
    ctx.fillStyle = "rgba(230,200,90,0.25)";
    ctx.fillRect(tx - 34, top, 68, bot - top);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx - 34, top, 68, bot - top);
    for (const [b, lab] of [
      [BAND1, "A"],
      [BAND2, "B"],
    ] as const) {
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2;
      seg(tx - 38, top + b * sc, tx + 38, top + b * sc);
      txt(lab, tx - 46, top + b * sc, C.red, "right", "700 12px " + FF);
    }
    const y = Math.min(TUBE - 0.004, s.y);
    const by = top + y * sc,
      rpx = Math.max(3, c.r * 3);
    ctx.fillStyle = c.ball === "steel" ? "#6d737d" : "#9fd3e6";
    ctx.beginPath();
    ctx.arc(tx, by, rpx, 0, 7);
    ctx.fill();
    const k = 60 / s.W;
    if (y < TUBE - 0.01) {
      arrow(tx + rpx + 6, by, tx + rpx + 6, by + s.W * k, C.red, 2, true);
      arrow(tx - rpx - 6, by, tx - rpx - 6, by - s.U * k, C.blue, 2, true);
      if (s.D > 1e-9) arrow(tx - rpx - 16, by, tx - rpx - 16, by - s.D * k, C.ink, 2, true);
      txt("W", tx + rpx + 12, by + s.W * k, C.red, "left", "600 11px " + FF);
    }
    txt(`${FLUIDS[c.fluid].en}, η = ${eta(c).toFixed(2)} Pa s`, 12, 14, C.ink, "left", "600 12px " + FF);
    const vmax = Math.max(s.vt * 1.15, 1e-6);
    const tEnd = Math.max(6 * s.tau, TUBE / s.vt + 1);
    const g = graph(ctx, C, gbox, [0, tEnd], [0, vmax * 100], { xl: "t / s", yl: "v / cm s⁻¹", xs: tEnd > 40 ? 10 : tEnd > 10 ? 5 : 1, ys: vmax * 100 > 20 ? 10 : vmax * 100 > 5 ? 2 : 0.5, title: "velocity–time graph of the ball" });
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(gbox.x, g.Y(s.vt * 100), gbox.x + gbox.w, g.Y(s.vt * 100));
    ctx.setLineDash([]);
    txt(`terminal velocity ${(s.vt * 100).toFixed(2)} cm s⁻¹`, gbox.x + gbox.w - 4, g.Y(s.vt * 100) - 10, C.mute, "right", "12px " + FF);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2.5;
    curve(ctx, gbox, g.X, g.Y, (tt) => stokes(c, tt).v * 100, 0, Math.min(t, tEnd), 300);
    return;
  }
  // skydiver
  const alt = 3000 - sky.y;
  const px = colW / 2 + 20,
    py = 60 + Math.min(1, sky.y / 3000) * (H - 140);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(px - 50, H - 30, px + 50, H - 30);
  if (sky.k > 1) {
    const open = Math.min(1, sky.k / 30);
    ctx.fillStyle = C.red;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(px, py - 40, 34 * open + 6, 16 * open + 4, 0, Math.PI, 0);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.ink;
    seg(px - 34 * open - 6, py - 40, px, py - 6);
    seg(px + 34 * open + 6, py - 40, px, py - 6);
  }
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.arc(px, py - 4, 6, 0, 7);
  ctx.fill();
  ctx.fillRect(px - 3, py + 2, 6, 18);
  const D = sky.k * sky.v * sky.v,
    Wt = c.m * G,
    k = 50 / Wt;
  arrow(px + 14, py + 10, px + 14, py + 10 + Wt * k, C.red, 2.5, true);
  arrow(px - 14, py + 10, px - 14, py + 10 - Math.min(3 * Wt, D) * k, C.blue, 2.5, true);
  txt(`height ${alt.toFixed(0)} m`, 12, 14, C.ink, "left", "600 12px " + FF);
  const g = graph(ctx, C, gbox, [0, 120], [0, 70], { xl: "t / s", yl: "v / m s⁻¹", xs: 20, ys: 10, title: "velocity–time graph of the skydiver" });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  hist.forEach(([tt, v], i) => (i ? ctx.lineTo(g.X(tt), g.Y(v)) : ctx.moveTo(g.X(tt), g.Y(v))));
  ctx.stroke();
}

export type FallHandle = { go: (o: { mode?: DMode; c?: Partial<FCfg> }) => void };

export function FallSim({ ref, modes = ["stokes", "sky"] }: { ref?: React.Ref<FallHandle>; modes?: DMode[] }) {
  const [mode, setMode] = React.useState<DMode>(modes[0]);
  const [c, setC] = React.useState<FCfg>({ fluid: "glycerol", ball: "steel", r: 1.5, T: 20, m: 80, chute: false });
  const [t, setT] = React.useState(0);
  const [sky, setSky] = React.useState({ v: 0, y: 0, t: 0, k: 0.25 });
  const [hist, setHist] = React.useState<[number, number][]>([[0, 0]]);
  const [run, setRun] = React.useState(true);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const live = React.useRef({ c, mode, t: 0, sky, hist });
  React.useEffect(() => {
    live.current.c = c;
    live.current.mode = mode;
  }, [c, mode]);
  React.useEffect(() => {
    if (!run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const d = Math.min(0.05, (now - last) / 1000);
      last = now;
      const L = live.current;
      if (L.mode === "stokes") {
        const s = stokes(L.c, L.t);
        const speedUp = Math.max(1, Math.min(8, TUBE / s.vt / 12));
        L.t += d * speedUp;
        setT(L.t);
        if (stokes(L.c, L.t).y >= TUBE) return setRun(false);
      } else {
        let s = L.sky;
        for (let i = 0; i < 10; i++) s = skyStep(s, L.c.m, L.c.chute, (d * 4) / 10);
        L.sky = s;
        setSky(s);
        if (L.hist.length === 0 || s.t - L.hist[L.hist.length - 1][0] > 0.4) {
          L.hist = [...L.hist, [s.t, s.v]];
          setHist(L.hist);
        }
        if (s.y >= 3000 || s.t > 120) return setRun(false);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, c, t, sky, hist), [mode, c, t, sky, hist]);
  const restart = () => {
    live.current.t = 0;
    live.current.sky = { v: 0, y: 0, t: 0, k: 0.25 };
    live.current.hist = [[0, 0]];
    setT(0);
    setSky(live.current.sky);
    setHist(live.current.hist);
    setRun(true);
  };
  const set = (p: Partial<FCfg>) => {
    const n = { ...c, ...p, chute: false };
    live.current.c = n;
    setC(n);
    restart();
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) {
        setMode(o.mode);
        live.current.mode = o.mode;
      }
      const n = { ...c, ...o.c };
      live.current.c = n;
      setC(n);
      restart();
      bringIntoView(rootRef.current);
    },
  }));
  const s = stokes(c, t);
  const tAB = (() => {
    // time between the two bands, from the motion
    let lo = 0,
      hi = 1e4;
    const at = (y: number) => {
      lo = 0;
      hi = 1e4;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (stokes(c, mid).y < y) lo = mid;
        else hi = mid;
      }
      return lo;
    };
    return at(BAND2) - at(BAND1);
  })();
  const passedB = s.y >= BAND2;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(340px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={mode === "stokes" ? "A ball falling through a tube of viscous liquid, with its velocity–time graph" : "A skydiver falling, with a velocity–time graph"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {mode === "stokes" ? "Red: weight. Blue: upthrust. Black: viscous drag F = 6πηrv. The animation is sped up; the times shown are real." : "Red: weight. Blue: air resistance, which grows with speed. Time is sped up ×4."}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <div className="flex gap-2">
          <Button variant="fire" size="lg" className="flex-1" onClick={restart}>
            Drop again
          </Button>
          {mode === "sky" && (
            <Button variant="outline" size="lg" className="flex-1" disabled={c.chute} onClick={() => { const n = { ...c, chute: true }; live.current.c = n; setC(n); }}>
              Open parachute
            </Button>
          )}
        </div>
        {modes.length > 1 && <Seg label="Experiment" value={mode} onChange={(m) => { setMode(m); live.current.mode = m; restart(); }} options={[{ value: "stokes", label: "Ball in a liquid" }, { value: "sky", label: "Skydiver" }]} />}
        {mode === "stokes" ? (
          <>
            <Seg label="Liquid" value={c.fluid} onChange={(fluid) => set({ fluid })} options={(Object.keys(FLUIDS) as Fluid[]).map((k) => ({ value: k, label: FLUIDS[k].en }))} />
            <Seg label="Ball" value={c.ball} onChange={(ball) => set({ ball })} options={(Object.keys(BALLS) as Ball[]).map((k) => ({ value: k, label: BALLS[k].en }))} />
            <LabeledSlider label="radius r" ariaLabel="r" value={c.r} display={`${c.r.toFixed(1)} mm`} min={0.5} max={3} step={0.1} onChange={(r) => set({ r: +r.toFixed(1) })} />
            <LabeledSlider label="temperature" ariaLabel="T" value={c.T} display={`${c.T} °C`} min={10} max={40} step={1} onChange={(T) => set({ T })} />
            <Readout
              cols={2}
              cells={[
                { label: "terminal velocity", value: `${(s.vt * 100).toFixed(2)} cm s⁻¹`, tone: "red" },
                { label: "viscosity η", value: `${eta(c).toFixed(2)} Pa s`, tone: "blue" },
                { label: "time from A to B (30 cm)", value: passedB ? `${tAB.toFixed(2)} s` : "…" },
                { label: "v = 0.30 m ÷ t", value: passedB ? `${((0.3 / tAB) * 100).toFixed(2)} cm s⁻¹` : "…" },
              ]}
            />
          </>
        ) : (
          <>
            <LabeledSlider label="mass m" ariaLabel="m" value={c.m} display={`${c.m} kg`} min={50} max={120} step={5} onChange={(m) => set({ m })} />
            <Readout
              cols={2}
              cells={[
                { label: "speed", value: `${sky.v.toFixed(1)} m s⁻¹`, tone: "red" },
                { label: "drag", value: `${(sky.k * sky.v * sky.v).toFixed(0)} N`, tone: "blue" },
                { label: "weight", value: `${(c.m * G).toFixed(0)} N` },
                { label: "acceleration", value: `${(G - (sky.k * sky.v * sky.v) / c.m).toFixed(2)} m s⁻²` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
