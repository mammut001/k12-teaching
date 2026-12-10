"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha } from "../_kit";

/* ---------------- vegetation from climate ---------------- */

export type Veg = { key: string; name: string; col: string; feat: string };
const V: Record<string, Veg> = {
  rain: { key: "rain", name: "热带雨林", col: "#2e7d4f", feat: "终年高温多雨。植物种类极多，群落分层多；有板状根、茎花、老茎生花，藤本和附生植物多。" },
  sav: { key: "sav", name: "热带草原", col: "#c8c36a", feat: "全年高温，有明显干湿季。以高大草本为主，散生耐旱的乔木（如猴面包树），干季草木枯黄。" },
  tdes: { key: "tdes", name: "热带荒漠", col: "#e9cf8f", feat: "炎热干燥。植被稀疏，植物根系发达、叶片退化成刺或变成肉质（如仙人掌），以减少蒸腾、储存水分。" },
  sub: { key: "sub", name: "亚热带常绿阔叶林", col: "#4f9a58", feat: "夏季高温多雨，冬季温和少雨。乔木多为常绿阔叶树，叶片革质、表面有光泽，可以反射阳光。" },
  steppe: { key: "steppe", name: "草原", col: "#d3d98c", feat: "降水较少，难以生长成片的森林。以草本植物为主，耐旱，根系发达。" },
  dec: { key: "dec", name: "温带落叶阔叶林", col: "#8bbf5a", feat: "夏季高温多雨，冬季寒冷干燥。乔木冬季落叶，以减少冬季的水分散失，如栎、槭、杨。" },
  des: { key: "des", name: "温带荒漠", col: "#efdcae", feat: "降水很少。植被稀疏，多为耐旱的灌木和半灌木，如梭梭、骆驼刺。" },
  taiga: { key: "taiga", name: "亚寒带针叶林", col: "#3f6f5a", feat: "冬季漫长寒冷，夏季短暂温凉。以云杉、冷杉、落叶松等针叶树为主，叶呈针状，树冠呈塔形，利于减少积雪压力。" },
  tundra: { key: "tundra", name: "苔原", col: "#a7b7a5", feat: "气候严寒，生长期很短。以苔藓、地衣和矮小灌木为主，没有乔木。" },
};
/** Schematic biome from mean annual temperature T (℃) and annual precipitation P (mm). */
export function vegAt(T: number, P: number): Veg {
  if (T < -6) return V.tundra;
  if (T < 4) return P >= 250 ? V.taiga : V.steppe;
  if (T < 12) return P >= 500 ? V.dec : P >= 200 ? V.steppe : V.des;
  if (T < 20) return P >= 800 ? V.sub : P >= 250 ? V.steppe : V.des;
  return P >= 1500 ? V.rain : P >= 250 ? V.sav : V.tdes;
}

/* ---------------- soil profiles ---------------- */

export type SoilKey = "black" | "red" | "brown";
export const SOIL: Record<SoilKey, { name: string; where: string; om: number; layers: { name: string; h: number; col: string }[]; text: string }> = {
  black: {
    name: "黑土（草原土壤）",
    where: "东北平原",
    om: 5,
    layers: [
      { name: "腐殖质层（深厚，黑色）", h: 0.34, col: "#2b2320" },
      { name: "淀积层", h: 0.18, col: "#6b5a46" },
      { name: "母质层", h: 0.24, col: "#a38f72" },
      { name: "母岩层", h: 0.24, col: "#8a8a88" },
    ],
    text: "草本植物根系密集，每年大量死亡后补充有机质；气候冷湿，冬季漫长，微生物分解慢，有机质逐年积累，腐殖质层深厚，土壤肥沃。",
  },
  red: {
    name: "红壤（亚热带森林土壤）",
    where: "南方低山丘陵",
    om: 1.5,
    layers: [
      { name: "有机层（枯枝落叶，薄）", h: 0.05, col: "#5b4a2c" },
      { name: "腐殖质层（薄）", h: 0.08, col: "#6e3b28" },
      { name: "淋溶层", h: 0.2, col: "#c8673d" },
      { name: "淀积层", h: 0.22, col: "#b2502e" },
      { name: "母质层", h: 0.23, col: "#c98d64" },
      { name: "母岩层", h: 0.22, col: "#8a8a88" },
    ],
    text: "高温多雨，微生物分解快，有机质少；淋溶作用强，钙、镁等易溶物质流失，铁、铝氧化物相对富集，土壤呈红色、酸性、黏重。",
  },
  brown: {
    name: "棕壤（温带森林土壤）",
    where: "山东丘陵、辽东半岛",
    om: 3,
    layers: [
      { name: "有机层（枯枝落叶）", h: 0.1, col: "#5b4a2c" },
      { name: "腐殖质层", h: 0.14, col: "#3f3226" },
      { name: "淋溶层（颜色较浅）", h: 0.16, col: "#b99a77" },
      { name: "淀积层", h: 0.2, col: "#8a6446" },
      { name: "母质层", h: 0.2, col: "#a38f72" },
      { name: "母岩层", h: 0.2, col: "#8a8a88" },
    ],
    text: "森林每年落下大量枯枝落叶，形成有机层；降水较多，有淋溶作用，淋溶层颜色较浅，被淋洗的物质在淀积层积累。",
  },
};

