"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, useTicker } from "../_kit";

type Mode = "cycle" | "city" | "sea";
type Cycle = "all" | "sealand" | "land" | "sea";
export type SwCfg = { mode: Mode; cycle: Cycle; imp: number; sponge: boolean; lat: number };
export const START: SwCfg = { mode: "cycle", cycle: "sealand", imp: 60, sponge: false, lat: 25 };

const RAIN = 60; // mm in a 2-hour storm
const BASE = 10; // impervious share (%) before urbanisation

/** Schematic storm response: runoff coefficient and time to peak depend on the impervious share. */
export function storm(imp: number, sponge: boolean) {
  const e = (imp / 100) * (sponge ? 0.5 : 1);
  const c = 0.15 + 0.7 * e;
  const tp = 1 + 5 * (1 - e);
  const K = 1.4878; // ∫ x³ e^{3(1−x)} dx
  const qp = (c * RAIN) / (tp * K);
  const q = (t: number) => (t <= 0 ? 0 : qp * Math.pow(t / tp, 3) * Math.exp(3 * (1 - t / tp)));
  return { c, tp, qp, q };
}

/** Schematic surface values against latitude (degrees, either hemisphere). */
export function sea(lat: number) {
  const a = Math.abs(lat);
  const T = 28 * Math.pow(Math.cos((a * Math.PI) / 180), 1.5) - 1;
  const S = 34.6 + 1.4 * Math.exp(-(((a - 23) / 12) ** 2)) - (a > 40 ? 1.3 * ((a - 40) / 40) : 0);
  const rho = 1000 + 27.5 - 0.15 * (T - 10) + 0.78 * (S - 35);
  return { T, S, rho };
}

const ARROWS: { id: string; cyc: Cycle[]; label: string }[] = [
  { id: "evapSea", cyc: ["sealand", "sea"], label: "蒸发" },
  { id: "rainSea", cyc: ["sea"], label: "降水" },
  { id: "transport", cyc: ["sealand"], label: "水汽输送" },
  { id: "rainLand", cyc: ["sealand"], label: "降水" },
  { id: "runoff", cyc: ["sealand"], label: "地表径流" },
  { id: "infil", cyc: ["sealand"], label: "下渗" },
  { id: "ground", cyc: ["sealand"], label: "地下径流" },
  { id: "evapLand", cyc: ["land"], label: "蒸发、植物蒸腾" },
  { id: "rainIn", cyc: ["land"], label: "降水" },
];

function drawCycle(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: SwCfg, t: number) {
  const { txt, arrow } = makePen(ctx, C);
  const g = H - 70;
  const coast = W * 0.34;
  // ocean
  ctx.fillStyle = alpha(C.blue, 0.35);
  ctx.fillRect(0, g, coast, H - g);
  txt("海洋", coast * 0.3, g + 30, C.blue, "center", "700 15px " + FF);
  // land with a mountain range and an inland basin
  ctx.fillStyle = alpha("#8a6a3a", 0.45);
  ctx.beginPath();
  ctx.moveTo(coast, g);
  ctx.lineTo(W * 0.5, g - 30);
  ctx.lineTo(W * 0.66, g - 120);
  ctx.lineTo(W * 0.74, g - 40);
  ctx.lineTo(W * 0.82, g - 10);
  ctx.lineTo(W, g - 14);
  ctx.lineTo(W, H);
  ctx.lineTo(coast, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alpha(C.blue, 0.5);
  ctx.fillRect(W * 0.86, g - 14, W * 0.1, 8);
  txt("内陆湖", W * 0.91, g + 6, C.ink, "center", "600 12px " + FF);
  txt("内流区", W * 0.88, g + 28, C.mute, "center", "12px " + FF);
  txt("外流区", W * 0.42, g + 64, C.mute, "center", "12px " + FF);
  // river
  ctx.strokeStyle = alpha(C.blue, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.64, g - 104);
  ctx.quadraticCurveTo(W * 0.5, g - 24, coast + 6, g - 2);
  ctx.stroke();
  // clouds
  const cloud = (x: number, y: number) => {
    ctx.fillStyle = alpha(C.mute, 0.45);
    for (const [dx, r] of [[-18, 14], [0, 18], [18, 13]] as const) {
      ctx.beginPath();
      ctx.arc(x + dx, y, r, 0, 7);
      ctx.fill();
    }
  };
  cloud(coast * 0.45, 70);
  cloud(W * 0.56, 60);
  cloud(W * 0.9, 80);
  const on = (id: string) => c.cycle === "all" || ARROWS.find((a) => a.id === id)!.cyc.includes(c.cycle);
  const col = (id: string, base: string) => (on(id) ? base : alpha(C.mute, 0.25));
  const lab = (id: string, s: string, x: number, y: number, al: CanvasTextAlign = "left") => {
    if (on(id)) txt(s, x, y, C.ink, al, "600 12px " + FF);
  };
  const flow = (t * 0.6) % 1;
  arrow(coast * 0.6, g - 6, coast * 0.6, 96, col("evapSea", C.red), 2.5, true);
  lab("evapSea", "蒸发", coast * 0.6 + 6, g - 50);
  arrow(coast * 0.25, 92, coast * 0.25, g - 6, col("rainSea", C.blue), 2.5, true);
  lab("rainSea", "降水", coast * 0.25 - 6, g - 70, "right");
  arrow(coast * 0.45 + 30, 56, W * 0.56 - 30, 52, col("transport", C.ink), 2.5, true);
  lab("transport", "水汽输送", (coast * 0.45 + W * 0.56) / 2, 40, "center");
  arrow(W * 0.56, 80, W * 0.56, g - 50, col("rainLand", C.blue), 2.5, true);
  lab("rainLand", "降水", W * 0.56 + 6, g - 100);
  // runoff along the river: moving dots
  if (on("runoff")) {
    ctx.fillStyle = C.blue;
    for (let i = 0; i < 5; i++) {
      const s = (flow + i / 5) % 1;
      const x = (1 - s) * (1 - s) * (W * 0.64) + 2 * (1 - s) * s * (W * 0.5) + s * s * (coast + 6);
      const y = (1 - s) * (1 - s) * (g - 104) + 2 * (1 - s) * s * (g - 24) + s * s * (g - 2);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 7);
      ctx.fill();
    }
  }
  lab("runoff", "地表径流", W * 0.47, g - 46, "center");
  arrow(W * 0.6, g - 40, W * 0.6, g + 16, col("infil", "#2f8f6f"), 2.5, true);
  lab("infil", "下渗", W * 0.6 + 6, g + 4);
  arrow(W * 0.58, g + 30, coast + 20, g + 30, col("ground", "#2f8f6f"), 2.5, true);
  lab("ground", "地下径流", (W * 0.58 + coast) / 2, g + 44, "center");
  arrow(W * 0.88, g - 18, W * 0.88, 102, col("evapLand", C.red), 2.5, true);
  lab("evapLand", "蒸发、植物蒸腾", W * 0.88 - 8, g - 70, "right");
  arrow(W * 0.94, 98, W * 0.94, g - 18, col("rainIn", C.blue), 2.5, true);
  lab("rainIn", "降水", W * 0.94 + 4, g - 110);
}

