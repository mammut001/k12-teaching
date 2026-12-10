"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha } from "../_kit";

type Mode = "map" | "monsoon" | "enso";
type Side = "E" | "W"; // E: east coast of a continent (west side of the ocean); W: west coast (east side of the ocean)
type Enso = "normal" | "nino" | "nina";
export type YlCfg = { mode: Mode; side: Side; lat: number; summer: boolean; enso: Enso };
export const START: YlCfg = { mode: "map", side: "W", lat: 30, summer: true, enso: "normal" };

const WARM = "#d0352b",
  COLD = "#1f63b8";

export type CoastInfo = { cur: string; kind: "暖流" | "寒流" | "寒暖流交汇" | "—"; dir: string; eg: string; effect: string };

/** What the idealised ocean-current model puts along a coast at a given latitude. */
export function coastAt(side: Side, lat: number): CoastInfo {
  const a = Math.abs(lat);
  if (lat < -38) return { cur: "西风漂流", kind: "寒流", dir: "向东", eg: "环绕南极大陆外围", effect: "南半球中高纬海域终年受西风吹送，形成环绕全球的寒流。" };
  if (a < 8) return { cur: "赤道附近", kind: "—", dir: "—", eg: "", effect: "赤道两侧的信风把海水向西吹，在大洋西岸堆积后，一部分沿赤道逆流东返。" };
  if (side === "E") {
    if (lat > 0 && lat < 38) return { cur: "中低纬大洋西岸的洋流", kind: "暖流", dir: "向北", eg: "日本暖流（黑潮）、墨西哥湾暖流", effect: "对沿岸增温增湿。" };
    if (lat >= 38 && lat <= 45) return { cur: "寒暖流交汇处", kind: "寒暖流交汇", dir: "南北相遇", eg: "北海道渔场、纽芬兰渔场", effect: "海水受到扰动，下层营养盐被带到表层，浮游生物繁盛，形成大渔场。" };
    if (lat > 45) return { cur: "中高纬大洋西岸的洋流", kind: "寒流", dir: "向南", eg: "千岛寒流（亲潮）、拉布拉多寒流", effect: "对沿岸降温减湿；拉布拉多寒流还会把冰山带到较低纬度。" };
    return { cur: "中低纬大洋西岸的洋流", kind: "暖流", dir: "向南", eg: "巴西暖流、东澳大利亚暖流、莫桑比克暖流", effect: "对沿岸增温增湿。" };
  }
  if (lat > 0 && lat < 40) return { cur: "中低纬大洋东岸的洋流", kind: "寒流", dir: "向南", eg: "加利福尼亚寒流、加那利寒流", effect: "对沿岸降温减湿，加剧了沿海地区的干旱。" };
  if (lat >= 40) return { cur: "中高纬大洋东岸的洋流", kind: "暖流", dir: "向北", eg: "北大西洋暖流、阿拉斯加暖流", effect: "对沿岸增温增湿：西欧温带海洋性气候分布到很高纬度，摩尔曼斯克终年不冻。" };
  return { cur: "中低纬大洋东岸的洋流", kind: "寒流", dir: "向北", eg: "秘鲁寒流、本格拉寒流、西澳大利亚寒流", effect: "对沿岸降温减湿，沿海形成荒漠（如阿塔卡马沙漠、纳米布沙漠）；秘鲁沿岸还有上升流，形成秘鲁渔场。" };
}

/* ---------------- idealised ocean-current model ---------------- */

