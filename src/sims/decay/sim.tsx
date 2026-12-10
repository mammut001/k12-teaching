"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

type DMode = "decay" | "rays";
type Ray = "a" | "b" | "g";
type Abs = "none" | "paper" | "al" | "pb";
const GRID = 20;
const N0 = GRID * GRID;
const RANGE: Record<Ray, Record<Abs, boolean>> = {
  a: { none: true, paper: false, al: false, pb: false },
  b: { none: true, paper: true, al: false, pb: false },
  g: { none: true, paper: true, al: true, pb: false },
};
type Pt = { x: number; y: number; vx: number; vy: number; k: Ray };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, mode: DMode, alive: Uint8Array, t: number, half: number, hist: [number, number][], ray: Ray, abs: Abs, field: boolean, pts: Pt[]) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  if (mode === "decay") {
    const side = Math.min(H - 60, W * 0.38),
      cell = side / GRID,
      x0 = 16,
      y0 = 40;
    for (let i = 0; i < N0; i++) {
      const cx = x0 + (i % GRID) * cell + cell / 2,
        cy = y0 + Math.floor(i / GRID) * cell + cell / 2;
      ctx.fillStyle = alive[i] ? C.red : C.line;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.36, 0, 7);
      ctx.fill();
    }
    txt("红：未衰变的原子核；灰：已衰变", x0, 18, C.ink, "left", "600 12px " + FF);
    const box = { x: x0 + side + 60, y: 34, w: W - x0 - side - 84, h: H - 74 };
    const tMax = half * 5;
    const g = graph(ctx, C, box, [0, tMax], [0, N0], { xl: "t / s", yl: "N", xs: half, ys: 100, title: "剩余原子核数–时间" });
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1.5;
    curve(ctx, box, g.X, g.Y, (tt) => N0 * Math.pow(0.5, tt / half), 0, tMax, 200);
    ctx.setLineDash([]);
    for (let k = 1; k <= 4; k++) {
      ctx.strokeStyle = C.grid;
      seg(g.X(k * half), g.Y(0), g.X(k * half), g.Y(N0 / 2 ** k));
      txt(`${N0 / 2 ** k}`, g.X(k * half) + 4, g.Y(N0 / 2 ** k) - 8, C.mute, "left", "11px " + FF);
    }
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    hist.forEach(([tt, n], i) => (i ? ctx.lineTo(g.X(Math.min(tMax, tt)), g.Y(n)) : ctx.moveTo(g.X(tt), g.Y(n))));
    ctx.stroke();
    return;
  }
  // rays
  const sx = 40,
    cy = H / 2;
  ctx.fillStyle = C.ink;
  ctx.fillRect(sx - 20, cy - 16, 24, 32);
  txt("放射源", sx - 8, cy + 30, C.ink, "center", "12px " + FF);
  const ax = W * 0.55;
  if (abs !== "none") {
    const wpx = abs === "paper" ? 3 : abs === "al" ? 10 : 26;
    ctx.fillStyle = abs === "paper" ? "#e8e2d0" : abs === "al" ? "#b8bec6" : "#5b6170";
    ctx.fillRect(ax, cy - 110, wpx, 220);
    txt(abs === "paper" ? "纸" : abs === "al" ? "铝板 几毫米" : "铅板 几厘米", ax + wpx / 2, cy - 122, C.ink, "center", "600 12px " + FF);
  }
  if (field) {
    ctx.fillStyle = C.blue;
    ctx.globalAlpha = 0.08;
    ctx.fillRect(sx + 20, cy - 120, ax - sx - 40, 240);
    ctx.globalAlpha = 1;
    for (let x = sx + 40; x < ax - 20; x += 36)
      for (let y = cy - 100; y <= cy + 100; y += 36) txt("×", x, y, C.blue, "center", "12px " + FF);
    txt("磁场垂直纸面向里", sx + 24, cy - 132, C.blue, "left", "12px " + FF);
  }
  const col: Record<Ray, string> = { a: C.red, b: C.blue, g: "#2a9d55" };
  for (const p of pts) {
    ctx.fillStyle = col[p.k];
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.k === "a" ? 3.5 : 2.2, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = C.ink;
  ctx.fillRect(W - 30, cy - 40, 12, 80);
  txt("计数器", W - 24, cy + 54, C.ink, "center", "12px " + FF);
}

export type DecayHandle = { go: (o: { mode?: DMode; half?: number; ray?: Ray; abs?: Abs; field?: boolean }) => void };

