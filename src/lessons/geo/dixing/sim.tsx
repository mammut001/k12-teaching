"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha } from "../_kit";

type Mode = "fold" | "fault" | "river" | "cycle";
type Proc = "all" | "cool" | "ext" | "meta" | "melt";
export type DxCfg = { mode: Mode; comp: number; ero: number; fault: "horst" | "graben"; thr: number; bend: number; proc: Proc };
export const START: DxCfg = { mode: "fold", comp: 0.8, ero: 0, fault: "horst", thr: 0.7, bend: 0.5, proc: "all" };

/** Rock layers ① (oldest, bottom) … ⑥ (youngest, top). */
const ROCK = ["#7d5f45", "#9c7a57", "#b99468", "#cfae7f", "#e0c79a", "#eedfbd"];
const NUM = ["①", "②", "③", "④", "⑤", "⑥"];

/* ---------------- folds ---------------- */

const phase = (u: number) => (2 * Math.PI * (u - 0.3)) / 0.8; // anticline crest at u = 0.3, syncline trough at u = 0.7

export function foldGeom(W: number, H: number, comp: number, ero: number) {
  const t = H * 0.075,
    y0 = H * 0.3;
  const A = comp * H * 0.11;
  const top = (k: number, u: number) => y0 + (6 - k) * t - A * Math.cos(phase(u));
  // anticline crests are stretched and fractured, so they wear down faster than syncline troughs
  const surf = (u: number) => {
    const c = Math.cos(phase(u));
    return y0 - A * c + ero * (H * 0.02 + 2.6 * A * ((1 + c) / 2));
  };
  return { t, y0, A, top, surf };
}

/** Landform over the anticline and the syncline: "mountain" if higher than the other. */
export function foldRelief(comp: number, ero: number) {
  const g = foldGeom(1000, 1000, comp, ero);
  const a = g.surf(0.3),
    s = g.surf(0.7);
  if (comp < 0.05) return { anti: "岩层水平", syn: "岩层水平" };
  if (Math.abs(a - s) < 8) return { anti: "起伏不大", syn: "起伏不大" };
  return a < s ? { anti: "山岭", syn: "谷地" } : { anti: "谷地", syn: "山岭" };
}

