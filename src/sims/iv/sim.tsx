"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

export type Part = "resistor" | "lamp" | "diode";
/** Current (A) through each component for a p.d. V (V). */
export const IV: Record<Part, (V: number) => number> = {
  resistor: (V) => V / 20,
  lamp: (V) => Math.sign(V) * 0.3 * Math.pow(Math.abs(V) / 6, 0.6),
  diode: (V) => 8.3e-8 * (Math.exp(Math.min(V, 0.8) / 0.05) - 1),
};
const RANGE: Record<Part, { v: [number, number]; i: [number, number]; xs: number; ys: number }> = {
  resistor: { v: [-6, 6], i: [-0.3, 0.3], xs: 2, ys: 0.1 },
  lamp: { v: [-6, 6], i: [-0.3, 0.3], xs: 2, ys: 0.1 },
  diode: { v: [-2, 0.8], i: [-0.05, 0.25], xs: 0.4, ys: 0.05 },
};
const NAME = {
  resistor: { zh: "定值电阻", en: "fixed resistor" },
  lamp: { zh: "小灯泡（钨丝）", en: "filament lamp" },
  diode: { zh: "二极管", en: "diode" },
};

function symbol(ctx: CanvasRenderingContext2D, C: Palette, part: Part, x: number, y: number, I: number) {
  const { seg } = makePen(ctx, C);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(x - 60, y, x - 22, y);
  seg(x + 22, y, x + 60, y);
  if (part === "resistor") ctx.strokeRect(x - 22, y - 9, 44, 18);
  else if (part === "lamp") {
    const glow = Math.min(1, Math.abs(I) / 0.3);
    if (glow > 0.05) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, 40);
      g.addColorStop(0, `rgba(255,200,60,${0.85 * glow})`);
      g.addColorStop(1, "rgba(255,200,60,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 40, 0, 7);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, 7);
    ctx.stroke();
    seg(x - 12.7, y - 12.7, x + 12.7, y + 12.7);
    seg(x - 12.7, y + 12.7, x + 12.7, y - 12.7);
    seg(x - 22, y, x - 18, y);
    seg(x + 18, y, x + 22, y);
  } else {
    seg(x - 22, y, x + 22, y);
    ctx.fillStyle = Math.abs(I) > 0.005 ? C.red : C.bg;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 13);
    ctx.lineTo(x - 12, y + 13);
    ctx.lineTo(x + 10, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    seg(x + 11, y - 13, x + 11, y + 13);
  }
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, part: Part, V: number, zh: boolean, trail: [number, number][]) {
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const I = IV[part](V);
  // the component with a voltmeter across it
  const sx = W / 2,
    sy = 44;
  symbol(ctx, C, part, sx, sy, I);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  seg(sx - 50, sy, sx - 50, sy + 26);
  seg(sx + 50, sy, sx + 50, sy + 26);
  seg(sx - 50, sy + 26, sx + 50, sy + 26);
  ctx.setLineDash([]);
  txt(`V = ${V.toFixed(2)} V`, sx, sy + 38, C.blue, "center", "600 13px " + FF);
  txt(`I = ${(I * 1000).toFixed(I * 1000 < 10 && I * 1000 > -10 ? 2 : 0)} mA`, sx + 70, sy, C.red, "left", "600 13px " + FF);
  if (part === "diode") txt(V >= 0 ? (zh ? "正向" : "forward bias") : zh ? "反向" : "reverse bias", sx - 70, sy, C.mute, "right", "12px " + FF);
  // I–V graph
  const R = RANGE[part];
  const box = { x: 60, y: 110, w: W - 84, h: H - 140 };
  const g = graph(ctx, C, box, R.v, R.i, { xl: "V / V", yl: "I / A", xs: R.xs, ys: R.ys, title: zh ? "I–V 图像（虚线：理论曲线）" : "I–V characteristic (dashed: full curve)" });
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  curve(ctx, box, g.X, g.Y, IV[part], R.v[0], R.v[1], 300);
  ctx.setLineDash([]);
  // vertical zero line
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(g.X(0), box.y, g.X(0), box.y + box.h);
  // recorded readings
  ctx.fillStyle = C.blue;
  for (const [v, i] of trail) {
    ctx.beginPath();
    ctx.arc(g.X(v), g.Y(i), 3.5, 0, 7);
    ctx.fill();
  }
  // live point + gradient line from origin (R = V/I)
  const Ic = Math.max(R.i[0], Math.min(R.i[1], I));
  if (Math.abs(V) > 1e-6) {
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 4]);
    seg(g.X(0), g.Y(0), g.X(V), g.Y(Ic));
    ctx.setLineDash([]);
  }
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(g.X(V), g.Y(Ic), 6, 0, 7);
  ctx.fill();
}

export type IVHandle = { go: (o: { part?: Part; V?: number }) => void };

export function IVSim({ ref, lang = "ial" }: { ref?: React.Ref<IVHandle>; lang?: "zh" | "ial" }) {
  const zh = lang === "zh";
  const [part, setPart] = React.useState<Part>("lamp");
  const [V, setV] = React.useState(3);
  const [trail, setTrail] = React.useState<[number, number][]>([]);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, part, V, zh, trail), [part, V, zh, trail]);
  const choose = (p: Part) => {
    setPart(p);
    setTrail([]);
    setV(p === "diode" ? 0.6 : 3);
  };
  React.useImperativeHandle(ref, () => ({
    go(o) {
      if (o.part && o.part !== part) choose(o.part);
      if (o.V !== undefined) setV(o.V);
      bringIntoView(rootRef.current);
    },
  }));
  const I = IV[part](V);
  const Rv = Math.abs(I) > 1e-6 ? V / I : Infinity;
  const r = RANGE[part];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(360px,40vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label={zh ? "元件和它的 I–V 图像" : "A component and its I–V graph"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {zh
            ? "用分压电路改变元件两端电压，负电压表示把电源反接。点「记录读数」在图上留下数据点。"
            : "A potential divider sets the p.d. across the component; negative values mean the supply is reversed. Press “Record” to leave data points on the graph."}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label={zh ? "元件" : "Component"} value={part} onChange={choose} options={(Object.keys(NAME) as Part[]).map((k) => ({ value: k, label: zh ? NAME[k].zh : NAME[k].en }))} />
        <LabeledSlider label={zh ? "两端电压 U" : "p.d. V"} ariaLabel="V" value={V} display={`${V.toFixed(2)} V`} min={r.v[0]} max={r.v[1]} step={part === "diode" ? 0.02 : 0.1} onChange={setV} />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setTrail((t) => [...t, [V, IV[part](V)]])}>
            {zh ? "记录读数" : "Record reading"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setTrail([])}>
            {zh ? "清除" : "Clear"}
          </Button>
        </div>
        <Readout
          cols={3}
          cells={[
            { label: "V", value: `${V.toFixed(2)} V`, tone: "blue" },
            { label: "I", value: Math.abs(I) < 0.01 ? `${(I * 1000).toFixed(2)} mA` : `${I.toFixed(3)} A`, tone: "red" },
            { label: "R = V/I", value: Number.isFinite(Rv) ? (Rv > 1e4 ? (zh ? "极大" : "very large") : `${Rv.toFixed(1)} Ω`) : "—" },
          ]}
        />
      </div>
    </div>
  );
}
