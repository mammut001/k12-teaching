"use client";

import * as React from "react";

import { sci } from "@/lib/utils";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

export const QE = 1.6e-19;
const MAT = {
  metal: { en: "metal (copper)", n: 8.5e28, dots: 260 },
  semi: { en: "semiconductor (example)", n: 1.0e25, dots: 40 },
} as const;
type Mat = keyof typeof MAT;
const A_WIDE = 1.0e-6; // m²

/** Wire profile: wide – narrow – wide. Returns half-height (px) at fraction u along the wire. */
const profile = (u: number, ratio: number, h: number) => (u > 0.36 && u < 0.64 ? h / ratio : h);

type Dot = { u: number; y: number; vy: number };
function seed(n: number): Dot[] {
  return Array.from({ length: n }, () => ({ u: Math.random(), y: Math.random() * 2 - 1, vy: Math.random() * 2 - 1 }));
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, dots: Dot[], ratio: number, I: number) {
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const x0 = 30,
    x1 = W - 30,
    cy = H / 2 + 10,
    h = Math.min(70, H * 0.3);
  const X = (u: number) => x0 + u * (x1 - x0);
  // wire outline
  ctx.fillStyle = C.panel;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(X(0), cy - h);
  ctx.lineTo(X(0.36), cy - h);
  ctx.lineTo(X(0.36), cy - h / ratio);
  ctx.lineTo(X(0.64), cy - h / ratio);
  ctx.lineTo(X(0.64), cy - h);
  ctx.lineTo(X(1), cy - h);
  ctx.lineTo(X(1), cy + h);
  ctx.lineTo(X(0.64), cy + h);
  ctx.lineTo(X(0.64), cy + h / ratio);
  ctx.lineTo(X(0.36), cy + h / ratio);
  ctx.lineTo(X(0.36), cy + h);
  ctx.lineTo(X(0), cy + h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // fixed ions (lattice) – faint
  ctx.fillStyle = C.line;
  for (let u = 0.02; u < 1; u += 0.04)
    for (let k = -2; k <= 2; k++) {
      const hh = profile(u, ratio, h);
      const y = cy + (k / 2.5) * hh;
      if (Math.abs(y - cy) < hh - 4) {
        ctx.beginPath();
        ctx.arc(X(u), y, 3, 0, 7);
        ctx.fill();
      }
    }
  // charge carriers
  ctx.fillStyle = C.blue;
  for (const d of dots) {
    const hh = profile(d.u, ratio, h) - 4;
    ctx.beginPath();
    ctx.arc(X(d.u), cy + d.y * hh, 2.6, 0, 7);
    ctx.fill();
  }
  arrow(X(0.08), cy - h - 26, X(0.3), cy - h - 26, C.red, 2.5);
  txt(`I = ${I.toFixed(1)} A (conventional current)`, X(0.32), cy - h - 26, C.red, "left", "600 13px " + FF);
  arrow(X(0.92), cy + h + 24, X(0.7), cy + h + 24, C.blue, 2.5);
  txt("electrons drift this way", X(0.68), cy + h + 24, C.blue, "right", "600 13px " + FF);
  txt(`A = ${(A_WIDE * 1e6).toFixed(1)} mm²`, X(0.18), cy, C.ink, "center", "600 12px " + FF);
  txt(`A/${ratio.toFixed(1)}`, X(0.5), cy - h / ratio - 12, C.ink, "center", "600 12px " + FF);
}

export type DriftHandle = { go: (o: { I?: number; ratio?: number; mat?: Mat }) => void };

export function DriftSim({ ref }: { ref?: React.Ref<DriftHandle> }) {
  const [I, setI] = React.useState(2);
  const [ratio, setRatio] = React.useState(2);
  const [mat, setMat] = React.useState<Mat>("metal");
  const [frame, setFrame] = React.useState(0);
  const dots = React.useRef<Dot[]>([]);
  const cfg = React.useRef({ I, ratio, mat });
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    cfg.current = { I, ratio, mat };
  }, [I, ratio, mat]);
  React.useEffect(() => {
    dots.current = seed(MAT[mat].dots);
  }, [mat]);

  React.useEffect(() => {
    let raf = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { I, ratio, mat } = cfg.current;
      const vWide = I / (MAT[mat].n * A_WIDE * QE); // m/s
      // display speed: copper at 1 A ≈ 0.03 wire-lengths per second; semiconductors are much faster
      const base = mat === "metal" ? vWide * 400 : Math.min(0.45, vWide * 0.15);
      for (const d of dots.current) {
        const narrow = d.u > 0.36 && d.u < 0.64;
        d.u -= base * (narrow ? ratio : 1) * dt + (Math.random() - 0.5) * 0.004;
        d.y += d.vy * dt * 1.6;
        if (Math.abs(d.y) > 1) {
          d.vy = -d.vy;
          d.y = Math.sign(d.y);
        }
        if (Math.random() < 0.03) d.vy = Math.random() * 2 - 1;
        if (d.u < 0) d.u += 1;
        if (d.u > 1) d.u -= 1;
      }
      setFrame((f) => f + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, dots.current, ratio, I), [frame, ratio, I]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.I !== undefined) setI(o.I);
      if (o.ratio !== undefined) setRatio(o.ratio);
      if (o.mat) setMat(o.mat);
      bringIntoView(rootRef.current);
    },
  }));
  const n = MAT[mat].n;
  const v = I / (n * A_WIDE * QE);
  const fv = (x: number) => (x < 1e-3 ? `${(x * 1000).toFixed(3)} mm s⁻¹` : `${x.toFixed(x < 1 ? 3 : 1)} m s⁻¹`);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(260px,30vw,340px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="Charge carriers drifting through a wire that narrows in the middle" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">蓝点是自由电子：它们本来就在乱跑（热运动），加上电压后整体缓慢漂移。灰点是不动的金属离子。动画速度已放大。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="Material" value={mat} onChange={setMat} options={(Object.keys(MAT) as Mat[]).map((k) => ({ value: k, label: MAT[k].en }))} />
        <LabeledSlider label="current I" ariaLabel="I" value={I} display={`${I.toFixed(1)} A`} min={0.5} max={5} step={0.1} onChange={setI} />
        <LabeledSlider label="narrowing: A_wide / A_narrow" ariaLabel="ratio" value={ratio} display={`×${ratio.toFixed(1)}`} min={1} max={4} step={0.5} onChange={setRatio} />
        <Readout
          cols={2}
          cells={[
            { label: "n", value: `${sci(n, 1)} m⁻³` },
            { label: "wide part A", value: "1.0 mm²" },
            { label: "v (wide)", value: fv(v), tone: "blue" },
            { label: "v (narrow)", value: fv(v * ratio), tone: "red" },
          ]}
        />
      </div>
    </div>
  );
}