function drawMap(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YlCfg) {
  const { txt, seg, arrow, dot } = makePen(ctx, C);
  const narrow = W < 560;
  const L = narrow ? 34 : W * 0.16,
    R = narrow ? W - 34 : W * 0.84;
  const top = 30,
    bot = H - 18;
  const Y = (lat: number) => top + ((70 - lat) / 140) * (bot - top);
  const land = "#d9c9a3";
  // sea and continents (they reach 35°S; south of that the ocean is open)
  ctx.fillStyle = alpha("#5aa0e0", 0.16);
  ctx.fillRect(0, top, W, bot - top);
  ctx.fillStyle = land;
  ctx.fillRect(0, top, L, Y(-35) - top);
  ctx.fillRect(R, top, W - R, Y(-35) - top);
  [60, 40, 20, 0, -20, -40, -60].forEach((l) => {
    ctx.strokeStyle = alpha(C.ink, l === 0 ? 0.5 : 0.18);
    ctx.lineWidth = 1;
    seg(L, Y(l), R, Y(l));
    txt(l === 0 ? "0°" : `${Math.abs(l)}°${l > 0 ? "N" : "S"}`, L + 4, Y(l) - 7, C.mute, "left", "10px " + FF);
  });
  const p = narrow ? 16 : 26;
  const path = (pts: [number, number][], col: string, w = 3) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i],
        [bx, by] = pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 40) continue;
      const mx = (ax + bx) / 2,
        my = (ay + by) / 2;
      arrow(mx - ((bx - ax) / len) * 8, my - ((by - ay) / len) * 8, mx + ((bx - ax) / len) * 8, my + ((by - ay) / len) * 8, col, w);
    }
  };
  const xl = L + p,
    xr = R - p;
  // northern subtropical gyre: clockwise
  path([[xr, Y(15)], [xl, Y(15)]], WARM);
  path([[xl, Y(15)], [xl, Y(41)]], WARM);
  path([[xl, Y(41)], [xr, Y(41)]], WARM);
  path([[xr, Y(41)], [xr, Y(15)]], COLD);
  // northern subpolar gyre: anticlockwise
  path([[xr, Y(44)], [xr, Y(62)]], WARM);
  path([[xr, Y(62)], [xl, Y(62)]], alpha(COLD, 0.6), 2);
  path([[xl, Y(62)], [xl, Y(44)]], COLD);
  // equatorial counter-current
  path([[xl + 20, Y(5)], [xr - 20, Y(5)]], alpha(WARM, 0.55), 2);
  // southern subtropical gyre: anticlockwise
  path([[xr, Y(-10)], [xl, Y(-10)]], WARM);
  path([[xl, Y(-10)], [xl, Y(-42)]], WARM);
  path([[6, Y(-47)], [W - 6, Y(-47)]], COLD);
  path([[xr, Y(-42)], [xr, Y(-10)]], COLD);
  const f = (narrow ? "600 10px " : "600 12px ") + FF;
  txt("北赤道暖流", (xl + xr) / 2, Y(15) - 12, WARM, "center", f);
  txt("南赤道暖流", (xl + xr) / 2, Y(-10) + 13, WARM, "center", f);
  txt("赤道逆流", (xl + xr) / 2, Y(5) + 12, alpha(WARM, 0.8), "center", f);
  txt("西风漂流（寒流）", (xl + xr) / 2, Y(-47) + 14, COLD, "center", f);
  txt("北太平洋暖流 / 北大西洋暖流", (xl + xr) / 2, Y(41) - 12, WARM, "center", f);
  txt("北半球中低纬：顺时针", (xl + xr) / 2, Y(28), C.ink, "center", (narrow ? "11px " : "13px ") + FF);
  txt("中高纬：逆时针", (xl + xr) / 2, Y(53), C.ink, "center", (narrow ? "11px " : "13px ") + FF);
  txt("南半球中低纬：逆时针", (xl + xr) / 2, Y(-27), C.ink, "center", (narrow ? "11px " : "13px ") + FF);
  if (!narrow) {
    txt("大陆", L / 2, Y(30), C.ink, "center", "600 13px " + FF);
    txt("大陆", R + (W - R) / 2, Y(30), C.ink, "center", "600 13px " + FF);
    txt("（东岸）", L / 2, Y(30) + 18, C.mute, "center", "11px " + FF);
    txt("（西岸）", R + (W - R) / 2, Y(30) + 18, C.mute, "center", "11px " + FF);
  }
  // marker on the chosen coast
  const mx = c.lat < -38 ? (xl + xr) / 2 : c.side === "E" ? L : R;
  const my = Y(c.lat);
  const info = coastAt(c.side, c.lat);
  dot(mx, my, 7, info.kind === "暖流" ? WARM : info.kind === "寒流" ? COLD : C.ink, "#ffffff");
  txt(`暖流 ━`, W - 8, 14, WARM, "right", "600 12px " + FF);
  txt(`寒流 ━`, W - 70, 14, COLD, "right", "600 12px " + FF);
  txt("理想大洋环流模式（示意）", 8, 14, C.ink, "left", "600 13px " + FF);
}

