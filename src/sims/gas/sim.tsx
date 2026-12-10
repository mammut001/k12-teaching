"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

type GMode = "brownian" | "gas" | "process";
type Proc = "iso" | "isobar" | "isochor" | "adiab";
type P = { x: number; y: number; vx: number; vy: number };
const N_GAS = 140;
const vScale = (T: number) => 9 * Math.sqrt(T); // px/s for the most probable speed-ish

function gauss() {
  return Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random());
}
function seed(n: number, W: number, H: number, T: number): P[] {
  const s = vScale(T) / Math.SQRT2;
  return Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: gauss() * s, vy: gauss() * s }));
}

/** Ideal monatomic gas: state A is p = 1.0×10⁵ Pa, V = 2.0 L, T = 300 K. */
const P0 = 1e5,
  V0 = 2e-3,
  T0 = 300;
export function processPath(proc: Proc, x: number) {
  // x: final volume in L (iso, isobar, adiab) or final temperature in K (isochor)
  const g = 5 / 3;
  const pOf = (V: number) => (proc === "iso" ? (P0 * V0) / V : proc === "adiab" ? P0 * Math.pow(V0 / V, g) : P0);
  if (proc === "isochor") {
    const p2 = (P0 * x) / T0;
    const dU = 1.5 * (p2 - P0) * V0;
    return { V2: V0, p2, T2: x, Wby: 0, dU, Q: dU, pOf };
  }
  const V2 = x * 1e-3;
  const p2 = pOf(V2);
  const T2 = (T0 * p2 * V2) / (P0 * V0);
  const Wby = proc === "iso" ? P0 * V0 * Math.log(V2 / V0) : proc === "isobar" ? P0 * (V2 - V0) : (P0 * V0 - p2 * V2) / (g - 1);
  const dU = 1.5 * (p2 * V2 - P0 * V0);
  return { V2, p2, T2, Wby, dU, Q: dU + Wby, pOf };
}

