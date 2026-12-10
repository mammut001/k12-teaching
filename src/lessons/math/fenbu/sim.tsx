"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { drawPlot } from "../../chem/_kit";
import { alpha, fmt } from "../_kit";
import { C } from "../jishu/sim";

export type Mode = "bin" | "hyp" | "nor";
export type St = { mode: Mode; n: number; p: number; N: number; M: number; m: number; mu: number; sg: number; band: 1 | 2 | 3 };

export const binom = (n: number, p: number) => Array.from({ length: n + 1 }, (_, k) => C(n, k) * p ** k * (1 - p) ** (n - k));
export const hyper = (N: number, M: number, n: number) => Array.from({ length: n + 1 }, (_, k) => (C(M, k) * C(N - M, n - k)) / C(N, n));
const BAND = { 1: 0.6827, 2: 0.9545, 3: 0.9973 } as const;

function bars(ctx: CanvasRenderingContext2D, Cl: Palette, W: number, H: number, ps: number[], mean: number, title: string) {
  const { txt } = makePen(ctx, Cl);
  const n = ps.length - 1;
  const top = Math.max(...ps) * 1.18;
  const box = { L: 54, T: 34, W: W - 72, H: H - 74 };
  const { X, Y } = drawPlot(ctx, Cl, box, { x0: -0.7, x1: n + 0.7, y0: 0, y1: top, xlab: "k", ylab: "P(X = k)", xstep: n > 12 ? 2 : 1 }, []);
  const bw = Math.min(34, (box.W / (n + 1.4)) * 0.7);
  ps.forEach((p, k) => {
    ctx.fillStyle = alpha(Cl.blue, 0.4);
    ctx.fillRect(X(k) - bw / 2, Y(p), bw, Y(0) - Y(p));
    ctx.strokeStyle = Cl.blue;
    ctx.lineWidth = 1;
    ctx.strokeRect(X(k) - bw / 2, Y(p), bw, Y(0) - Y(p));
    if (n <= 10) txt(fmt(p, 3), X(k), Y(p) - 9, Cl.mute, "center", "10px " + FF);
  });
  ctx.strokeStyle = Cl.red;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(X(mean), box.T);
  ctx.lineTo(X(mean), box.T + box.H);
  ctx.stroke();
  ctx.setLineDash([]);
  txt(`E(X) = ${fmt(mean, 3)}`, X(mean) + 6, box.T + 8, Cl.red, "left", "600 12px " + FF);
  txt(title, box.L + box.W, 14, Cl.ink, "right", "600 13px " + FF);
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, Cl: Palette, s: St) {
  ctx.fillStyle = Cl.bg;
  ctx.fillRect(0, 0, W, H);
  if (s.mode === "bin") return bars(ctx, Cl, W, H, binom(s.n, s.p), s.n * s.p, `X ~ B(${s.n}, ${fmt(s.p)})`);
  if (s.mode === "hyp") return bars(ctx, Cl, W, H, hyper(s.N, s.M, s.m), (s.m * s.M) / s.N, `X ~ H(${s.N}, ${s.M}, ${s.m})`);
  const { txt } = makePen(ctx, Cl);
  const phi = (x: number) => Math.exp(-((x - s.mu) ** 2) / (2 * s.sg * s.sg)) / (s.sg * Math.sqrt(2 * Math.PI));
  const box = { L: 54, T: 34, W: W - 72, H: H - 74 };
  const top = (1 / (0.5 * Math.sqrt(2 * Math.PI))) * 1.1;
  const { X, Y } = drawPlot(ctx, Cl, box, { x0: -6, x1: 6, y0: 0, y1: top, xlab: "x", ylab: "φ(x)", xstep: 1, ystep: 0.2 }, []);
  // shaded band
  const a = s.mu - s.band * s.sg,
    b = s.mu + s.band * s.sg;
  ctx.fillStyle = alpha(Cl.red, 0.18);
  ctx.beginPath();
  ctx.moveTo(X(Math.max(-6, a)), Y(0));
  for (let i = 0; i <= 120; i++) {
    const x = Math.max(-6, a) + ((Math.min(6, b) - Math.max(-6, a)) * i) / 120;
    ctx.lineTo(X(x), Y(phi(x)));
  }
  ctx.lineTo(X(Math.min(6, b)), Y(0));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = Cl.blue;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 300; i++) {
    const x = -6 + (12 * i) / 300;
    if (i) ctx.lineTo(X(x), Y(phi(x)));
    else ctx.moveTo(X(x), Y(phi(x)));
  }
  ctx.stroke();
  ctx.strokeStyle = Cl.ink;
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(X(s.mu), Y(0));
  ctx.lineTo(X(s.mu), Y(phi(s.mu)) - 6);
  ctx.stroke();
  ctx.setLineDash([]);
  txt(`x = μ = ${fmt(s.mu)}`, X(s.mu), Y(phi(s.mu)) - 16, Cl.ink, "center", "600 12px " + FF);
  const k = s.band === 1 ? "σ" : `${s.band}σ`;
  txt(`P(μ − ${k} ≤ X ≤ μ + ${k}) ≈ ${BAND[s.band]}`, X(s.mu), Y(phi(s.mu) * 0.35), Cl.red, "center", "700 13px " + FF);
  txt(`X ~ N(${fmt(s.mu)}, ${fmt(s.sg * s.sg, 3)})`, box.L + box.W, 14, Cl.ink, "right", "600 13px " + FF);
}