/* ---------------- North Indian Ocean monsoon currents ---------------- */

function drawMonsoon(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YlCfg) {
  const { txt, seg, arrow } = makePen(ctx, C);
  const land = "#d9c9a3";
  // 38°E … 102°E, 30°N … 15°S, drawn with equal scales so the shapes are not stretched
  const sc = Math.min((W - 20) / 64, (H - 44) / 45);
  const ox = (W - 64 * sc) / 2,
    top = 28 + (H - 44 - 45 * sc) / 2;
  const Y = (lat: number) => top + (30 - lat) * sc;
  const X = (lon: number) => ox + (lon - 38) * sc;
  ctx.fillStyle = alpha("#5aa0e0", 0.16);
  ctx.fillRect(ox, top, 64 * sc, 45 * sc);
  ctx.fillStyle = land;
  const poly = (pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))));
    ctx.closePath();
    ctx.fill();
  };
  // very simplified coastlines
  poly([[38, 30], [38, -15], [40, -15], [40, -5], [44, 2], [51, 11], [44, 12], [43, 14], [53, 17], [60, 22], [57, 26], [52, 30]]); // Africa + Arabia
  poly([[57, 30], [57, 26], [67, 24], [73, 20], [74, 15], [77, 8], [80, 10], [80, 15], [87, 21], [92, 22], [94, 17], [98, 15], [98, 8], [101, 3], [102, 2], [102, 30]]); // South Asia
  poly([[95, 5.5], [98, 4], [102, -2], [102, -6], [101, -4], [97, 1]]); // Sumatra
  ctx.strokeStyle = alpha(C.ink, 0.5);
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 4]);
  seg(ox, Y(0), ox + 64 * sc, Y(0));
  ctx.setLineDash([]);
  txt("赤道", ox + 4, Y(0) - 8, C.mute, "left", "11px " + FF);
  const col = c.summer ? COLD : WARM;
  const loop: [number, number][] = c.summer
    ? [[48, 2], [52, 9], [64, 10], [78, 4], [92, 4], [96, -2], [88, -8], [60, -8], [48, -6], [46, -2], [48, 2]]
    : [[48, 2], [46, -2], [48, -6], [60, -5], [88, -5], [96, -2], [92, 4], [78, 5], [64, 8], [52, 9], [48, 2]];
  ctx.strokeStyle = alpha(C.ink, 0.85);
  ctx.lineWidth = 3;
  ctx.beginPath();
  loop.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))));
  ctx.stroke();
  for (let i = 0; i < loop.length - 1; i++) {
    const [a1, b1] = loop[i],
      [a2, b2] = loop[i + 1];
    const x1 = X(a1),
      y1 = Y(b1),
      x2 = X(a2),
      y2 = Y(b2);
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 40) continue;
    const mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2;
    arrow(mx - ((x2 - x1) / len) * 8, my - ((y2 - y1) / len) * 8, mx + ((x2 - x1) / len) * 8, my + ((y2 - y1) / len) * 8, C.ink, 3);
  }
  txt(c.summer ? "索马里寒流（夏季）" : "索马里暖流（冬季）", X(50), Y(-0.5), col, "left", "600 12px " + FF);
  txt(c.summer ? "西南季风漂流 →" : "← 东北季风漂流", X(70), Y(c.summer ? 8.5 : 9.5), C.ink, "center", "600 12px " + FF);
  // prevailing wind
  const wx = X(84),
    wy = Y(12);
  const d = c.summer ? 1 : -1;
  for (let k = -1; k <= 1; k++) {
    const cx = wx + k * 16,
      cy = wy + k * 16;
    arrow(cx - 14 * d, cy + 14 * d, cx + 14 * d, cy - 14 * d, "#d99a00", 2.5, true);
  }
  txt(c.summer ? "西南季风" : "东北季风", wx + 22, wy - 34, "#d99a00", "left", "700 13px " + FF);
  txt(c.summer ? "夏季：洋流顺时针" : "冬季：洋流逆时针", W / 2, Y(-11.5), C.red, "center", "700 15px " + FF);
  txt("北印度洋（示意）", 8, 14, C.ink, "left", "600 13px " + FF);
}

