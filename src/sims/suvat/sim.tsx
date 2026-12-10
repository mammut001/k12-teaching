"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { cn, minus } from "@/lib/utils";

export type SuvatHandle = { go: (o: { u?: number; a?: number; t?: number; missing?: Var }) => void };
type Var = "s" | "u" | "v" | "a" | "t";

const EQS: { eq: React.ReactNode; lacks: Var }[] = [
  { eq: <>v = u + at</>, lacks: "s" },
  { eq: <>s = ut + ½at²</>, lacks: "v" },
  { eq: <>s = vt − ½at²</>, lacks: "u" },
  { eq: <>v² = u² + 2as</>, lacks: "t" },
  { eq: <>s = ½(u + v)t</>, lacks: "a" },
];

function drawVT(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, u: number, a: number, t: number) {
  const { seg, txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const v = u + a * t;
  const lo = Math.min(0, u, v) - 2,
    hi = Math.max(u, v, 2) + 4;
  const box = { x: 50, y: 30, w: W - 70, h: H - 66 };
  const tmax = Math.max(4, Math.ceil(t + 1));
  const g = graph(ctx, C, box, [0, tmax], [Math.floor(lo / 5) * 5, Math.ceil(hi / 5) * 5], { xl: "t / s", yl: "v / m s⁻¹", xs: tmax > 10 ? 2 : 1, ys: 5, title: "velocity–time graph" });
  // area = s
  ctx.fillStyle = C.blue;
  ctx.globalAlpha = 0.18;
  ctx.beginPath();
  ctx.moveTo(g.X(0), g.Y(0));
  ctx.lineTo(g.X(0), g.Y(u));
  ctx.lineTo(g.X(t), g.Y(v));
  ctx.lineTo(g.X(t), g.Y(0));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 3;
  seg(g.X(0), g.Y(u), g.X(t), g.Y(v));
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(g.X(t), g.Y(0), g.X(t), g.Y(v));
  ctx.setLineDash([]);
  txt(`u = ${minus(u.toFixed(1))}`, g.X(0) + 6, g.Y(u) - 12, C.red, "left", "600 12px " + FF);
  txt(`v = ${minus(v.toFixed(1))}`, g.X(t) + 6, g.Y(v) - 12, C.red, "left", "600 12px " + FF);
  txt("area = s", (g.X(0) + g.X(t)) / 2, (g.Y(0) + g.Y((u + v) / 2)) / 2, C.blue, "center", "600 13px " + FF);
  txt("gradient = a", (g.X(0) + g.X(t)) / 2, g.Y((u + v) / 2) - 16, C.red, "center", "12px " + FF);
}

export function SuvatSim({ ref }: { ref?: React.Ref<SuvatHandle> }) {
  const [u, setU] = React.useState(4);
  const [a, setA] = React.useState(2);
  const [t, setT] = React.useState(5);
  const [miss, setMiss] = React.useState<Var>("v");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => drawVT(ctx, W, H, C, u, a, t), [u, a, t]);
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.u !== undefined) setU(o.u);
      if (o.a !== undefined) setA(o.a);
      if (o.t !== undefined) setT(o.t);
      if (o.missing) setMiss(o.missing);
      bringIntoView(rootRef.current);
    },
  }));
  const v = u + a * t,
    s = u * t + 0.5 * a * t * t;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(300px,38vw,440px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="Velocity–time graph for uniform acceleration with the area shaded" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">Uniform acceleration in a straight line. The red line’s gradient is a; the shaded trapezium’s area is s. Take the direction of u as positive.</p>
      </div>
      <div className="grid content-start gap-3">
        <LabeledSlider label="initial velocity u" ariaLabel="u" value={u} display={`${minus(u.toFixed(1))} m s⁻¹`} min={-10} max={20} step={0.5} onChange={setU} />
        <LabeledSlider label="acceleration a" ariaLabel="a" value={a} display={`${minus(a.toFixed(1))} m s⁻²`} min={-10} max={10} step={0.1} onChange={setA} />
        <LabeledSlider label="time t" ariaLabel="t" value={t} display={`${t.toFixed(1)} s`} min={0.5} max={12} step={0.5} onChange={setT} />
        <Readout
          cols={2}
          cells={[
            { label: "final velocity v", value: `${minus(v.toFixed(2))} m s⁻¹`, tone: "red" },
            { label: "displacement s", value: `${minus(s.toFixed(2))} m`, tone: "blue" },
          ]}
        />
        <div className="rounded-lg border p-3">
          <p className="text-sm font-semibold">Which equation? Pick the quantity you are not given and not asked for:</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(["s", "u", "v", "a", "t"] as Var[]).map((k) => (
              <button key={k} aria-pressed={miss === k} onClick={() => setMiss(k)} className="min-h-10 min-w-10 cursor-pointer rounded-full border px-3 font-math italic hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background">
                {k}
              </button>
            ))}
          </div>
          <ul className="mt-2 grid gap-1">
            {EQS.map((e) => (
              <li key={e.lacks} className={cn("rounded-md px-2 py-1 font-math text-lg italic", e.lacks === miss ? "bg-carmine text-white" : "text-muted-foreground")}>
                {e.eq}
                <span className="ml-2 font-sans text-xs not-italic">no {e.lacks}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
