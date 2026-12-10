"use client";

import * as React from "react";

import { bringIntoView, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { drawPlot } from "../../chem/_kit";
import { alpha, fmt } from "../_kit";

export type Ev = "sum7" | "six" | "double" | "ge10";
export const EV: Record<Ev, { label: string; has: (a: number, b: number) => boolean; p: [number, number] }> = {
  sum7: { label: "点数和为 7", has: (a, b) => a + b === 7, p: [6, 36] },
  six: { label: "至少一个 6 点", has: (a, b) => a === 6 || b === 6, p: [11, 36] },
  double: { label: "两个点数相同", has: (a, b) => a === b, p: [6, 36] },
  ge10: { label: "点数和不小于 10", has: (a, b) => a + b >= 10, p: [6, 36] },
};
type St = { n: number; sums: number[]; pairs: number[]; last: [number, number] | null; track: Record<Ev, [number, number][]> };
const fresh = (): St => ({ n: 0, sums: Array(13).fill(0), pairs: Array(36).fill(0), last: null, track: { sum7: [], six: [], double: [], ge10: [] } });

function roll(s: St, k: number): St {
  const sums = [...s.sums],
    pairs = [...s.pairs];
  const track = { sum7: [...s.track.sum7], six: [...s.track.six], double: [...s.track.double], ge10: [...s.track.ge10] };
  let n = s.n,
    last = s.last;
  const hits = (e: Ev) => {
    let h = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (EV[e].has(a, b)) h += pairs[(a - 1) * 6 + b - 1];
    return h;
  };
  const every = Math.max(1, Math.floor(k / 40));
  for (let i = 0; i < k; i++) {
    const a = 1 + Math.floor(Math.random() * 6),
      b = 1 + Math.floor(Math.random() * 6);
    sums[a + b]++;
    pairs[(a - 1) * 6 + b - 1]++;
    n++;
    last = [a, b];
    if ((i + 1) % every === 0 || i === k - 1) for (const e of Object.keys(EV) as Ev[]) track[e].push([n, hits(e) / n]);
  }
  return { n, sums, pairs, last, track };
}

function die(ctx: CanvasRenderingContext2D, C: Palette, x: number, y: number, s: number, v: number) {
  ctx.fillStyle = C.panel;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, s * 0.18);
  ctx.fill();
  ctx.stroke();
  const P: Record<number, [number, number][]> = {
    1: [[0.5, 0.5]],
    2: [[0.27, 0.27], [0.73, 0.73]],
    3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
    4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
    5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
    6: [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]],
  };
  ctx.fillStyle = v === 1 ? C.red : C.ink;
  for (const [u, w] of P[v]) {
    ctx.beginPath();
    ctx.arc(x + u * s, y + w * s, s * 0.085, 0, 7);
    ctx.fill();
  }
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: St, ev: Ev) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { txt } = makePen(ctx, C);
  // top: frequency of each sum vs probability
  const L = 46,
    R = W - 14,
    T = 30,
    B = H * 0.52;
  const ymax = 0.25;
  const X = (k: number) => L + ((k - 1.5) / 11) * (R - L);
  const Y = (y: number) => B - (y / ymax) * (B - T);
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  for (let y = 0.05; y <= ymax + 1e-9; y += 0.05) {
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, Y(y));
    ctx.lineTo(R, Y(y));
    ctx.stroke();
    txt(fmt(y, 2), L - 6, Y(y), C.mute, "right", "11px " + FF);
  }
  const bw = ((R - L) / 11) * 0.62;
  for (let k = 2; k <= 12; k++) {
    const f = s.n ? s.sums[k] / s.n : 0;
    const inEv = [...Array(36).keys()].some((i) => {
      const a = Math.floor(i / 6) + 1,
        b = (i % 6) + 1;
      return a + b === k && EV[ev].has(a, b);
    });
    ctx.fillStyle = alpha(inEv ? C.red : C.blue, 0.35);
    ctx.fillRect(X(k) - bw / 2, Y(Math.min(f, ymax)), bw, B - Y(Math.min(f, ymax)));
    const p = (6 - Math.abs(k - 7)) / 36;
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(X(k), Y(p), 3.5, 0, 7);
    ctx.fill();
    txt(String(k), X(k), B + 12, C.mute, "center", "11px " + FF);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(L, T - 6);
  ctx.lineTo(L, B);
  ctx.lineTo(R, B);
  ctx.stroke();
  txt("点数和的频率（柱）与概率（黑点）", L + 4, T - 14, C.mute, "left", "12px " + FF);
  if (s.last && W > 420) {
    die(ctx, C, R - 70, T - 22, 30, s.last[0]);
    die(ctx, C, R - 34, T - 22, 30, s.last[1]);
  }
  // bottom: running frequency of the event
  const p = EV[ev].p[0] / EV[ev].p[1];
  const tr = s.track[ev];
  const nmax = Math.max(10, s.n);
  drawPlot(
    ctx,
    C,
    { L, T: B + 46, W: R - L, H: H - B - 76 },
    { x0: 0, x1: nmax, y0: 0, y1: 0.6, xlab: "试验次数", ylab: `“${EV[ev].label}”的频率`, ystep: 0.1 },
    [
      { pts: [[0, p], [nmax, p]], col: C.mute, w: 1.4, dash: [5, 4] },
      { pts: tr.map(([n, f]) => [n, f] as [number, number]), col: C.red, w: 2.2 },
    ],
  );
  txt(`概率 ${EV[ev].p[0]}/${EV[ev].p[1]} ≈ ${fmt(p, 3)}`, R, B + 46 + (1 - p / 0.6) * (H - B - 76) - 9, C.mute, "right", "11px " + FF);
}

export type GlHandle = { show: (ev: Ev, k?: number) => void };

export function GailvSim({ ref }: { ref?: React.Ref<GlHandle> }) {
  const [s, setS] = React.useState<St>(fresh);
  const [ev, setEv] = React.useState<Ev>("sum7");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s, ev), [s, ev]);
  React.useImperativeHandle(ref, () => ({
    show(e, k) {
      setEv(e);
      if (k) setS(roll(fresh(), k));
      bringIntoView(rootRef.current);
    },
  }));
  let hits = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (EV[ev].has(a, b)) hits += s.pairs[(a - 1) * 6 + b - 1];
  const p = EV[ev].p[0] / EV[ev].p[1];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(400px,38vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="掷两枚骰子的频率与概率" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">红色的柱是事件包含的点数和。试验次数越多，频率越稳定在概率附近。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg label="关注的事件" value={ev} onChange={setEv} options={(Object.keys(EV) as Ev[]).map((e) => ({ value: e, label: EV[e].label }))} />
        <div className="flex flex-wrap gap-2">
          {[1, 10, 100, 1000].map((k) => (
            <Button key={k} variant={k === 100 ? "fire" : "outline"} onClick={() => setS((o) => roll(o, k))}>
              掷 {k} 次
            </Button>
          ))}
          <Button variant="ghost" onClick={() => setS(fresh())}>
            清零
          </Button>
        </div>
        <Readout
          cells={[
            { label: "试验次数", value: String(s.n) },
            { label: "事件发生", value: String(hits) },
            { label: "频率", value: s.n ? fmt(hits / s.n, 3) : "—", tone: "red" },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          古典概型：两枚骰子共 36 种等可能结果，“{EV[ev].label}”包含 {EV[ev].p[0]} 种，概率 {EV[ev].p[0]}/36 ≈ <b className="text-carmine">{fmt(p, 3)}</b>。
        </div>
      </div>
    </div>
  );
}