/* ---------------- equatorial Pacific: normal / El Niño / La Niña ---------------- */

export const ENSO_TEXT: Record<Enso, { east: string; peru: string; fish: string; west: string; text: string }> = {
  normal: {
    east: "较低",
    peru: "干旱少雨",
    fish: "鱼类丰富",
    west: "降水较多",
    text: "东南信风把赤道附近的表层暖水吹向西太平洋，暖水在西边堆积；东太平洋（秘鲁沿岸）深层冷水上涌，带来营养盐，形成渔场。西边空气上升多雨，东边空气下沉干燥。",
  },
  nino: {
    east: "异常升高",
    peru: "暴雨、洪涝",
    fish: "大量减少",
    west: "干旱、山火",
    text: "信风减弱，西太平洋的暖水向东回流，东太平洋表层水温异常升高，上升流减弱。上升气流移到中东太平洋，秘鲁、厄瓜多尔多暴雨，印度尼西亚、澳大利亚东部干旱。",
  },
  nina: {
    east: "异常降低",
    peru: "更加干旱",
    fish: "依然丰富",
    west: "降水偏多",
    text: "信风比常年更强，更多暖水被吹到西太平洋，东太平洋表层水温异常降低，上升流增强。西太平洋上升气流更强，降水偏多；东太平洋更加干旱。",
  },
};

