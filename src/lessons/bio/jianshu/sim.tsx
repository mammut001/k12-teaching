"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { Button } from "@/components/ui/button";

import { alpha, tone, useTicker } from "../_kit";

export type Sex = "male" | "female";
export type Orient = 1 | 2;

export const ST = [
  { name: "间期", a: 0, b: 0.1 },
  { name: "减Ⅰ前期", a: 0.1, b: 0.22 },
  { name: "减Ⅰ中期", a: 0.22, b: 0.3 },
  { name: "减Ⅰ后期", a: 0.3, b: 0.38 },
  { name: "减Ⅰ末期", a: 0.38, b: 0.46 },
  { name: "减Ⅱ前期", a: 0.46, b: 0.54 },
  { name: "减Ⅱ中期", a: 0.54, b: 0.62 },
  { name: "减Ⅱ后期", a: 0.62, b: 0.72 },
  { name: "减Ⅱ末期", a: 0.72, b: 0.84 },
  { name: "形成配子", a: 0.84, b: 1 },
] as const;
export type StageName = (typeof ST)[number]["name"];
export const stageOf = (t: number) => ST.find((s) => t >= s.a && t < s.b) ?? ST[ST.length - 1];
export const midOf = (n: StageName) => {
  const s = ST.find((x) => x.name === n)!;
  return (s.a + s.b) / 2;
};
const D1 = 0.455,
  D2 = 0.835;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Counts per cell for a body cell with 2n = 4. */
export function counts(t: number) {
  const rep = clamp01((t - 0.03) / 0.05);
  const chr = t < D1 ? 4 : t < 0.62 ? 2 : t < D2 ? 4 : 2;
  const dna = t < D1 ? 4 * (1 + rep) : t < D2 ? 4 : 2;
  const cht = t < D1 ? 8 * rep : t < 0.62 ? 4 : 0;
  const pairs = t < D1 ? 2 : 0;
  const tetrads = t >= 0.16 && t < 0.3 ? 2 : 0;
  return { chr, dna, cht, pairs, tetrads };
}

/** pair 0 is the long chromosome (A/a), pair 1 the short one (B/b); homolog 0 from the father (dark), 1 from the mother (light). */
const COL = [
  ["#c9403c", "#f0938a"],
  ["#2f6fc4", "#86b4ee"],
];
const GENE = [
  ["A", "a"],
  ["B", "b"],
];
const LEN = [0.33, 0.2];
const side = (p: number, h: number, o: Orient) => (h === 0 ? -1 : 1) * (p === 1 && o === 2 ? -1 : 1);
/** Crossing over swaps the A/a tips of the two inner non-sister chromatids of pair 0. */
const swapped = (p: number, h: number, s: number, cross: boolean) => cross && p === 0 && ((h === 0 && s === 0) || (h === 1 && s === 1));
export const geneOf = (p: number, h: number, s: number, cross: boolean) => GENE[p][swapped(p, h, s, cross) ? 1 - h : h];

/** The gametes one cell gives: [sideσ][top/bottom], each a 2-letter genotype. */
export function gametesOf(o: Orient, cross: boolean) {
  const out: Record<string, string> = {};
  for (const sg of [-1, 1])
    for (const v of [-1, 1]) {
      const s = v < 0 ? 0 : 1;
      out[`${sg},${v}`] = [0, 1]
        .map((p) => {
          const h = [0, 1].find((hh) => side(p, hh, o) === sg)!;
          return geneOf(p, h, s, cross);
        })
        .join("");
    }
  return out;
}

