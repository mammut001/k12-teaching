"use client";

import * as React from "react";

import { bringIntoView, LabeledSlider, Readout, Seg } from "@/components/lesson/controls";
import type { Palette } from "@/components/lesson/palette";
import { FF, makePen, useCanvas } from "@/components/lesson/use-canvas";

import { alpha, plainText } from "../_kit";

/* ---------------- a synthetic landscape for the contour map ---------------- */

const G = (dx: number, dy: number, s: number) => Math.exp(-(dx * dx + dy * dy) / (2 * s * s));
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const vx = bx - ax,
    vy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  return { d: Math.hypot(px - ax - t * vx, py - ay - t * vy), t };
}
/** Elevation (m) at (u, v), u east, v south, both 0…1. */
export function elev(u: number, v: number) {
  let z = 120 + 140 * (1 - v);
  z += 1080 * G(u - 0.3, v - 0.34, 0.12);
  z += 760 * G(u - 0.72, v - 0.4, 0.1);
  const r = segDist(u, v, 0.3, 0.34, 0.1, 0.78); // a spur running south-west from peak A
  z += 380 * (1 - r.t * 0.7) * Math.exp(-Math.pow(r.d / 0.06, 2));
  const w = segDist(u, v, 0.52, 0.5, 0.6, 1.05); // a valley draining south from the saddle
  z -= 170 * Math.min(1, w.t * 3) * Math.exp(-Math.pow(w.d / 0.05, 2));
  return z;
}
function findPeak(u0: number, v0: number) {
  let best = { u: u0, v: v0, z: elev(u0, v0) };
  for (let i = -30; i <= 30; i++)
    for (let j = -30; j <= 30; j++) {
      const u = u0 + i * 0.003,
        v = v0 + j * 0.003;
      const z = elev(u, v);
      if (z > best.z) best = { u, v, z };
    }
  return best;
}
export const PEAK_A = findPeak(0.3, 0.34);
export const PEAK_B = findPeak(0.72, 0.4);
/** Lowest point on the ridge line between the two peaks: search the max-min path along a few rows. */
export const SADDLE = (() => {
  let best = { u: 0.5, v: 0.4, z: -Infinity };
  for (let i = 0; i <= 80; i++) {
    const u = PEAK_A.u + ((PEAK_B.u - PEAK_A.u) * i) / 80;
    let top = { u, v: 0.4, z: -Infinity };
    for (let j = 0; j <= 60; j++) {
      const v = 0.2 + (0.4 * j) / 60;
      const z = elev(u, v);
      if (z > top.z) top = { u, v, z };
    }
    if (best.z === -Infinity || top.z < best.z) best = top;
  }
  return best;
})();

/* ---------------- dunes ---------------- */

export type Wind = "nw" | "ne" | "w" | "e";
export const WIND: Record<Wind, { name: string; to: [number, number]; from: string }> = {
  nw: { name: "西北风", to: [1, 1], from: "西北" },
  ne: { name: "东北风", to: [-1, 1], from: "东北" },
  w: { name: "西风", to: [1, 0], from: "西" },
  e: { name: "东风", to: [-1, 0], from: "东" },
};

type Mode = "contour" | "karst" | "dune";
export type DmCfg = { mode: Mode; d: number; sec: number; t: number; wind: Wind };
export const START: DmCfg = { mode: "contour", d: 100, sec: 0.36, t: 0.5, wind: "nw" };