export type FbHandle = { set: (s: Partial<St>) => void };

export function FenbuSim({ ref }: { ref?: React.Ref<FbHandle> }) {
  const [s, setS] = React.useState<St>({ mode: "bin", n: 10, p: 0.5, N: 20, M: 6, m: 5, mu: 0, sg: 1, band: 1 });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, Cl) => draw(ctx, W, H, Cl, s), [s]);
  React.useImperativeHandle(ref, () => ({
    set(x) {
      setS((o) => ({ ...o, ...x }));
      bringIntoView(rootRef.current);
    },
  }));
  const up = (x: Partial<St>) => setS((o) => ({ ...o, ...x }));
  const ps = s.mode === "bin" ? binom(s.n, s.p) : s.mode === "hyp" ? hyper(s.N, s.M, s.m) : [];
  const mode = ps.indexOf(Math.max(...ps));
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(320px,32vw,400px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="随机变量的分布" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">{s.mode === "nor" ? "曲线下的总面积是 1，红色区域的面积就是概率。" : "柱的高度是概率，所有柱加起来是 1。红色虚线是数学期望。"}</p>
      </div>
      <div className="grid content-start gap-3">
        <Seg
          value={s.mode}
          onChange={(m) => up({ mode: m })}
          options={[
            { value: "bin", label: "二项分布" },
            { value: "hyp", label: "超几何分布" },
            { value: "nor", label: "正态分布" },
          ]}
        />
        {s.mode === "bin" && (
          <>
            <LabeledSlider label="试验次数 n" ariaLabel="n" display={String(s.n)} min={1} max={20} step={1} value={s.n} onChange={(v) => up({ n: v })} />
            <LabeledSlider label="每次成功的概率 p" ariaLabel="p" display={fmt(s.p)} min={0.05} max={0.95} step={0.05} value={s.p} onChange={(v) => up({ p: Math.round(v * 100) / 100 })} />
            <Readout
              cells={[
                { label: "E(X)", value: fmt(s.n * s.p, 3), tone: "red" },
                { label: "D(X)", value: fmt(s.n * s.p * (1 - s.p), 3) },
                { label: "最可能的 k", value: String(mode) },
              ]}
            />
          </>
        )}
        {s.mode === "hyp" && (
          <>
            <LabeledSlider label="产品总数 N" ariaLabel="N" display={String(s.N)} min={10} max={30} step={1} value={s.N} onChange={(v) => up({ N: v, M: Math.min(s.M, v), m: Math.min(s.m, v) })} />
            <LabeledSlider label="其中次品数 M" ariaLabel="M" display={String(s.M)} min={1} max={s.N} step={1} value={s.M} onChange={(v) => up({ M: v })} />
            <LabeledSlider label="抽取件数 n（不放回）" ariaLabel="n" display={String(s.m)} min={1} max={10} step={1} value={s.m} onChange={(v) => up({ m: v })} />
            <Readout
              cells={[
                { label: "E(X)", value: fmt((s.m * s.M) / s.N, 3), tone: "red" },
                { label: "P(X = 0)", value: fmt(ps[0], 4) },
                { label: "最可能的 k", value: String(mode) },
              ]}
            />
          </>
        )}
        {s.mode === "nor" && (
          <>
            <LabeledSlider label="均值 μ" ariaLabel="mu" display={fmt(s.mu)} min={-2} max={2} step={0.5} value={s.mu} onChange={(v) => up({ mu: v })} />
            <LabeledSlider label="标准差 σ" ariaLabel="sigma" display={fmt(s.sg)} min={0.5} max={2} step={0.25} value={s.sg} onChange={(v) => up({ sg: v })} />
            <Seg
              label="区间"
              value={s.band}
              onChange={(b) => up({ band: b })}
              options={[
                { value: 1, label: "μ ± σ" },
                { value: 2, label: "μ ± 2σ" },
                { value: 3, label: "μ ± 3σ" },
              ]}
            />
          </>
        )}
        <div className="rounded-lg bg-panel p-3 text-[15px]">
          {s.mode === "bin"
            ? "n 次独立重复试验，每次成功的概率都是 p，成功次数 X 服从二项分布：P(X = k) = C(n, k)pᵏ(1 − p)ⁿ⁻ᵏ。"
            : s.mode === "hyp"
              ? "N 件里有 M 件次品，不放回地抽 n 件，次品数 X 服从超几何分布：P(X = k) = C(M, k)C(N − M, n − k) / C(N, n)。"
              : "μ 决定曲线的位置（对称轴），σ 决定胖瘦：σ 越小，曲线越“瘦高”，数据越集中。"}
        </div>
      </div>
    </div>
  );
}
