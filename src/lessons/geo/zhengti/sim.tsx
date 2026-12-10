"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, plainText } from "../_kit";

/* ---------------- vertical zonation on a mountain ---------------- */

export type Base = "trop" | "sub" | "temp";
export const BASE: Record<Base, { name: string; T0: number }> = {
  trop: { name: "热带", T0: 26 },
  sub: { name: "亚热带", T0: 18 },
  temp: { name: "温带", T0: 10 },
};
export const FOOT = 500; // m, height of the mountain foot
export const LAPSE = 0.6; // ℃ per 100 m
export const SNOW_T = -6; // mean annual temperature at the snow line (schematic)

/** Belts by mean annual temperature (schematic thresholds, humid mountains). */
export const BELTS: { name: string; lo: number; col: string }[] = [
  { name: "热带雨林", lo: 20, col: "#2e7d4f" },
  { name: "常绿阔叶林", lo: 14, col: "#4f9a58" },
  { name: "落叶阔叶林", lo: 8, col: "#8bbf5a" },
  { name: "针叶林", lo: 2, col: "#3f6f5a" },
  { name: "高山灌丛草甸", lo: -3, col: "#b9c97a" },
  { name: "高山寒漠", lo: SNOW_T, col: "#bdb4a3" },
];
export const tempAt = (T0: number, h: number) => T0 - (LAPSE * (h - FOOT)) / 100;
export const heightOf = (T0: number, T: number) => FOOT + ((T0 - T) / LAPSE) * 100;
export const snowLine = (T0: number, sunny: boolean, windward: boolean) => heightOf(T0, SNOW_T) + (sunny ? 150 : -150) + (windward ? -300 : 300);

/** Belts that actually appear between the foot and the peak (not counting the snow cover). */
export function beltsOn(T0: number, peak: number) {
  const out: { name: string; from: number; to: number; col: string }[] = [];
  BELTS.forEach((b, i) => {
    const hiT = i === 0 ? Infinity : BELTS[i - 1].lo;
    const from = hiT === Infinity ? FOOT : Math.max(FOOT, heightOf(T0, hiT));
    const to = Math.min(peak, heightOf(T0, b.lo));
    if (to > from) out.push({ name: b.name, from, to, col: b.col });
  });
  return out;
}

/* ---------------- an idealised continent ---------------- */

export type Zone = { name: string; col: string; key: string };
const Z: Record<string, Zone> = {
  rain: { key: "rain", name: "热带雨林带", col: "#2e7d4f" },
  sav: { key: "sav", name: "热带草原带", col: "#c8c36a" },
  tdes: { key: "tdes", name: "热带荒漠带", col: "#e9cf8f" },
  med: { key: "med", name: "亚热带常绿硬叶林带", col: "#9db66b" },
  sub: { key: "sub", name: "亚热带常绿阔叶林带", col: "#4f9a58" },
  des: { key: "des", name: "温带荒漠带", col: "#efdcae" },
  steppe: { key: "steppe", name: "温带草原带", col: "#d3d98c" },
  dec: { key: "dec", name: "温带落叶阔叶林带", col: "#8bbf5a" },
  taiga: { key: "taiga", name: "亚寒带针叶林带", col: "#3f6f5a" },
  tundra: { key: "tundra", name: "苔原带", col: "#a7b7a5" },
  ice: { key: "ice", name: "冰原带", col: "#e8f0f6" },
};
/** x: 0 = west coast … 1 = east coast. Schematic textbook pattern, the same in both hemispheres up to 40°. */
export function zoneAt(lat: number, x: number): Zone {
  const a = Math.abs(lat);
  if (a >= 80) return Z.ice;
  if (a >= 68) return Z.tundra;
  if (a >= 55) return Z.taiga;
  if (a >= 40) return x < 0.22 || x > 0.8 ? Z.dec : x < 0.38 || x > 0.64 ? Z.steppe : Z.des;
  if (a >= 30) return x < 0.18 ? Z.med : x > 0.66 ? (a >= 35 ? Z.dec : Z.sub) : x < 0.3 || x > 0.56 ? Z.steppe : Z.des;
  if (a >= 20) return x > 0.72 ? (a >= 25 ? Z.sub : Z.rain) : Z.tdes;
  if (a >= 10) return x > 0.8 ? Z.rain : Z.sav;
  return Z.rain;
}

type Mode = "vert" | "horz";
export type ZtCfg = { mode: Mode; base: Base; peak: number; windSouth: boolean; lat: number; x: number };
export const START: ZtCfg = { mode: "vert", base: "trop", peak: 6000, windSouth: true, lat: 35, x: 0.1 };

