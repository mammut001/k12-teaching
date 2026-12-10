"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- a resource-based city ---------------- */

export const mining = (t: number) => 100 * Math.exp(-Math.pow((t - 25) / 13, 2));
export const newInd = (t: number, t0: number) => (t < t0 ? 0 : 90 / (1 + Math.exp(-(t - t0 - 12) / 4)));
export const economy = (t: number, t0: number) => 20 + 0.8 * mining(t) + newInd(t, t0);

/* ---------------- grazing on a grassland (logistic vegetation, schematic) ---------------- */

export function graze(density: number, dry: boolean, years = 30) {
  const K0 = dry ? 0.6 : 1;
  const r = 0.5;
  const g = 0.12 * density;
  let V = 0.8 * K0;
  const out = [V];
  for (let y = 1; y <= years; y++) {
    for (let k = 0; k < 10; k++) {
      const K = V < 0.2 ? K0 * 0.5 : K0; // bare sand is blown away: the land degrades
      V += 0.1 * (r * V * (1 - V / K) - g * V);
      V = Math.max(0, V);
    }
    out.push(V);
  }
  return out;
}

type Mode = "city" | "grass";
export type ZyCfg = { mode: Mode; t0: number; t: number; density: number; dry: boolean };
export const START: ZyCfg = { mode: "city", t0: 40, t: 60, density: 2, dry: false };

function drawCity(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZyCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 50, y: 40, w: W - 70, h: H - 96 };
  const X = (t: number) => box.x + (t / 70) * box.w,
    Y = (v: number) => box.y + box.h - (v / 160) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let t = 0; t <= 70; t += 10) txt(`${t}`, X(t), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  const line = (f: (t: number) => number, col: string, w: number, dash: number[] = []) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const t = (70 * i) / 140;
      if (i) ctx.lineTo(X(t), Y(f(t)));
      else ctx.moveTo(X(t), Y(f(t)));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };
  line(mining, "#555", 2);
  line((t) => newInd(t, c.t0), "#4f9a58", 2);
  line((t) => economy(t, 200), alpha(C.red, 0.6), 2, [6, 4]);
  line((t) => economy(t, c.t0), C.red, 3.5);
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.setLineDash([3, 4]);
  seg(X(c.t0), box.y, X(c.t0), box.y + box.h);
  ctx.setLineDash([]);
  txt("开始转型", X(c.t0) + 4, box.y + 12, C.ink, "left", "600 11px " + FF);
  dot(X(c.t), Y(economy(c.t, c.t0)), 6, C.red, "#ffffff");
  txt("采矿业产值", X(25), Y(mining(25)) - 12, "#555", "center", "600 12px " + FF);
  txt("接续替代产业", X(Math.min(W < 560 ? 52 : 64, c.t0 + 22)), Y(newInd(Math.min(W < 560 ? 52 : 64, c.t0 + 22), c.t0)) - 12, "#4f9a58", "center", "600 12px " + FF);
  txt("城市经济总量", X(8), Y(economy(8, c.t0)) - 12, C.red, "left", "700 12px " + FF);
  txt("虚线：不转型", X(62), Y(economy(62, 200)) + 14, alpha(C.red, 0.8), "center", "600 11px " + FF);
  txt("资源型城市的生命周期（示意）", box.x, 18, C.ink, "left", "600 13px " + FF);
  txt("开采年数 / 年", box.x + box.w, box.y + box.h + 28, C.ink, "right", "600 12px " + FF);
}

