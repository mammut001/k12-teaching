"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { fmt, fplot, frame, mark, plane, poly } from "../_kit";

export type Rel = ">" | "<" | "≥" | "≤";
type Run = { lo: number; hi: number; lc: boolean; hc: boolean };

export function roots(a: number, b: number, c: number) {
  const D = b * b - 4 * a * c;
  if (D < -1e-12) return { D, r: [] as number[] };
  if (Math.abs(D) <= 1e-12) return { D: 0, r: [-b / (2 * a)] };
  const s = Math.sqrt(D);
  const r = [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((x, y) => x - y);
  return { D, r };
}

/** The solution set of ax² + bx + c (rel) 0 as merged runs. */
export function solve(a: number, b: number, c: number, rel: Rel): Run[] {
  const { r } = roots(a, b, c);
  const f = (x: number) => a * x * x + b * x + c;
  const ok = (v: number) => (rel === ">" ? v > 0 : rel === "<" ? v < 0 : rel === "≥" ? v >= 0 : v <= 0);
  const strict = rel === ">" || rel === "<";
  const cuts = [-Infinity, ...r, Infinity];
  // pieces alternate: region, root, region, root, region
  type P = { lo: number; hi: number; root: boolean; inc: boolean };
  const ps: P[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const lo = cuts[i],
      hi = cuts[i + 1];
    const mid = Number.isFinite(lo) && Number.isFinite(hi) ? (lo + hi) / 2 : Number.isFinite(lo) ? lo + 1 : Number.isFinite(hi) ? hi - 1 : 0;
    ps.push({ lo, hi, root: false, inc: ok(f(mid)) });
    if (i < r.length) ps.push({ lo: r[i], hi: r[i], root: true, inc: !strict });
  }
  const runs: Run[] = [];
  let cur: Run | null = null;
  for (const p of ps) {
    if (!p.inc) {
      if (cur) runs.push(cur);
      cur = null;
      continue;
    }
    if (!cur) cur = { lo: p.lo, hi: p.hi, lc: p.root, hc: p.root };
    else {
      cur.hi = p.hi;
      cur.hc = p.root;
    }
  }
  if (cur) runs.push(cur);
  return runs;
}

export function setText(runs: Run[]) {
  if (!runs.length) return "∅";
  if (runs.length === 1 && runs[0].lo === -Infinity && runs[0].hi === Infinity) return "R";
  if (runs.length === 2 && runs[0].lo === -Infinity && runs[1].hi === Infinity && runs[0].hi === runs[1].lo) return `{x | x ≠ ${fmt(runs[0].hi)}}`;
  return runs
    .map((u) => {
      if (u.lo === u.hi) return `{${fmt(u.lo)}}`;
      const l = u.lo === -Infinity ? "(−∞" : `${u.lc ? "[" : "("}${fmt(u.lo)}`;
      const h = u.hi === Infinity ? "+∞)" : `${fmt(u.hi)}${u.hc ? "]" : ")"}`;
      return `${l}, ${h}`;
    })
    .join(" ∪ ");
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, a: number, b: number, c: number, rel: Rel) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt, seg } = makePen(ctx, C);
  const F = frame(W, H, { x0: -6, x1: 6, y0: -8, y1: 8 }, [14, 14, 14, 14]);
  plane(ctx, C, F, { xstep: 1, ystep: 1 });
  const f = (x: number) => a * x * x + b * x + c;
  // solution set on the x-axis
  const y0 = F.Y(0);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 6;
  ctx.lineCap = "butt";
  ctx.globalAlpha = 0.75;
  const runs = solve(a, b, c, rel);
  for (const u of runs) {
    const lo = Math.max(F.v.x0, u.lo),
      hi = Math.min(F.v.x1, u.hi);
    if (hi > lo) seg(F.X(lo), y0, F.X(hi), y0);
  }
  ctx.globalAlpha = 1;
  fplot(ctx, F, f, C.blue, 2.6);
  const { r } = roots(a, b, c);
  const strict = rel === ">" || rel === "<";
  for (const x of r) mark(ctx, C, F.X(x), y0, C.red, fmt(x), { hollow: strict, dy: 18, dx: 0, al: "center" });
  for (const u of runs) if (u.lo === u.hi) mark(ctx, C, F.X(u.lo), y0, C.red);
  const vx = -b / (2 * a),
    vy = f(vx);
  if (vy > F.v.y0 && vy < F.v.y1) mark(ctx, C, F.X(vx), F.Y(vy), C.ink, `顶点 (${fmt(vx)}, ${fmt(vy)})`, { r: 4, dy: a > 0 ? 16 : -14 });
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(F.X(vx), F.T, F.X(vx), F.T + F.H);
  ctx.setLineDash([]);
  txt(`y = ${poly([a, "x²"], [b, "x"], [c, ""])}`, F.L + 8, F.T + 14, C.blue, "left", "600 14px " + FF);
}

export type ErciHandle = { set: (a: number, b: number, c: number, rel: Rel) => void };

export function ErciSim({ ref }: { ref?: React.Ref<ErciHandle> }) {
  const [a, setA] = React.useState(1);
  const [b, setB] = React.useState(-2);
  const [c, setC] = React.useState(-3);
  const [rel, setRel] = React.useState<Rel>("<");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, a, b, c, rel), [a, b, c, rel]);
  React.useImperativeHandle(ref, () => ({
    set(x, y, z, r) {
      setA(x);
      setB(y);
      setC(z);
      setRel(r);
      bringIntoView(rootRef.current);
    },
  }));
  const { D, r } = roots(a, b, c);
  const runs = solve(a, b, c, rel);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,34vw,420px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="二次函数图像与不等式解集" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">x 轴上的红色粗线是不等式的解集；空心点不含端点，实心点含端点。</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label={<>二次项系数 <i>a</i></>} ariaLabel="a" display={fmt(a)} min={-3} max={3} step={0.5} value={a} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} />
        <LabeledSlider label={<>一次项系数 <i>b</i></>} ariaLabel="b" display={fmt(b)} min={-6} max={6} step={0.5} value={b} onChange={setB} />
        <LabeledSlider label={<>常数项 <i>c</i></>} ariaLabel="c" display={fmt(c)} min={-6} max={6} step={0.5} value={c} onChange={setC} />
        <Seg label={<>解不等式 <i>ax</i>² + <i>bx</i> + <i>c</i> ___ 0</>} value={rel} onChange={setRel} options={([">", "<", "≥", "≤"] as Rel[]).map((x) => ({ value: x, label: x }))} />
        <Readout
          cells={[
            { label: "判别式 Δ", value: fmt(D), tone: D > 0 ? "red" : undefined },
            { label: "根的个数", value: D > 0 ? "2" : D === 0 ? "1（重根）" : "0" },
            { label: "根", value: r.length ? r.map((x) => fmt(x)).join("，") : "无实根" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          解集：<b className="text-carmine">{setText(runs)}</b>
        </div>
      </div>
    </div>
  );
}
