"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg, Toggles } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, drawPlot, tone } from "../_kit";

/* An idealised northern-hemisphere continent (like the textbook 理想大陆). Annual rainfall is a teaching estimate:
   a base value by latitude and position, then a few modifiers. Only the pattern matters, not the exact millimetres. */

export type Side = "west" | "inner" | "east";
export type Relief = "flat" | "windward" | "lee";
export type GhCfg = { lat: number; side: Side; relief: Relief; cold: boolean };
const START: GhCfg = { lat: 25, side: "west", relief: "flat", cold: true };

const ANCH: Record<Side, [number, number][]> = {
  west: [[0, 2000], [10, 1400], [18, 500], [25, 150], [32, 350], [38, 600], [45, 1000], [55, 950], [60, 750]],
  inner: [[0, 1800], [10, 1100], [20, 400], [28, 150], [35, 180], [42, 280], [50, 400], [60, 420]],
  east: [[0, 2000], [10, 1700], [20, 1500], [30, 1300], [40, 900], [50, 650], [60, 520]],
};
const interp = (a: [number, number][], x: number) => {
  for (let i = 1; i < a.length; i++) if (x <= a[i][0]) return a[i - 1][1] + ((a[i][1] - a[i - 1][1]) * (x - a[i - 1][0])) / (a[i][0] - a[i - 1][0]);
  return a[a.length - 1][1];
};
export const baseRain = (side: Side, lat: number) => interp(ANCH[side], lat);
export function rain(c: GhCfg) {
  let p = baseRain(c.side, c.lat);
  if (c.cold && c.side === "west") p *= 0.55;
  if (c.relief === "windward") p *= 1.4;
  if (c.relief === "lee") p *= 0.5;
  return p;
}
export const wetness = (p: number) => (p < 200 ? "干旱" : p < 400 ? "半干旱" : p < 800 ? "半湿润" : "湿润");

/** Pressure belt and prevailing wind at a latitude (northern hemisphere, ignoring seasonal shifts). */
export function belt(lat: number) {
  if (lat < 5) return { p: "赤道低气压带", w: "上升气流" };
  if (lat < 27) return { p: "副热带高压南侧", w: "东北信风" };
  if (lat < 34) return { p: "副热带高气压带", w: "下沉气流" };
  if (lat < 57) return { p: "副热带高压北侧", w: "盛行西风" };
  return { p: "副极地低气压带", w: "上升气流" };
}

/** Which way the prevailing wind blows relative to this coast. */
function onshore(c: GhCfg) {
  const b = belt(c.lat).w;
  if (c.side === "inner") return null;
  if (b === "东北信风") return c.side === "east";
  if (b === "盛行西风") return c.side === "west";
  return null;
}