function drawEnso(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: YlCfg) {
  const { txt, arrow } = makePen(ctx, C);
  const x0 = 12,
    x1 = W - 12;
  const sea = H * 0.5;
  const deep = H - 14;
  const X = (u: number) => x0 + u * (x1 - x0);
  // thermocline depth below the surface (px): west deep, east shallow; flatter in El Niño, steeper in La Niña
  const [dw, de] = c.enso === "normal" ? [0.32, 0.08] : c.enso === "nino" ? [0.2, 0.17] : [0.38, 0.04];
  const thermo = (u: number) => sea + (deep - sea) * (dw + (de - dw) * u);
  // warm pool position along the equator
  const pool = c.enso === "normal" ? 0.18 : c.enso === "nino" ? 0.62 : 0.1;
  const sst = (u: number) => Math.exp(-Math.pow((u - pool) / (c.enso === "nino" ? 0.45 : 0.32), 2));
  // ocean: warm layer coloured by temperature, cold water below the thermocline
  ctx.fillStyle = alpha(COLD, 0.28);
  ctx.fillRect(x0, sea, x1 - x0, deep - sea);
  for (let i = 0; i < 120; i++) {
    const u = i / 120,
      u2 = (i + 1) / 120;
    const t = sst((u + u2) / 2);
    ctx.fillStyle = `rgba(${Math.round(80 + 170 * t)},${Math.round(150 - 60 * t)},${Math.round(220 - 170 * t)},0.85)`;
    ctx.beginPath();
    ctx.moveTo(X(u), sea);
    ctx.lineTo(X(u2), sea);
    ctx.lineTo(X(u2), thermo(u2));
    ctx.lineTo(X(u), thermo(u));
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(i / 60), thermo(i / 60));
  ctx.stroke();
  ctx.setLineDash([]);
  txt("温跃层（暖水与冷水的分界）", X(0.5), thermo(0.5) + 14, C.ink, "center", "11px " + FF);
  // land at both ends
  ctx.fillStyle = "#c9b48a";
  ctx.fillRect(0, sea - 30, x0 + 30, deep - sea + 30);
  ctx.fillRect(x1 - 30, sea - 40, W - x1 + 30, deep - sea + 40);
  txt("印度尼西亚、澳大利亚", x0 + 4, sea - 42, C.ink, "left", "600 12px " + FF);
  txt("秘鲁", x1 - 4, sea - 52, C.ink, "right", "600 12px " + FF);
  // upwelling off Peru
  const up = c.enso === "normal" ? 1 : c.enso === "nina" ? 1.4 : 0.25;
  if (up > 0.3) arrow(x1 - 48, deep - 20, x1 - 48, sea + 12, COLD, 1.5 + 1.5 * up, true);
  txt(up > 0.3 ? "上升流" : "上升流减弱", x1 - 56, (sea + deep) / 2, COLD, "right", "600 12px " + FF);
  // Walker circulation in the air
  const rise = c.enso === "normal" ? 0.18 : c.enso === "nino" ? 0.6 : 0.12;
  const sink = c.enso === "nino" ? 0.15 : 0.85;
  const yUp = 40,
    yLow = sea - 58;
  const strong = c.enso === "nina" ? 3.5 : 2.5;
  arrow(X(rise), yLow, X(rise), yUp + 6, C.ink, strong, true);
  if (c.enso === "nino") {
    arrow(X(rise) + 8, yUp, X(sink) + 4, yUp, C.ink, 2, true);
    arrow(X(sink), yUp + 6, X(sink), yLow, C.ink, 2, true);
    arrow(X(rise + 0.05), yUp, X(0.95), yUp, alpha(C.ink, 0.7), 2, true);
  } else {
    arrow(X(rise) + 8, yUp, X(sink) - 8, yUp, C.ink, strong, true);
    arrow(X(sink), yUp + 6, X(sink), yLow, C.ink, strong, true);
  }
  // trade winds near the surface
  const tw = c.enso === "normal" ? 1 : c.enso === "nina" ? 1.5 : 0.3;
  const n = c.enso === "nino" ? 1 : 3;
  for (let k = 0; k < n; k++) {
    const u = 0.8 - k * 0.22;
    arrow(X(u), sea - 16, X(u) - 34 * tw - 8, sea - 16, "#d99a00", 2.5, true);
  }
  txt(c.enso === "nino" ? "信风减弱" : c.enso === "nina" ? "信风增强" : "东南信风", X(0.82), sea - 32, "#d99a00", "center", "700 12px " + FF);
  // rain cloud above the rising branch
  ctx.fillStyle = alpha("#7d8ea3", 0.75);
  [-18, 0, 18].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(X(rise) + dx, yUp - 6 + Math.abs(dx) * 0.2, 13, 0, 7);
    ctx.fill();
  });
  txt("多雨", X(rise) + 36, yUp + 8, C.blue, "left", "700 13px " + FF);
  if (c.enso === "nino") txt("下沉、干燥", X(0.15) + 10, (yUp + yLow) / 2, "#9a6b12", "left", "600 12px " + FF);
  else txt("下沉、干燥", X(0.85) - 10, (yUp + yLow) / 2, "#9a6b12", "right", "600 12px " + FF);
  txt(c.enso === "normal" ? "正常年份" : c.enso === "nino" ? "厄尔尼诺" : "拉尼娜", 8, 16, C.red, "left", "700 14px " + FF);
  txt("赤道太平洋剖面（示意，西 ← → 东）", W - 8, 16, C.ink, "right", "600 12px " + FF);
}