export function DecaySim({ ref }: { ref?: React.Ref<DecayHandle> }) {
  const [mode, setMode] = React.useState<DMode>("decay");
  const [half, setHalf] = React.useState(4);
  const [run, setRun] = React.useState(true);
  const [t, setT] = React.useState(0);
  const [alive, setAlive] = React.useState(() => new Uint8Array(N0).fill(1));
  const [hist, setHist] = React.useState<[number, number][]>([[0, N0]]);
  const [ray, setRay] = React.useState<Ray>("a");
  const [abs, setAbs] = React.useState<Abs>("none");
  const [field, setField] = React.useState(false);
  const [rate, setRate] = React.useState(0);
  const [frame, setFrame] = React.useState(0);
  const pts = React.useRef<Pt[]>([]);
  const live = React.useRef({ t: 0, alive, hist, half, ray, abs, field, W: 600, H: 400 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    Object.assign(live.current, { half, ray, abs, field });
  }, [half, ray, abs, field]);
  React.useEffect(() => {
    if (mode !== "decay" || !run) return;
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const L = live.current;
      const pdec = 1 - Math.pow(0.5, dt / L.half);
      const a = new Uint8Array(L.alive);
      let n = 0;
      for (let i = 0; i < N0; i++) {
        if (a[i] && Math.random() < pdec) a[i] = 0;
        n += a[i];
      }
      L.alive = a;
      L.t += dt;
      if (L.t - L.hist[L.hist.length - 1][0] > 0.1) L.hist = [...L.hist, [L.t, n]];
      setAlive(a);
      setT(L.t);
      setHist(L.hist);
      if (n === 0 || L.t > L.half * 5) return setRun(false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, run]);
  React.useEffect(() => {
    if (mode !== "rays") return;
    let raf = 0,
      last = performance.now(),
      acc = 0,
      hits = 0,
      win = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const L = live.current;
      const cy = L.H / 2,
        ax = L.W * 0.55,
        wpx = L.abs === "paper" ? 3 : L.abs === "al" ? 10 : L.abs === "pb" ? 26 : 0;
      acc += dt * 25;
      while (acc > 1) {
        acc -= 1;
        const sp = L.ray === "a" ? 140 : L.ray === "b" ? 300 : 420;
        pts.current.push({ x: 44, y: cy + (Math.random() - 0.5) * 16, vx: sp, vy: (Math.random() - 0.5) * 20, k: L.ray });
      }
      const next: Pt[] = [];
      for (const p of pts.current) {
        if (L.field && p.x < ax - 20 && p.x > 60 && p.k !== "g") {
          // force ⟂ velocity; α (positive) curves up, β (negative, light) curves down strongly
          const w = p.k === "a" ? -0.6 : 3.2;
          const vx = p.vx,
            vy = p.vy;
          p.vx = vx - w * vy * dt;
          p.vy = vy + w * vx * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (wpx && p.x >= ax && p.x <= ax + wpx && !RANGE[p.k][L.abs]) continue;
        if (p.x >= L.W - 30) {
          if (Math.abs(p.y - cy) < 40) hits++;
          continue;
        }
        if (p.y < 0 || p.y > L.H || p.x < 0) continue;
        next.push(p);
      }
      pts.current = next;
      win += dt;
      if (win > 1) {
        setRate(Math.round(hits / win));
        hits = 0;
        win = 0;
      }
      setFrame((f) => f + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);
  const { wrapRef, canvasRef, size } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, mode, alive, t, half, hist, ray, abs, field, pts.current), [mode, alive, t, half, hist, ray, abs, field, frame]);
  React.useEffect(() => {
    live.current.W = size.w || 600;
    live.current.H = size.h || 400;
  }, [size]);
  const reset = () => {
    const a = new Uint8Array(N0).fill(1);
    Object.assign(live.current, { t: 0, alive: a, hist: [[0, N0]] });
    setAlive(a);
    setT(0);
    setHist([[0, N0]]);
    setRun(true);
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.mode) setMode(o.mode);
      if (o.half !== undefined) {
        setHalf(o.half);
        live.current.half = o.half;
      }
      if (o.ray) setRay(o.ray);
      if (o.abs) setAbs(o.abs);
      if (o.field !== undefined) setField(o.field);
      if ((o.mode ?? mode) === "decay") reset();
      bringIntoView(rootRef.current);
    },
  }));
  const n = alive.reduce((s, x) => s + x, 0);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(340px,40vw,440px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label={mode === "decay" ? "放射性原子核随机衰变，剩余数随时间变化" : "α、β、γ 射线的穿透本领和在磁场中的偏转"} className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="演示" value={mode} onChange={setMode} options={[{ value: "decay", label: "半衰期" }, { value: "rays", label: "三种射线" }]} />
        {mode === "decay" ? (
          <>
            <Button variant="fire" size="lg" onClick={reset}>
              重新开始（400 个原子核）
            </Button>
            <LabeledSlider label="半衰期" ariaLabel="half" value={half} display={`${half} s`} min={1} max={8} step={0.5} onChange={(h) => { setHalf(h); live.current.half = h; reset(); }} />
            <Readout
              cols={2}
              cells={[
                { label: "时间 t", value: `${t.toFixed(1)} s` },
                { label: "剩余原子核", value: `${n}`, tone: "red" },
                { label: "经过几个半衰期", value: (t / half).toFixed(2) },
                { label: "理论剩余 N₀(½)^(t/T)", value: (N0 * Math.pow(0.5, t / half)).toFixed(0), tone: "blue" },
              ]}
            />
            <p className="text-[13px] text-muted-foreground">每个核什么时候衰变完全随机；半衰期是对大量原子核的统计规律。重做几次，曲线每次都略有不同。</p>
          </>
        ) : (
          <>
            <Seg label="射线" value={ray} onChange={setRay} options={[{ value: "a", label: "α（氦核）" }, { value: "b", label: "β（电子）" }, { value: "g", label: "γ（光子）" }]} />
            <Seg label="挡板" value={abs} onChange={setAbs} options={[{ value: "none", label: "无" }, { value: "paper", label: "一张纸" }, { value: "al", label: "铝板" }, { value: "pb", label: "铅板" }]} />
            <Seg label="磁场" value={field ? "y" : "n"} onChange={(v) => setField(v === "y")} options={[{ value: "n", label: "无" }, { value: "y", label: "加磁场" }]} />
            <Readout cols={2} cells={[{ label: "计数率", value: `${rate} /s`, tone: "red" }]} />
          </>
        )}
      </div>
    </div>
  );
}