function drawFold(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DxCfg) {
  const { txt, arrow } = makePen(ctx, C);
  const x0 = 26,
    x1 = W - 26;
  const X = (u: number) => x0 + u * (x1 - x0);
  const g = foldGeom(W, H, c.comp, c.ero);
  const N = 160;
  const us = Array.from({ length: N + 1 }, (_, i) => i / N);
  const below = () => {
    ctx.beginPath();
    us.forEach((u, i) => (i ? ctx.lineTo(X(u), g.surf(u)) : ctx.moveTo(X(u), g.surf(u))));
    ctx.lineTo(X(1), H);
    ctx.lineTo(X(0), H);
    ctx.closePath();
  };
  // rock removed by erosion
  if (c.ero > 0) {
    ctx.fillStyle = alpha(ROCK[4], 0.25);
    ctx.beginPath();
    us.forEach((u, i) => (i ? ctx.lineTo(X(u), g.top(6, u)) : ctx.moveTo(X(u), g.top(6, u))));
    [...us].reverse().forEach((u) => ctx.lineTo(X(u), g.surf(u)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = alpha(C.ink, 0.45);
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    us.forEach((u, i) => (i ? ctx.lineTo(X(u), g.top(6, u)) : ctx.moveTo(X(u), g.top(6, u))));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.save();
  below();
  ctx.clip();
  for (let k = 1; k <= 6; k++) {
    ctx.fillStyle = ROCK[k - 1];
    ctx.beginPath();
    us.forEach((u, i) => (i ? ctx.lineTo(X(u), g.top(k, u)) : ctx.moveTo(X(u), g.top(k, u))));
    [...us].reverse().forEach((u) => ctx.lineTo(X(u), k === 1 ? H + 10 : g.top(k - 1, u)));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = alpha(C.ink, 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    us.forEach((u, i) => (i ? ctx.lineTo(X(u), g.top(k, u)) : ctx.moveTo(X(u), g.top(k, u))));
    ctx.stroke();
  }
  // oil under the anticline crest, groundwater in the syncline trough
  if (c.comp > 0.3) {
    const oy = g.top(3, 0.3) + g.t * 0.35;
    if (oy > g.surf(0.3) + 8) {
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.ellipse(X(0.3), oy, 26, 7, 0, 0, 7);
      ctx.fill();
      txt("油气", X(0.3) + 32, oy, C.ink, "left", "600 12px " + FF);
    }
    const wy = g.top(3, 0.7) - g.t * 0.4;
    if (wy > g.surf(0.7) + 8) {
      ctx.fillStyle = alpha("#2f7fd1", 0.85);
      ctx.beginPath();
      ctx.ellipse(X(0.7), wy, 30, 7, 0, 0, 7);
      ctx.fill();
      txt("地下水", X(0.7) + 36, wy, C.blue, "left", "600 12px " + FF);
    }
  }
  // layer numbers near the right edge
  for (let k = 1; k <= 6; k++) {
    const u = 0.965;
    const y = (g.top(k, u) + (k === 1 ? Math.min(H, g.top(k, u) + g.t * 1.4) : g.top(k - 1, u))) / 2;
    if (y > g.surf(u) + 6 && y < H - 6) txt(NUM[k - 1], X(u), y, C.ink, "center", "600 12px " + FF);
  }
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  us.forEach((u, i) => (i ? ctx.lineTo(X(u), g.surf(u)) : ctx.moveTo(X(u), g.surf(u))));
  ctx.stroke();
  if (c.comp > 0.05) {
    txt("背斜", X(0.3), g.surf(0.3) - 18, C.red, "center", "700 14px " + FF);
    txt("向斜", X(0.7), g.surf(0.7) - 18, C.blue, "center", "700 14px " + FF);
    const ym = g.y0 + g.t * 3;
    arrow(1, ym, x0 - 1, ym, C.red, 2.5, true);
    arrow(W - 1, ym, x1 + 1, ym, C.red, 2.5, true);
  }
  txt("① 最老 → ⑥ 最新", 12, 16, C.ink, "left", "600 13px " + FF);
  if (c.ero > 0) txt("虚线：侵蚀前的地表", 12, 36, C.mute, "left", "12px " + FF);
}

/* ---------------- faults ---------------- */

function drawFault(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DxCfg) {
  const { txt, seg, arrow } = makePen(ctx, C);
  const x0 = 24,
    x1 = W - 24;
  const X = (u: number) => x0 + u * (x1 - x0);
  const t = H * 0.075,
    y0 = H * 0.34;
  const up = c.fault === "horst" ? -1 : 1;
  const dy = up * c.thr * H * 0.12;
  const sl = Math.min(0.3, (0.3 * (x1 - x0)) / (2 * (H - y0)) * 0.8);
  const dir = c.fault === "horst" ? -1 : 1; // horst: faults dip outward; graben: inward
  const fl = (y: number) => X(0.35) + dir * sl * (y - y0);
  const fr = (y: number) => X(0.65) - dir * sl * (y - y0);
  const block = (poly: [number, number][], shift: number) => {
    ctx.save();
    ctx.beginPath();
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    for (let k = 1; k <= 6; k++) {
      const yt = y0 + (6 - k) * t + shift;
      ctx.fillStyle = ROCK[k - 1];
      ctx.fillRect(0, yt, W, k === 1 ? H : t);
      ctx.strokeStyle = alpha(C.ink, 0.35);
      ctx.lineWidth = 1;
      seg(0, yt, W, yt);
      txt(NUM[k - 1], (poly[0][0] + poly[1][0]) / 2, yt + t / 2, C.ink, "center", "600 12px " + FF);
    }
    ctx.restore();
  };
  const top = -10;
  block(
    [
      [0, top],
      [fl(top), top],
      [fl(H), H],
      [0, H],
    ],
    0,
  );
  block(
    [
      [fl(top), top],
      [fr(top), top],
      [fr(H), H],
      [fl(H), H],
    ],
    dy,
  );
  block(
    [
      [fr(top), top],
      [W, top],
      [W, H],
      [fr(H), H],
    ],
    0,
  );
  // ground surface
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.lineTo(fl(y0), y0);
  ctx.lineTo(fl(y0 + dy), y0 + dy);
  ctx.lineTo(fr(y0 + dy), y0 + dy);
  ctx.lineTo(fr(y0), y0);
  ctx.lineTo(W, y0);
  ctx.stroke();
  // fault planes
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 5]);
  seg(fl(Math.min(y0, y0 + dy)), Math.min(y0, y0 + dy), fl(H), H);
  seg(fr(Math.min(y0, y0 + dy)), Math.min(y0, y0 + dy), fr(H), H);
  ctx.setLineDash([]);
  if (c.thr > 0.05) {
    const ym = y0 + t * 3.5;
    const a = 16 * up;
    arrow(fl(ym) + 14, ym - a / 2, fl(ym) + 14, ym + a / 2, C.red, 2.5, true);
    arrow(fr(ym) - 14, ym - a / 2, fr(ym) - 14, ym + a / 2, C.red, 2.5, true);
    arrow(fl(ym) - 16, ym + a / 2, fl(ym) - 16, ym - a / 2, C.ink, 2, true);
    arrow(fr(ym) + 16, ym + a / 2, fr(ym) + 16, ym - a / 2, C.ink, 2, true);
  }
  const mid = (X(0.35) + X(0.65)) / 2;
  const ly = Math.min(y0, y0 + dy);
  txt(c.fault === "horst" ? "地垒（中间岩块相对上升）" : "地堑（中间岩块相对下降）", mid, ly - 34, C.red, "center", "700 14px " + FF);
  txt(c.fault === "horst" ? "常形成块状山地，如华山、庐山、泰山" : "常形成谷地、低地，如渭河平原、汾河谷地", mid, ly - 15, C.ink, "center", "12px " + FF);
  txt("断层", fl(H - 20) + 6, H - 20, C.red, "left", "600 12px " + FF);
  txt("岩层断裂，并沿断裂面有明显的相对位移", 12, 16, C.ink, "left", "600 13px " + FF);
}

/* ---------------- a meandering river ---------------- */

function drawRiver(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DxCfg) {
  const { txt, seg, arrow } = makePen(ctx, C);
  const px0 = 16,
    px1 = W - 16,
    pTop = 30,
    pBot = H * 0.56;
  const yc = (pTop + pBot) / 2;
  const lam = (px1 - px0) / 2;
  const amp = (0.15 + 0.85 * c.bend) * (pBot - pTop) * 0.32;
  const half = 11;
  const cy = (x: number) => yc + amp * Math.sin((2 * Math.PI * (x - px0)) / lam);
  const slope = (x: number) => ((amp * 2 * Math.PI) / lam) * Math.cos((2 * Math.PI * (x - px0)) / lam);
  const nrm = (x: number) => {
    const s = slope(x);
    const L = Math.hypot(1, s);
    return { nx: -s / L, ny: 1 / L };
  };
  ctx.fillStyle = alpha("#7fae5a", 0.18);
  ctx.fillRect(px0 - 16, pTop - 18, px1 - px0 + 32, pBot - pTop + 36);
  const xs = Array.from({ length: 241 }, (_, i) => px0 + ((px1 - px0) * i) / 240);
  const bank = (sgn: number) => xs.map((x) => ({ x: x + sgn * half * nrm(x).nx, y: cy(x) + sgn * half * nrm(x).ny }));
  const L1 = bank(-1),
    L2 = bank(1);
  // point bars on the convex (inner) banks
  const apexes = [0.25, 0.75, 1.25, 1.75].map((f) => px0 + f * lam);
  apexes.forEach((ax) => {
    const down = Math.sin((2 * Math.PI * (ax - px0)) / lam) > 0; // bend bulges toward the bottom
    const inner = down ? -1 : 1;
    ctx.fillStyle = alpha("#e3c27a", 0.95);
    ctx.beginPath();
    ctx.ellipse(ax, cy(ax) + inner * (half + 5 + 5 * c.bend), lam * 0.13, 5 + 7 * c.bend, 0, 0, 7);
    ctx.fill();
  });
  ctx.fillStyle = alpha("#3d8ad6", 0.85);
  ctx.beginPath();
  L1.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  [...L2].reverse().forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fill();
  // eroded concave banks
  apexes.forEach((ax) => {
    const down = Math.sin((2 * Math.PI * (ax - px0)) / lam) > 0;
    const outer = down ? 1 : -1;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) {
      const x = ax + k * lam * 0.035;
      const n = nrm(x);
      const bx = x + outer * half * n.nx,
        by = cy(x) + outer * half * n.ny;
      seg(bx, by, bx + outer * 7 * n.nx, by + outer * 7 * n.ny);
    }
  });
  // flow arrows
  [0.06, 0.5, 1.0, 1.5, 1.94].forEach((f) => {
    const x = px0 + f * lam;
    const s = slope(x),
      L = Math.hypot(1, s);
    arrow(x - 9 / L, cy(x) - (9 * s) / L, x + 9 / L, cy(x) + (9 * s) / L, "#ffffff", 2);
  });
  const a0 = apexes[0];
  txt("凹岸：侵蚀", a0 - 8, cy(a0) + half + 20, C.red, "right", "700 12px " + FF);
  txt("凸岸：堆积", a0 - 8, cy(a0) - half - 26 - 7 * c.bend, "#9a6b12", "right", "700 12px " + FF);
  const a1 = apexes[1];
  txt("适合建港口", a1, cy(a1) - half - 18, C.red, "center", "12px " + FF);
  txt("沙洲、农田", a1, cy(a1) + half + 26 + 7 * c.bend, "#9a6b12", "center", "12px " + FF);
  // section line A–A′ through the first apex
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  seg(a0, cy(a0) - half - 44, a0, cy(a0) + half + 34);
  ctx.setLineDash([]);
  txt("A", a0 + 8, cy(a0) - half - 44, C.ink, "left", "700 12px " + FF);
  txt("A′", a0 + 8, cy(a0) + half + 34, C.ink, "left", "700 12px " + FF);
  txt("平面图（水流自西向东）", px0, 14, C.ink, "left", "600 13px " + FF);
  // cross-section
  const sTop = H * 0.64,
    sBot = H - 18;
  const sx0 = Math.max(40, W * 0.12),
    sx1 = W - sx0;
  const water = sTop + 26;
  const D = sBot - water - 14;
  const p = 1 + 2.2 * c.bend,
    q = 0.55;
  const fmax = Math.pow(p / (p + q), p) * Math.pow(q / (p + q), q);
  const depth = (s: number) => (D * Math.pow(s, p) * Math.pow(1 - s, q)) / fmax;
  ctx.fillStyle = alpha("#3d8ad6", 0.55);
  ctx.beginPath();
  ctx.moveTo(sx0, water);
  for (let i = 0; i <= 100; i++) ctx.lineTo(sx0 + ((sx1 - sx0) * i) / 100, water + depth(i / 100));
  ctx.lineTo(sx1, water);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alpha("#a07c55", 0.5);
  ctx.beginPath();
  ctx.moveTo(4, water - 6);
  ctx.lineTo(sx0, water);
  for (let i = 0; i <= 100; i++) ctx.lineTo(sx0 + ((sx1 - sx0) * i) / 100, water + depth(i / 100));
  ctx.lineTo(sx1, water - 18);
  ctx.lineTo(W - 4, water - 18);
  ctx.lineTo(W - 4, sBot + 10);
  ctx.lineTo(4, sBot + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alpha("#e3c27a", 0.95);
  ctx.beginPath();
  ctx.moveTo(sx0 - 20, water - 4);
  for (let i = 0; i <= 30; i++) ctx.lineTo(sx0 + ((sx1 - sx0) * i) / 100, water + depth(i / 100));
  ctx.lineTo(sx0 + (sx1 - sx0) * 0.3, water + depth(0.3) + 6);
  ctx.lineTo(sx0 - 20, water + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(4, water - 6);
  ctx.lineTo(sx0, water);
  for (let i = 0; i <= 100; i++) ctx.lineTo(sx0 + ((sx1 - sx0) * i) / 100, water + depth(i / 100));
  ctx.lineTo(sx1, water - 18);
  ctx.lineTo(W - 4, water - 18);
  ctx.stroke();
  ctx.strokeStyle = "#2f6fb0";
  ctx.lineWidth = 1.2;
  seg(sx0, water, sx1, water);
  txt("A（北，凸岸）：坡缓水浅，泥沙堆积", 8, sTop - 6, "#9a6b12", "left", "600 12px " + FF);
  txt("A′（南，凹岸）：坡陡水深，侵蚀", W - 8, sTop + 10, C.red, "right", "600 12px " + FF);
}

/* ---------------- the rock cycle ---------------- */

type Node = "magma" | "igneous" | "sed" | "meta";
const NODE: Record<Node, { name: string; eg: string }> = {
  magma: { name: "岩浆", eg: "地下高温熔融物质" },
  igneous: { name: "岩浆岩", eg: "花岗岩（侵入岩）、玄武岩（喷出岩）" },
  sed: { name: "沉积岩", eg: "石灰岩、砂岩、页岩：有层理、常含化石" },
  meta: { name: "变质岩", eg: "大理岩、板岩、片麻岩" },
};
const LINKS: { from: Node; to: Node; p: Exclude<Proc, "all">; off: number }[] = [
  { from: "magma", to: "igneous", p: "cool", off: 8 },
  { from: "igneous", to: "magma", p: "melt", off: 8 },
  { from: "igneous", to: "sed", p: "ext", off: 0 },
  { from: "meta", to: "sed", p: "ext", off: 8 },
  { from: "sed", to: "meta", p: "meta", off: 8 },
  { from: "igneous", to: "meta", p: "meta", off: 0 },
  { from: "sed", to: "magma", p: "melt", off: 0 },
  { from: "meta", to: "magma", p: "melt", off: 0 },
];
export const PROC_NAME: Record<Exclude<Proc, "all">, string> = { cool: "冷却凝固", ext: "外力作用", meta: "变质作用", melt: "重熔再生" };
export const PROC_TEXT: Record<Proc, string> = {
  all: "三大类岩石之间可以相互转化，岩浆—岩石—岩浆不断循环。只有岩浆岩是由岩浆直接冷却凝固形成的。",
  cool: "岩浆侵入地壳上部冷却，形成侵入岩（如花岗岩，晶体颗粒大）；喷出地表冷却，形成喷出岩（如玄武岩，常有气孔）。",
  ext: "已有的岩石在地表经风化、侵蚀、搬运、堆积，再经固结成岩，形成沉积岩。所以沉积岩有层理，常含化石。",
  meta: "岩石在高温、高压条件下，成分和结构发生变化，形成变质岩。例如石灰岩变成大理岩。",
  melt: "各类岩石进入地下深处，在高温下熔化，重新变成岩浆。",
};

function drawCycle(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DxCfg) {
  const { txt, arrow } = makePen(ctx, C);
  const narrow = W < 560;
  const bw = narrow ? 92 : 132,
    bh = 50;
  const pos: Record<Node, { x: number; y: number }> = {
    sed: { x: W / 2, y: H * 0.16 },
    magma: { x: W / 2, y: H * 0.84 },
    igneous: { x: narrow ? bw / 2 + 8 : W * 0.18, y: H * 0.5 },
    meta: { x: narrow ? W - bw / 2 - 8 : W * 0.82, y: H * 0.5 },
  };
  const edge = (a: { x: number; y: number }, dx: number, dy: number) => {
    const tx = dx === 0 ? Infinity : bw / 2 / Math.abs(dx),
      ty = dy === 0 ? Infinity : bh / 2 / Math.abs(dy);
    const s = Math.min(tx, ty) + 6;
    return { x: a.x + dx * s, y: a.y + dy * s };
  };
  LINKS.forEach((l) => {
    const a = pos[l.from],
      b = pos[l.to];
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    const dx = (b.x - a.x) / L,
      dy = (b.y - a.y) / L;
    const ox = -dy * l.off,
      oy = dx * l.off;
    const p = edge(a, dx, dy),
      q = edge(b, -dx, -dy);
    const on = c.proc === "all" || c.proc === l.p;
    const col = on ? (c.proc === "all" ? C.ink : C.red) : alpha(C.mute, 0.35);
    arrow(p.x + ox, p.y + oy, q.x + ox, q.y + oy, col, on && c.proc !== "all" ? 3 : 1.8);
    if (on) {
      const f = l.from === "sed" && l.to === "magma" ? 0.75 : 0.5;
      const mx = p.x + (q.x - p.x) * f + ox * 2.2,
        my = p.y + (q.y - p.y) * f + oy * 2.2;
      const nm = PROC_NAME[l.p];
      if (f === 0.5) txt(nm, mx, my, col, "center", "600 12px " + FF);
      else txt(nm, mx + 6, my, col, "left", "600 12px " + FF);
    }
  });
  (Object.keys(pos) as Node[]).forEach((k) => {
    const p = pos[k];
    ctx.fillStyle = k === "magma" ? alpha(C.red, 0.15) : k === "sed" ? alpha(ROCK[4], 0.8) : k === "igneous" ? alpha("#888", 0.25) : alpha(C.blue, 0.15);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(p.x - bw / 2, p.y - bh / 2, bw, bh, 8);
    ctx.fill();
    ctx.stroke();
    txt(NODE[k].name, p.x, p.y, C.ink, "center", "700 15px " + FF);
  });
}

export type DxHandle = { go: (c: Partial<DxCfg>) => void };

export function DixingSim({ ref }: { ref?: React.Ref<DxHandle> }) {
  const [c, setC] = React.useState<DxCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<DxCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "fold") drawFold(ctx, W, H, C, c);
      else if (c.mode === "fault") drawFault(ctx, W, H, C, c);
      else if (c.mode === "river") drawRiver(ctx, W, H, C, c);
      else drawCycle(ctx, W, H, C, c);
    },
    [c],
  );
  const rel = foldRelief(c.comp, c.ero);
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[520px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(440px,46vw,540px)]">
          <canvas ref={canvasRef} role="img" aria-label="地表形态示意图：褶皱、断层、河流地貌或岩石圈物质循环" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图，岩层厚度、起伏和河道尺寸都不按比例。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "fold", label: "褶皱" }, { value: "fault", label: "断层" }, { value: "river", label: "河流地貌" }, { value: "cycle", label: "岩石循环" }]} />
        {c.mode === "fold" && (
          <>
            <LabeledSlider label="水平挤压（内力）" ariaLabel="挤压程度" value={c.comp} display={c.comp < 0.05 ? "没有挤压" : `${Math.round(c.comp * 100)}%`} min={0} max={1} step={0.05} onChange={(comp) => set({ comp })} />
            <LabeledSlider label="长期侵蚀（外力）" ariaLabel="侵蚀程度" value={c.ero} display={c.ero < 0.05 ? "刚形成" : `${Math.round(c.ero * 100)}%`} min={0} max={1} step={0.05} onChange={(ero) => set({ ero })} />
            <Readout
              cols={2}
              cells={[
                { label: "背斜：岩层", value: c.comp < 0.05 ? "—" : "中间老、两翼新", tone: "red" },
                { label: "向斜：岩层", value: c.comp < 0.05 ? "—" : "中间新、两翼老", tone: "blue" },
                { label: "背斜处地形", value: rel.anti, tone: "red" },
                { label: "向斜处地形", value: rel.syn, tone: "blue" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">
              {rel.anti === "谷地"
                ? "地形倒置：背斜顶部受张力，裂隙多，容易被侵蚀成谷地；向斜槽部受挤压，岩性坚硬，不易被侵蚀，反而成为山岭。"
                : "刚形成时，背斜常成山岭，向斜常成谷地。背斜是良好的储油气构造，也适合修隧道；向斜是良好的储水构造。"}
            </p>
          </>
        )}
        {c.mode === "fault" && (
          <>
            <Seg label="类型" value={c.fault} onChange={(fault) => set({ fault })} options={[{ value: "horst", label: "地垒" }, { value: "graben", label: "地堑" }]} />
            <LabeledSlider label="断层两侧岩块的相对位移" ariaLabel="位移" value={c.thr} display={`${Math.round(c.thr * 100)}%`} min={0} max={1} step={0.05} onChange={(thr) => set({ thr })} />
            <p className="text-[14px] leading-relaxed">判断断层：岩层发生断裂，并且沿断裂面两侧岩块有明显的错动。断层处岩石破碎，容易被侵蚀成沟谷，常有泉水、湖泊；修隧道、建大坝要避开断层。</p>
          </>
        )}
        {c.mode === "river" && (
          <>
            <LabeledSlider label="河道弯曲的发展" ariaLabel="弯曲程度" value={c.bend} display={c.bend < 0.3 ? "微弯" : c.bend < 0.7 ? "弯曲" : "很弯曲"} min={0} max={1} step={0.05} onChange={(bend) => set({ bend })} />
            <p className="text-[14px] leading-relaxed">河流在弯道处，水流受惯性作用冲向凹岸，凹岸被侵蚀，水深、坡陡；凸岸水流慢，泥沙堆积，形成沙洲（河漫滩）。凹岸不断后退、凸岸不断前伸，河道越来越弯，最后可能截弯取直，留下牛轭湖。</p>
          </>
        )}
        {c.mode === "cycle" && (
          <>
            <Seg label="高亮哪个过程" value={c.proc} onChange={(proc) => set({ proc })} options={[{ value: "all", label: "全部" }, { value: "cool", label: "冷却凝固" }, { value: "ext", label: "外力作用" }, { value: "meta", label: "变质作用" }, { value: "melt", label: "重熔再生" }]} />
            <p className="text-[14px] leading-relaxed">{PROC_TEXT[c.proc]}</p>
            <ul className="list-disc pl-5 text-[14px] leading-relaxed">
              {(["igneous", "sed", "meta"] as Node[]).map((k) => (
                <li key={k}>
                  {NODE[k].name}：{NODE[k].eg}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