type Geo = { cx: number; cy: number; R: number; DX: number; DY: number };
type K = { x: number; y: number; ang: number; sc: number };
const SCAT: [number, number, number][][] = [
  [
    [-0.45, -0.3, 0.6],
    [0.3, 0.35, -0.5],
  ],
  [
    [0.35, -0.35, 1.2],
    [-0.3, 0.38, 2.3],
  ],
];
/** radii of the cells after division I [left,right] and II, keyed `${σ},${v}` */
function radii(sex: Sex, R: number) {
  const r1 = sex === "male" ? { "-1": 0.66 * R, "1": 0.66 * R } : { "-1": 0.35 * R, "1": 0.68 * R };
  const r2: Record<string, number> =
    sex === "male"
      ? { "-1,-1": 0.58 * R, "-1,1": 0.58 * R, "1,-1": 0.58 * R, "1,1": 0.58 * R }
      : { "-1,-1": 0.27 * R, "-1,1": 0.27 * R, "1,-1": 0.3 * R, "1,1": 0.62 * R };
  return { r1: r1 as Record<string, number>, r2 };
}

function keyframes(g: Geo, p: number, h: number, s: number, o: Orient, sex: Sex): [number, K][] {
  const { cx, cy, R, DX, DY } = g;
  const o1 = Math.max(5, R * 0.034); // sister half-spacing
  const sg = side(p, h, o);
  const v = s === 0 ? -1 : 1;
  const { r1, r2 } = radii(sex, R);
  const f1 = Math.min(1, r1[String(sg)] / (0.66 * R));
  const f2 = Math.min(1, r2[`${sg},${v}`] / (0.58 * R));
  const sis = (ang: number, sc = 1) => {
    // centre of this chromatid relative to its chromosome: perpendicular offset
    const px = -Math.sin(ang),
      py = Math.cos(ang);
    const d = (s === 0 ? -o1 : o1) * sc;
    return [px * d, py * d];
  };
  const at = (x: number, y: number, ang: number, sc = 1): K => {
    const [dx, dy] = sis(ang, sc);
    return { x: x + dx, y: y + dy, ang, sc };
  };
  const [sx, sy, sa] = SCAT[p][h];
  const rn = R * 0.5;
  const V = Math.PI / 2;
  const hOff = 2.2 * o1; // homolog centre offset in a tetrad
  const gy = R * 0.5;
  const K0 = at(cx + sx * rn, cy + sy * rn, sa);
  const K1 = at(cx + (p - 0.5) * R * 0.6 + (h === 0 ? -hOff : hOff), cy - R * 0.05, V);
  const K2 = at(cx + sg * hOff, cy + (p - 0.5) * gy, V);
  const K3 = at(cx + sg * DX * 0.82, cy + (p - 0.5) * gy * 0.8, V);
  const K4 = at(cx + sg * DX, cy + (p - 0.5) * gy * 0.75 * f1, V, f1);
  // along the plate in division II: long chromosome left, short one right, room for the gene letters
  const px2 = p === 0 ? -0.3 * R : 0.26 * R;
  const K5 = at(cx + sg * DX + px2 * f1, cy, 0, f1);
  const K6 = { x: cx + sg * DX + px2 * f1, y: cy + v * Math.min(DY * 0.72, r1[String(sg)] * 0.7), ang: 0, sc: f1 };
  const K7 = { x: cx + sg * DX + px2 * f2, y: cy + v * DY, ang: 0, sc: f2 };
  return [
    [0.13, K0],
    [0.18, K1],
    [0.22, K1],
    [0.27, K2],
    [0.3, K2],
    [0.38, K3],
    [0.46, K4],
    [0.52, K5],
    [0.62, K5],
    [0.72, K6],
    [0.84, K7],
  ];
}
function interp(kf: [number, K][], t: number): K {
  if (t <= kf[0][0]) return kf[0][1];
  for (let i = 1; i < kf.length; i++) {
    if (t <= kf[i][0]) {
      const [ta, A] = kf[i - 1],
        [tb, B] = kf[i];
      const q = smooth(clamp01((t - ta) / (tb - ta)));
      return { x: A.x + (B.x - A.x) * q, y: A.y + (B.y - A.y) * q, ang: A.ang + (B.ang - A.ang) * q, sc: A.sc + (B.sc - A.sc) * q };
    }
  }
  return kf[kf.length - 1][1];
}

