"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export const TRUE_PER_ML = 1.8e8; // live bacteria per mL of the original sample (hidden from the "experimenter")
export const V = 0.1; // mL spread on each plate
const RC = 0.012; // colony radius relative to the plate radius

function gauss() {
  let u = 0,
    v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function poisson(l: number) {
  if (l > 40) return Math.max(0, Math.round(l + Math.sqrt(l) * gauss()));
  const L = Math.exp(-l);
  let k = 0,
    p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}
export type Plate = { cells: [number, number][]; colonies: number };
/** Spread one plate: random cells; touching colonies merge and are counted as one. */
export function spread(k: number): Plate {
  const total = poisson(TRUE_PER_ML * 10 ** -k * V);
  const n = Math.min(total, 3000);
  const cells: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      r = Math.sqrt(Math.random()) * 0.92;
    cells.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  // union–find on touching colonies
  const par = cells.map((_, i) => i);
  const find = (i: number): number => (par[i] === i ? i : (par[i] = find(par[i])));
  const d2 = (2 * RC) ** 2;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const dx = cells[i][0] - cells[j][0],
        dy = cells[i][1] - cells[j][1];
      if (dx * dx + dy * dy < d2) par[find(i)] = find(j);
    }
  const colonies = total > 3000 ? -1 : new Set(cells.map((_, i) => find(i))).size;
  return { cells, colonies };
}
export const estimate = (counts: number[], k: number) => (counts.reduce((a, b) => a + b, 0) / counts.length / V) * 10 ** k;
const sup = (n: number) =>
  String(n)
    .split("")
    .map((d) => ({ "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" })[d] ?? d)
    .join("");
export const sci = (v: number) => {
  if (v === 0) return "0";
  const e = Math.floor(Math.log10(v));
  return `${(v / 10 ** e).toFixed(2)}×10${sup(e)}`;
};

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, k: number, plates: Plate[], prog: number) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  // dilution tubes
  const n = 7;
  const tw = Math.min(34, (W - 40) / (n * 1.6));
  const gap = (W - 20 - n * tw) / (n - 1);
  const ty = 24,
    th = Math.min(70, H * 0.17);
  txt("梯度稀释：每次取 1 mL 加到 9 mL 无菌水中", 10, 12, C.ink, "left", "600 12px " + FF);
  for (let i = 1; i <= n; i++) {
    const x = 10 + (i - 1) * (tw + gap);
    const on = i === k;
    ctx.fillStyle = alpha(tone(C, "#d9b26a", "#8a6a40"), Math.max(0.08, 0.6 - i * 0.08));
    ctx.fillRect(x, ty + th * 0.35, tw, th * 0.65);
    ctx.strokeStyle = on ? C.red : C.ink;
    ctx.lineWidth = on ? 2.5 : 1.4;
    ctx.beginPath();
    ctx.moveTo(x, ty);
    ctx.lineTo(x, ty + th - tw / 2);
    ctx.arc(x + tw / 2, ty + th - tw / 2, tw / 2, Math.PI, 0, true);
    ctx.lineTo(x + tw, ty);
    ctx.stroke();
    txt(`10${sup(-i)}`, x + tw / 2, ty + th + 12, on ? C.red : C.mute, "center", `${on ? 700 : 400} 11px ` + FF);
    if (i < n) {
      ctx.strokeStyle = alpha(C.mute, 0.6);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + tw + 3, ty + 8);
      ctx.lineTo(x + tw + gap - 3, ty + 8);
      ctx.stroke();
    }
  }
  // plates
  const py = ty + th + 30;
  const ph = H - py - 34;
  const R = Math.min((W - 40) / 6, ph / 2);
  for (let p = 0; p < 3; p++) {
    const cx = W / 2 + (p - 1) * (2 * R + 14),
      cy = py + R;
    ctx.fillStyle = tone(C, "#f6efd9", "#2a2820");
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.fill();
    ctx.stroke();
    const pl = plates[p];
    if (pl) {
      const show = Math.floor(pl.cells.length * prog);
      ctx.fillStyle = alpha(tone(C, "#c98a1a", "#e0b050"), 0.85);
      for (let i = 0; i < show; i++) {
        ctx.beginPath();
        ctx.arc(cx + pl.cells[i][0] * R, cy + pl.cells[i][1] * R, Math.max(1.8, RC * R * 1.2 * (0.6 + 0.4 * prog)), 0, 7);
        ctx.fill();
      }
      if (prog >= 1) {
        const ok = pl.colonies >= 30 && pl.colonies <= 300;
        txt(pl.colonies < 0 ? "连成一片，无法计数" : pl.colonies > 300 ? `${pl.colonies}（多于 300）` : `${pl.colonies} 个菌落`, cx, cy + R + 14, ok ? tone(C, "#2e7d32", "#7cc47a") : C.red, "center", "700 12px " + FF);
      }
    } else txt("未涂布", cx, cy, C.mute, "center", "12px " + FF);
  }
}

