"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, drawPlot, useTicker } from "../_kit";

export type Env = "dark" | "light";
export type G3 = [number, number, number]; // SS, Ss, ss shares (sum 1)
export const START: G3 = [0.1, 0.2, 0.7];
export const YEARS = 10;

/**
 * The textbook's peppered-moth exercise: each year the favoured colour grows by a and the other shrinks by a,
 * genotype by genotype (S, black, is dominant).
 */
export function history(g0: G3, a: number, env: Env, years = YEARS): G3[] {
  const out: G3[] = [g0];
  let [x, y, z] = g0;
  for (let k = 1; k < years; k++) {
    const dark = env === "dark" ? 1 + a : 1 - a;
    const lite = env === "dark" ? 1 - a : 1 + a;
    x *= dark;
    y *= dark;
    z *= lite;
    const s = x + y + z;
    x /= s;
    y /= s;
    z /= s;
    out.push([x, y, z]);
  }
  return out;
}
export const Sfreq = (g: G3) => g[0] + g[1] / 2;

// fixed pseudo-random moth spots
const SPOTS = Array.from({ length: 48 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: r(1), y: r(2), a: (r(3) - 0.5) * 0.8, rank: r(4) };
});

function moth(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, ang: number, darkM: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = darkM ? "#2b2622" : "#e9e2d0";
  ctx.strokeStyle = darkM ? "#000" : "#a59b84";
  ctx.lineWidth = 0.8;
  for (const sg of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.2);
    ctx.quadraticCurveTo(sg * s * 1.1, -s * 0.7, sg * s * 1.05, s * 0.25);
    ctx.quadraticCurveTo(sg * s * 0.5, s * 0.5, 0, s * 0.35);
    ctx.fill();
    ctx.stroke();
  }
  if (!darkM) {
    ctx.fillStyle = "#6f675a";
    for (const [dx, dy] of [
      [-0.5, -0.1],
      [0.55, 0],
      [-0.3, 0.2],
      [0.35, -0.3],
    ]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, s * 0.07, 0, 7);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#3a2f25";
  ctx.fillRect(-s * 0.06, -s * 0.3, s * 0.12, s * 0.75);
  ctx.restore();
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, hist: G3[], year: number, env: Env) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 680;
  const tree = wide ? { x: 12, y: 30, w: W * 0.36, h: H - 44 } : { x: 10, y: 30, w: W - 20, h: H * 0.42 };
  const g = hist[year - 1];
  txt(`第 ${year} 年`, tree.x, 16, C.ink, "left", "700 14px " + FF);
  txt(env === "dark" ? "工业污染：树干被熏黑" : "污染治理后：树干恢复浅色", tree.x + tree.w, 16, C.mute, "right", "12px " + FF);
  // bark
  ctx.fillStyle = env === "dark" ? "#3d3833" : "#cfc6b2";
  ctx.fillRect(tree.x, tree.y, tree.w, tree.h);
  ctx.strokeStyle = env === "dark" ? "#2a2622" : "#a89f8a";
  ctx.lineWidth = 2;
  for (let k = 0; k < 9; k++) {
    const x = tree.x + ((k + 0.5) / 9) * tree.w;
    ctx.beginPath();
    for (let j = 0; j <= 20; j++) {
      const y = tree.y + (j / 20) * tree.h;
      const xx = x + Math.sin(j * 0.9 + k) * 4;
      if (j) ctx.lineTo(xx, y);
      else ctx.moveTo(xx, y);
    }
    ctx.stroke();
  }
  // moths: the share of black ones follows SS + Ss
  const darkShare = g[0] + g[1];
  const s = Math.min(16, tree.w / 18);
  SPOTS.forEach((p, i) => {
    const isDark = (i + 0.5) / SPOTS.length < darkShare;
    moth(ctx, tree.x + s * 1.3 + p.x * (tree.w - s * 2.6), tree.y + s + p.y * (tree.h - s * 2), s, p.a, isDark);
  });
  ctx.fillStyle = alpha(C.bg, 0.85);
  ctx.fillRect(tree.x, tree.y + tree.h - 22, tree.w, 22);
  txt(`黑色（SS、Ss）${Math.round(darkShare * 100)}%　浅色（ss）${Math.round((1 - darkShare) * 100)}%`, tree.x + 8, tree.y + tree.h - 11, C.ink, "left", "600 12px " + FF);

  // chart
  const box = wide ? { L: tree.x + tree.w + 56, T: 60, W: W - tree.x - tree.w - 76, H: H - 100 } : { L: 44, T: tree.y + tree.h + 62, W: W - 60, H: H - tree.y - tree.h - 100 };
  const S = hist.map(Sfreq);
  const { X, Y } = drawPlot(ctx, C, box, { x0: 1, x1: YEARS, y0: 0, y1: 1, xlab: "年", ylab: "频率", xstep: wide ? 1 : 2, ystep: 0.2 }, [
    { pts: S.map((v, i) => [i + 1, v] as [number, number]), col: C.red, w: 2.6 },
    { pts: S.map((v, i) => [i + 1, 1 - v] as [number, number]), col: C.blue, w: 2.6 },
    { pts: hist.map((h, i) => [i + 1, h[0] + h[1]] as [number, number]), col: alpha(C.mute, 0.9), w: 1.8, dash: [5, 4] },
  ]);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(X(year), box.T);
  ctx.lineTo(X(year), box.T + box.H);
  ctx.stroke();
  for (const [v, col] of [
    [S[year - 1], C.red],
    [1 - S[year - 1], C.blue],
  ] as [number, string][]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(X(year), Y(v), 4.5, 0, 7);
    ctx.fill();
  }
  const leg: [string, string, number[]?][] = [
    ["S 基因频率", C.red],
    ["s 基因频率", C.blue],
    ["黑色个体比例", alpha(C.mute, 0.9), [5, 4]],
  ];
  let lx = box.L + 6;
  for (const [nm, col, dash] of leg) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.setLineDash(dash ?? []);
    ctx.beginPath();
    ctx.moveTo(lx, box.T - 32);
    ctx.lineTo(lx + 16, box.T - 32);
    ctx.stroke();
    ctx.setLineDash([]);
    txt(nm, lx + 20, box.T - 32, col, "left", "600 11px " + FF);
    ctx.font = "600 11px " + FF;
    lx += 20 + ctx.measureText(nm).width + 12;
  }
}