function label(ctx: CanvasRenderingContext2D, C: Palette, s: string, x: number, y: number, col: string, font: string) {
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.bg;
  ctx.strokeText(s, x, y);
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}

type Circle = { x: number; y: number; r: number; name?: string; sub?: string };

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, t: number, sex: Sex, o: Orient, cross: boolean) {
  const { txt } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const wide = W >= 700;
  const area = wide ? { x: 0, y: 0, w: W * 0.52, h: H } : { x: 0, y: 0, w: W, h: H * 0.6 };
  const plot = wide ? { L: W * 0.52 + 46, T: 54, W: W * 0.48 - 66, H: H - 104 } : { L: 46, T: H * 0.6 + 44, W: W - 62, H: H * 0.4 - 86 };
  const cx = area.x + area.w / 2,
    cy = area.y + area.h / 2 + 12;
  const DX = area.w * 0.25,
    DY = (area.h - 40) * 0.23;
  const R = Math.min(area.w * 0.36, (area.h - 40) * 0.4, DY / 0.6);
  const geo: Geo = { cx, cy, R, DX, DY };
  const cyto = tone(C, "#fbf6ef", "#20232a");
  const male = sex === "male";
  const { r1, r2 } = radii(sex, R);
  const st = stageOf(t);

  // ---- cells ----
  let cells: Circle[];
  const prim = male ? "初级精母细胞" : "初级卵母细胞";
  if (t < 0.38) cells = [{ x: cx, y: cy, r: R, name: t < 0.06 ? (male ? "精原细胞" : "卵原细胞") : prim }];
  else if (t < 0.46) {
    const q = smooth(clamp01((t - 0.38) / 0.075));
    cells = [-1, 1].map((sg) => ({ x: cx + sg * DX * q, y: cy, r: R + (r1[String(sg)] - R) * q }));
    if (q < 0.5) cells[0].name = prim;
  } else if (t < 0.72) {
    cells = [-1, 1].map((sg) => ({ x: cx + sg * DX, y: cy, r: r1[String(sg)], name: male ? "次级精母细胞" : sg > 0 ? "次级卵母细胞" : "第一极体" }));
  } else {
    const q = smooth(clamp01((t - 0.72) / 0.11));
    cells = [];
    for (const sg of [-1, 1])
      for (const v of [-1, 1]) {
        const rr = r1[String(sg)] + (r2[`${sg},${v}`] - r1[String(sg)]) * q;
        cells.push({ x: cx + sg * DX, y: cy + v * DY * q, r: rr });
      }
  }
  ctx.fillStyle = cyto;
  for (const c of cells) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, 7);
    ctx.fill();
  }
  cells.forEach((c, i) => {
    ctx.save();
    for (const [j, d] of cells.entries()) {
      if (j === i) continue;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.arc(d.x, d.y, d.r, 0, 7);
      ctx.clip("evenodd");
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, 7);
    ctx.stroke();
    ctx.restore();
  });

  // ---- nucleus in interphase / early prophase ----
  const rn = R * 0.5;
  const env = t < 0.1 ? 1 : t < 0.16 ? 1 - (t - 0.1) / 0.06 : 0;
  if (env > 0) {
    ctx.strokeStyle = alpha(tone(C, "#8e6fc1", "#a98fe0"), env);
    ctx.fillStyle = alpha(tone(C, "#eee7f8", "#2c2638"), env);
    ctx.lineWidth = 2;
    ctx.setLineDash(t >= 0.1 ? [5, 4] : []);
    ctx.beginPath();
    ctx.arc(cx, cy, rn, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (t < 0.1) {
    const dbl = clamp01((t - 0.03) / 0.05);
    ctx.lineWidth = 1.3;
    for (const p of [0, 1])
      for (const h of [0, 1])
        for (const d of [-1.5, 1.5]) {
          if (d > 0 && dbl === 0) continue;
          const i = p * 2 + h;
          ctx.strokeStyle = alpha(COL[p][h], d > 0 ? 0.75 * dbl : 0.85);
          ctx.beginPath();
          for (let k = 0; k <= 30; k++) {
            const gx = k / 30;
            const x = cx - rn * 0.7 + gx * rn * 1.3,
              y = cy + (i - 1.5) * rn * 0.34 + Math.sin(gx * 13 + i * 1.7) * rn * 0.08 + d;
            if (k) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
    txt(t >= 0.03 && t < 0.08 ? "染色体复制（DNA 复制、有关蛋白质合成）" : "染色质（细丝状）", cx, cy + rn + 18, t >= 0.03 && t < 0.08 ? C.blue : C.mute, "center", "600 12px " + FF);
  }

  // ---- spindles ----
  const spin = (x: number, y: number, half: number, horiz: boolean, a: number, spread: number) => {
    if (a <= 0) return;
    ctx.strokeStyle = alpha(C.mute, 0.5 * a);
    ctx.lineWidth = 1;
    for (const sgn of [-1, 1])
      for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
        ctx.beginPath();
        if (horiz) {
          ctx.moveTo(x + sgn * half, y);
          ctx.quadraticCurveTo(x + sgn * half * 0.4, y + k * spread, x, y + k * spread * 0.85);
        } else {
          ctx.moveTo(x, y + sgn * half);
          ctx.quadraticCurveTo(x + k * spread, y + sgn * half * 0.4, x + k * spread * 0.85, y);
        }
        ctx.stroke();
      }
  };
  const a1 = t < 0.18 ? 0 : t < 0.22 ? (t - 0.18) / 0.04 : t < 0.38 ? 1 : t < 0.42 ? 1 - (t - 0.38) / 0.04 : 0;
  spin(cx, cy, DX * 0.9, true, a1, R * 0.7);
  const a2 = t < 0.5 ? 0 : t < 0.54 ? (t - 0.5) / 0.04 : t < 0.72 ? 1 : t < 0.76 ? 1 - (t - 0.72) / 0.04 : 0;
  for (const sg of [-1, 1]) {
    const f = Math.min(1, r1[String(sg)] / (0.66 * R));
    spin(cx + sg * DX, cy, Math.min(DY * 0.82, r1[String(sg)] * 0.92), false, a2, R * 0.55 * f);
  }

  // ---- chromatids ----
  if (t >= 0.1) {
    const thick = t < 0.16 ? 0.5 + 0.5 * ((t - 0.1) / 0.06) : 1;
    const w0 = Math.max(4, R * 0.036) * thick;
    const items: { p: number; h: number; s: number; k: K }[] = [];
    for (const p of [0, 1]) for (const h of [0, 1]) for (const s of [0, 1]) items.push({ p, h, s, k: interp(keyframes(geo, p, h, s, o, sex), t) });
    const showCross = cross && t >= 0.17;
    for (const it of items) {
      const { p, h, s, k } = it;
      const L = LEN[p] * R * k.sc,
        w = w0 * Math.sqrt(k.sc);
      const ux = Math.cos(k.ang),
        uy = Math.sin(k.ang);
      ctx.lineCap = "round";
      ctx.lineWidth = w;
      ctx.strokeStyle = COL[p][h];
      ctx.beginPath();
      ctx.moveTo(k.x - ux * 0.38 * L, k.y - uy * 0.38 * L);
      ctx.lineTo(k.x + ux * 0.62 * L, k.y + uy * 0.62 * L);
      ctx.stroke();
      if (showCross && swapped(p, h, s, true)) {
        ctx.strokeStyle = COL[p][1 - h];
        ctx.beginPath();
        ctx.moveTo(k.x + ux * 0.3 * L, k.y + uy * 0.3 * L);
        ctx.lineTo(k.x + ux * 0.62 * L, k.y + uy * 0.62 * L);
        ctx.stroke();
      }
    }
    // centromeres: one per chromosome until anaphase II, one per chromatid afterwards
    ctx.fillStyle = C.ink;
    for (const p of [0, 1])
      for (const h of [0, 1]) {
        const a = items.find((i) => i.p === p && i.h === h && i.s === 0)!.k,
          b = items.find((i) => i.p === p && i.h === h && i.s === 1)!.k;
        const r = Math.max(2.5, w0 * 0.6 * Math.sqrt(a.sc));
        if (t < 0.62) {
          ctx.beginPath();
          ctx.arc((a.x + b.x) / 2, (a.y + b.y) / 2, r, 0, 7);
          ctx.fill();
        } else
          for (const c of [a, b]) {
            ctx.beginPath();
            ctx.arc(c.x, c.y, r * 0.8, 0, 7);
            ctx.fill();
          }
      }
    // gene letters at the tips
    if (t >= 0.16) {
      for (const it of items) {
        const { p, h, s, k } = it;
        const L = LEN[p] * R * k.sc;
        const g = geneOf(p, h, s, cross && t >= 0.17);
        const ux = Math.cos(k.ang),
          uy = Math.sin(k.ang);
        label(ctx, C, g, k.x + ux * (0.62 * L + 9), k.y + uy * (0.62 * L + 9), C.ink, `700 ${k.sc < 0.7 ? 9 : 11}px ` + FF);
      }
    }
    if (cross && t >= 0.17 && t < 0.24) {
      const a = items.find((i) => i.p === 0 && i.h === 0 && i.s === 0)!.k;
      const b = items.find((i) => i.p === 0 && i.h === 1 && i.s === 1)!.k;
      const L = LEN[0] * R;
      const mx = (a.x + b.x) / 2 + Math.cos(a.ang) * 0.3 * L,
        my = (a.y + b.y) / 2 + Math.sin(a.ang) * 0.3 * L;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mx - 6, my - 6);
      ctx.lineTo(mx + 6, my + 6);
      ctx.moveTo(mx + 6, my - 6);
      ctx.lineTo(mx - 6, my + 6);
      ctx.stroke();
      const o1 = Math.max(5, R * 0.034);
      txt("交叉互换", a.x - 2 * o1 - 8, my, C.ink, "right", "600 11px " + FF);
    }
  }

  // ---- cell names and gamete genotypes ----
  const gam = gametesOf(o, cross);
  if (t < 0.84) {
    for (const c of cells) if (c.name) txt(c.name, c.x, c.y + c.r + 12, C.mute, "center", "600 12px " + FF);
  } else {
    // final cells: genotype above the chromosomes, name below, both inside the cell
    for (const sg of [-1, 1])
      for (const v of [-1, 1]) {
        const x = cx + sg * DX,
          y = cy + v * DY;
        const r = r2[`${sg},${v}`];
        const nm = male ? "精细胞" : sg > 0 && v > 0 ? "卵细胞" : "极体";
        label(ctx, C, gam[`${sg},${v}`], x, y - r * 0.5, C.red, `700 ${r < 50 ? 12 : 15}px ` + FF);
        label(ctx, C, nm, x, y + r * 0.52, C.mute, `600 ${r < 50 ? 10 : 12}px ` + FF);
      }
  }
  const CAP: Record<StageName, string> = {
    间期: "",
    减Ⅰ前期: t < 0.16 ? "染色质缩短变粗，同源染色体两两配对（联会）" : "联会的一对同源染色体含 4 条染色单体，叫一个四分体",
    减Ⅰ中期: "各对同源染色体排在赤道板两侧",
    减Ⅰ后期: "同源染色体分离，非同源染色体自由组合，分别移向两极",
    减Ⅰ末期: male ? "细胞一分为二，染色体数目减半" : "细胞质不均等分裂：大的是次级卵母细胞，小的是第一极体",
    减Ⅱ前期: "子细胞中没有同源染色体；每条染色体仍含两条染色单体",
    减Ⅱ中期: "着丝粒排在赤道板上",
    减Ⅱ后期: "着丝粒分裂，姐妹染色单体分开，移向两极",
    减Ⅱ末期: male ? "两个次级精母细胞各分裂一次" : "次级卵母细胞不均等分裂；第一极体均等分裂",
    形成配子: male ? "1 个精原细胞 → 4 个精细胞，变形后成为精子" : "1 个卵原细胞 → 1 个卵细胞 + 3 个极体（极体退化消失）",
  };
  txt(st.name, area.x + 12, 16, C.ink, "left", "700 15px " + FF);
  if (CAP[st.name]) txt(CAP[st.name], area.x + 12, 36, C.mute, "left", "12px " + FF);

  // ---- graph ----
  const X = (x: number) => plot.L + x * plot.W;
  const yMax = 8 * 1.18;
  const Y = (v: number) => plot.T + plot.H - (v / yMax) * plot.H;
  const bands: [number, number, string][] = [
    [0, 0.1, "间期"],
    [0.1, D1, "减数分裂Ⅰ"],
    [D1, D2, "减数分裂Ⅱ"],
    [D2, 1, male ? "精细胞" : "卵细胞"],
  ];
  bands.forEach(([a, b, nm], i) => {
    ctx.fillStyle = alpha(C.blue, i % 2 ? 0.1 : 0.04);
    ctx.fillRect(X(a), plot.T, X(b) - X(a), plot.H);
    txt(nm, (X(a) + X(b)) / 2, plot.T + plot.H + 13, C.mute, "center", "11px " + FF);
  });
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(plot.L, plot.T);
  ctx.lineTo(plot.L, plot.T + plot.H);
  ctx.lineTo(plot.L + plot.W, plot.T + plot.H);
  ctx.stroke();
  for (const [v, nm] of [
    [2, "n"],
    [4, "2n"],
    [8, "4n"],
  ] as [number, string][]) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.L, Y(v));
    ctx.lineTo(plot.L + plot.W, Y(v));
    ctx.stroke();
    txt(nm, plot.L - 5, Y(v), C.mute, "right", "11px " + FF);
  }
  txt("0", plot.L - 5, plot.T + plot.H, C.mute, "right", "11px " + FF);
  txt("一个细胞中的数目", plot.L, plot.T - 30, C.ink, "left", "600 12px " + FF);
  const series: { key: "chr" | "cht" | "dna"; col: string; name: string; dash?: number[]; dy: number }[] = [
    { key: "dna", col: C.blue, name: "核 DNA", dy: 2.5 },
    { key: "chr", col: C.red, name: "染色体", dy: -2.5 },
    { key: "cht", col: tone(C, "#7a6a2a", "#d6c27a"), name: "染色单体", dash: [6, 4], dy: 0 },
  ];
  let lx = plot.L;
  for (const s of series) {
    ctx.strokeStyle = s.col;
    ctx.lineWidth = 2.4;
    ctx.setLineDash(s.dash ?? []);
    ctx.beginPath();
    for (let i = 0; i <= 600; i++) {
      const x = i / 600;
      const v = counts(x)[s.key];
      if (i) ctx.lineTo(X(x), Y(v) + s.dy);
      else ctx.moveTo(X(x), Y(v) + s.dy);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx, plot.T - 12);
    ctx.lineTo(lx + 18, plot.T - 12);
    ctx.stroke();
    ctx.setLineDash([]);
    txt(s.name, lx + 22, plot.T - 12, s.col, "left", "600 11px " + FF);
    lx += 22 + ctx.measureText(s.name).width + 14;
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(X(t), plot.T);
  ctx.lineTo(X(t), plot.T + plot.H);
  ctx.stroke();
}

