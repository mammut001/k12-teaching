"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- carbon neutrality (schematic, emissions in 2025 = 100) ---------------- */

export const Y0 = 2025,
  Y1 = 2075;
export const gross = (y: number, r: number) => 100 * Math.pow(1 - r, y - Y0);
export const sink = (y: number, s: number) => 10 + s * (y - Y0);
export function neutralYear(r: number, s: number) {
  for (let y = Y0; y <= Y1; y++) if (gross(y, r) <= sink(y, s)) return y;
  return null;
}

/* ---------------- sea-level rise on a low coast ---------------- */

/** Ground height (m) at distance x (km) inland: a low coastal plain rising slowly. */
export const ground = (x: number) => 0.4 + 0.05 * x + 0.002 * x * x;
export function floodedKm(rise: number, surge: boolean) {
  const level = rise + (surge ? 1.5 : 0);
  let x = 0;
  while (x < 30 && ground(x) < level) x += 0.1;
  return x;
}

type Mode = "carbon" | "sea";
export type TpCfg = { mode: Mode; r: number; s: number; rise: number; surge: boolean };
export const START: TpCfg = { mode: "carbon", r: 0.03, s: 0.6, rise: 0.5, surge: false };

function drawCarbon(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: TpCfg) {
  const { txt, seg } = makePen(ctx, C);
  const box = { x: 50, y: 44, w: W - 70, h: H - 100 };
  const X = (y: number) => box.x + ((y - Y0) / (Y1 - Y0)) * box.w,
    Yv = (v: number) => box.y + box.h - (v / 110) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let y = Y0; y <= Y1; y += 10) txt(`${y}`, X(y), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let v = 0; v <= 100; v += 25) {
    ctx.strokeStyle = C.grid;
    seg(box.x, Yv(v), box.x + box.w, Yv(v));
    txt(`${v}`, box.x - 6, Yv(v), C.mute, "right", "11px " + FF);
  }
  const line = (f: (y: number) => number, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let y = Y0; y <= Y1; y++) {
      const v = Math.min(110, f(y));
      if (y === Y0) ctx.moveTo(X(y), Yv(v));
      else ctx.lineTo(X(y), Yv(v));
    }
    ctx.stroke();
  };
  // shade the net emissions
  ctx.fillStyle = alpha(C.red, 0.12);
  ctx.beginPath();
  for (let y = Y0; y <= Y1; y++) ctx.lineTo(X(y), Yv(Math.min(110, gross(y, c.r))));
  for (let y = Y1; y >= Y0; y--) ctx.lineTo(X(y), Yv(Math.min(gross(y, c.r), sink(y, c.s))));
  ctx.closePath();
  ctx.fill();
  line((y) => gross(y, c.r), C.red, 3);
  line((y) => sink(y, c.s), "#4f9a58", 3);
  const ny = neutralYear(c.r, c.s);
  if (ny) {
    ctx.strokeStyle = C.ink;
    ctx.setLineDash([4, 4]);
    seg(X(ny), box.y, X(ny), box.y + box.h);
    ctx.setLineDash([]);
    const right = X(ny) > box.x + box.w - 130;
    txt(`${ny} 年实现碳中和`, X(ny) + (right ? -6 : 6), box.y + 14, C.ink, right ? "right" : "left", "700 12px " + FF);
  }
  txt("碳排放", X(Y0 + 3), Yv(gross(Y0 + 3, c.r)) - 12, C.red, "left", "700 12px " + FF);
  txt("森林等碳汇吸收", X(Y1 - 2), Yv(Math.min(105, sink(Y1 - 2, c.s))) - 12, "#4f9a58", "right", "700 12px " + FF);
  txt("二氧化碳排放与吸收（示意，2025 年排放 = 100）", box.x, 18, C.ink, "left", "600 13px " + FF);
}