function drawContour(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DmCfg) {
  const { txt, seg } = makePen(ctx, C);
  const narrow = W < 560;
  const box = { x: narrow ? 10 : 40, y: 26, w: W - (narrow ? 20 : 80), h: H * 0.6 - 26 };
  const X = (u: number) => box.x + u * box.w,
    Y = (v: number) => box.y + v * box.h;
  ctx.fillStyle = alpha("#e9e2c8", 0.6);
  ctx.fillRect(box.x, box.y, box.w, box.h);
  const NX = 110,
    NY = 72;
  const z: number[][] = [];
  for (let j = 0; j <= NY; j++) {
    z.push([]);
    for (let i = 0; i <= NX; i++) z[j].push(elev(i / NX, j / NY));
  }
  const zmax = PEAK_A.z;
  const lerp = (a: number, b: number, L: number) => (L - a) / (b - a);
  for (let L = c.d; L < zmax; L += c.d) {
    const major = L % (c.d * 5) === 0;
    ctx.strokeStyle = major ? "#8a5a2b" : alpha("#8a5a2b", 0.75);
    ctx.lineWidth = major ? 1.8 : 1;
    ctx.beginPath();
    for (let j = 0; j < NY; j++)
      for (let i = 0; i < NX; i++) {
        const a = z[j][i],
          b = z[j][i + 1],
          cc = z[j + 1][i + 1],
          d = z[j + 1][i];
        const pts: [number, number][] = [];
        if (a < L !== b < L) pts.push([i + lerp(a, b, L), j]);
        if (b < L !== cc < L) pts.push([i + 1, j + lerp(b, cc, L)]);
        if (cc < L !== d < L) pts.push([i + 1 - lerp(cc, d, L), j + 1]);
        if (d < L !== a < L) pts.push([i, j + 1 - lerp(d, a, L)]);
        for (let k = 0; k + 1 < pts.length; k += 2) {
          ctx.moveTo(X(pts[k][0] / NX), Y(pts[k][1] / NY));
          ctx.lineTo(X(pts[k + 1][0] / NX), Y(pts[k + 1][1] / NY));
        }
      }
    ctx.stroke();
  }
  // contour values west of peak A
  {
    let pz = elev(0, PEAK_A.v);
    for (let i = 1; i <= 200; i++) {
      const u = (PEAK_A.u * i) / 200,
        cz = elev(u, PEAK_A.v);
      const L = Math.ceil(pz / c.d) * c.d;
      if (L <= cz && L > pz && L % 400 === 0 && L < 1500) txt(`${L}`, X(u), Y(PEAK_A.v) - 9, "#8a5a2b", "center", "600 10px " + FF);
      pz = cz;
    }
  }
  // contour values where they cross the meridian u = 0.9
  let prev = elev(0.9, 0);
  for (let j = 1; j <= 200; j++) {
    const v = j / 200,
      cur = elev(0.9, v);
    const L = Math.ceil(Math.min(prev, cur) / c.d) * c.d;
    if (L <= Math.max(prev, cur) && L > Math.min(prev, cur) && L % (c.d * (c.d >= 100 ? 2 : 4)) === 0) txt(`${L}`, X(0.9), Y(v), "#8a5a2b", "center", "600 10px " + FF);
    prev = cur;
  }
  // features
  const tri = (u: number, v: number, label: string) => {
    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.moveTo(X(u), Y(v) - 6);
    ctx.lineTo(X(u) - 5, Y(v) + 4);
    ctx.lineTo(X(u) + 5, Y(v) + 4);
    ctx.closePath();
    ctx.fill();
    txt(label, X(u) + 8, Y(v) - 2, C.red, "left", "700 12px " + FF);
  };
  tri(PEAK_A.u, PEAK_A.v, `A ${Math.round(PEAK_A.z)}`);
  tri(PEAK_B.u, PEAK_B.v, `B ${Math.round(PEAK_B.z)}`);
  txt("鞍部", X(SADDLE.u), Y(SADDLE.v), C.blue, "center", "700 12px " + FF);
  txt("山脊", X(0.19), Y(0.6), C.ink, "center", "700 12px " + FF);
  txt("山谷", X(0.6), Y(0.86), C.blue, "center", "700 12px " + FF);
  txt("N ↑", box.x + box.w - 6, box.y + 10, C.ink, "right", "700 12px " + FF);
  // section line
  const yv = Y(c.sec);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2;
  seg(box.x, yv, box.x + box.w, yv);
  txt("甲", box.x + 4, yv - 9, C.red, "left", "700 12px " + FF);
  txt("乙", box.x + box.w - 4, yv - 9, C.red, "right", "700 12px " + FF);
  txt(`等高线地形图（等高距 ${c.d} m）`, box.x, 12, C.ink, "left", "600 13px " + FF);
  // profile
  const pb = { x: box.x + 30, y: H * 0.66, w: box.w - 30, h: H * 0.34 - 24 };
  const PY = (h: number) => pb.y + pb.h - (h / 1800) * pb.h;
  for (let h = 0; h <= 1800; h += 200) {
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    seg(pb.x, PY(h), pb.x + pb.w, PY(h));
    if (h % 400 === 0) txt(`${h}`, pb.x - 4, PY(h), C.mute, "right", "10px " + FF);
  }
  ctx.fillStyle = alpha("#a07c55", 0.45);
  ctx.beginPath();
  ctx.moveTo(pb.x, PY(0));
  for (let i = 0; i <= 200; i++) ctx.lineTo(pb.x + (pb.w * i) / 200, PY(elev(i / 200, c.sec)));
  ctx.lineTo(pb.x + pb.w, PY(0));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const x = pb.x + (pb.w * i) / 200,
      y = PY(elev(i / 200, c.sec));
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  txt("甲", pb.x, pb.y + pb.h + 10, C.red, "center", "700 12px " + FF);
  txt("乙", pb.x + pb.w, pb.y + pb.h + 10, C.red, "center", "700 12px " + FF);
  txt("沿 甲—乙 的地形剖面（海拔 / m，垂直方向放大）", pb.x, pb.y - 10, C.ink, "left", "600 12px " + FF);
}