export function reasons(c: GhCfg) {
  const out: { t: string; dry: boolean }[] = [];
  const b = belt(c.lat);
  if (b.w === "上升气流") out.push({ t: `受${b.p}控制，盛行上升气流，多对流雨`, dry: false });
  if (b.w === "下沉气流") out.push({ t: "受副热带高气压带控制，盛行下沉气流，难以成云致雨", dry: true });
  const on = onshore(c);
  if (on === true) out.push({ t: `${b.w}从海洋吹来，带来水汽`, dry: false });
  if (on === false) out.push({ t: `${b.w}从陆地吹来（离岸风），空气干燥`, dry: true });
  if (b.w === "东北信风" && c.lat > 15 && c.side === "west") out.push({ t: "靠近副热带高压，气流下沉", dry: true });
  if (c.side === "inner") out.push({ t: "深居内陆，远离海洋，水汽难以到达", dry: true });
  if (c.side === "east" && c.lat >= 20 && c.lat <= 45) out.push({ t: "大陆东岸受季风影响，夏季风带来充沛降水", dry: false });
  if (c.cold && c.side === "west") out.push({ t: "沿岸寒流降温减湿，近地面大气稳定", dry: true });
  if (c.relief === "windward") out.push({ t: "位于迎风坡，气流被迫抬升，多地形雨", dry: false });
  if (c.relief === "lee") out.push({ t: "位于山地背风坡，气流下沉增温（雨影区）", dry: true });
  return out;
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: GhCfg) {
  const { txt, dot, arrow } = makePen(ctx, C);
  ctx.clearRect(0, 0, W, H);
  const wide = W >= 640;
  const map = wide ? { L: 70, T: 24, W: W * 0.5 - 70, H: H - 50 } : { L: 64, T: 20, W: W - 84, H: H * 0.56 };
  const Y = (lat: number) => map.T + map.H - (lat / 60) * map.H;
  const sea = tone(C, "#dbe9f5", "#1b2a3a");
  ctx.fillStyle = sea;
  ctx.fillRect(map.L, map.T, map.W, map.H);
  // continent: wider in the north, like the textbook's idealised continent
  const cx = map.L + map.W / 2;
  const half = (lat: number) => map.W * (0.2 + 0.15 * (lat / 60));
  const land = tone(C, "#efe3c4", "#3a3426");
  ctx.fillStyle = land;
  ctx.beginPath();
  for (let lat = 0; lat <= 60; lat += 2) ctx.lineTo(cx - half(lat), Y(lat));
  for (let lat = 60; lat >= 0; lat -= 2) ctx.lineTo(cx + half(lat), Y(lat));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // rainfall shading along the three positions
  for (let lat = 0; lat < 60; lat += 2) {
    for (const s of ["west", "inner", "east"] as Side[]) {
      const p = baseRain(s, lat + 1);
      const x0 = s === "west" ? cx - half(lat + 1) : s === "inner" ? cx - half(lat + 1) * 0.33 : cx + half(lat + 1) * 0.33;
      const w = half(lat + 1) * 0.67;
      ctx.fillStyle = p < 200 ? alpha("#d08a3a", 0.45) : p < 400 ? alpha("#d0b04a", 0.3) : p > 800 ? alpha("#3f9142", 0.28) : "transparent";
      ctx.fillRect(Math.round(x0), Math.round(Y(lat + 2)), Math.round(w), Math.round(Y(lat)) - Math.round(Y(lat + 2)));
    }
  }
  // latitude lines and belts
  for (const lat of [0, 15, 30, 45, 60]) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(map.L, Y(lat));
    ctx.lineTo(map.L + map.W, Y(lat));
    ctx.stroke();
    txt(`${lat}°`, map.L - 6, Y(lat), C.mute, "right", "11px " + FF);
  }
  txt("高", map.L - 40, Y(30), C.red, "center", "bold 12px " + FF);
  txt("低", map.L - 40, Y(0) - 6, C.blue, "center", "bold 12px " + FF);
  txt("低", map.L - 40, Y(60) + 6, C.blue, "center", "bold 12px " + FF);
  // prevailing winds over the sea
  for (const lat of [10, 20]) {
    arrow(map.L + map.W - 8, Y(lat) - 6, map.L + map.W - 34, Y(lat) + 6, C.mute, 1.6);
    arrow(map.L + 36, Y(lat) - 6, map.L + 10, Y(lat) + 6, C.mute, 1.6);
  }
  for (const lat of [40, 50]) {
    arrow(map.L + 8, Y(lat) + 6, map.L + 34, Y(lat) - 6, C.mute, 1.6);
    arrow(map.L + map.W - 34, Y(lat) + 6, map.L + map.W - 8, Y(lat) - 6, C.mute, 1.6);
  }
  // cold current along the west coast
  if (c.cold) {
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let lat = 38; lat >= 12; lat -= 2) ctx.lineTo(cx - half(lat) - 12, Y(lat));
    ctx.stroke();
    arrow(cx - half(14) - 12, Y(15), cx - half(12) - 12, Y(12), C.blue, 2.6);
    txt("寒流", cx - half(26) - 16, Y(26), C.blue, "right", "bold 12px " + FF);
  }
  // the chosen place
  const inset = c.relief === "flat" ? 12 : 34;
  const px = c.side === "west" ? cx - half(c.lat) + inset : c.side === "inner" ? cx : cx + half(c.lat) - inset;
  const py = Y(c.lat);
  if (c.relief !== "flat") {
    // lee: the ridge stands between the place and where the wind comes from; windward: the ridge is downwind of the place
    const w = belt(c.lat).w;
    const upwind = w === "东北信风" ? 1 : w === "盛行西风" ? -1 : c.side === "east" ? 1 : -1;
    const rx = px + upwind * (c.relief === "lee" ? 20 : -20);
    ctx.fillStyle = tone(C, "#8c7a5b", "#a8956f");
    ctx.beginPath();
    ctx.moveTo(rx - 9, py + 14);
    ctx.lineTo(rx, py - 12);
    ctx.lineTo(rx + 9, py + 14);
    ctx.closePath();
    ctx.fill();
  }
  dot(px, py, 7, C.red, C.bg);
  txt(c.relief === "flat" ? "所选地点" : c.relief === "lee" ? "背风坡" : "迎风坡", px + (c.side === "east" ? -12 : 12), py - 14, C.red, c.side === "east" ? "right" : "left", "bold 12px " + FF);
  txt("理想大陆（北半球示意）：橙色干旱，绿色湿润", map.L, map.T + map.H + 16, C.mute, "left", "11px " + FF);

  // rainfall along latitude for the chosen position
  const box = wide ? { L: map.L + map.W + 70, T: 40, W: W - map.W - map.L - 100, H: H - 100 } : { L: 50, T: map.T + map.H + 56, W: W - 76, H: H - map.H - map.T - 92 };
  const col = [C.red, tone(C, "#c68a2b", "#e3b35a"), C.blue];
  const series = (["west", "inner", "east"] as Side[]).map((s, i) => ({
    pts: Array.from({ length: 61 }, (_, l) => [l, baseRain(s, l)] as [number, number]),
    col: s === c.side ? col[i] : alpha(col[i], 0.35),
    w: s === c.side ? 2.6 : 1.4,
  }));
  const p = drawPlot(ctx, C, box, { x0: 0, x1: 60, y0: 0, y1: 2400, xlab: "纬度 / °N", ylab: "年降水量（示意）/ mm", xstep: 15, ystep: 600 }, series);
  ctx.fillStyle = alpha("#d08a3a", 0.12);
  ctx.fillRect(box.L, p.Y(200), box.W, p.Y(0) - p.Y(200));
  txt("200 mm 以下：干旱", box.L + 4, p.Y(200) - 8, C.mute, "left", "11px " + FF);
  const r = rain(c);
  dot(p.X(c.lat), p.Y(Math.min(2400, r)), 6, C.red, C.bg);
  txt(`${Math.round(r)} mm`, p.X(c.lat) + 9, p.Y(Math.min(2400, r)) - 10, C.red, "left", "bold 12px " + FF);
  const names = ["西岸", "内陆", "东岸"];
  (["west", "inner", "east"] as Side[]).forEach((s, i) => txt(names[i], box.L + box.W - 4, p.Y(baseRain(s, 60)) + (i === 1 ? 12 : -10), col[i], "right", "11px " + FF));
}