function drawSea(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: TpCfg) {
  const { txt, seg } = makePen(ctx, C);
  const box = { x: 30, y: 40, w: W - 50, h: H - 100 };
  const XM = 30,
    ZM = 4;
  const X = (x: number) => box.x + (x / XM) * box.w,
    Z = (z: number) => box.y + box.h - ((z + 2) / (ZM + 2)) * box.h;
  const level = c.rise + (c.surge ? 1.5 : 0);
  const fx = floodedKm(c.rise, c.surge);
  // sea
  ctx.fillStyle = alpha("#3d8ad6", 0.55);
  ctx.fillRect(box.x - 30, Z(level), X(0) - box.x + 30, Z(-2) - Z(level));
  // land
  ctx.fillStyle = "#c9b48a";
  ctx.beginPath();
  ctx.moveTo(X(0), Z(-2));
  for (let i = 0; i <= 100; i++) ctx.lineTo(X((XM * i) / 100), Z(ground((XM * i) / 100)));
  ctx.lineTo(X(XM), Z(-2));
  ctx.closePath();
  ctx.fill();
  // flooded part
  if (fx > 0) {
    ctx.fillStyle = alpha("#3d8ad6", 0.55);
    ctx.beginPath();
    ctx.moveTo(X(0), Z(level));
    for (let i = 0; i <= 100; i++) {
      const x = (fx * i) / 100;
      ctx.lineTo(X(x), Z(ground(x)));
    }
    ctx.lineTo(X(fx), Z(level));
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  seg(box.x - 30, Z(0), X(XM), Z(0));
  ctx.setLineDash([]);
  txt("现在的平均海平面", X(XM) - 4, Z(0) - 10, C.blue, "right", "600 11px " + FF);
  // houses and farmland on the plain
  for (let k = 0; k < 8; k++) {
    const x = 2 + k * 3.5;
    const z = ground(x);
    const wet = x < fx;
    ctx.fillStyle = wet ? alpha("#b2502e", 0.35) : "#b2502e";
    ctx.fillRect(X(x) - 6, Z(z) - 12, 12, 12);
  }
  for (let km = 0; km <= XM; km += 5) txt(`${km}`, X(km), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  txt("距海岸 / km（地面高度放大显示）", box.x + box.w, box.y + box.h + 28, C.ink, "right", "600 12px " + FF);
  txt(`低平海岸：海水可淹到离岸约 ${fm(fx)} km 处`, 10, 18, C.ink, "left", "600 13px " + FF);
}

export type TpHandle = { go: (c: Partial<TpCfg>) => void };

export function TanpaifangSim({ ref }: { ref?: React.Ref<TpHandle> }) {
  const [c, setC] = React.useState<TpCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<TpCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "carbon") drawCarbon(ctx, W, H, C, c);
      else drawSea(ctx, W, H, C, c);
    },
    [c],
  );
  const ny = neutralYear(c.r, c.s);
  const fx = floodedKm(c.rise, c.surge);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[460px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "carbon" ? "碳排放与碳汇示意图" : "海平面上升淹没低平海岸示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型：数字都是假设的相对值，不是预测。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "carbon", label: "碳达峰与碳中和" }, { value: "sea", label: "海平面上升" }]} />
        {c.mode === "carbon" ? (
          <>
            <LabeledSlider label="每年减排的比例" ariaLabel="减排比例" value={c.r} display={`${fm(c.r * 100)}%`} min={0} max={0.08} step={0.005} onChange={(r) => set({ r })} />
            <LabeledSlider label="碳汇每年增加（植树造林等）" ariaLabel="碳汇增加" value={c.s} display={fm(c.s)} min={0} max={1.5} step={0.05} onChange={(s) => set({ s })} />
            <Readout cols={2} cells={[{ label: "实现碳中和", value: ny ? `${ny} 年` : `${Y1} 年前做不到`, tone: ny ? "blue" : "red" }, { label: `${Y1} 年净排放`, value: fm(Math.max(0, gross(Y1, c.r) - sink(Y1, c.s))) }]} />
            <p className="text-[14px] leading-relaxed">碳中和：二氧化碳的排放量与吸收量（碳汇）相互抵消，净排放为零。途径：调整能源结构，发展风能、太阳能等清洁能源；提高能源利用效率；植树造林、保护湿地增加碳汇；发展碳捕集和封存技术。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="海平面上升" ariaLabel="海平面上升" value={c.rise} display={`${fm(c.rise)} m`} min={0} max={1.5} step={0.05} onChange={(rise) => set({ rise })} />
            <Toggles items={[{ key: "surge", label: "叠加一次风暴潮（+1.5 m）" }]} value={{ surge: c.surge }} onChange={(_k, on) => set({ surge: on })} />
            <Readout cols={2} cells={[{ label: "海水可到达离岸", value: `${fm(fx)} km`, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">全球变暖使海水受热膨胀、冰川和冰盖融化，海平面上升。低平的三角洲和沿海平原首先受影响：土地被淹、海水入侵、土壤盐碱化，风暴潮灾害加剧，威胁沿海人口和经济。</p>
          </>
        )}
      </div>
    </div>
  );
}
