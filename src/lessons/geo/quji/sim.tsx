"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, plainText } from "../_kit";

/* ---------------- inter-basin water transfer (schematic, 亿 m³) ---------------- */

export const DEMAND = 300,
  LOCAL = 220,
  LOSS = 0.1;
export const shortage = (T: number, save: number) => Math.max(0, DEMAND * (1 - save) - LOCAL - T * (1 - LOSS));

/* ---------------- one river basin, upstream to downstream (schematic indices) ---------------- */

export function basin(veg: number, terrace: boolean, dams: boolean) {
  const sed = 100 * (1 - 0.55 * veg) * (terrace ? 0.6 : 1) * (dams ? 0.75 : 1);
  const peak = 100 * (1 - 0.35 * veg) * (dams ? 0.7 : 1);
  return { sed, peak };
}

type Mode = "water" | "basin";
export type QjCfg = { mode: Mode; T: number; save: number; veg: number; terrace: boolean; dams: boolean };
export const START: QjCfg = { mode: "water", T: 0, save: 0, veg: 0.3, terrace: false, dams: false };

function drawWater(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QjCfg) {
  const { txt, seg } = makePen(ctx, C);
  const box = { x: 60, y: 50, w: W - 90, h: H - 110 };
  const max = 340;
  const Y = (v: number) => box.y + box.h - (v / max) * box.h;
  const bw = Math.min(110, box.w / 4);
  const x1 = box.x + box.w * 0.25 - bw / 2,
    x2 = box.x + box.w * 0.72 - bw / 2;
  const need = DEMAND * (1 - c.save);
  // demand bar
  ctx.fillStyle = alpha(C.red, 0.2);
  ctx.fillRect(x1, Y(need), bw, Y(0) - Y(need));
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.strokeRect(x1, Y(need), bw, Y(0) - Y(need));
  txt(`需水 ${fm(need)}`, x1 + bw / 2, Y(need) - 10, C.red, "center", "700 12px " + FF);
  // supply stack
  ctx.fillStyle = alpha(C.blue, 0.75);
  ctx.fillRect(x2, Y(LOCAL), bw, Y(0) - Y(LOCAL));
  const got = c.T * (1 - LOSS);
  ctx.fillStyle = alpha("#3fa0a0", 0.75);
  ctx.fillRect(x2, Y(LOCAL + got), bw, Y(LOCAL) - Y(LOCAL + got));
  plainText(ctx, `本地水 ${LOCAL}`, x2 + bw / 2, Y(LOCAL / 2), "#ffffff", "center", "700 12px " + FF);
  if (got > 8) txt(`调入 ${fm(got)}`, x2 + bw / 2, Y(LOCAL + got / 2), C.ink, "center", "700 12px " + FF);
  const sh = shortage(c.T, c.save);
  if (sh > 0) {
    ctx.strokeStyle = C.red;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(x2, Y(LOCAL + got + sh), bw, Y(LOCAL + got) - Y(LOCAL + got + sh));
    ctx.setLineDash([]);
    txt(`缺 ${fm(sh)}`, x2 + bw / 2, Y(LOCAL + got + sh / 2), C.red, "center", "700 12px " + FF);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  seg(box.x, Y(0), box.x + box.w, Y(0));
  txt("需求", x1 + bw / 2, Y(0) + 14, C.ink, "center", "600 12px " + FF);
  txt("供给", x2 + bw / 2, Y(0) + 14, C.ink, "center", "600 12px " + FF);
  txt("某缺水地区一年的水资源供需（亿 m³，示意）", 10, 18, C.ink, "left", "600 13px " + FF);
  txt(`调水途中损失 ${LOSS * 100}%（蒸发、渗漏）`, 10, 36, C.mute, "left", "12px " + FF);
}

function drawBasin(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: QjCfg) {
  const { txt, seg } = makePen(ctx, C);
  const b = basin(c.veg, c.terrace, c.dams);
  const gy = H * 0.58;
  // longitudinal profile: mountains (upstream) → hills → plain → sea
  const prof = (u: number) => gy - (u < 0.35 ? 170 - 280 * u : u < 0.7 ? 72 - 140 * (u - 0.35) : 23 - 60 * (u - 0.7));
  ctx.fillStyle = "#c9b48a";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  for (let i = 0; i <= 100; i++) ctx.lineTo((W * i) / 100, prof(i / 100));
  ctx.lineTo(W, H * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = alpha("#3d8ad6", 0.9);
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) ctx.lineTo((W * i) / 100, prof(i / 100) - 2);
  ctx.stroke();
  // vegetation upstream
  const nTree = Math.round(c.veg * 14);
  for (let k = 0; k < nTree; k++) {
    const x = ((k + 0.5) / 14) * W * 0.35;
    const y = prof(x / W) - 2;
    ctx.fillStyle = "#3f8a4a";
    ctx.beginPath();
    ctx.moveTo(x, y - 18);
    ctx.lineTo(x - 7, y);
    ctx.lineTo(x + 7, y);
    ctx.closePath();
    ctx.fill();
  }
  if (c.terrace) {
    ctx.strokeStyle = "#8a6440";
    ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const x = W * (0.38 + k * 0.045);
      const y = prof(x / W);
      seg(x, y, x + W * 0.03, y);
    }
  }
  if (c.dams) {
    ctx.fillStyle = "#555";
    const x = W * 0.33;
    ctx.fillRect(x - 4, prof(0.33) - 26, 8, 26);
    txt("水库", x, prof(0.33) - 34, C.ink, "center", "600 11px " + FF);
  }
  const nr = W < 560;
  txt(nr ? "上游：涵养水源" : "上游：水源涵养、生态保护", W * 0.17, H * 0.68, C.ink, "center", "700 12px " + FF);
  txt(nr ? "中游：保持水土" : "中游：水土保持", W * 0.52, H * 0.68 + (nr ? 18 : 0), C.ink, "center", "700 12px " + FF);
  txt(nr ? "下游：防洪治污" : "下游：防洪、节水、治污", W * 0.85, H * 0.68, C.ink, "center", "700 12px " + FF);
  // indicator bars at the bottom
  const bars: [string, number, string][] = [
    ["下游河道泥沙", b.sed, "#9a6b12"],
    ["下游洪峰流量", b.peak, C.red],
  ];
  bars.forEach(([n, v, col], i) => {
    const y = H * 0.76 + i * 34;
    txt(n, 10, y + 9, C.ink, "left", "600 12px " + FF);
    ctx.fillStyle = alpha(col, 0.8);
    const x0 = 110;
    ctx.fillRect(x0, y, ((W - x0 - 60) * v) / 100, 18);
    txt(`${Math.round(v)}`, x0 + ((W - x0 - 60) * v) / 100 + 6, y + 9, col, "left", "700 12px " + FF);
  });
  txt(W < 560 ? "流域上中下游（示意，相对值）" : "流域上中下游（示意；指标为相对值，上游无植被、无工程时为 100）", 10, 18, C.ink, "left", "600 13px " + FF);
}