export type JsHandle = { at: (t: number, opt?: { sex?: Sex; orient?: Orient; cross?: boolean }) => void };
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : `${Math.round(v)}（复制中）`);

export function JianshuSim({ ref }: { ref?: React.Ref<JsHandle> }) {
  const [t, setT] = React.useState(0.05);
  const [sex, setSex] = React.useState<Sex>("male");
  const [orient, setOrient] = React.useState<Orient>(1);
  const [cross, setCross] = React.useState(false);
  const [play, setPlay] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  useTicker(play, (dt) => setT((x) => (x + dt / 36) % 1));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => draw(ctx, W, H, C, t, sex, orient, cross), [t, sex, orient, cross]);
  React.useImperativeHandle(ref, () => ({
    at(x, opt) {
      setT(x);
      if (opt?.sex) setSex(opt.sex);
      if (opt?.orient) setOrient(opt.orient);
      if (opt?.cross !== undefined) setCross(opt.cross);
      setPlay(false);
      bringIntoView(rootRef.current);
    },
  }));
  const c = counts(t);
  const jump = (x: number) => (setT(x), setPlay(false));
  const gam = Object.values(gametesOf(orient, cross));
  const kinds = [...new Set(gam)];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <div ref={wrapRef} className="relative h-[680px] overflow-hidden rounded-lg border bg-background lg:h-[500px]">
          <canvas ref={canvasRef} role="img" aria-label={`减数分裂示意：${stageOf(t).name}，染色体 ${c.chr} 条，核 DNA ${Math.round(c.dna)} 个，四分体 ${c.tetrads} 个`} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          体细胞 2n = 4：红色一对同源染色体带 A/a，蓝色一对带 B/b；深色来自父方，浅色来自母方。字母标在每条染色单体的末端。
        </p>
      </div>
      <div className="grid content-start gap-4">
        <Seg
          label="过程"
          value={sex}
          options={[
            { value: "male" as Sex, label: "精子的形成" },
            { value: "female" as Sex, label: "卵细胞的形成" },
          ]}
          onChange={setSex}
        />
        <Seg
          label="减Ⅰ中期两对同源染色体的排列"
          value={orient}
          options={[
            { value: 1 as Orient, label: "排法 ①" },
            { value: 2 as Orient, label: "排法 ②" },
          ]}
          onChange={setOrient}
        />
        <Seg
          label="A/a 所在的一对是否交叉互换"
          value={cross ? "y" : "n"}
          options={[
            { value: "n", label: "不发生" },
            { value: "y", label: "发生" },
          ]}
          onChange={(v) => setCross(v === "y")}
        />
        <LabeledSlider label="进程" value={Math.round(t * 1000)} display={stageOf(t).name} min={0} max={999} step={1} onChange={(v) => jump(v / 1000)} ariaLabel="减数分裂进程" />
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setPlay(!play)}>{play ? "暂停" : "播放"}</Button>
          {(["减Ⅰ前期", "减Ⅰ中期", "减Ⅰ后期", "减Ⅱ中期", "减Ⅱ后期", "形成配子"] as StageName[]).map((n) => (
            <Button key={n} variant="outline" size="sm" onClick={() => jump(n === "减Ⅰ前期" ? 0.2 : midOf(n))}>
              {n}
            </Button>
          ))}
        </div>
        <Readout
          cells={[
            { label: "染色体", value: fmt(c.chr), tone: "red" },
            { label: "染色单体", value: fmt(c.cht) },
            { label: "核 DNA", value: fmt(c.dna), tone: "blue" },
            { label: "同源染色体", value: `${c.pairs} 对` },
            { label: "四分体", value: `${c.tetrads} 个` },
            { label: sex === "male" ? "4 个精细胞" : "卵细胞", value: sex === "male" ? `${kinds.length} 种` : gametesOf(orient, cross)["1,1"] },
          ]}
          cols={3}
        />
        <p className="text-[13px] text-muted-foreground">
          {sex === "male" ? `这个精原细胞产生的精细胞：${gam.join("、")}。` : `这次形成的卵细胞是 ${gametesOf(orient, cross)["1,1"]}，3 个极体是 ${["-1,-1", "-1,1", "1,-1"].map((k) => gametesOf(orient, cross)[k]).join("、")}。`}
        </p>
      </div>
    </div>
  );
}