export type GhHandle = { go: (c: Partial<GhCfg>) => void };

export function GkGanhanSim({ ref }: { ref?: React.Ref<GhHandle> }) {
  const [c, setC] = React.useState<GhCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<GhCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, c), [c]);
  const r = rain(c);
  const rs = reasons(c);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[620px] overflow-hidden rounded-lg border bg-background md:h-[460px]">
          <canvas ref={canvasRef} role="img" aria-label="理想大陆示意图：标出所选地点、盛行风、寒流和干湿分布；右侧曲线是大陆西岸、内陆、东岸的年降水量随纬度的变化" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">教学示意：降水量是按纬度、位置估出来的典型值，再乘上寒流、地形的影响，只用来比较；不考虑气压带季节移动。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <LabeledSlider label="纬度" ariaLabel="纬度" value={c.lat} display={`${c.lat}°N`} min={0} max={60} step={1} onChange={(lat) => set({ lat })} />
        <Seg label="位置" value={c.side} onChange={(side) => set({ side })} options={[{ value: "west", label: "大陆西岸" }, { value: "inner", label: "大陆内部" }, { value: "east", label: "大陆东岸" }]} />
        <Seg label="地形" value={c.relief} onChange={(relief) => set({ relief })} options={[{ value: "flat", label: "平原" }, { value: "windward", label: "迎风坡" }, { value: "lee", label: "背风坡" }]} />
        <Toggles items={[{ key: "cold", label: "大陆西岸有寒流（12°～38°N）" }]} value={{ cold: c.cold }} onChange={(_, cold) => set({ cold })} />
        <Readout
          cols={2}
          cells={[
            { label: "年降水量（示意）", value: `${Math.round(r)} mm`, tone: "red" },
            { label: "干湿状况", value: wetness(r), tone: "red" },
          ]}
        />
        <ul className="grid gap-1.5 text-[15px]">
          {rs.map((x) => (
            <li key={x.t} className="flex gap-2">
              <span className={x.dry ? "text-carmine" : "text-prussian"}>{x.dry ? "干" : "湿"}</span>
              <span>{x.t}</span>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-muted-foreground">寒流只影响大陆西岸的沿海地区；各项影响的大小都是示意值。</p>
      </div>
    </div>
  );
}