export type QjHandle = { go: (c: Partial<QjCfg>) => void };

export function QujiSim({ ref }: { ref?: React.Ref<QjHandle> }) {
  const [c, setC] = React.useState<QjCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<QjCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "water") drawWater(ctx, W, H, C, c);
      else drawBasin(ctx, W, H, C, c);
    },
    [c],
  );
  const sh = shortage(c.T, c.save);
  const b = basin(c.veg, c.terrace, c.dams);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[480px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "water" ? "跨流域调水与水资源供需示意图" : "流域上中下游协调发展示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型：数字为假设值，只表示变化趋势。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "water", label: "跨流域调水" }, { value: "basin", label: "流域协调发展" }]} />
        {c.mode === "water" ? (
          <>
            <LabeledSlider label="从外流域调入水量" ariaLabel="调水量" value={c.T} display={`${c.T} 亿 m³`} min={0} max={100} step={5} onChange={(T) => set({ T })} />
            <LabeledSlider label="节水（减少需水量）" ariaLabel="节水比例" value={c.save} display={`${Math.round(c.save * 100)}%`} min={0} max={0.2} step={0.01} onChange={(save) => set({ save })} />
            <Readout cols={2} cells={[{ label: "仍然缺水", value: sh > 0 ? `${fm(sh)} 亿 m³` : "不缺", tone: sh > 0 ? "red" : "blue" }]} />
            <p className="text-[14px] leading-relaxed">跨流域调水能缓解调入区的缺水，但工程投资大，可能影响调出区的生态和航运。调水要和节水、治污、提高用水效率结合：先节水后调水，先治污后通水。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="上游植被覆盖" ariaLabel="植被覆盖" value={c.veg} display={`${Math.round(c.veg * 100)}%`} min={0} max={1} step={0.05} onChange={(veg) => set({ veg })} />
            <Toggles
              items={[
                { key: "terrace", label: "中游修梯田、打淤地坝" },
                { key: "dams", label: "干流修建水库" },
              ]}
              value={{ terrace: c.terrace, dams: c.dams }}
              onChange={(k, on) => set({ [k]: on } as Partial<QjCfg>)}
            />
            <Readout
              cols={2}
              cells={[
                { label: "下游泥沙", value: `${Math.round(b.sed)}`, tone: "red" },
                { label: "下游洪峰", value: `${Math.round(b.peak)}`, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">流域是一个整体：上游植被破坏，中下游泥沙增多、河床抬高、洪涝加剧；上游保护生态，下游受益。所以要上下游统筹，建立生态补偿机制，由受益的下游支持上游的生态保护。</p>
          </>
        )}
      </div>
    </div>
  );
}