function drawCity(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: SwCfg) {
  const { txt } = makePen(ctx, C);
  const now = storm(c.imp, c.sponge),
    before = storm(BASE, false);
  const box = { x: 56, y: 40, w: W - 80, h: H - 80 };
  const ymax = Math.max(now.qp, before.qp) * 1.25;
  const g = graph(ctx, C, box, [0, 16], [0, ymax], { xl: "降雨开始后的时间 / h", yl: "河道流量（相对值）", xs: 2, ys: ymax > 8 ? 2 : 1, title: "一场暴雨后的流量过程线" });
  // rainfall bars hanging from the top
  ctx.fillStyle = alpha(C.blue, 0.35);
  ctx.fillRect(g.X(0), box.y + 24, g.X(2) - g.X(0), box.h * 0.1);
  txt("降雨 60 mm（2 小时）", g.X(2) + 6, box.y + 24 + box.h * 0.05, C.blue, "left", "600 12px " + FF);
  const plot = (s: ReturnType<typeof storm>, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let t = 0; t <= 16; t += 0.05) {
      const x = g.X(t),
        y = g.Y(s.q(t));
      if (t) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  };
  plot(before, alpha(C.mute, 0.8), 2);
  plot(now, C.red, 3);
  txt("城市化以前", g.X(before.tp) + 6, g.Y(before.qp) - 10, C.mute, "left", "600 12px " + FF);
  txt(c.sponge ? "现在（海绵城市）" : "现在", g.X(now.tp) + 6, g.Y(now.qp) - 10, C.red, "left", "600 12px " + FF);
}

function drawSea(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: SwCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const wide = W > 600;
  const h3 = (H - 70) / 3;
  const boxes = [0, 1, 2].map((i) => ({ x: 56, y: 26 + i * (h3 + 12), w: W - 80, h: h3 - 22 }));
  const specs = [
    { key: "T" as const, name: "表层水温 / ℃", yr: [-5, 30] as [number, number], ys: 10, col: C.red },
    { key: "S" as const, name: "表层盐度 / ‰", yr: [33, 36.5] as [number, number], ys: 1, col: "#2f8f6f" },
    { key: "rho" as const, name: "表层密度 / (kg·m⁻³)", yr: [1024, 1028] as [number, number], ys: 1, col: C.blue },
  ];
  specs.forEach((sp, i) => {
    const g = graph(ctx, C, boxes[i], [0, 90], sp.yr, { xl: i === 2 ? "纬度 / °" : "", yl: sp.name, xs: wide ? 10 : 30, ys: sp.ys });
    ctx.strokeStyle = sp.col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let a = 0; a <= 90; a += 1) {
      const v = sea(a)[sp.key];
      if (a) ctx.lineTo(g.X(a), g.Y(v));
      else ctx.moveTo(g.X(a), g.Y(v));
    }
    ctx.stroke();
    const v = sea(c.lat)[sp.key];
    ctx.strokeStyle = alpha(C.ink, 0.5);
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    seg(g.X(Math.abs(c.lat)), boxes[i].y, g.X(Math.abs(c.lat)), boxes[i].y + boxes[i].h);
    ctx.setLineDash([]);
    dot(g.X(Math.abs(c.lat)), g.Y(v), 5, sp.col);
    txt(sp.key === "rho" ? v.toFixed(1) : fm(v), g.X(Math.abs(c.lat)) + 8, g.Y(v) - 10, sp.col, "left", "600 12px " + FF);
  });
}