/* ---------------- organic matter balance ---------------- */

/** Yearly organic input (t/ha) and decomposition rate (per year) — schematic, Q10 = 2. */
export const omIn = (T: number, P: number) => Math.min(1, P / 900) * (2 + 8 * Math.max(0, Math.min(1, (T + 5) / 30)));
export const omK = (T: number) => 0.01 * Math.pow(2, T / 10);
export const omStock = (T: number, P: number) => omIn(T, P) / omK(T);

type Mode = "veg" | "soil" | "om";
export type ZbCfg = { mode: Mode; T: number; P: number; soil: SoilKey };
export const START: ZbCfg = { mode: "veg", T: 26, P: 2200, soil: "black" };

function drawVeg(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZbCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 54, y: 28, w: W - 70, h: H * 0.56 - 28 };
  const X = (T: number) => box.x + ((T + 15) / 45) * box.w;
  const Y = (P: number) => box.y + box.h - (P / 3000) * box.h;
  for (let i = 0; i < 90; i++)
    for (let j = 0; j < 60; j++) {
      const T = -15 + (i + 0.5) * 0.5,
        P = (j + 0.5) * 50;
      ctx.fillStyle = vegAt(T, P).col;
      ctx.fillRect(X(-15 + i * 0.5), Y((j + 1) * 50), X(-15 + (i + 1) * 0.5) - X(-15 + i * 0.5) + 0.6, Y(j * 50) - Y((j + 1) * 50) + 0.6);
    }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let T = -10; T <= 30; T += 10) txt(`${T}`, X(T), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let P = 0; P <= 3000; P += 1000) txt(`${P}`, box.x - 6, Y(P), C.mute, "right", "11px " + FF);
  txt("年平均气温 / ℃", box.x + box.w, box.y + box.h + 26, C.ink, "right", "600 12px " + FF);
  txt("年降水量 / mm", box.x, box.y - 12, C.ink, "left", "600 12px " + FF);
  const marks: [number, number, string][] = [[-11, 1500, "苔原"], [-1, 1500, "针叶林"], [8, 1500, "落叶阔叶林"], [16, 2000, "常绿阔叶林"], [25, 2400, "热带雨林"], [25, 800, "热带草原"], [16, 500, "草原"], [25, 110, "热带荒漠"], [8, 90, "温带荒漠"]];
  marks.forEach(([T, P, nm]) => txt(nm, X(T), Y(P), C.ink, "center", "600 11px " + FF));
  const v = vegAt(c.T, c.P);
  dot(X(c.T), Y(c.P), 7, C.red, "#ffffff");
  ctx.strokeStyle = C.red;
  ctx.setLineDash([4, 4]);
  seg(X(c.T), Y(c.P), X(c.T), box.y + box.h);
  seg(box.x, Y(c.P), X(c.T), Y(c.P));
  ctx.setLineDash([]);
  // a small scene of the vegetation
  const gy = H - 8,
    sh = H * 0.3;
  ctx.fillStyle = alpha(v.col, 0.25);
  ctx.fillRect(0, gy - sh, W, sh);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  seg(0, gy, W, gy);
  const tree = (x: number, h: number, kind: "broad" | "conifer" | "grass" | "shrub" | "cactus" | "moss", col: string) => {
    ctx.fillStyle = "#6b4a2b";
    if (kind === "broad") {
      ctx.fillRect(x - 3, gy - h, 6, h);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, gy - h, h * 0.42, h * 0.32, 0, 0, 7);
      ctx.fill();
    } else if (kind === "conifer") {
      ctx.fillRect(x - 2, gy - h * 0.3, 4, h * 0.3);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, gy - h);
      ctx.lineTo(x - h * 0.22, gy - h * 0.25);
      ctx.lineTo(x + h * 0.22, gy - h * 0.25);
      ctx.closePath();
      ctx.fill();
    } else if (kind === "grass") {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      for (let k = -3; k <= 3; k++) seg(x + k * 3, gy, x + k * 4.5, gy - h * (0.7 + 0.3 * Math.abs(Math.sin(k))));
    } else if (kind === "shrub") {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, gy - h * 0.4, h * 0.5, h * 0.4, 0, Math.PI, 0);
      ctx.fill();
    } else if (kind === "cactus") {
      ctx.fillStyle = col;
      ctx.fillRect(x - 5, gy - h, 10, h);
      ctx.fillRect(x - 15, gy - h * 0.65, 8, h * 0.35);
      ctx.fillRect(x + 7, gy - h * 0.75, 8, h * 0.4);
    } else {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, gy - 3, 12, 4, 0, 0, 7);
      ctx.fill();
    }
  };
  const n = Math.max(6, Math.floor(W / 60));
  for (let k = 0; k < n; k++) {
    const x = ((k + 0.5) * W) / n;
    const r = Math.abs(Math.sin(k * 12.9898));
    switch (v.key) {
      case "rain":
        tree(x, sh * (0.5 + 0.2 * r), "broad", "#1f6b3f");
        tree(x + W / n / 2, sh * 0.32, "broad", "#3c8f55");
        break;
      case "sub":
        tree(x, sh * (0.45 + 0.2 * r), "broad", "#3f8a4a");
        break;
      case "dec":
        tree(x, sh * (0.45 + 0.2 * r), "broad", "#8bbf5a");
        break;
      case "taiga":
        tree(x, sh * (0.55 + 0.3 * r), "conifer", "#2f5d4a");
        tree(x + W / n / 2, sh * 0.45, "conifer", "#3f6f5a");
        break;
      case "sav":
        tree(x, sh * 0.25, "grass", "#b5a84a");
        if (k % 3 === 1) tree(x + 10, sh * 0.5, "broad", "#7c8f3a");
        break;
      case "steppe":
        tree(x, sh * 0.22, "grass", "#9aa84a");
        tree(x + W / n / 2, sh * 0.18, "grass", "#9aa84a");
        break;
      case "tdes":
        if (k % 2 === 0) tree(x, sh * 0.35, "cactus", "#6f8f4a");
        break;
      case "des":
        if (k % 2 === 0) tree(x, sh * 0.2, "shrub", "#8a9a5a");
        break;
      default:
        tree(x, 8, "moss", "#7f9a7a");
    }
  }
  txt(v.name, 10, gy - sh + 14, C.ink, "left", "700 14px " + FF);
}

