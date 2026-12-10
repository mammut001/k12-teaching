"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

import { alpha, deg } from "../_kit";

/* ---------------- pressure belts and wind belts ---------------- */

export type Season = "nsum" | "eq" | "nwin";
/** Schematic northward shift of all belts (degrees of latitude). */
export const SHIFT: Record<Season, number> = { nsum: 5, eq: 0, nwin: -5 };
export const SEASON_NAME: Record<Season, string> = { nsum: "北半球夏季（7 月前后）", eq: "春分、秋分前后", nwin: "北半球冬季（1 月前后）" };

/** Schematic belt widths (degrees), chosen so that the west-coast climates fall at the textbook latitudes. */
const EQ_LOW = 15,
  HIGH = [25, 35],
  SUBLOW = [55, 65],
  POLAR = 85;

export type Belt = "eqLow" | "trade" | "subHigh" | "west" | "subLow" | "east" | "polarHigh";
export const BELT_NAME = (b: Belt, north: boolean) =>
  ({
    eqLow: "赤道低气压带",
    trade: north ? "东北信风带" : "东南信风带",
    subHigh: "副热带高气压带",
    west: "盛行西风带",
    subLow: "副极地低气压带",
    east: "极地东风带",
    polarHigh: "极地高气压带",
  })[b];

/** Belt that controls latitude lat when every belt has moved north by s degrees. */
export function beltAt(lat: number, s: number): { belt: Belt; north: boolean } {
  if (Math.abs(lat) >= POLAR) return { belt: "polarHigh", north: lat > 0 };
  const a = lat - s;
  const x = Math.abs(a);
  const north = a >= 0;
  const belt: Belt = x < EQ_LOW ? "eqLow" : x < HIGH[0] ? "trade" : x <= HIGH[1] ? "subHigh" : x < SUBLOW[0] ? "west" : x <= SUBLOW[1] ? "subLow" : x < POLAR ? "east" : "polarHigh";
  return { belt, north };
}

/** West-coast climate from the belts that control the place in its own summer and winter. */
export function climateAt(lat: number): { name: string; why: string } | null {
  const h = lat >= 0 ? 1 : -1;
  const sum = beltAt(lat, 5 * h).belt,
    win = beltAt(lat, -5 * h).belt;
  const dry = (b: Belt) => b === "trade" || b === "subHigh";
  if (sum === "eqLow" && win === "eqLow") return { name: "热带雨林气候", why: "终年受赤道低气压带控制，盛行上升气流，全年高温多雨。" };
  if (sum === "eqLow" && win === "trade") return { name: "热带草原气候", why: "赤道低气压带和信风带交替控制：受赤道低压时为湿季，受信风控制时为干季。" };
  if (dry(sum) && dry(win)) return { name: "热带沙漠气候", why: "终年受副热带高气压带或信风带控制，盛行下沉气流或从大陆吹来的干燥信风，炎热干燥。" };
  if (sum === "subHigh" && win === "west") return { name: "地中海气候", why: "夏季受副热带高气压带控制，炎热干燥；冬季受西风带控制，温和多雨。" };
  if (sum === "west" && (win === "west" || win === "subLow")) return { name: "温带海洋性气候", why: "终年受西风带（冬季还有副极地低气压带）影响，从海洋吹来的西风温和湿润，全年温和多雨。" };
  return null;
}

/* ---------------- near-surface and upper-level wind ---------------- */

export type Alt = "low" | "high";
export type Hemi = "N" | "S";
/** Steady wind for a pressure-gradient force P (pointing to −y, toward the low), Coriolis parameter f, friction k. */
export function steady(P: number, f: number, k: number, s: 1 | -1) {
  const d = f * f + k * k;
  return { vx: (-s * P * f) / d, vy: (-P * k) / d };
}
/** Angle between the steady wind and the isobars (degrees). */
export const crossAngle = (k: number, f = 1) => deg(Math.atan2(k, f));

