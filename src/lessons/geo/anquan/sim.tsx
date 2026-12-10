"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- grain security (schematic country, population 10 亿) ---------------- */

export const POP = 10; // 亿人
export const GRAIN_SHARE = 0.7; // share of sown area used for grain
/** Grain output (亿 t): farmland A (亿亩) × multiple cropping m × share × yield y (kg/亩). */
export const grainOut = (A: number, m: number, y: number) => (A * m * GRAIN_SHARE * y) / 1000; // A×10⁸ 亩 × y kg = A·y×10⁸ kg; 1 亿 t = 10¹¹ kg
export const grainNeed = (per: number) => (POP * per) / 1000; // 亿 t
export const landFor = (ratio: number, m: number, y: number, per: number) => (ratio * grainNeed(per) * 1000) / (m * GRAIN_SHARE * y);

/* ---------------- energy security ---------------- */

export function energyRisk(dep: number, sources: number, days: number) {
  const conc = 1 / Math.sqrt(sources);
  const buffer = Math.min(1, days / 90);
  const x = dep * (0.5 + 0.5 * conc) * (1 - 0.5 * buffer);
  return { x, name: x < 0.15 ? "低" : x < 0.3 ? "中" : x < 0.45 ? "较高" : "高" };
}

type Mode = "grain" | "energy";
export type AqCfg = { mode: Mode; A: number; m: number; y: number; per: number; prod: number; sources: number; days: number };
export const START: AqCfg = { mode: "grain", A: 14, m: 1.2, y: 380, per: 450, prod: 30, sources: 3, days: 30 };

function drawGrain(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: AqCfg) {
  const { txt, seg } = makePen(ctx, C);
  const out = grainOut(c.A, c.m, c.y),
    need = grainNeed(c.per);
  const box = { x: 60, y: 50, w: W - 90, h: H * 0.48 };
  const max = Math.max(out, need) * 1.15;
  const Y = (v: number) => box.y + box.h - (v / max) * box.h;
  const bw = Math.min(110, box.w / 4);
  const x1 = box.x + box.w * 0.28 - bw / 2,
    x2 = box.x + box.w * 0.72 - bw / 2;
  ctx.fillStyle = alpha("#c8a23a", 0.85);
  ctx.fillRect(x1, Y(out), bw, Y(0) - Y(out));
  ctx.fillStyle = alpha(C.red, 0.25);
  ctx.fillRect(x2, Y(need), bw, Y(0) - Y(need));
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.strokeRect(x2, Y(need), bw, Y(0) - Y(need));
  txt(`产量 ${fm(out)} 亿 t`, x1 + bw / 2, Y(out) - 10, "#8a6d10", "center", "700 12px " + FF);
  txt(`需求 ${fm(need)} 亿 t`, x2 + bw / 2, Y(need) - 10, C.red, "center", "700 12px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  seg(box.x, Y(0), box.x + box.w, Y(0));
  // farmland gauge with the red line for 95 % self-sufficiency
  const gy = H * 0.74,
    gx0 = 60,
    gx1 = W - 40;
  const GX = (a: number) => gx0 + ((a - 10) / 12) * (gx1 - gx0);
  ctx.fillStyle = alpha("#5f9a4a", 0.3);
  ctx.fillRect(gx0, gy, gx1 - gx0, 18);
  ctx.fillStyle = "#5f9a4a";
  ctx.fillRect(gx0, gy, GX(c.A) - gx0, 18);
  const red = landFor(0.95, c.m, c.y, c.per);
  if (red >= 10 && red <= 22) {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    seg(GX(red), gy - 10, GX(red), gy + 28);
    txt(`自给率 95% 需要 ${fm(red)} 亿亩`, GX(red), gy + 40, C.red, "center", "700 12px " + FF);
  }
  for (let a = 10; a <= 22; a += 4) txt(`${a}`, GX(a), gy - 10, C.mute, "center", "11px " + FF);
  txt("耕地面积 / 亿亩", gx0, gy - 26, C.ink, "left", "600 12px " + FF);
  txt(`某国（人口 ${POP} 亿，示意）的粮食供需`, 10, 18, C.ink, "left", "600 13px " + FF);
}

function drawEnergy(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: AqCfg) {
  const { txt } = makePen(ctx, C);
  const dep = 1 - c.prod / 100;
  const cx = W * (W < 560 ? 0.5 : 0.32),
    cy = H * 0.42,
    R = Math.min(W * 0.24, H * 0.3);
  // domestic slice
  let a0 = -Math.PI / 2;
  const slice = (frac: number, col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a0, a0 + frac * 2 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    a0 += frac * 2 * Math.PI;
  };
  slice(1 - dep, "#4f9a58");
  const cols = ["#d0352b", "#e0a030", "#7d6fb0", "#1f63b8", "#b2502e", "#3fa0a0", "#888", "#c84f8a"];
  for (let i = 0; i < c.sources; i++) slice(dep / c.sources, cols[i]);
  txt(`国内生产 ${Math.round(c.prod)}%`, cx, cy + R + 16, "#2f6f3a", "center", "700 12px " + FF);
  txt(`进口 ${Math.round(dep * 100)}%，来自 ${c.sources} 个地区`, cx, cy + R + 34, C.red, "center", "700 12px " + FF);
  // reserve tank
  const tx = W < 560 ? W / 2 - 20 : W * 0.74,
    ty = W < 560 ? H * 0.84 : H * 0.2,
    th = W < 560 ? 0 : H * 0.5;
  if (W >= 560) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, 40, th);
    ctx.fillStyle = alpha("#555", 0.75);
    const f = Math.min(1, c.days / 120);
    ctx.fillRect(tx + 2, ty + th * (1 - f), 36, th * f);
    txt(`战略储备 ${c.days} 天`, tx + 20, ty + th + 16, C.ink, "center", "700 12px " + FF);
  } else txt(`战略储备 ${c.days} 天`, tx + 20, ty, C.ink, "center", "700 12px " + FF);
  txt("某国石油的来源（示意）", 10, 18, C.ink, "left", "600 13px " + FF);
}

