"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- a polluted river ---------------- */

export const QE = 2; // m³/s of effluent
export const CE = 60; // mg/L in untreated effluent
export const CR = 1; // mg/L upstream
export const HALF = 20; // km over which the concentration halves (self-purification)
export const STD = 3; // mg/L water-quality limit
export const INTAKE = 20; // km downstream: a town's water intake
export const mixC = (qr: number, treat: number) => (QE * CE * (1 - treat) + qr * CR) / (QE + qr);
export const downC = (c0: number, x: number) => c0 * Math.pow(0.5, x / HALF);

/* ---------------- linear vs circular economy ---------------- */

export const flows = (r: number) => ({ extract: 100 * (1 - r), waste: 100 * (1 - r), recycled: 100 * r });

type Mode = "river" | "loop";
export type HjCfg = { mode: Mode; qr: number; treat: number; r: number };
export const START: HjCfg = { mode: "river", qr: 38, treat: 0, r: 0 };

function drawRiver(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: HjCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  // plan strip
  const ry = 84;
  ctx.fillStyle = alpha("#3d8ad6", 0.75);
  ctx.fillRect(20, ry - 10, W - 40, 20);
  const c0 = mixC(c.qr, c.treat);
  const XM = 100;
  const X = (x: number) => 40 + (x / XM) * (W - 70);
  for (let i = 0; i < 100; i++) {
    const x = i;
    const v = downC(c0, x);
    const t = Math.min(1, v / 8);
    ctx.fillStyle = `rgba(${Math.round(90 + 110 * t)},${Math.round(130 - 20 * t)},${Math.round(60 + 20 * (1 - t))},${0.15 + 0.6 * t})`;
    ctx.fillRect(X(x), ry - 10, X(x + 1) - X(x) + 0.5, 20);
  }
  ctx.fillStyle = "#555";
  ctx.fillRect(X(0) - 12, ry - 34, 24, 18);
  seg(X(0), ry - 16, X(0), ry - 8);
  txt("工厂排污口", X(0), ry - 44, C.ink, "center", "600 12px " + FF);
  dot(X(INTAKE), ry + 18, 6, C.blue, "#ffffff");
  txt("下游城镇取水口", X(INTAKE), ry + 34, C.blue, "center", "600 12px " + FF);
  txt("水流 →", W - 24, ry - 20, C.ink, "right", "600 12px " + FF);
  // concentration chart
  const box = { x: 50, y: ry + 64, w: W - 70, h: H - ry - 110 };
  const XX = (x: number) => box.x + (x / XM) * box.w;
  const vmax = Math.max(8, c0 * 1.1);
  const Y = (v: number) => box.y + box.h - (v / vmax) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let x = 0; x <= XM; x += 20) txt(`${x}`, XX(x), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let v = 0; v <= vmax; v += vmax > 20 ? 10 : 2) txt(`${v}`, box.x - 6, Y(v), C.mute, "right", "11px " + FF);
  ctx.fillStyle = alpha(C.red, 0.08);
  ctx.fillRect(box.x, box.y, box.w, Y(STD) - box.y);
  ctx.strokeStyle = C.red;
  ctx.setLineDash([6, 4]);
  seg(box.x, Y(STD), box.x + box.w, Y(STD));
  ctx.setLineDash([]);
  txt(`水质标准 ${STD} mg/L`, box.x + box.w - 4, Y(STD) - 9, C.red, "right", "600 11px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const x = (XM * i) / 200;
    if (i) ctx.lineTo(XX(x), Y(downC(c0, x)));
    else ctx.moveTo(XX(x), Y(downC(c0, x)));
  }
  ctx.stroke();
  const ci = downC(c0, INTAKE);
  dot(XX(INTAKE), Y(ci), 6, ci > STD ? C.red : C.blue, "#ffffff");
  txt("污染物浓度 / （mg/L）", box.x, box.y - 10, C.ink, "left", "600 12px " + FF);
  txt("距排污口 / km", box.x + box.w, box.y + box.h + 26, C.ink, "right", "600 12px " + FF);
  txt("河流的自净作用（示意）", 10, 16, C.ink, "left", "600 13px " + FF);
}