/** Schematic path of a parcel starting from rest: the extra decaying drag stands in for the gradual adjustment. */
function path(k: number, s: 1 | -1) {
  const pts: { x: number; y: number }[] = [];
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0;
  const dt = 0.02;
  for (let t = 0; t <= 14; t += dt) {
    const kk = k + 0.6 * Math.exp(-t / 5);
    const ax = s * vy - kk * vx;
    const ay = -1 - s * vx - kk * vy;
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    pts.push({ x, y });
  }
  return pts;
}

export type FdCfg = { mode: "belts" | "wind"; season: Season; lat: number; alt: Alt; hemi: Hemi; k: number };
export const START: FdCfg = { mode: "belts", season: "eq", lat: 35, alt: "low", hemi: "N", k: 0.7 };

function drawBelts(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: FdCfg) {
  const { txt, seg, arrow } = makePen(ctx, C);
  const s = SHIFT[c.season];
  const top = 34,
    bot = H - 30;
  const Y = (lat: number) => top + ((90 - lat) / 180) * (bot - top);
  const narrow = W < 640;
  const x0 = narrow ? 8 : 40,
    x1 = narrow ? W * 0.64 : W * 0.6;
  const cx0 = x1 + (narrow ? 10 : 30),
    cx1 = W - (narrow ? 8 : 30);
  const lowCol = alpha(C.blue, 0.16),
    highCol = alpha(C.red, 0.13);
  const clampLat = (l: number) => Math.max(-90, Math.min(90, l));
  const band = (a: number, b: number, col: string) => {
    const ya = Y(clampLat(b)),
      yb = Y(clampLat(a));
    ctx.fillStyle = col;
    ctx.fillRect(x0, ya, x1 - x0, yb - ya);
  };
  // pressure belts
  band(-EQ_LOW + s, EQ_LOW + s, lowCol);
  band(HIGH[0] + s, HIGH[1] + s, highCol);
  band(-HIGH[1] + s, -HIGH[0] + s, highCol);
  band(SUBLOW[0] + s, SUBLOW[1] + s, lowCol);
  band(-SUBLOW[1] + s, -SUBLOW[0] + s, lowCol);
  band(POLAR, 90, highCol);
  band(-90, -POLAR, highCol);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.strokeRect(x0, Y(90), x1 - x0, Y(-90) - Y(90));
  // latitude ticks
  for (let l = -90; l <= 90; l += 30) {
    ctx.strokeStyle = alpha(C.ink, 0.25);
    ctx.setLineDash(l === 0 ? [] : [3, 4]);
    seg(x0, Y(l), cx1, Y(l));
    ctx.setLineDash([]);
    const ll = l === 0 ? "0°" : `${Math.abs(l)}°${l > 0 ? "N" : "S"}`;
    if (!narrow) txt(ll, x0 - 6, Y(l), C.mute, "right", "11px " + FF);
    else if (Math.abs(l) < 90) txt(ll, x0 + 3, Y(l) - 7, C.mute, "left", "10px " + FF);
  }
  // labels of pressure belts
  const f12 = (narrow ? "600 11px " : "600 12px ") + FF;
  const lab = (lat: number, name: string, col: string) => txt(name, x1 - 6, Y(lat), col, "right", f12);
  lab(s, "赤道低气压带", C.blue);
  lab(30 + s, "副热带高气压带", C.red);
  lab(-30 + s, "副热带高气压带", C.red);
  lab(60 + s, "副极地低气压带", C.blue);
  lab(-60 + s, "副极地低气压带", C.blue);
  lab(88, "极地高气压带", C.red);
  lab(-88, "极地高气压带", C.red);
  // wind belts with arrows (map view: north up, east right)
  const winds: [number, number, number, number, string][] = [
    [EQ_LOW + s, HIGH[0] + s, -1, 1, "东北信风"],
    [-HIGH[0] + s, -EQ_LOW + s, -1, -1, "东南信风"],
    [HIGH[1] + s, SUBLOW[0] + s, 1, -1, "盛行西风"],
    [-SUBLOW[0] + s, -HIGH[1] + s, 1, 1, "盛行西风"],
    [SUBLOW[1] + s, POLAR, -1, 1, "极地东风"],
    [-POLAR, -SUBLOW[1] + s, -1, -1, "极地东风"],
  ];
  winds.forEach(([a, b, dx, dy, name]) => {
    const ym = (Y(a) + Y(b)) / 2;
    const span = Math.abs(Y(a) - Y(b));
    const L = Math.min(22, Math.max(14, span * 0.42));
    const n = narrow ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const xm = x0 + 20 + ((i + 0.5) * (x1 - x0 - 120)) / n;
      arrow(xm - (dx * L) / 2, ym - (dy * L) / 2, xm + (dx * L) / 2, ym + (dy * L) / 2, C.ink, 2);
    }
    txt(name, x1 - 6, ym, C.ink, "right", (narrow ? "11px " : "12px ") + FF);
  });
  // vertical circulation (right): x = height, from the ground at cx0 to aloft at cx1
  txt("地面", cx0, top - 16, C.mute, "left", "11px " + FF);
  txt("高空", cx1, top - 16, C.mute, "right", "11px " + FF);
  arrow(cx0 + 30, top - 16, cx1 - 30, top - 16, alpha(C.mute, 0.8), 1);
  const xs = cx0 + 8,
    xa = cx1 - 8;
  const cell = (la: number, lb: number, surfaceToA: boolean, col: string) => {
    const ya = Y(la) + (la > lb ? 6 : -6),
      yb = Y(lb) + (lb > la ? 6 : -6);
    const P = surfaceToA
      ? [
          [xs, yb],
          [xs, ya],
          [xa, ya],
          [xa, yb],
        ]
      : [
          [xs, ya],
          [xs, yb],
          [xa, yb],
          [xa, ya],
        ];
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = P[i],
        [bx, by] = P[(i + 1) % 4];
      const mx = (ax + bx) / 2,
        my = (ay + by) / 2;
      const ux = Math.sign(bx - ax),
        uy = Math.sign(by - ay);
      arrow(mx - ux * 6, my - uy * 6, mx + ux * 6, my + uy * 6, col, 1.6);
    }
  };
  const col = C.blue;
  // Hadley: surface flow toward the equator; Ferrel: surface flow poleward; polar cell: surface flow toward 60°.
  cell(s, 30 + s, true, col);
  cell(30 + s, 60 + s, false, C.red);
  cell(60 + s, 90, true, col);
  cell(s, -30 + s, true, col);
  cell(-30 + s, -60 + s, false, C.red);
  cell(-60 + s, -90, true, col);
  // marker
  const ym = Y(c.lat);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  seg(x0, ym, cx1, ym);
  ctx.setLineDash([]);
  const b = beltAt(c.lat, s);
  txt(`${Math.abs(c.lat)}°${c.lat >= 0 ? "N" : "S"}：${BELT_NAME(b.belt, b.north)}`, x0 + 6, ym - 11, C.red, "left", "700 12px " + FF);
  txt(SEASON_NAME[c.season], x0, 14, C.ink, "left", "600 13px " + FF);
}

