"use client";

import * as React from "react";

import { sci } from "@/lib/utils";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

export const MATS = {
  cu: { zh: "铜", en: "copper", rho: 1.7e-8 },
  con: { zh: "康铜", en: "constantan", rho: 4.9e-7 },
  ni: { zh: "镍铬合金", en: "nichrome", rho: 1.1e-6 },
} as const;
type Mat = keyof typeof MATS;
export type Wire = { L: number; d: number; mat: Mat }; // L in m, d in mm
export const area = (d: number) => (Math.PI * (d * 1e-3) ** 2) / 4;
export const resist = (w: Wire) => (MATS[w.mat].rho * w.L) / area(w.d);

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, w: Wire, zh: boolean) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const R = resist(w);
  // wire on a metre rule
  const x0 = 40,
    x1 = W - 40,
    y = 50;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const x = x0 + ((x1 - x0) * i) / 10;
    ctx.beginPath();
    ctx.moveTo(x, y + 16);
    ctx.lineTo(x, y + 24);
    ctx.stroke();
    txt(`${(i / 10).toFixed(1)}`, x, y + 34, C.mute, "center", "11px " + FF);
  }
  ctx.strokeStyle = w.mat === "cu" ? "#b87333" : C.mute;
  ctx.lineCap = "round";
  ctx.lineWidth = 2 + w.d * 9;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x0 + (x1 - x0) * w.L, y);
  ctx.stroke();
  ctx.lineCap = "butt";
  txt(zh ? "长度 / m" : "length / m", x1, y + 50, C.mute, "right", "11px " + FF);
  // R–L graph for this wire
  const box = { x: 60, y: 120, w: W - 90, h: H - 160 };
  const Rmax = resist({ ...w, L: 1 });
  const top = Rmax > 20 ? Math.ceil(Rmax / 10) * 10 : Rmax > 2 ? Math.ceil(Rmax) : Math.ceil(Rmax * 100) / 100;
  const g = graph(ctx, C, box, [0, 1], [0, top], { xl: "L / m", yl: "R / Ω", xs: 0.2, ys: top / 5, title: zh ? "电阻与长度成正比，斜率 = ρ/S" : "R ∝ L; gradient = ρ/A" });
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(g.X(0), g.Y(0));
  ctx.lineTo(g.X(1), g.Y(Rmax));
  ctx.stroke();
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(g.X(w.L), g.Y(R), 6, 0, 7);
  ctx.fill();
}

export type WireHandle = { go: (w: Partial<Wire>) => void };

export function ResistivitySim({ ref, lang = "zh" }: { ref?: React.Ref<WireHandle>; lang?: "zh" | "ial" }) {
  const zh = lang === "zh";
  const [w, setW] = React.useState<Wire>({ L: 0.5, d: 0.3, mat: "con" });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, w, zh), [w, zh]);
  React.useImperativeHandle(ref, () => ({
    go(n) {
      setW((p) => ({ ...p, ...n }));
      bringIntoView(rootRef.current);
    },
  }));
  const R = resist(w);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div ref={wrapRef} className="relative h-[clamp(300px,34vw,380px)] overflow-hidden rounded-lg border bg-background">
        <canvas ref={canvasRef} role="img" aria-label={zh ? "金属丝和它的电阻–长度图像" : "A wire and its resistance–length graph"} className="absolute inset-0 size-full" />
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label={zh ? "材料" : "Material"} value={w.mat} onChange={(mat) => setW({ ...w, mat })} options={(Object.keys(MATS) as Mat[]).map((k) => ({ value: k, label: zh ? MATS[k].zh : MATS[k].en }))} />
        <LabeledSlider label={zh ? "长度 l" : "length L"} ariaLabel="L" value={w.L} display={`${w.L.toFixed(2)} m`} min={0.05} max={1} step={0.05} onChange={(L) => setW({ ...w, L })} />
        <LabeledSlider label={zh ? "直径 d" : "diameter d"} ariaLabel="d" value={w.d} display={`${w.d.toFixed(2)} mm`} min={0.1} max={1} step={0.05} onChange={(d) => setW({ ...w, d })} />
        <Readout
          cols={2}
          cells={[
            { label: zh ? "电阻率 ρ" : "resistivity ρ", value: `${sci(MATS[w.mat].rho, 1)} Ω·m` },
            { label: zh ? "横截面积 S" : "area A", value: `${(area(w.d) * 1e6).toFixed(4)} mm²` },
            { label: zh ? "电阻 R = ρl/S" : "R = ρL/A", value: `${R < 1 ? R.toFixed(3) : R.toFixed(2)} Ω`, tone: "red" },
          ]}
        />
      </div>
    </div>
  );
}