export type AqHandle = { go: (c: Partial<AqCfg>) => void };

export function AnquanSim({ ref }: { ref?: React.Ref<AqHandle> }) {
  const [c, setC] = React.useState<AqCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<AqCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "grain") drawGrain(ctx, W, H, C, c);
      else drawEnergy(ctx, W, H, C, c);
    },
    [c],
  );
  const self = grainOut(c.A, c.m, c.y) / grainNeed(c.per);
  const risk = energyRisk(1 - c.prod / 100, c.sources, c.days);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "grain" ? "粮食供需与耕地示意图" : "石油来源与能源安全示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意：“某国”的数字都是假设的，只用来说明关系。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "grain", label: "耕地与粮食安全" }, { value: "energy", label: "能源安全" }]} />
        {c.mode === "grain" ? (
          <>
            <LabeledSlider label="耕地面积" ariaLabel="耕地面积" value={c.A} display={`${c.A} 亿亩`} min={10} max={22} step={0.5} onChange={(A) => set({ A })} />
            <LabeledSlider label="粮食单产" ariaLabel="粮食单产" value={c.y} display={`${c.y} kg/亩`} min={250} max={550} step={10} onChange={(y) => set({ y })} />
            <LabeledSlider label="复种指数（一年种几季）" ariaLabel="复种指数" value={c.m} display={fm(c.m)} min={1} max={1.8} step={0.05} onChange={(m) => set({ m })} />
            <LabeledSlider label="人均粮食需求（含饲料等）" ariaLabel="人均需求" value={c.per} display={`${c.per} kg`} min={350} max={600} step={10} onChange={(per) => set({ per })} />
            <Readout cols={2} cells={[{ label: "粮食自给率", value: `${Math.round(self * 100)}%`, tone: self < 0.95 ? "red" : "blue" }]} />
            <p className="text-[14px] leading-relaxed">耕地是粮食生产的根本。城镇扩张、建设占用、土壤退化都在减少耕地，所以要守住耕地保护红线，建设高标准农田，提高单产，同时适度利用国际市场。生活水平提高，饲料粮需求增加，人均需求也会上升。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="国内产量占消费量的比例" ariaLabel="国内产量比例" value={c.prod} display={`${c.prod}%`} min={0} max={100} step={5} onChange={(prod) => set({ prod })} />
            <LabeledSlider label="进口来源地区数" ariaLabel="进口来源数" value={c.sources} display={`${c.sources} 个`} min={1} max={8} step={1} onChange={(sources) => set({ sources })} />
            <LabeledSlider label="战略储备可用天数" ariaLabel="储备天数" value={c.days} display={`${c.days} 天`} min={0} max={120} step={5} onChange={(days) => set({ days })} />
            <Readout
              cols={2}
              cells={[
                { label: "对外依存度", value: `${100 - c.prod}%`, tone: "red" },
                { label: "供应风险（示意）", value: risk.name, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">对外依存度越高、进口来源越集中、运输通道越单一，能源供应越容易受国际局势影响。保障措施：增加国内勘探开发、进口来源和通道多元化、建立战略储备、发展新能源、节能提效。</p>
          </>
        )}
      </div>
    </div>
  );
}