function drawGrass(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZyCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const v = graze(c.density, c.dry);
  const box = { x: 50, y: 58, w: W - 70, h: H * 0.55 - 58 };
  const X = (y: number) => box.x + (y / 30) * box.w,
    Y = (x: number) => box.y + box.h - x * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = alpha("#c9a878", 0.25);
  ctx.fillRect(box.x, Y(0.2), box.w, Y(0) - Y(0.2));
  txt("覆盖度低于 20%：风蚀加剧，土地沙化", box.x + box.w - 6, Y(0.1), "#9a6b12", "right", "600 11px " + FF);
  for (let x = 0; x <= 1; x += 0.25) txt(`${x * 100}%`, box.x - 6, Y(x), C.mute, "right", "11px " + FF);
  for (let y = 0; y <= 30; y += 10) txt(`${y}`, X(y), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  ctx.strokeStyle = "#4f9a58";
  ctx.lineWidth = 3;
  ctx.beginPath();
  v.forEach((x, i) => (i ? ctx.lineTo(X(i), Y(x)) : ctx.moveTo(X(i), Y(x))));
  ctx.stroke();
  dot(X(30), Y(v[30]), 6, "#4f9a58", "#ffffff");
  txt("植被覆盖度", box.x, box.y - 12, C.ink, "left", "600 12px " + FF);
  txt("年", box.x + box.w, box.y + box.h + 26, C.ink, "right", "600 12px " + FF);
  // a strip of land
  const gy = H - 16,
    sy = H * 0.66;
  const cover = v[30];
  ctx.fillStyle = cover < 0.2 ? "#e6cf9d" : "#c9b48a";
  ctx.fillRect(0, gy - 20, W, 20);
  const n = Math.round(cover * 40);
  ctx.strokeStyle = "#4f9a58";
  ctx.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const x = ((i * 37) % 100) / 100 * W + 6;
    seg(x, gy - 20, x + 3, gy - 34);
    seg(x + 4, gy - 20, x + 2, gy - 30);
  }
  const sheep = Math.round(c.density * 4);
  for (let i = 0; i < sheep; i++) {
    const x = 20 + ((i * 53) % 97) / 97 * (W - 40),
      y = gy - 30 - ((i * 29) % 3) * 6;
    ctx.fillStyle = "#f4f1ea";
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 6, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (cover < 0.2) {
    ctx.strokeStyle = alpha("#c9a878", 0.8);
    ctx.lineWidth = 2;
    for (let k = 0; k < 5; k++) seg(30 + k * 60, sy + 10 + k * 6, 90 + k * 60, sy + 4 + k * 6);
    txt("风沙", 14, sy + 10, "#9a6b12", "left", "700 12px " + FF);
  }
  txt(`30 年后植被覆盖度约 ${Math.round(cover * 100)}%`, 10, 18, C.ink, "left", "600 13px " + FF);
}

export type ZyHandle = { go: (c: Partial<ZyCfg>) => void };

export function ZiyuanSim({ ref }: { ref?: React.Ref<ZyHandle> }) {
  const [c, setC] = React.useState<ZyCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<ZyCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "city") drawCity(ctx, W, H, C, c);
      else drawGrass(ctx, W, H, C, c);
    },
    [c],
  );
  const v = graze(c.density, c.dry);
  const peak = economy(25, c.t0);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "city" ? "资源型城市转型示意图" : "草原放牧与植被覆盖度示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型：只表示变化趋势，不代表某个具体城市或草原。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "city", label: "资源型城市转型" }, { value: "grass", label: "草原的合理载畜" }]} />
        {c.mode === "city" ? (
          <>
            <LabeledSlider label="开始转型的时间" ariaLabel="转型时间" value={c.t0} display={`开采第 ${c.t0} 年`} min={5} max={60} step={1} onChange={(t0) => set({ t0 })} />
            <LabeledSlider label="现在是" ariaLabel="当前时间" value={c.t} display={`第 ${c.t} 年`} min={0} max={70} step={1} onChange={(t) => set({ t })} />
            <Readout
              cols={2}
              cells={[
                { label: "城市经济总量", value: fm(economy(c.t, c.t0)), tone: "red" },
                { label: "相当于高峰期的", value: `${Math.round((economy(c.t, c.t0) / peak) * 100)}%`, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">资源型城市依托矿产开采兴起，产业单一。资源枯竭后，如果没有接续产业，经济会衰退、失业增加。越早在资源开采的旺盛期培育替代产业，转型越平稳。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="载畜量" ariaLabel="载畜量" value={c.density} display={`每公顷 ${c.density} 只羊`} min={0} max={4} step={0.1} onChange={(density) => set({ density })} />
            <Seg label="降水" value={c.dry ? "d" : "n"} onChange={(x) => set({ dry: x === "d" })} options={[{ value: "n", label: "正常年景" }, { value: "d", label: "连续干旱" }]} />
            <Readout cols={2} cells={[{ label: "30 年后植被覆盖度", value: `${Math.round(v[30] * 100)}%`, tone: v[30] < 0.2 ? "red" : "blue" }, { label: "状态", value: v[30] < 0.2 ? "严重沙化" : v[30] < 0.5 ? "退化" : "良好" }]} />
            <p className="text-[14px] leading-relaxed">过度放牧使草被破坏、地表裸露，风蚀加剧，土地沙化后草更难恢复，形成恶性循环。治理要“以草定畜”，实行轮牧、休牧、禁牧，退耕还林还草，建设防护林。干旱年份要相应减少牲畜。</p>
          </>
        )}
      </div>
    </div>
  );
}