export type TbHandle = { run: (k: number) => void };

export function TubanSim({ ref }: { ref?: React.Ref<TbHandle> }) {
  const [k, setK] = React.useState(5);
  const [plates, setPlates] = React.useState<Plate[]>([]);
  const [prog, setProg] = React.useState(1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(prog < 1, (dt) => setProg((p) => Math.min(1, p + dt / 1.2)));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, k, plates, prog), [k, plates, prog]);
  const go = (kk: number) => {
    setK(kk);
    setPlates([spread(kk), spread(kk), spread(kk)]);
    setProg(0);
  };
  React.useImperativeHandle(ref, () => ({
    run(kk) {
      go(kk);
      bringIntoView(rootRef.current);
    },
  }));
  const counts = plates.map((p) => p.colonies);
  const valid = counts.length === 3 && counts.every((c) => c >= 30 && c <= 300);
  const countable = counts.length === 3 && counts.every((c) => c >= 0);
  const est = countable ? estimate(counts, k) : 0;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[310px] overflow-hidden rounded-lg border bg-background sm:h-[380px] lg:h-[400px]">
          <canvas ref={canvasRef} role="img" aria-label={counts.length ? `稀释 10${sup(-k)}：三个平板菌落数 ${counts.map((c) => (c < 0 ? "无法计数" : c)).join("、")}` : "稀释涂布平板"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">每个平板涂布 0.1 mL。原液中每毫升实际约有 {sci(TRUE_PER_ML)} 个活菌（实验者并不知道）。挨得太近的菌落会长成一个，所以统计值往往比实际值偏低。</p>
      </div>
      <div className="grid content-start gap-4">
        <Seg label="取哪一支试管的菌液涂布" value={k} options={[3, 4, 5, 6, 7].map((i) => ({ value: i, label: `10${sup(-i)}` }))} onChange={(v) => (setK(v), setPlates([]))} />
        <Button onClick={() => go(k)}>涂布 3 个平板并培养</Button>
        <Readout
          cells={[
            { label: "平均菌落数", value: countable ? (counts.reduce((a, b) => a + b, 0) / 3).toFixed(1) : counts.length ? "无法计数" : "—" },
            { label: "是否在 30~300", value: counts.length ? (valid ? "是，可用" : "否") : "—", tone: counts.length && !valid ? "red" : undefined },
            { label: "估算：每毫升原液", value: countable ? sci(est) : "—", tone: "blue" },
            { label: "实际值", value: sci(TRUE_PER_ML) },
          ]}
          cols={2}
        />
        <p className="text-[13px] text-muted-foreground">估算公式：每毫升样品中的菌数 = (C ÷ V) × M，C 为平均菌落数，V 为涂布体积（mL），M 为稀释倍数。</p>
      </div>
    </div>
  );
}