export type YlHandle = { go: (c: Partial<YlCfg>) => void };

export function YangliuSim({ ref }: { ref?: React.Ref<YlHandle> }) {
  const [c, setC] = React.useState<YlCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<YlCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "map") drawMap(ctx, W, H, C, c);
      else if (c.mode === "monsoon") drawMonsoon(ctx, W, H, C, c);
      else drawEnso(ctx, W, H, C, c);
    },
    [c],
  );
  const info = coastAt(c.side, c.lat);
  const en = ENSO_TEXT[c.enso];
  const latStr = c.lat === 0 ? "0°" : `${Math.abs(c.lat)}°${c.lat > 0 ? "N" : "S"}`;
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[560px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(440px,46vw,540px)]">
          <canvas ref={canvasRef} role="img" aria-label="洋流示意图：理想大洋环流、北印度洋季风洋流或赤道太平洋的厄尔尼诺现象" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {c.mode === "map" ? "示意图：把一个大洋画成两块大陆之间的长方形，真实洋流还会受海岸形状影响。" : c.mode === "monsoon" ? "示意图：海岸线极度简化，只表示环流方向。" : "示意图：温跃层深度、暖水位置和环流强弱都只表示趋势。"}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "map", label: "洋流分布" }, { value: "monsoon", label: "北印度洋" }, { value: "enso", label: "厄尔尼诺" }]} />
        {c.mode === "map" && (
          <>
            <Seg label="哪一侧海岸" value={c.side} onChange={(side) => set({ side })} options={[{ value: "E", label: "大陆东岸" }, { value: "W", label: "大陆西岸" }]} />
            <LabeledSlider label="纬度" ariaLabel="纬度" value={c.lat} display={latStr} min={-60} max={65} step={1} onChange={(lat) => set({ lat })} />
            <Readout
              cols={2}
              cells={[
                { label: "性质", value: info.kind, tone: info.kind === "暖流" ? "red" : info.kind === "寒流" ? "blue" : undefined },
                { label: "流向", value: info.dir },
              ]}
            />
            <p className="text-[14px] leading-relaxed">
              <b>{info.cur}</b>
              {info.kind === "暖流" ? "：由水温高的海区流向水温低的海区。" : info.kind === "寒流" ? "：由水温低的海区流向水温高的海区。" : "："}
              {info.eg ? `实例：${info.eg}。` : ""}
              {info.effect}
            </p>
          </>
        )}
        {c.mode === "monsoon" && (
          <>
            <Seg label="季节" value={c.summer ? "s" : "w"} onChange={(v) => set({ summer: v === "s" })} options={[{ value: "s", label: "夏季（7 月）" }, { value: "w", label: "冬季（1 月）" }]} />
            <Readout
              cols={2}
              cells={[
                { label: "盛行风", value: c.summer ? "西南季风" : "东北季风", tone: "red" },
                { label: "洋流环流", value: c.summer ? "顺时针" : "逆时针", tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">北印度洋的洋流随季风变化，叫季风洋流：夏季吹西南风，洋流顺时针；冬季吹东北风，洋流逆时针。口诀“夏顺冬逆”。古代帆船常利用季风和季风洋流在印度洋上航行。</p>
          </>
        )}
        {c.mode === "enso" && (
          <>
            <Seg label="状态" value={c.enso} onChange={(enso) => set({ enso })} options={[{ value: "normal", label: "正常年份" }, { value: "nino", label: "厄尔尼诺" }, { value: "nina", label: "拉尼娜" }]} />
            <Readout
              cols={2}
              cells={[
                { label: "东太平洋表层水温", value: en.east, tone: "red" },
                { label: "秘鲁沿岸天气", value: en.peru, tone: "blue" },
                { label: "秘鲁渔业", value: en.fish },
                { label: "印尼、澳大利亚", value: en.west },
              ]}
            />
            <p className="text-[14px] leading-relaxed">{en.text}</p>
          </>
        )}
      </div>
    </div>
  );
}