export type SwHandle = { go: (c: Partial<SwCfg>) => void };

export function ShuiSim({ ref }: { ref?: React.Ref<SwHandle> }) {
  const [c, setC] = React.useState<SwCfg>(START);
  const [t, setT] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(c.mode === "cycle", (dt) => setT((x) => x + dt));
  const set = (p: Partial<SwCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
    ctx.clearRect(0, 0, W, H);
    return (c.mode === "cycle" ? drawCycle(ctx, W, H, C, c, t) : c.mode === "city" ? drawCity(ctx, W, H, C, c) : drawSea(ctx, W, H, C, c));
  },
    [c, t],
  );
  const now = storm(c.imp, c.sponge),
    before = storm(BASE, false);
  const s = sea(c.lat);
  const zone = Math.abs(c.lat) < 10 ? "赤道附近：降水多，盐度略低" : Math.abs(c.lat) < 35 ? "副热带：蒸发旺盛、降水少，盐度最高" : Math.abs(c.lat) < 60 ? "中纬度：水温降低，盐度下降" : "高纬度：水温低，蒸发弱，还有融冰淡水注入，盐度低";
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div ref={wrapRef} className="relative h-[clamp(440px,46vw,540px)] overflow-hidden rounded-lg border bg-background">
          <canvas ref={canvasRef} role="img" aria-label="水循环示意图、城市化后的流量过程线、表层海水温度盐度密度随纬度的变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图：流量过程线和海水曲线的数值为典型值，用来看规律。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "cycle", label: "水循环" }, { value: "city", label: "城市化与洪峰" }, { value: "sea", label: "海水的性质" }]} />
        {c.mode === "cycle" && (
          <>
            <Seg label="类型" value={c.cycle} onChange={(cycle) => set({ cycle })} options={[{ value: "sealand", label: "海陆间循环" }, { value: "land", label: "陆地内循环" }, { value: "sea", label: "海上内循环" }, { value: "all", label: "全部" }]} />
            <p className="text-[13px]">
              {c.cycle === "sealand" && "海陆间循环：海洋水蒸发，水汽输送到陆地上空，降水后经地表径流和地下径流回到海洋。它使陆地水不断得到补充，水资源得以再生。"}
              {c.cycle === "land" && "陆地内循环：发生在陆地与陆地上空之间，内流区的水主要靠这种循环更新，补给量少。"}
              {c.cycle === "sea" && "海上内循环：发生在海洋与海洋上空之间，水量最大。"}
              {c.cycle === "all" && "三种水循环同时进行，把大气圈、水圈、岩石圈、生物圈联系起来。"}
            </p>
          </>
        )}
        {c.mode === "city" && (
          <>
            <LabeledSlider label="不透水地面（屋顶、路面）占比" ariaLabel="不透水地面占比" value={c.imp} display={`${c.imp}%`} min={10} max={90} step={5} onChange={(imp) => set({ imp })} />
            <Seg label="海绵城市措施" value={c.sponge ? "y" : "n"} onChange={(v) => set({ sponge: v === "y" })} options={[{ value: "n", label: "没有" }, { value: "y", label: "透水铺装、雨水花园" }]} />
            <Readout
              cols={2}
              cells={[
                { label: "变成地表径流", value: `${Math.round(now.c * 100)}%`, tone: "red" },
                { label: "下渗及其他", value: `${Math.round((1 - now.c) * 100)}%`, tone: "blue" },
                { label: "洪峰流量", value: `城市化前的 ${fm(now.qp / before.qp)} 倍` },
                { label: "峰值出现", value: `降雨开始后 ${fm(now.tp)} h` },
              ]}
            />
            <p className="text-[13px]">地面硬化后，下渗减少，地表径流增加，汇流速度加快：洪峰更高、出现更早，城市更容易内涝。海绵城市增加下渗和蓄水，把洪峰“削”下来、“推”后去。</p>
          </>
        )}
        {c.mode === "sea" && (
          <>
            <LabeledSlider label="纬度" ariaLabel="纬度" value={c.lat} display={`${c.lat}°`} min={0} max={90} step={1} onChange={(lat) => set({ lat })} />
            <Readout
              cols={3}
              cells={[
                { label: "水温", value: `${fm(s.T)} ℃`, tone: "red" },
                { label: "盐度", value: `${fm(s.S)}‰` },
                { label: "密度", value: `${s.rho.toFixed(1)} kg/m³`, tone: "blue" },
              ]}
            />
            <p className="text-[13px]">{zone}。表层水温由低纬向高纬递减；盐度从副热带海区向两侧递减；密度随纬度增高而增大。</p>
          </>
        )}
      </div>
    </div>
  );
}