function drawWind(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: FdCfg) {
  const { txt, seg, arrow, dot } = makePen(ctx, C);
  const s: 1 | -1 = c.hemi === "N" ? 1 : -1;
  const k = c.alt === "high" ? 0 : c.k;
  const pts = path(k, s);
  const narrow = W < 640;
  // map box (upper/left) and force inset (right/below)
  const box = narrow ? { x: 12, y: 58, w: W - 24, h: H * 0.52 } : { x: 20, y: 58, w: W * 0.62, h: H - 88 };
  const xsP = pts.map((p) => p.x),
    ysP = pts.map((p) => p.y);
  const mnx = Math.min(...xsP, 0),
    mxx = Math.max(...xsP, 0),
    mny = Math.min(...ysP, -2),
    mxy = Math.max(...ysP, 0);
  const gut = 64; // right-hand gutter for the isobar values
  const sc = Math.min((box.w - gut - 40) / (mxx - mnx || 1), (box.h - 40) / (mxy - mny || 1));
  const ox = box.x + (box.w - gut) / 2 - ((mnx + mxx) / 2) * sc,
    oy = box.y + box.h / 2 + ((mny + mxy) / 2) * sc;
  const X = (x: number) => ox + x * sc,
    Yp = (y: number) => oy - y * sc;
  // isobars: high at the top, low at the bottom
  const nIso = 5;
  for (let i = 0; i < nIso; i++) {
    const y = box.y + 10 + (i * (box.h - 20)) / (nIso - 1);
    ctx.strokeStyle = alpha(C.ink, 0.35);
    ctx.lineWidth = 1;
    seg(box.x, y, box.x + box.w, y);
    txt(`${1012 - 4 * i} hPa`, box.x + box.w - 4, y - 8, C.mute, "right", "11px " + FF);
  }
  txt("高压一侧", box.x + 4, box.y - 14, C.red, "left", "700 13px " + FF);
  txt("低压一侧", box.x + 4, box.y + box.h + 12, C.blue, "left", "700 13px " + FF);
  // path
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Yp(p.y)) : ctx.moveTo(X(p.x), Yp(p.y))));
  ctx.stroke();
  const e = pts[pts.length - 1],
    e2 = pts[pts.length - 8];
  arrow(X(e2.x), Yp(e2.y), X(e.x), Yp(e.y), C.ink, 2.5);
  dot(X(0), Yp(0), 4, C.ink);
  txt("起点：静止的空气", X(0) + (s > 0 ? -10 : 10), Yp(0), C.mute, s > 0 ? "right" : "left", "11px " + FF);
  txt(`${c.hemi === "N" ? "北" : "南"}半球 · ${c.alt === "high" ? "高空（不计摩擦）" : "近地面"}  （轨迹为示意）`, 12, 16, C.ink, "left", "600 13px " + FF);
  // force inset: steady state
  const ib = narrow ? { x: 12, y: box.y + box.h + 30, w: W - 24, h: H - (box.y + box.h + 30) - 8 } : { x: box.x + box.w + 24, y: box.y, w: W - (box.x + box.w + 24) - 12, h: box.h };
  ctx.strokeStyle = alpha(C.ink, 0.25);
  ctx.strokeRect(ib.x, ib.y, ib.w, ib.h);
  txt("稳定后受力（示意）", ib.x + 8, ib.y + 14, C.ink, "left", "600 12px " + FF);
  const v = steady(1, 1, k, s);
  const cx = ib.x + ib.w / 2,
    cy = ib.y + ib.h / 2 + 10;
  const L = Math.min(ib.w, ib.h) * 0.32;
  // isobar through the point
  ctx.strokeStyle = alpha(C.ink, 0.3);
  ctx.lineWidth = 1;
  seg(ib.x + 8, cy, ib.x + ib.w - 8, cy);
  const F = (fx: number, fy: number, col: string, name: string, al: CanvasTextAlign) => {
    arrow(cx, cy, cx + fx * L, cy - fy * L, col, 2.5, true);
    txt(name, cx + fx * L * 1.08 + (al === "left" ? 4 : al === "right" ? -4 : 0), cy - fy * L * 1.08 + (Math.abs(fx) < 0.2 ? (fy > 0 ? -8 : 10) : 0), col, al, "600 12px " + FF);
  };
  F(0, -1, C.red, "水平气压梯度力", "center");
  F(s * v.vy, -s * v.vx, C.blue, "地转偏向力", s * v.vy >= 0 ? "left" : "right");
  if (k > 0) F(-k * v.vx, -k * v.vy, C.mute, "摩擦力", -k * v.vx >= 0 ? "left" : "right");
  const sp = Math.hypot(v.vx, v.vy);
  arrow(cx, cy, cx + (v.vx / sp) * L * 0.9, cy - (v.vy / sp) * L * 0.9, C.ink, 3, true);
  txt("风向", cx + (v.vx / sp) * L * 1.05, cy - (v.vy / sp) * L * 1.05 + 12, C.ink, "center", "700 12px " + FF);
}