function drawSoil(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZbCfg) {
  const { txt, seg } = makePen(ctx, C);
  const s = SOIL[c.soil];
  const narrow = W < 560;
  const colX = narrow ? 16 : W * 0.12,
    colW = narrow ? W * 0.34 : W * 0.22;
  const top = 46,
    bot = H - 20;
  let y = top;
  s.layers.forEach((L) => {
    const h = L.h * (bot - top);
    ctx.fillStyle = L.col;
    ctx.fillRect(colX, y, colW, h);
    ctx.strokeStyle = alpha(C.ink, 0.4);
    ctx.lineWidth = 1;
    seg(colX, y, colX + colW + 12, y);
    txt(L.name, colX + colW + 16, y + h / 2, C.ink, "left", "600 12px " + FF);
    y += h;
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(colX, top, colW, bot - top);
  // grass or trees on top
  ctx.strokeStyle = "#5b8f3a";
  ctx.lineWidth = 1.5;
  if (c.soil === "black") for (let x = colX + 4; x < colX + colW; x += 6) seg(x, top, x + 2, top - 12);
  else {
    ctx.fillStyle = "#3f8a4a";
    for (let x = colX + 14; x < colX + colW; x += 34) {
      ctx.fillRect(x - 2, top - 22, 4, 22);
      ctx.beginPath();
      ctx.ellipse(x, top - 24, 12, 9, 0, 0, 7);
      ctx.fill();
    }
  }
  txt(`${s.name} · ${s.where}`, 10, 14, C.ink, "left", "700 14px " + FF);
}

function drawOm(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: ZbCfg) {
  const { txt, seg, dot } = makePen(ctx, C);
  const box = { x: 56, y: 40, w: W - 80, h: H - 90 };
  const X = (T: number) => box.x + ((T + 5) / 35) * box.w;
  const smax = 450;
  const Y = (s: number) => box.y + box.h - (s / smax) * box.h;
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  for (let T = 0; T <= 30; T += 10) txt(`${T}`, X(T), box.y + box.h + 12, C.mute, "center", "11px " + FF);
  for (let s = 0; s <= smax; s += 150) {
    ctx.strokeStyle = C.grid;
    seg(box.x, Y(s), box.x + box.w, Y(s));
    txt(`${s}`, box.x - 6, Y(s), C.mute, "right", "11px " + FF);
  }
  const curve = (fn: (T: number) => number, col: string, w: number) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const T = -5 + (35 * i) / 140;
      const yy = Y(Math.min(smax, fn(T)));
      if (i) ctx.lineTo(X(T), yy);
      else ctx.moveTo(X(T), yy);
    }
    ctx.stroke();
  };
  curve((T) => omStock(T, c.P), C.red, 3);
  curve((T) => omIn(T, c.P) * 40, alpha(C.blue, 0.7), 1.5);
  curve((T) => omK(T) * 5000, alpha("#9a6b12", 0.8), 1.5);
  dot(X(c.T), Y(Math.min(smax, omStock(c.T, c.P))), 6, C.red, "#ffffff");
  txt("土壤有机质储量（相对）", box.x + 6, box.y + 12, C.red, "left", "700 12px " + FF);
  txt("每年进入土壤的有机质（示意）", box.x + box.w - 6, Y(Math.min(smax, omIn(25, c.P) * 40)) - 12, C.blue, "right", "600 11px " + FF);
  txt("微生物分解速率（示意）", box.x + box.w - 6, Y(Math.min(smax, omK(28) * 5000)) + 14, "#9a6b12", "right", "600 11px " + FF);
  txt("年平均气温 / ℃", box.x + box.w, box.y + box.h + 28, C.ink, "right", "600 12px " + FF);
  txt(`年降水量 ${c.P} mm 时`, box.x, 18, C.ink, "left", "600 13px " + FF);
}