function drawLoop(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: HjCfg) {
  const { txt, arrow } = makePen(ctx, C);
  const f = flows(c.r);
  const narrow = W < 560;
  const bw = narrow ? 92 : 130,
    bh = 46;
  const y = H * 0.42;
  const xs = [W * 0.14, W * 0.5, W * 0.86];
  const names = ["自然资源", "生产与消费", "废弃物"];
  const k = 0.12;
  // flows (arrow width ∝ amount)
  arrow(xs[0] + bw / 2, y, xs[1] - bw / 2 - 4, y, "#9a6b12", Math.max(1.5, f.extract * k), false);
  arrow(xs[1] + bw / 2, y, xs[2] - bw / 2 - 4, y, C.red, Math.max(1.5, f.waste * k), false);
  if (c.r > 0.01) {
    ctx.strokeStyle = "#4f9a58";
    ctx.lineWidth = Math.max(1.5, f.recycled * k);
    ctx.beginPath();
    ctx.moveTo(xs[1] + bw * 0.3, y + bh / 2 + 4);
    ctx.bezierCurveTo(xs[1] + bw * 0.9, y + 150, xs[1] - bw * 0.9, y + 150, xs[1] - bw * 0.3, y + bh / 2 + 10);
    ctx.stroke();
    arrow(xs[1] - bw * 0.36, y + bh / 2 + 22, xs[1] - bw * 0.3, y + bh / 2 + 6, "#4f9a58", 3);
    txt(`再生资源 ${fm(f.recycled)}`, xs[1], y + 118, "#4f9a58", "center", "700 13px " + FF);
  }
  names.forEach((n, i) => {
    ctx.fillStyle = i === 1 ? alpha(C.blue, 0.15) : i === 0 ? alpha("#9a6b12", 0.15) : alpha(C.red, 0.12);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(xs[i] - bw / 2, y - bh / 2, bw, bh, 8);
    ctx.fill();
    ctx.stroke();
    txt(n, xs[i], y, C.ink, "center", "700 14px " + FF);
  });
  txt(`开采 ${fm(f.extract)}`, (xs[0] + xs[1]) / 2, y - 26, "#9a6b12", "center", "700 13px " + FF);
  txt(`排放 ${fm(f.waste)}`, (xs[1] + xs[2]) / 2, y - 26, C.red, "center", "700 13px " + FF);
  txt(c.r < 0.01 ? "线性经济：资源 → 产品 → 废弃物" : "循环经济：资源 → 产品 → 再生资源 → 产品", 10, 16, C.ink, "left", "700 13px " + FF);
  txt("每生产 100 份产品所用的物质（示意，箭头粗细表示数量）", 10, 36, C.mute, "left", "12px " + FF);
}

export type HjHandle = { go: (c: Partial<HjCfg>) => void };

export function HuanjingSim({ ref }: { ref?: React.Ref<HjHandle> }) {
  const [c, setC] = React.useState<HjCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<HjCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "river") drawRiver(ctx, W, H, C, c);
      else drawLoop(ctx, W, H, C, c);
    },
    [c],
  );
  const c0 = mixC(c.qr, c.treat);
  const ci = downC(c0, INTAKE);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "river" ? "河流污染与自净示意图" : "线性经济与循环经济示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型：假设污染物与河水立即混合均匀，之后浓度每流过 {HALF} km 降低一半。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "river", label: "河流污染与自净" }, { value: "loop", label: "循环经济" }]} />
        {c.mode === "river" ? (
          <>
            <Seg label="河流流量" value={c.qr} onChange={(qr) => set({ qr })} options={[{ value: 38, label: "丰水期 38 m³/s" }, { value: 13, label: "枯水期 13 m³/s" }]} />
            <LabeledSlider label="工厂废水处理（去除污染物）" ariaLabel="处理率" value={c.treat} display={`${Math.round(c.treat * 100)}%`} min={0} max={1} step={0.05} onChange={(treat) => set({ treat })} />
            <Readout
              cols={2}
              cells={[
                { label: "排污口下方浓度", value: `${fm(c0)} mg/L`, tone: c0 > STD ? "red" : "blue" },
                { label: "取水口浓度", value: `${fm(ci)} mg/L`, tone: ci > STD ? "red" : "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">河流通过稀释、沉淀、微生物分解等过程净化污染物，但自净能力（环境容量）是有限的。枯水期流量小，稀释能力弱，同样的排放更容易超标。治本的办法是从源头减少排放。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="废弃物回收再利用的比例" ariaLabel="回收比例" value={c.r} display={`${Math.round(c.r * 100)}%`} min={0} max={0.9} step={0.05} onChange={(r) => set({ r })} />
            <Readout
              cols={2}
              cells={[
                { label: "需要开采的资源", value: fm(flows(c.r).extract), tone: "red" },
                { label: "排放的废弃物", value: fm(flows(c.r).waste), tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">循环经济遵循“减量化、再利用、再循环”原则，把“资源—产品—废弃物”的单向流动变成“资源—产品—再生资源”的循环，同时减少资源消耗和污染排放。</p>
          </>
        )}
      </div>
    </div>
  );
}