export type FdHandle = { go: (c: Partial<FdCfg>) => void };

export function FengdaiSim({ ref }: { ref?: React.Ref<FdHandle> }) {
  const [c, setC] = React.useState<FdCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<FdCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas((ctx, W, H, C) => {
    ctx.clearRect(0, 0, W, H);
    return (c.mode === "belts" ? drawBelts(ctx, W, H, C, c) : drawWind(ctx, W, H, C, c));
  }, [c]);
  const s = SHIFT[c.season];
  const b = beltAt(c.lat, s);
  const cl = climateAt(c.lat);
  const k = c.alt === "high" ? 0 : c.k;
  const ground = c.k < 0.45 ? "海面" : c.k < 0.85 ? "平原" : "山地、城市";
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[600px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(440px,46vw,540px)]">
          <canvas ref={canvasRef} role="img" aria-label={c.mode === "belts" ? "全球气压带、风带和三圈环流示意图" : "近地面风和高空风的受力与风向示意图"} className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {c.mode === "belts" ? "示意图：气压带的宽度、季节移动的幅度（约 5°）都做了简化；海陆分布会让实际情况复杂得多。" : "示意图：风从静止开始，在水平气压梯度力推动下运动，地转偏向力使它逐渐偏转。"}
        </p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "belts", label: "气压带和风带" }, { value: "wind", label: "风的受力" }]} />
        {c.mode === "belts" ? (
          <>
            <Seg label="季节" value={c.season} onChange={(season) => set({ season })} options={[{ value: "nsum", label: "北半球夏季" }, { value: "eq", label: "春秋" }, { value: "nwin", label: "北半球冬季" }]} />
            <LabeledSlider label="看哪个纬度" ariaLabel="纬度" value={c.lat} display={c.lat === 0 ? "0°" : `${Math.abs(c.lat)}°${c.lat > 0 ? "N" : "S"}`} min={-90} max={90} step={1} onChange={(lat) => set({ lat })} />
            <Readout
              cols={2}
              cells={[
                { label: "此时控制它的", value: BELT_NAME(b.belt, b.north), tone: "red" },
                { label: "大陆西岸气候（示意）", value: cl ? cl.name : "高纬度，本课不细分", tone: "blue" },
              ]}
            />
            {cl ? <p className="text-[14px] leading-relaxed">{cl.why}</p> : null}
          </>
        ) : (
          <>
            <Seg label="高度" value={c.alt} onChange={(alt) => set({ alt })} options={[{ value: "low", label: "近地面" }, { value: "high", label: "高空" }]} />
            <Seg label="半球" value={c.hemi} onChange={(hemi) => set({ hemi })} options={[{ value: "N", label: "北半球" }, { value: "S", label: "南半球" }]} />
            {c.alt === "low" ? <LabeledSlider label="地面摩擦" ariaLabel="地面摩擦" value={c.k} display={`${ground}`} min={0.2} max={1.2} step={0.05} onChange={(k) => set({ k })} /> : null}
            <Readout
              cols={2}
              cells={[
                { label: "风向与等压线", value: k === 0 ? "平行" : `斜交，约 ${fm(crossAngle(k))}°`, tone: "red" },
                { label: "偏转方向", value: c.hemi === "N" ? "向右偏" : "向左偏", tone: "blue" },
                { label: "受几个力", value: k === 0 ? "2 个" : "3 个" },
                { label: "风速（与高空比）", value: `${fm(100 / Math.hypot(1, k))}%` },
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