export type ZbHandle = { go: (c: Partial<ZbCfg>) => void };

export function ZhibeiSim({ ref }: { ref?: React.Ref<ZbHandle> }) {
  const [c, setC] = React.useState<ZbCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<ZbCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "veg") drawVeg(ctx, W, H, C, c);
      else if (c.mode === "soil") drawSoil(ctx, W, H, C, c);
      else drawOm(ctx, W, H, C, c);
    },
    [c],
  );
  const v = vegAt(c.T, c.P);
  const s = SOIL[c.soil];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[520px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(440px,46vw,540px)]">
          <canvas ref={canvasRef} role="img" aria-label="植被与土壤示意图" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图：植被类型的气候界线、土层厚度和有机质的变化都是简化的。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "veg", label: "气候与植被" }, { value: "soil", label: "土壤剖面" }, { value: "om", label: "有机质的积累" }]} />
        {c.mode !== "soil" && (
          <>
            {c.mode === "veg" && <LabeledSlider label="年平均气温" ariaLabel="年平均气温" value={c.T} display={`${c.T} ℃`} min={-15} max={30} step={1} onChange={(T) => set({ T })} />}
            {c.mode === "om" && <LabeledSlider label="年平均气温" ariaLabel="年平均气温" value={c.T} display={`${c.T} ℃`} min={-5} max={30} step={1} onChange={(T) => set({ T })} />}
            <LabeledSlider label="年降水量" ariaLabel="年降水量" value={c.P} display={`${c.P} mm`} min={50} max={3000} step={50} onChange={(P) => set({ P })} />
          </>
        )}
        {c.mode === "veg" && (
          <>
            <Readout cols={2} cells={[{ label: "植被类型", value: v.name, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">{v.feat}</p>
          </>
        )}
        {c.mode === "soil" && (
          <>
            <Seg label="土壤" value={c.soil} onChange={(soil) => set({ soil })} options={[{ value: "black", label: "东北黑土" }, { value: "brown", label: "温带森林棕壤" }, { value: "red", label: "南方红壤" }]} />
            <Readout cols={2} cells={[{ label: "表层有机质含量（约）", value: `${s.om}%`, tone: "red" }]} />
            <p className="text-[14px] leading-relaxed">{s.text}</p>
          </>
        )}
        {c.mode === "om" && (
          <>
            <Readout
              cols={2}
              cells={[
                { label: "有机质储量（相对）", value: fm(omStock(c.T, c.P)), tone: "red" },
                { label: "每年分解比例", value: `${fm(omK(c.T) * 100)}%`, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">气温越高，植物每年提供的有机质越多，但微生物分解得更快（每升高 10 ℃ 约快一倍）。储量 = 每年进入量 ÷ 每年分解比例，所以湿热地区有机质反而少，冷湿地区容易积累。</p>
          </>
        )}
      </div>
    </div>
  );
}