function drawKarst(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DmCfg) {
  const { txt, seg } = makePen(ctx, C);
  const t = c.t;
  const g0 = H * 0.3;
  // surface: towers develop as the rock is dissolved from above
  const surf = (x: number) => {
    const k = Math.pow(Math.abs(Math.sin((x / W) * Math.PI * 4.5)), 0.6);
    return g0 + 10 + t * 70 * (1 - k);
  };
  ctx.fillStyle = "#cfc6b0";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 3) ctx.lineTo(x, surf(x));
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = alpha(C.ink, 0.2);
  ctx.lineWidth = 1;
  for (let y = g0 + 40; y < H; y += 26) seg(0, y, W, y);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 3) (x ? ctx.lineTo : ctx.moveTo).call(ctx, x, surf(x));
  ctx.stroke();
  // sinkhole
  const sx = W * 0.27;
  const depth = 30 + t * (H * 0.36);
  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(sx - 7, surf(sx) - 1, 14, depth);
  // cave
  const cx = W * 0.62,
    cy = H * 0.68;
  const rx = Math.min(W * 0.3, 40 + 150 * t),
    ry = 16 + 62 * t;
  ctx.fillStyle = "#3a3a3a";
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = alpha("#3d8ad6", 0.9);
  ctx.beginPath();
  ctx.ellipse(cx, cy + ry * 0.75, rx * 0.66, ry * 0.25, 0, 0, Math.PI);
  ctx.fill();
  // stalactites and stalagmites; they join into columns late in the process
  const n = 5;
  for (let k = 0; k < n; k++) {
    const x = cx - rx * 0.6 + (k * 1.2 * rx) / (n - 1);
    const yTop = cy - ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / rx, 2)));
    const yBot = cy + ry * 0.55;
    const gap = yBot - yTop;
    const grow = Math.max(0, t - 0.25) / 0.75;
    const a = gap * 0.5 * Math.min(1, grow * 1.15),
      b = gap * 0.5 * Math.min(1, grow * 1.15);
    ctx.fillStyle = "#e7e0cf";
    ctx.beginPath();
    ctx.moveTo(x - 5, yTop);
    ctx.lineTo(x + 5, yTop);
    ctx.lineTo(x, yTop + a);
    ctx.closePath();
    ctx.fill();
    if (k % 2 === 0) {
      ctx.beginPath();
      ctx.moveTo(x - 6, yBot);
      ctx.lineTo(x + 6, yBot);
      ctx.lineTo(x, yBot - b);
      ctx.closePath();
      ctx.fill();
    }
  }
  const f = "600 12px " + FF;
  txt("落水洞", sx + 12, surf(sx) + 24, C.ink, "left", f);
  plainText(ctx, "溶洞", cx, cy - ry * 0.25, "#ffffff", "center", "700 13px " + FF);
  const narrow = W < 560;
  if (t > 0.3) {
    if (narrow) {
      txt("石钟乳：从洞顶向下长", cx, cy + ry + 14, C.ink, "center", f);
      txt("石笋：从洞底向上长", cx, cy + ry + 30, C.ink, "center", f);
    } else {
      txt("石钟乳（从洞顶向下长）", cx + rx + 6, cy - ry * 0.4, C.ink, "left", f);
      txt("石笋（从洞底向上长）", cx + rx + 6, cy + ry * 0.2, C.ink, "left", f);
    }
  }
  if (t > 0.9) txt("石柱：石钟乳与石笋相连", cx, cy + ry + (narrow ? 46 : 16), C.red, "center", "700 12px " + FF);
  txt("地下河", cx - rx * 0.66 - 6, cy + ry * 0.8, C.blue, "right", f);
  txt(t > 0.5 ? "地表：峰丛、峰林、溶沟、石芽" : "地表：溶沟、石芽", W / 2, g0 - 30, C.ink, "center", "700 13px " + FF);
  txt("石灰岩（可溶性岩石）", 10, H - 14, C.ink, "left", f);
  txt("含 CO₂ 的流水", W * 0.12, g0 - 30, C.blue, "center", f);
}