function drawBox(ctx: CanvasRenderingContext2D, C: Palette, x: number, y: number, w: number, h: number) {
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: GMode, mols: P[], big: P & { r: number }, trail: [number, number][], showMol: boolean, vol: number, T: number, pMeas: number, proc: Proc, x2: number) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  if (mode === "brownian") {
    if (showMol) {
      ctx.fillStyle = C.mute;
      ctx.globalAlpha = 0.55;
      for (const m of mols) ctx.fillRect(m.x - 1, m.y - 1, 2, 2);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    trail.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.stroke();
    ctx.fillStyle = "#d9a441";
    ctx.beginPath();
    ctx.arc(big.x, big.y, big.r, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
    txt(showMol ? "灰点是液体分子（实际看不见）；黄球是悬浮的小颗粒" : "显微镜下只能看到小颗粒的无规则运动", 12, 16, C.ink, "left", "600 12px " + FF);
    return;
  }
  if (mode === "gas") {
    const bx = 16,
      by = 30,
      bh = H * 0.56,
      bwMax = W - 32;
    const bw = bwMax * vol;
    drawBox(ctx, C, bx, by, bwMax, bh);
    ctx.fillStyle = C.panel;
    ctx.fillRect(bx + bw, by + 2, 10, bh - 4);
    ctx.fillStyle = C.ink;
    ctx.fillRect(bx + bw + 10, by + bh / 2 - 3, bwMax - bw, 6);
    ctx.fillStyle = T > 450 ? C.red : T < 200 ? C.blue : C.ink;
    for (const m of mols) {
      ctx.beginPath();
      ctx.arc(bx + m.x, by + m.y, 2.6, 0, 7);
      ctx.fill();
    }
    txt("活塞", bx + bw + 14, by - 10, C.mute, "left", "12px " + FF);
    // speed distribution
    const box = { x: 50, y: by + bh + 40, w: W - 74, h: H - by - bh - 66 };
    const vmax = vScale(600) * 2.6;
    const g = graph(ctx, C, box, [0, vmax], [0, 1], { xl: "速率 v →", yl: "分子数占比", xs: 1e9, ys: 2, title: "分子速率分布（直方图）与理论曲线" });
    const bins = 24,
      cnt = new Array(bins).fill(0);
    for (const m of mols) {
      const v = Math.hypot(m.vx, m.vy);
      const i = Math.min(bins - 1, Math.floor((v / vmax) * bins));
      cnt[i]++;
    }
    const s2 = (vScale(T) / Math.SQRT2) ** 2;
    const pdf = (v: number) => (v / s2) * Math.exp((-v * v) / (2 * s2));
    const peak = pdf(Math.sqrt(s2));
    const scale = 1 / (peak * 1.25);
    const bwid = vmax / bins;
    ctx.fillStyle = C.blue;
    ctx.globalAlpha = 0.45;
    cnt.forEach((cN, i) => {
      const hgt = Math.min(1, (cN / mols.length / bwid) * scale);
      ctx.fillRect(g.X(i * bwid) + 1, g.Y(hgt), g.X(bwid) - g.X(0) - 2, g.Y(0) - g.Y(hgt));
    });
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    curve(ctx, box, g.X, g.Y, (v) => pdf(v) * scale, 0, vmax, 200);
    txt(`p ≈ ${pMeas.toFixed(0)} kPa`, bx + 8, by + 16, C.ink, "left", "700 13px " + FF);
    return;
  }
  // process: p–V diagram
  const r = processPath(proc, x2);
  const box = { x: 64, y: 30, w: W * 0.58 - 64, h: H - 70 };
  const g = graph(ctx, C, box, [0, 5], [0, 4], { xl: "V / L", yl: "p / 10⁵ Pa", xs: 1, ys: 1, title: "p–V 图（A → B）" });
  const Vlo = Math.min(V0, r.V2) * 1e3,
    Vhi = Math.max(V0, r.V2) * 1e3;
  ctx.fillStyle = C.blue;
  ctx.globalAlpha = 0.15;
  if (proc !== "isochor") {
    ctx.beginPath();
    ctx.moveTo(g.X(Vlo), g.Y(0));
    for (let i = 0; i <= 60; i++) {
      const v = Vlo + ((Vhi - Vlo) * i) / 60;
      ctx.lineTo(g.X(v), g.Y(r.pOf(v * 1e-3) / 1e5));
    }
    ctx.lineTo(g.X(Vhi), g.Y(0));
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // isotherms for reference
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  for (const Tk of [200, 300, 450, 600]) curve(ctx, box, g.X, g.Y, (v) => (((P0 * V0) / T0) * Tk) / (v * 1e-3) / 1e5, 0.3, 5, 120);
  ctx.setLineDash([]);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.6;
  if (proc === "isochor") seg(g.X(2), g.Y(1), g.X(2), g.Y(r.p2 / 1e5));
  else curve(ctx, box, g.X, g.Y, (v) => r.pOf(v * 1e-3) / 1e5, Vlo, Vhi, 120);
  for (const [v, p, lab] of [
    [2, 1, "A"],
    [r.V2 * 1e3, r.p2 / 1e5, "B"],
  ] as const) {
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.arc(g.X(v), g.Y(p), 5, 0, 7);
    ctx.fill();
    txt(lab, g.X(v) + 8, g.Y(p) - 10, C.red, "left", "700 13px " + FF);
  }
  // energy bars: Q, W (on the gas), ΔU — ΔU = Q + W
  const bx0 = W * 0.62,
    bw = (W - bx0 - 20) / 3,
    base = H * 0.55,
    sc = (H * 0.32) / 600;
  ctx.strokeStyle = C.mute;
  seg(bx0, base, W - 16, base);
  const items: [string, number, string][] = [
    ["Q 吸热", r.Q, C.red],
    ["W 外界做功", -r.Wby, C.blue],
    ["ΔU", r.dU, C.ink],
  ];
  items.forEach(([lab, v, col], i) => {
    const x = bx0 + i * bw + bw * 0.2,
      h = Math.max(-H * 0.4, Math.min(H * 0.4, v * sc));
    ctx.fillStyle = col;
    ctx.fillRect(x, h >= 0 ? base - h : base, bw * 0.6, Math.abs(h));
    txt(`${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(0)} J`, x + bw * 0.3, h >= 0 ? base - h - 10 : base - h + 12, col, "center", "600 12px " + FF);
    txt(lab, x + bw * 0.3, H - 18, C.ink, "center", "600 12px " + FF);
  });
  txt("ΔU = Q + W", bx0, 22, C.ink, "left", "700 14px " + FF);
  txt(`T: 300 K → ${r.T2.toFixed(0)} K`, bx0, 44, C.mute, "left", "12px " + FF);
}

export type GasHandle = { go: (o: { mode?: GMode; T?: number; vol?: number; size?: number; proc?: Proc; x2?: number }) => void };

export function GasSim({ ref, modes = ["brownian", "gas", "process"] }: { ref?: React.Ref<GasHandle>; modes?: GMode[] }) {
  const [mode, setMode] = React.useState<GMode>(modes[0]);
  const [T, setT] = React.useState(300);
  const [vol, setVol] = React.useState(1);
  const [psize, setPsize] = React.useState(14);
  const [showMol, setShowMol] = React.useState(true);
  const [proc, setProc] = React.useState<Proc>("iso");
  const [x2, setX2] = React.useState(4);
  const [frame, setFrame] = React.useState(0);
  const [pMeas, setPMeas] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const sim = React.useRef({ mols: [] as P[], big: { x: 300, y: 180, vx: 0, vy: 0, r: 14 }, trail: [] as [number, number][], imp: 0, tAcc: 0, pAvg: 0, W: 600, H: 400, T: 300, vol: 1 });
  React.useEffect(() => {
    sim.current.T = T;
    sim.current.vol = vol;
    sim.current.big.r = psize;
  }, [T, vol, psize]);
  React.useEffect(() => {
    if (mode === "process") return;
    const S = sim.current;
    const W = S.W,
      H = S.H;
    if (mode === "brownian") {
      S.mols = seed(320, W, H, S.T);
      S.big = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: S.big.r };
      S.trail = [];
    } else S.mols = seed(N_GAS, W - 32, H * 0.56, S.T);
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      const target = vScale(S.T);
      if (mode === "brownian") {
        const w = S.W,
          h = S.H,
          B = S.big,
          M = 0.05 * B.r * B.r;
        for (const m of S.mols) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x < 0 || m.x > w) {
            m.vx = -m.vx;
            m.x = Math.max(0, Math.min(w, m.x));
          }
          if (m.y < 0 || m.y > h) {
            m.vy = -m.vy;
            m.y = Math.max(0, Math.min(h, m.y));
          }
          const dx = m.x - B.x,
            dy = m.y - B.y,
            d = Math.hypot(dx, dy);
          if (d < B.r) {
            const nx = dx / d,
              ny = dy / d;
            const rel = (m.vx - B.vx) * nx + (m.vy - B.vy) * ny;
            if (rel < 0) {
              const j = (2 * rel) / (1 + 1 / M);
              m.vx -= j * nx;
              m.vy -= j * ny;
              B.vx += (j * nx) / M;
              B.vy += (j * ny) / M;
            }
          }
        }
        // keep the liquid at the set temperature
        let s2 = 0;
        for (const m of S.mols) s2 += m.vx * m.vx + m.vy * m.vy;
        const f = Math.sqrt((target * target) / (s2 / S.mols.length + 1e-9));
        for (const m of S.mols) {
          m.vx *= f;
          m.vy *= f;
        }
        B.x += B.vx * dt;
        B.y += B.vy * dt;
        B.vx *= 0.94;
        B.vy *= 0.94;
        if (B.x < B.r || B.x > w - B.r) {
          B.vx = -B.vx;
          B.x = Math.max(B.r, Math.min(w - B.r, B.x));
        }
        if (B.y < B.r || B.y > h - B.r) {
          B.vy = -B.vy;
          B.y = Math.max(B.r, Math.min(h - B.r, B.y));
        }
        S.trail.push([B.x, B.y]);
        if (S.trail.length > 600) S.trail.shift();
      } else {
        const bwMax = S.W - 32,
          bw = bwMax * S.vol,
          bh = S.H * 0.56;
        let imp = 0;
        let s2 = 0;
        for (const m of S.mols) s2 += m.vx * m.vx + m.vy * m.vy;
        const f = Math.sqrt((target * target) / (s2 / S.mols.length + 1e-9));
        for (const m of S.mols) {
          m.vx *= f;
          m.vy *= f;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x < 0) {
            m.vx = Math.abs(m.vx);
            imp += 2 * Math.abs(m.vx);
            m.x = 0;
          }
          if (m.x > bw) {
            imp += 2 * Math.abs(m.vx);
            m.vx = -Math.abs(m.vx);
            m.x = bw;
          }
          if (m.y < 0) {
            m.vy = Math.abs(m.vy);
            imp += 2 * Math.abs(m.vy);
            m.y = 0;
          }
          if (m.y > bh) {
            imp += 2 * Math.abs(m.vy);
            m.vy = -Math.abs(m.vy);
            m.y = bh;
          }
        }
        // pressure ∝ impulse per unit time per unit wall length; scaled so that V = 1, T = 300 K gives 100 kPa
        const perim = 2 * (bw + bh);
        const p = imp / dt / perim;
        S.pAvg = S.pAvg * 0.97 + p * 0.03;
        const ref = (N_GAS * vScale(300) ** 2) / (2 * bwMax * bh);
        S.tAcc += dt;
        if (S.tAcc > 0.25) {
          S.tAcc = 0;
          setPMeas((100 * S.pAvg) / ref);
        }
      }
      setFrame((x) => x + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  const { wrapRef, canvasRef, size } = useCanvas(
    (ctx, W, H, C) => draw(ctx, W, H, C, mode, sim.current.mols, sim.current.big, sim.current.trail, showMol, vol, T, pMeas, proc, x2),
    [mode, frame, showMol, vol, T, pMeas, proc, x2],
  );
  React.useEffect(() => {
    sim.current.W = size.w || 600;
    sim.current.H = size.h || 400;
  }, [size]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.T !== undefined) setT(o.T);
      if (o.vol !== undefined) setVol(o.vol);
      if (o.size !== undefined) setPsize(o.size);
      if (o.proc) setProc(o.proc);
      if (o.x2 !== undefined) setX2(o.x2);
      bringIntoView(rootRef.current);
    },
  }));
  const r = processPath(proc, x2);
  const pIdeal = (100 * (T / 300)) / vol;
  const labels: Record<GMode, string> = { brownian: "布朗运动", gas: "气体分子与压强", process: "热力学第一定律" };
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(340px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label="分子运动与气体状态的模拟" className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        {modes.length > 1 && <Seg label="演示" value={mode} onChange={setMode} options={modes.map((m) => ({ value: m, label: labels[m] }))} />}
        {mode !== "process" && <LabeledSlider label="温度 T" ariaLabel="T" value={T} display={`${T} K`} min={100} max={600} step={10} onChange={setT} />}
        {mode === "brownian" && (
          <>
            <Seg label="颗粒大小" value={psize} onChange={setPsize} options={[{ value: 8, label: "小" }, { value: 14, label: "中" }, { value: 24, label: "大" }]} />
            <Seg label="显示液体分子" value={showMol ? "y" : "n"} onChange={(v) => setShowMol(v === "y")} options={[{ value: "y", label: "显示" }, { value: "n", label: "隐藏（显微镜视角）" }]} />
          </>
        )}
        {mode === "gas" && (
          <>
            <LabeledSlider label="体积（推活塞）" ariaLabel="V" value={vol} display={`${(vol * 3).toFixed(2)} L`} min={0.3} max={1} step={0.05} onChange={setVol} />
            <Readout
              cols={2}
              cells={[
                { label: "压强（分子撞击算出）", value: `${pMeas.toFixed(0)} kPa`, tone: "red" },
                { label: "理想气体 p = p₀·(T/T₀)·(V₀/V)", value: `${pIdeal.toFixed(0)} kPa`, tone: "blue" },
                { label: "pV/T", value: `${((pMeas * vol * 3) / T).toFixed(2)}` },
              ]}
            />
          </>
        )}
        {mode === "process" && (
          <>
            <Seg
              label="过程"
              value={proc}
              onChange={(p) => {
                setProc(p);
                setX2(p === "isochor" ? 450 : 4);
              }}
              options={[
                { value: "iso", label: "等温" },
                { value: "isobar", label: "等压" },
                { value: "isochor", label: "等容" },
                { value: "adiab", label: "绝热" },
              ]}
            />
            {proc === "isochor" ? (
              <LabeledSlider label="末态温度" ariaLabel="T2" value={x2} display={`${x2} K`} min={150} max={600} step={10} onChange={setX2} />
            ) : (
              <LabeledSlider label="末态体积" ariaLabel="V2" value={x2} display={`${x2.toFixed(1)} L`} min={1} max={5} step={0.1} onChange={setX2} />
            )}
            <Readout
              cols={2}
              cells={[
                { label: "吸收的热量 Q", value: `${r.Q.toFixed(0)} J`, tone: "red" },
                { label: "外界对气体做功 W", value: `${(-r.Wby).toFixed(0)} J`, tone: "blue" },
                { label: "内能变化 ΔU", value: `${r.dU.toFixed(0)} J` },
                { label: "末态压强", value: `${(r.p2 / 1e5).toFixed(2)}×10⁵ Pa` },
              ]}
            />
            <p className="text-[13px] text-muted-foreground">单原子理想气体，初态 A：1.0×10⁵ Pa、2.0 L、300 K。蓝色面积 = 气体做功的大小。</p>
          </>
        )}
      </div>
    </div>
  );
}
