"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, fmt, niceStep } from "../_kit";

export type Kind = "ari" | "geo";
export type Seq = { kind: Kind; a1: number; d: number; q: number; n: number };

const SUBD = "₀₁₂₃₄₅₆₇₈₉";
const subN = (n: number) => String(n).replace(/\d/g, (d) => SUBD[+d]);
export const term = (s: Seq, k: number) => (s.kind === "ari" ? s.a1 + (k - 1) * s.d : s.a1 * s.q ** (k - 1));
export const sum = (s: Seq, k: number) => {
  let t = 0;
  for (let i = 1; i <= k; i++) t += term(s, i);
  return t;
};

function panel(ctx: CanvasRenderingContext2D, C: Palette, L: number, T: number, W: number, H: number, vals: number[], col: string, title: string, hi: number) {
  const { txt, seg } = makePen(ctx, C);
  const m = Math.max(1, ...vals.map(Math.abs));
  const step = niceStep(m, 3);
  const top = Math.ceil(m / step) * step;
  const neg = vals.some((v) => v < 0);
  const y0 = neg ? T + H / 2 : T + H;
  const sc = (neg ? H / 2 : H) / top;
  ctx.lineWidth = 1;
  for (let v = step; v <= top + 1e-9; v += step) {
    for (const sg of neg ? [1, -1] : [1]) {
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      seg(L, y0 - sg * v * sc, L + W, y0 - sg * v * sc);
      txt(fmt(sg * v, 2), L - 6, y0 - sg * v * sc, C.mute, "right", "11px " + FF);
    }
  }
  const n = vals.length,
    bw = Math.min(36, (W / n) * 0.6);
  vals.forEach((v, i) => {
    const x = L + ((i + 0.5) / n) * W;
    ctx.fillStyle = alpha(col, i + 1 === hi ? 0.75 : 0.35);
    const h = v * sc;
    ctx.fillRect(x - bw / 2, Math.min(y0, y0 - h), bw, Math.abs(h));
    if (n <= 12 || i % 2 === 0) txt(String(i + 1), x, T + H + 12, C.mute, "center", "11px " + FF);
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.3;
  seg(L, y0, L + W, y0);
  seg(L, T - 4, L, T + H);
  txt(title, L + 4, T - 12, col, "left", "600 13px " + FF);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, s: Seq) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const a = Array.from({ length: s.n }, (_, i) => term(s, i + 1));
  const S = Array.from({ length: s.n }, (_, i) => sum(s, i + 1));
  const L = 58,
    w = W - L - 16;
  const h = (H - 100) / 2;
  panel(ctx, C, L, 28, w, h, a, C.blue, "aₙ（第 n 项）", s.n);
  panel(ctx, C, L, 28 + h + 54, w, h, S, C.red, "Sₙ（前 n 项和）", s.n);
}

export type SlHandle = { set: (s: Partial<Seq>) => void };

export function ShulieSim({ ref }: { ref?: React.Ref<SlHandle> }) {
  const [s, setS] = React.useState<Seq>({ kind: "ari", a1: 9, d: -2, q: 2, n: 10 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, s), [s]);
  React.useImperativeHandle(ref, () => ({
    set(x) {
      setS((o) => ({ ...o, ...x }));
      bringIntoView(rootRef.current);
    },
  }));
  const up = (x: Partial<Seq>) => setS((o) => ({ ...o, ...x }));
  const an = term(s, s.n),
    Sn = sum(s, s.n);
  // largest partial sum for a decreasing arithmetic sequence
  let best = 1;
  for (let k = 1; k <= s.n; k++) if (sum(s, k) > sum(s, best)) best = k;
  const formula =
    s.kind === "ari"
      ? `aₙ = ${fmt(s.a1)} + (n − 1)×(${fmt(s.d)})，Sₙ = n·a₁ + n(n − 1)d/2`
      : s.q === 1
        ? `aₙ = ${fmt(s.a1)}，Sₙ = n·a₁`
        : `aₙ = ${fmt(s.a1)}×(${fmt(s.q)})ⁿ⁻¹，Sₙ = a₁(1 − qⁿ)/(1 − q)`;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(380px,36vw,460px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="数列各项与前 n 项和的柱状图" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">上面每根柱是一项 aₙ，下面每根柱是到这一项为止的和 Sₙ。深色的是第 n 项。</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={s.kind}
          onChange={(k) => up({ kind: k })}
          options={[
            { value: "ari", label: "等差数列" },
            { value: "geo", label: "等比数列" },
          ]}
        />
        <LabeledSlider label={<>首项 a₁</>} ariaLabel="首项" display={fmt(s.a1)} min={-10} max={10} step={1} value={s.a1} onChange={(v) => up({ a1: v })} />
        {s.kind === "ari" ? (
          <LabeledSlider label={<>公差 d</>} ariaLabel="公差" display={fmt(s.d)} min={-4} max={4} step={0.5} value={s.d} onChange={(v) => up({ d: v })} />
        ) : (
          <LabeledSlider label={<>公比 q</>} ariaLabel="公比" display={fmt(s.q)} min={-2} max={2} step={0.5} value={s.q} onChange={(v) => up({ q: v === 0 ? (s.q > 0 ? -0.5 : 0.5) : v })} />
        )}
        <LabeledSlider label="项数 n" ariaLabel="项数" display={String(s.n)} min={3} max={15} step={1} value={s.n} onChange={(v) => up({ n: v })} />
        <Readout
          cells={[
            { label: `a${subN(s.n)}`, value: fmt(an, 3), tone: "blue" },
            { label: `S${subN(s.n)}`, value: fmt(Sn, 3), tone: "red" },
            { label: "Sₖ 最大时 k =", value: String(best) },
          ]}
        />
        <div className="rounded-lg bg-panel p-3 text-[15px]">{formula}</div>
      </div>
    </div>
  );
}