function drawDune(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, c: DmCfg) {
  const { txt, arrow } = makePen(ctx, C);
  const wd = WIND[c.wind];
  const L = Math.hypot(wd.to[0], wd.to[1]);
  const ex = wd.to[0] / L,
    ey = wd.to[1] / L; // downwind unit vector on screen
  const ox = -ey,
    oy = ex;
  const cx = W / 2,
    cy = H * 0.37;
  const R = Math.min(W, H) * 0.16;
  ctx.fillStyle = alpha("#e9cf8f", 0.35);
  ctx.fillRect(0, 0, W, H * 0.66);
  const P = (a: number, b: number) => [cx + a * ex + b * ox, cy + a * ey + b * oy] as [number, number];
  // crescent: outer circle minus an inner circle shifted downwind
  const d = 0.55 * R,
    r = 0.85 * R;
  const xi = (R * R - r * r + d * d) / (2 * d);
  const t1 = Math.atan2(Math.sqrt(R * R - xi * xi), xi);
  const t2 = Math.atan2(Math.sqrt(R * R - xi * xi), xi - d);
  ctx.fillStyle = "#d9b26a";
  ctx.beginPath();
  for (let k = 0; k <= 60; k++) {
    const th = t1 + ((2 * Math.PI - 2 * t1) * k) / 60;
    const [x, y] = P(R * Math.cos(th), R * Math.sin(th));
    if (k) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  for (let k = 0; k <= 60; k++) {
    const th = 2 * Math.PI - t2 - ((2 * Math.PI - 2 * t2) * k) / 60;
    const [x, y] = P(d + r * Math.cos(th), r * Math.sin(th));
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#9a6b12";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (let k = -1; k <= 1; k++) {
    const [ax, ay] = P(-R * 2.0, k * R * 0.6);
    const [bx, by] = P(-R * 1.3, k * R * 0.6);
    arrow(ax, ay, bx, by, C.blue, 2.5, true);
  }
  const [hx, hy] = P(R * 1.15, R * 0.95);
  txt("沙丘的两个“角”指向下风向", hx, hy + 14, C.ink, "center", "600 12px " + FF);
  txt(`盛行风：${wd.name}`, 8, 34, C.blue, "left", "700 14px " + FF);
  const [mx, my] = P(-R * 0.55, 0);
  txt("迎风坡", mx, my, C.ink, "center", "700 12px " + FF);
  const [sx, sy] = P(R * 0.12, 0);
  txt("背风坡", sx, sy, C.red, "center", "700 12px " + FF);
  txt("平面图：新月形沙丘", 8, 14, C.ink, "left", "600 13px " + FF);
  // profile along the wind
  const py = H * 0.93,
    pw = Math.min(W * 0.8, 520);
  const px0 = (W - pw) / 2;
  const up = ex >= 0; // draw the profile so that the wind blows left → right when it has an eastward part
  const prof = (s: number) => (s < 0.72 ? (s / 0.72) * 0.75 : Math.max(0, 0.75 - ((s - 0.72) / 0.13) * 0.75));
  ctx.fillStyle = "#d9b26a";
  ctx.beginPath();
  ctx.moveTo(px0, py);
  for (let i = 0; i <= 100; i++) {
    const s = i / 100;
    const xx = up ? px0 + s * pw : px0 + (1 - s) * pw;
    ctx.lineTo(xx, py - prof(s) * H * 0.22);
  }
  ctx.lineTo(up ? px0 + pw : px0, py);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#9a6b12";
  ctx.stroke();
  arrow(up ? px0 - 6 : px0 + pw + 6, py - H * 0.2, up ? px0 + 50 : px0 + pw - 50, py - H * 0.2, C.blue, 2.5, true);
  txt("缓（迎风坡）", up ? px0 + pw * 0.36 : px0 + pw * 0.64, py - H * 0.06, C.ink, "center", "600 12px " + FF);
  txt("陡（背风坡）", up ? px0 + pw * 0.82 + 30 : px0 + pw * 0.18 - 30, py - H * 0.13, C.red, "center", "600 12px " + FF);
  txt("顺风方向的剖面", W / 2, H * 0.7, C.ink, "center", "600 12px " + FF);
}

export type DmHandle = { go: (c: Partial<DmCfg>) => void };

export function DimaoSim({ ref }: { ref?: React.Ref<DmHandle> }) {
  const [c, setC] = React.useState<DmCfg>(START);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const set = (p: Partial<DmCfg>) => setC((o) => ({ ...o, ...p }));
  React.useImperativeHandle(ref, () => ({
    go(p) {
      set(p);
      bringIntoView(rootRef.current);
    },
  }));
  const { wrapRef, canvasRef } = useCanvas(
    (ctx, W, H, C) => {
      ctx.clearRect(0, 0, W, H);
      if (c.mode === "contour") drawContour(ctx, W, H, C, c);
      else if (c.mode === "karst") drawKarst(ctx, W, H, C, c);
      else drawDune(ctx, W, H, C, c);
    },
    [c],
  );
  const lo = Math.floor(PEAK_A.z / c.d) * c.d;
  const wd = WIND[c.wind];
  return (
    <div ref={rootRef} className="grid scroll-mt-20 gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div>
        <div ref={wrapRef} className="relative h-[560px] overflow-hidden rounded-lg border bg-background sm:h-[clamp(460px,48vw,560px)]">
          <canvas ref={canvasRef} role="img" aria-label="地貌示意图：等高线地形图与剖面、喀斯特地貌或新月形沙丘" className="absolute inset-0 size-full" />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">示意图。等高线地形图是程序生成的虚构地形。</p>
      </div>
      <div className="grid content-start gap-2.5">
        <Seg label="看什么" value={c.mode} onChange={(mode) => set({ mode })} options={[{ value: "contour", label: "等高线地形图" }, { value: "karst", label: "喀斯特地貌" }, { value: "dune", label: "风沙地貌" }]} />
        {c.mode === "contour" && (
          <>
            <Seg label="等高距" value={c.d} onChange={(d) => set({ d })} options={[50, 100, 200].map((d) => ({ value: d, label: `${d} m` }))} />
            <LabeledSlider label="剖面线 甲—乙 的位置" ariaLabel="剖面位置" value={c.sec} display={c.sec < 0.3 ? "偏北" : c.sec > 0.6 ? "偏南" : "居中"} min={0.05} max={0.95} step={0.01} onChange={(sec) => set({ sec })} />
            <Readout
              cols={2}
              cells={[
                { label: "山峰 A 实际海拔", value: `${Math.round(PEAK_A.z)} m`, tone: "red" },
                { label: "只看等高线能判断", value: `${lo}～${lo + c.d} m`, tone: "blue" },
                { label: "鞍部海拔", value: `${Math.round(SADDLE.z)} m` },
                { label: "A、B 两峰相对高度", value: `${Math.round(PEAK_A.z - PEAK_B.z)} m` },
              ]}
            />
            <p className="text-[14px] leading-relaxed">等高线闭合、数值中间高四周低是山峰；两山峰之间相对低的部位是鞍部；等高线向低处凸出是山脊，向高处凸出是山谷（常有河流）。等高线越密，坡越陡。</p>
          </>
        )}
        {c.mode === "karst" && (
          <>
            <LabeledSlider label="溶蚀时间" ariaLabel="溶蚀时间" value={c.t} display={c.t < 0.35 ? "初期" : c.t < 0.75 ? "中期" : "后期"} min={0} max={1} step={0.02} onChange={(t) => set({ t })} />
            <p className="text-[14px] leading-relaxed">
              溶蚀：CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂，含二氧化碳的流水溶解石灰岩，形成溶沟、落水洞、溶洞、地下河，地表形成峰丛、峰林、孤峰。
              <br />
              淀积：Ca(HCO₃)₂ → CaCO₃ + CO₂ + H₂O，溶洞里的水滴中碳酸钙析出，形成石钟乳、石笋、石柱。
            </p>
          </>
        )}
        {c.mode === "dune" && (
          <>
            <Seg label="盛行风" value={c.wind} onChange={(wind) => set({ wind })} options={(Object.keys(WIND) as Wind[]).map((k) => ({ value: k, label: WIND[k].name }))} />
            <Readout
              cols={2}
              cells={[
                { label: "缓坡（迎风坡）朝向", value: wd.from, tone: "blue" },
                { label: "沙丘移动方向", value: `向${{ nw: "东南", ne: "西南", w: "东", e: "西" }[c.wind]}`, tone: "red" },
              ]}
            />
            <p className="text-[14px] leading-relaxed">新月形沙丘：迎风坡缓而微凸，背风坡陡而微凹，两“角”顺风延伸。风沙地貌还有风蚀蘑菇、雅丹（风力侵蚀形成）和沙丘、沙垄（风力堆积形成）。</p>
          </>
        )}
      </div>
    </div>
  );
}