function drawVert(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZtCfg) {
  const { txt, seg } = makePen(ctx, C);
  const T0 = BASE[c.base].T0;
  const narrow = W < 560;
  const gx0 = narrow ? 40 : 56,
    gx1 = W - (narrow ? 10 : 20);
  const top = 34,
    bot = H - 26;
  const HMAX = 9000;
  const Y = (h: number) => bot - ((h - 0) / HMAX) * (bot - top);
  const cx = (gx0 + gx1) / 2,
    half = (gx1 - gx0) * 0.46;
  // mountain profile: a smooth peak whose height is c.peak
  const prof = (u: number) => FOOT + (c.peak - FOOT) * Math.pow(Math.cos((Math.PI / 2) * Math.min(1, Math.abs(u))), 1.6);
  const N = 160;
  const pts = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N).map((u) => ({ x: cx + u * half, y: Y(prof(u)) }));
  // axis
  for (let h = 0; h <= HMAX; h += 1000) {
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    seg(gx0, Y(h), gx1, Y(h));
    txt(`${h}`, gx0 - 6, Y(h), C.mute, "right", "11px " + FF);
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0].x, Y(0));
  pts.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[N].x, Y(0));
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#c9b48a";
  ctx.fillRect(0, Y(FOOT), W, Y(0) - Y(FOOT));
  const belts = beltsOn(T0, c.peak);
  belts.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.fillRect(0, Y(b.to), W, Y(b.from) - Y(b.to));
  });
  // snow cover above the snow line, different on the two slopes
  const sS = snowLine(T0, true, c.windSouth),
    sN = snowLine(T0, false, !c.windSouth);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, cx, Y(sS));
  ctx.fillRect(cx, 0, W, Y(sN));
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  // belt labels on the left slope
  belts.forEach((b) => {
    const hm = (b.from + Math.min(b.to, sS)) / 2;
    if (Y(b.from) - Y(Math.min(b.to, sS)) < 13 || hm > c.peak) return;
    const u = Math.acos(Math.pow((hm - FOOT) / (c.peak - FOOT), 1 / 1.6)) / (Math.PI / 2);
    const xl = cx - u * half;
    plainText(ctx, b.name, xl + 10, Y(hm), "#ffffff", "left", "600 12px " + FF);
  });
  const snowMark = (h: number, left: boolean) => {
    if (h > c.peak) return;
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    seg(left ? gx0 : cx, Y(h), left ? cx : gx1, Y(h));
    ctx.setLineDash([]);
    txt(`雪线 ${Math.round(h)} m`, left ? gx0 + 4 : gx1 - 4, Y(h) - 9, C.blue, left ? "left" : "right", "600 12px " + FF);
  };
  snowMark(sS, true);
  snowMark(sN, false);
  txt(`南坡：阳坡${c.windSouth ? "、迎风坡" : "、背风坡"}`, cx - half * 0.55, bot + 12, C.ink, "center", "600 12px " + FF);
  txt(`北坡：阴坡${c.windSouth ? "、背风坡" : "、迎风坡"}`, cx + half * 0.55, bot + 12, C.ink, "center", "600 12px " + FF);
  txt(`山麓：${BASE[c.base].name}，年均温 ${T0} ℃（北半球）；纵轴为海拔 / m`, 8, 14, C.ink, "left", "600 13px " + FF);
}

function drawHorz(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZtCfg) {
  const { txt, seg, dot, arrow } = makePen(ctx, C);
  const top = 26,
    bot = H - 10;
  const Y = (lat: number) => top + ((88 - lat) / 136) * (bot - top); // 88°N … 48°S
  const cx = W / 2;
  const full = Math.min(W * 0.4, 420);
  const hw = (lat: number) => (lat >= 0 ? full * (lat > 70 ? Math.max(0.35, 1 - (lat - 70) / 25) : 1) : full * Math.max(0.15, Math.sqrt(1 - Math.abs(lat) / 44)));
  const X = (lat: number, x: number) => cx - hw(lat) + 2 * hw(lat) * x;
  ctx.fillStyle = alpha("#5aa0e0", 0.16);
  ctx.fillRect(0, top, W, bot - top);
  const NY = 136,
    NX = 60;
  for (let j = 0; j < NY; j++) {
    const l1 = 88 - j,
      l2 = l1 - 1;
    if (l1 > 82 || l2 < -42) continue;
    for (let i = 0; i < NX; i++) {
      const x = (i + 0.5) / NX;
      ctx.fillStyle = zoneAt(l1 - 0.5, x).col;
      const xa = X(l1 - 0.5, i / NX),
        xb = X(l1 - 0.5, (i + 1) / NX);
      ctx.fillRect(xa, Y(l1), xb - xa + 0.6, Y(l2) - Y(l1) + 0.6);
    }
  }
  [60, 40, 20, 0, -20, -40].forEach((l) => {
    ctx.strokeStyle = alpha(C.ink, l === 0 ? 0.5 : 0.2);
    ctx.lineWidth = 1;
    seg(4, Y(l), W - 4, Y(l));
    txt(l === 0 ? "0°" : `${Math.abs(l)}°${l > 0 ? "N" : "S"}`, 6, Y(l) - 7, C.mute, "left", "10px " + FF);
  });
  const labels: [number, number, string][] = W < 560 ? [] : [[5, 0.5, "rain"], [15, 0.4, "sav"], [25, 0.35, "tdes"], [34, 0.08, "med"], [32, 0.83, "sub"], [47, 0.5, "des"], [47, 0.31, "steppe"], [47, 0.9, "dec"], [62, 0.5, "taiga"], [73, 0.5, "tundra"]];
  const short: Record<string, string> = { med: "常绿硬叶林", sub: "亚热带常绿阔叶林", dec: "落叶阔叶林" };
  labels.forEach(([l, x, k]) => txt(short[k] ?? Z[k].name.replace("带", ""), X(l, x), Y(l), C.ink, "center", "600 11px " + FF));
  // marker
  const mx = X(c.lat, c.x),
    my = Y(c.lat);
  dot(mx, my, 7, C.red, "#ffffff");
  arrow(mx, my - 40, mx, my - 12, C.blue, 2, true);
  arrow(mx - 44, my, mx - 12, my, "#9a6b12", 2, true);
  if (W >= 560) {
    txt("大陆西岸", X(10, 0) - 6, Y(10), C.mute, "right", "11px " + FF);
    txt("大陆东岸", X(10, 1) + 6, Y(10), C.mute, "left", "11px " + FF);
  }
  txt("理想大陆自然带分布（示意）", 8, 12, C.ink, "left", "600 13px " + FF);
}

