"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- a non-renewable resource ---------------- */

export const R0 = 100,
  C0 = 2;
/** Remaining reserves year by year with consumption growing g per year and new discoveries a per year. */
export function reserves(g: number, a: number, years = 120) {
  const out = [R0];
  let R = R0;
  let c = C0;
  let end: number | null = null;
  for (let y = 1; y <= years; y++) {
    R = R - c + a;
    c *= 1 + g;
    if (R <= 0 && end === null) end = y;
    out.push(Math.max(0, R));
  }
  return { out, end };
}

/* ---------------- a renewable resource: a fish stock (logistic) ---------------- */

export const RG = 0.4,
  K = 100;
export const MSY = (RG * K) / 4;
export function fishery(H: number, years = 50) {
  let N = 80;
  const out = [N];
  for (let y = 1; y <= years; y++) {
    for (let k = 0; k < 10; k++) N = Math.max(0, N + 0.1 * (RG * N * (1 - N / K) - H));
    out.push(N);
  }
  return out;
}

type Mode = "non" | "fish";
export type CzCfg = { mode: Mode; g: number; a: number; H: number };
export const START: CzCfg = { mode: "non", g: 0.02, a: 0, H: 8 };

function chart(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, data: number[], ymax: number, col: string, xs: number, title: string, xl: string, extra?: (X: (t: number) => number, Y: (v: number) => number) => void) {
  const { txt, seg } = makePen(ctx, C);
  const box = { x: 50, y: 44, w: W - 70, h: H - 100 };
  const n = data.length - 1;
  const X = (t: number) => box.x + (t / n) * box.w,
    Y = (v: number) => box.y + box.h - (v / ymax) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let t = 0; t <= n; t += xs) txt(`${t}`, X(t), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let v = 0; v <= ymax; v += ymax / 4) {
    ctx.strokeStyle = C.grid;
    seg(box.x, Y(v), box.x + box.w, Y(v));
    txt(`${fm(v)}`, box.x - 6, Y(v), C.mute, "right", "11px " + FF);
  }
  extra?.(X, Y);
  ctx.strokeStyle = col;
  ctx.lineWidth = 3;
  ctx.beginPath();
  data.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
  ctx.stroke();
  txt(title, box.x, 18, C.ink, "left", "600 13px " + FF);
  txt(xl, box.x + box.w, box.y + box.h + 28, C.ink, "right", "600 12px " + FF);
}

function drawNon(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CzCfg) {
  const { txt } = makePen(ctx, C);
  const r = reserves(c.g, c.a);
  chart(ctx, W, H, C, r.out, 100, C.red, 20, "某种矿产的剩余储量（示意，开始时 = 100）", "年", (X, Y) => {
    // static case for comparison
    ctx.strokeStyle = alpha(C.ink, 0.35);
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let t = 0; t <= 120; t++) {
      const v = Math.max(0, R0 - C0 * t);
      if (t) ctx.lineTo(X(t), Y(v));
      else ctx.moveTo(X(t), Y(v));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    txt("虚线：消费量不变、无新发现", X(48), Y(8), C.mute, "center", "11px " + FF);
  });
}

function drawFish(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CzCfg) {
  const { txt, seg } = makePen(ctx, C);
  const data = fishery(c.H);
  chart(ctx, W, H, C, data, 100, C.blue, 10, "鱼类种群数量（示意，环境最多容纳 100）", "年", (X, Y) => {
    ctx.strokeStyle = alpha("#4f9a58", 0.6);
    ctx.setLineDash([5, 4]);
    seg(X(0), Y(K / 2), X(50), Y(K / 2));
    ctx.setLineDash([]);
    txt("种群为一半时增长最快", X(50) - 4, Y(K / 2) - 10, "#4f9a58", "right", "11px " + FF);
  });
}

export type CzHandle = { go: (c: Partial<CzCfg>) => void };

export function ChengzaiSim({ ref }: { ref?: React.Ref<CzHandle> }) {
  const [c, setC] = React.useState<CzCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<CzCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "non") drawNon(ctx, W, H, C, c);
      else drawFish(ctx, W, H, C, c);
    },
    [c],
  );
  const r = reserves(c.g, c.a);
  const f = fishery(c.H);
  const last = f[f.length - 1];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[460px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "non" ? "非可再生资源储量变化示意图" : "可再生资源（鱼类）在不同捕捞量下的变化示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型，数字都是假设的相对值。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "non", label: "非可再生资源" }, { value: "fish", label: "可再生资源" }]} />
        {c.mode === "non" ? (
          <>
            <LabeledSlider label="年消费量的增长率" ariaLabel="消费增长率" value={c.g} display={`${fm(c.g * 100)}%`} min={0} max={0.06} step={0.005} onChange={(g) => set({ g })} />
            <LabeledSlider label="每年新增探明储量" ariaLabel="新增探明" value={c.a} display={fm(c.a)} min={0} max={1.8} step={0.1} onChange={(a) => set({ a })} />
            <Readout cols={2} cells={[{ label: "大约多少年后耗尽", value: r.end ? `${r.end} 年` : "120 年内不会", tone: "red" }, { label: "静态储采比", value: `${R0 / C0} 年`, tone: "blue" }]} />
            <p className="text-[14px] leading-relaxed">矿产、化石能源等是非可再生资源，用一点少一点。消费量增长会让耗尽提前很多；勘探新储量、节约和循环利用、开发替代资源，可以延长使用年限。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="每年捕捞量" ariaLabel="捕捞量" value={c.H} display={fm(c.H)} min={0} max={16} step={0.5} onChange={(H) => set({ H })} />
            <Readout cols={2} cells={[{ label: "50 年后的种群", value: fm(last), tone: last < 5 ? "red" : "blue" }, { label: "最大持续产量", value: fm(MSY) }]} />
            <p className="text-[14px] leading-relaxed">鱼、森林、草场是可再生资源，但再生能力有限。捕捞量不超过它的再生能力（这里约为 {MSY}），资源可以永续利用；一旦超过，种群越来越少，直至崩溃，就再也“生”不出来了。所以有休渔期、禁渔区和捕捞配额。</p>
          </>
        )}
      </div>
    </div>
  );
}
