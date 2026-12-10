"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha } from "../_kit";

/* ---------------- industrial transfer (schematic) ---------------- */

export const wageA = (t: number) => 1 + 0.08 * t; // developed region
export const wageB = (t: number) => 0.5 + 0.025 * t; // less developed region
/** Share of firms that have moved from A to B: labour share l of costs; moving makes sense when savings exceed extra costs. */
export function moved(t: number, l: number) {
  const gap = l * (wageA(t) - wageB(t)) - 0.35;
  return Math.max(0, Math.min(1, gap / 0.5));
}

/* ---------------- a core city and its hinterland ---------------- */

export const TOWNS = Array.from({ length: 36 }, (_, i) => {
  const a = i * 2.399963; // golden angle
  const r = 20 + 280 * Math.sqrt((i + 0.5) / 36);
  return { x: r * Math.cos(a), y: r * Math.sin(a), hsr: i % 3 === 0 };
});
export type Net = "road" | "freeway" | "hsr";
export const SPEED: Record<Net, number> = { road: 60, freeway: 100, hsr: 250 };
export const hoursTo = (t: (typeof TOWNS)[number], net: Net) => {
  const d = Math.hypot(t.x, t.y);
  const v = net === "hsr" ? (t.hsr ? SPEED.hsr : SPEED.freeway) : SPEED[net];
  return d / v + (net === "hsr" && t.hsr ? 0.25 : 0);
};

type Mode = "move" | "core";
export type CyCfg = { mode: Mode; t: number; net: Net };
export const START: CyCfg = { mode: "move", t: 10, net: "road" };

function drawMove(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CyCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 50, y: 58, w: W - 70, h: H * 0.5 - 58 };
  const X = (t: number) => box.x + (t / 30) * box.w,
    Y = (v: number) => box.y + box.h - (v / 3.5) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let t = 0; t <= 30; t += 10) txt(`${t}`, X(t), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  const line = (f: (t: number) => number, col: string) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i / 2), Y(f(i / 2)));
    ctx.stroke();
  };
  line(wageA, C.red);
  line(wageB, C.blue);
  txt("发达地区 A 的工资", X(26), Y(wageA(26)) - 12, C.red, "right", "700 12px " + FF);
  txt("欠发达地区 B 的工资", X(26), Y(wageB(26)) + 14, C.blue, "right", "700 12px " + FF);
  ctx.strokeStyle = alpha(C.ink, 0.6);
  ctx.setLineDash([4, 4]);
  seg(X(c.t), box.y, X(c.t), box.y + box.h);
  ctx.setLineDash([]);
  dot(X(c.t), Y(wageA(c.t)), 5, C.red);
  dot(X(c.t), Y(wageB(c.t)), 5, C.blue);
  txt("工资水平（相对）", box.x, box.y - 12, C.ink, "left", "600 12px " + FF);
  txt("年", box.x + box.w, box.y + box.h + 26, C.ink, "right", "600 12px " + FF);
  // factories in A and B
  const kinds: { name: string; l: number; col: string }[] = [
    { name: "劳动密集型（服装、玩具）", l: 0.6, col: "#e0a030" },
    { name: "资本、技术密集型（芯片、精密仪器）", l: 0.15, col: "#7d6fb0" },
  ];
  const fy = H * 0.62;
  const colW = (W - 40) / 2;
  txt("地区 A", 20 + colW / 2, fy - 16, C.red, "center", "700 13px " + FF);
  txt("地区 B", 20 + colW * 1.5, fy - 16, C.blue, "center", "700 13px " + FF);
  kinds.forEach((k, j) => {
    const m = moved(c.t, k.l);
    const n = 10;
    const nb = Math.round(m * n);
    const y = fy + 14 + j * 58;
    txt(k.name, W / 2, y - 6, C.ink, "center", "600 11px " + FF);
    for (let i = 0; i < n; i++) {
      const inB = i < nb;
      const x = inB ? 20 + colW + 14 + i * Math.min(26, (colW - 28) / n) : 20 + 14 + i * Math.min(26, (colW - 28) / n);
      ctx.fillStyle = k.col;
      ctx.fillRect(x, y + 8, 16, 14);
      ctx.fillRect(x + 10, y + 1, 4, 8);
    }
  });
  txt("产业转移（示意）", 10, 18, C.ink, "left", "600 13px " + FF);
}