export type JhHandle = { set: (s: { env?: Env; year?: number; a?: number }) => void };
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

export function JinhuaSim({ ref }: { ref?: React.Ref<JhHandle> }) {
  const [env, setEnv] = React.useState<Env>("dark");
  const [a, setA] = React.useState(0.1);
  const [year, setYear] = React.useState(1);
  const [play, setPlay] = React.useState(false);
  const acc = React.useRef(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const hist = React.useMemo(() => history(START, a, env), [a, env]);
  useTicker(play, (dt) => {
    acc.current += dt;
    if (acc.current > 0.6) {
      acc.current = 0;
      if (year >= YEARS) setPlay(false);
      else setYear(year + 1);
    }
  });
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, hist, year, env), [hist, year, env]);
  React.useImperativeHandle(ref, () => ({
    set(s) {
      if (s.env) setEnv(s.env);
      if (s.a !== undefined) setA(s.a);
      setYear(s.year ?? 1);
      setPlay(false);
      bringIntoView(rootRef.current);
    },
  }));
  const g = hist[year - 1];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[560px] overflow-hidden rounded-lg border bg-background lg:h-[420px]">
          <canvas ref={canvasRef} role="img" aria-label={`桦尺蛾种群第 ${year} 年：S 基因频率 ${pct(Sfreq(g))}，s 基因频率 ${pct(1 - Sfreq(g))}`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          教材中的探究：第 1 年桦尺蛾种群中 SS 占 10%、Ss 占 20%、ss 占 70%（S 控制黑色，为显性）。树干变黑后，黑色个体每年增加 10%，浅色个体每年减少 10%。可以改变这个百分比，或把环境换回浅色树干。这是教材的简化算法：只按体色增减个体数，没有考虑交配后基因型的重新组合，所以只往后推算 10 年。
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="环境"
          value={env}
          options={[
            { value: "dark" as Env, label: "树干变黑" },
            { value: "light" as Env, label: "树干恢复浅色" },
          ]}
          onChange={(e) => (setEnv(e), setYear(1), setPlay(false))}
        />
        <LabeledSlider label="有利体色每年增加、不利体色每年减少" value={Math.round(a * 100)} display={`${Math.round(a * 100)}%`} min={0} max={20} step={1} onChange={(v) => (setA(v / 100), setPlay(false))} ariaLabel="选择强度" />
        <LabeledSlider label="年份" value={year} display={`第 ${year} 年`} min={1} max={YEARS} step={1} onChange={(v) => (setYear(v), setPlay(false))} ariaLabel="年份" />
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => (year >= YEARS ? (setYear(1), setPlay(true)) : setPlay(!play))}>{play ? "暂停" : year >= YEARS ? "重放" : "播放"}</Button>
          <Button variant="outline" onClick={() => (setPlay(false), setYear(Math.min(YEARS, year + 1)))}>
            下一年
          </Button>
        </div>
        <Readout
          cells={[
            { label: "SS", value: pct(g[0]) },
            { label: "Ss", value: pct(g[1]) },
            { label: "ss", value: pct(g[2]) },
            { label: "S 基因频率", value: pct(Sfreq(g)), tone: "red" },
            { label: "s 基因频率", value: pct(1 - Sfreq(g)), tone: "blue" },
          ]}
          cols={3}
        />
      </div>
    </div>
  );
}