export type ZtHandle = { go: (c: Partial<ZtCfg>) => void };

export function ZhengtiSim({ ref }: { ref?: React.Ref<ZtHandle> }) {
  const [c, setC] = React.useState<ZtCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<ZtCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "vert") drawVert(ctx, W, H, C, c);
      else drawHorz(ctx, W, H, C, c);
    },
    [c],
  );
  const T0 = BASE[c.base].T0;
  const belts = beltsOn(T0, c.peak);
  const sS = snowLine(T0, true, c.windSouth),
    sN = snowLine(T0, false, !c.windSouth);
  const zone = zoneAt(c.lat, c.x);
  const xName = c.x < 0.2 ? "大陆西岸" : c.x > 0.8 ? "大陆东岸" : "大陆内部";
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[540px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(440px,46vw,540px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "vert" ? "山地垂直自然带与雪线示意图" : "理想大陆自然带分布示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {c.mode === "vert" ? "示意：按气温每升高 100 m 降低 0.6 ℃ 划分林带，雪线取年均温约 −6 ℃ 处，再按坡向修正；只考虑湿润山地。" : "示意：理想大陆的自然带分布模式，真实大陆还受地形、洋流等非地带性因素影响。"}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "vert", label: "垂直地带性" }, { value: "horz", label: "水平地带性" }]} />
        {c.mode === "vert" ? (
          <>
            <Seg label="山麓所在的温度带" value={c.base} onChange={(base) => set({ base })} options={(Object.keys(BASE) as Base[]).map((k) => ({ value: k, label: BASE[k].name }))} />
            <LabeledSlider label="山峰海拔" ariaLabel="山峰海拔" value={c.peak} display={`${c.peak} m`} min={1500} max={8800} step={100} onChange={(peak) => set({ peak })} />
            <Seg label="湿润气流来自" value={c.windSouth ? "s" : "n"} onChange={(v) => set({ windSouth: v === "s" })} options={[{ value: "s", label: "南方（南坡迎风）" }, { value: "n", label: "北方（北坡迎风）" }]} />
            <Readout
              cols={2}
              cells={[
                { label: "自然带数目", value: `${belts.length} 个`, tone: "red" },
                { label: "山顶年均温", value: `${fm(tempAt(T0, c.peak))} ℃`, tone: "blue" },
                { label: "南坡雪线", value: sS > c.peak ? "无（山不够高）" : `${Math.round(sS)} m` },
                { label: "北坡雪线", value: sN > c.peak ? "无（山不够高）" : `${Math.round(sN)} m` },
              ]}
            />
            <p className="text-[14px] leading-relaxed">山麓的自然带（基带）与当地的水平自然带一致。山越高、山麓纬度越低，垂直带谱越复杂。雪线：阳坡比阴坡高（热量多），背风坡比迎风坡高（降水少）。</p>
          </>
        ) : (
          <>
            <LabeledSlider label="纬度" ariaLabel="纬度" value={c.lat} display={c.lat === 0 ? "0°" : `${Math.abs(c.lat)}°${c.lat > 0 ? "N" : "S"}`} min={-40} max={82} step={1} onChange={(lat) => set({ lat })} />
            <LabeledSlider label="从西岸到东岸" ariaLabel="东西位置" value={c.x} display={xName} min={0} max={1} step={0.02} onChange={(x) => set({ x })} />
            <Readout cols={2} cells={[{ label: "所在自然带", value: zone.name, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">
              <b className="text-prussian">沿经线（南北）移动</b>：自然带随热量变化而更替，是由赤道到两极的地域分异（纬度地带性）。
              <br />
              <b className="text-[#9a6b12]">沿纬线（东西）移动</b>：中纬度地区自然带随水分变化而更替，是从沿海向内陆的地域分异（干湿度地带性）。
            </p>
          </>
        )}
      </div>
    </div>
  );
}