function drawCore(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: CyCfg) {
  const { txt, dot } = makePen(ctx, C);
  const sc = Math.min(W, H - 40) / 640;
  const cx = W / 2,
    cy = H / 2 + 10;
  ctx.fillStyle = alpha("#7fae5a", 0.12);
  ctx.fillRect(0, 0, W, H);
  if (c.net === "hsr") {
    ctx.strokeStyle = alpha(C.red, 0.7);
    ctx.lineWidth = 2;
    TOWNS.filter((t) => t.hsr).forEach((t) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + t.x * sc, cy + t.y * sc);
      ctx.stroke();
    });
  }
  let n1 = 0;
  TOWNS.forEach((t) => {
    const h = hoursTo(t, c.net);
    const ok = h <= 1;
    if (ok) n1++;
    dot(cx + t.x * sc, cy + t.y * sc, 6, ok ? C.red : alpha(C.ink, 0.35), "#ffffff");
  });
  ctx.fillStyle = "#b2502e";
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, 7);
  ctx.fill();
  txt("中心城市", cx, cy + 26, C.ink, "center", "700 12px " + FF);
  txt(`红点：1 小时内能到达中心城市的城镇（${n1} 个）`, 10, 18, C.ink, "left", "600 13px " + FF);
}

export type CyHandle = { go: (c: Partial<CyCfg>) => void };

export function ChanyeSim({ ref }: { ref?: React.Ref<CyHandle> }) {
  const [c, setC] = React.useState<CyCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<CyCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "move") drawMove(ctx, W, H, C, c);
      else drawCore(ctx, W, H, C, c);
    },
    [c],
  );
  const n1 = TOWNS.filter((t) => hoursTo(t, c.net) <= 1).length;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[500px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(420px,44vw,520px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "move" ? "产业转移示意图" : "中心城市辐射范围示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意模型：工资、速度和城镇位置都是假设的。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "move", label: "产业转移" }, { value: "core", label: "中心城市的辐射" }]} />
        {c.mode === "move" ? (
          <>
            <LabeledSlider label="时间" ariaLabel="时间" value={c.t} display={`第 ${c.t} 年`} min={0} max={30} step={1} onChange={(t) => set({ t })} />
            <Readout
              cols={2}
              cells={[
                { label: "劳动密集型已转移", value: `${Math.round(moved(c.t, 0.6) * 100)}%`, tone: "red" },
                { label: "技术密集型已转移", value: `${Math.round(moved(c.t, 0.15) * 100)}%`, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">发达地区工资、地价上涨后，劳动力成本占比高的劳动密集型产业最先向工资低的地区转移；技术密集型产业更依赖人才和科研，转移得少。对转出地：腾出空间发展高新技术产业，产业升级；对转入地：增加就业、促进工业化，但要防止承接污染。</p>
          </>
        ) : (
          <>
            <Seg label="交通" value={c.net} onChange={(net) => set({ net })} options={[{ value: "road", label: "普通公路" }, { value: "freeway", label: "高速公路" }, { value: "hsr", label: "高铁" }]} />
            <Readout cols={2} cells={[{ label: "1 小时交通圈内的城镇", value: `${n1} 个`, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">中心城市通过资金、技术、信息、人才和产业向周边扩散，带动区域发展，这叫辐射功能。交通越快，同样时间能到达的范围越大，辐射范围越广，周边城镇能更好地承接产业、分担功能，形成都市圈。</p>
          </>
        )}
      </div>
    </div>
  );
}
