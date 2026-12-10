import * as React from "react";

import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { alpha, niceStep, sig } from "../chem/_kit";

export { alpha, isDark, niceStep, rot, sig, tone, useOrbit, useTicker } from "../chem/_kit";
export type { View3 } from "../chem/_kit";

/* ───────────── Cartesian plane ───────────── */

export type View = { x0: number; x1: number; y0: number; y1: number };
export type Frame = {
  X: (x: number) => number;
  Y: (y: number) => number;
  ix: (px: number) => number;
  iy: (py: number) => number;
  v: View;
  L: number;
  T: number;
  W: number;
  H: number;
};

/**
 * Map a view onto the canvas (minus padding). With `equal`, one unit is the same length on both axes:
 * the view is widened about its centre to fill the box, so circles stay round.
 */
export function frame(W: number, H: number, v0: View, pad: [number, number, number, number] = [12, 12, 12, 12], equal = false): Frame {
  const [pt, pr, pb, pl] = pad;
  const L = pl,
    T = pt,
    w = Math.max(10, W - pl - pr),
    h = Math.max(10, H - pt - pb);
  let v = { ...v0 };
  if (equal) {
    const s = Math.min(w / (v.x1 - v.x0), h / (v.y1 - v.y0));
    const cx = (v.x0 + v.x1) / 2,
      cy = (v.y0 + v.y1) / 2;
    v = { x0: cx - w / s / 2, x1: cx + w / s / 2, y0: cy - h / s / 2, y1: cy + h / s / 2 };
  }
  const X = (x: number) => L + ((x - v.x0) / (v.x1 - v.x0)) * w;
  const Y = (y: number) => T + h - ((y - v.y0) / (v.y1 - v.y0)) * h;
  const ix = (px: number) => v.x0 + ((px - L) / w) * (v.x1 - v.x0);
  const iy = (py: number) => v.y0 + ((T + h - py) / h) * (v.y1 - v.y0);
  return { X, Y, ix, iy, v, L, T, W: w, H: h };
}

export type GridOpts = { xstep?: number; ystep?: number; labels?: boolean; xlab?: string; ylab?: string; pi?: boolean };

/** Grid, axes through the origin (or the nearest edge), arrows and tick labels. */
export function plane(ctx: CanvasRenderingContext2D, C: Palette, F: Frame, o: GridOpts = {}) {
  const { txt, seg } = makePen(ctx, C);
  const { v } = F;
  const xs = o.xstep ?? niceStep(v.x1 - v.x0, 8);
  const ys = o.ystep ?? niceStep(v.y1 - v.y0, 6);
  ctx.lineWidth = 1;
  ctx.strokeStyle = C.grid;
  for (let x = Math.ceil(v.x0 / xs) * xs; x <= v.x1 + 1e-9; x += xs) seg(F.X(x), F.T, F.X(x), F.T + F.H);
  for (let y = Math.ceil(v.y0 / ys) * ys; y <= v.y1 + 1e-9; y += ys) seg(F.L, F.Y(y), F.L + F.W, F.Y(y));
  const ax = F.Y(Math.min(Math.max(0, v.y0), v.y1)),
    ay = F.X(Math.min(Math.max(0, v.x0), v.x1));
  ctx.strokeStyle = C.ink;
  ctx.fillStyle = C.ink;
  ctx.lineWidth = 1.3;
  seg(F.L, ax, F.L + F.W, ax);
  seg(ay, F.T, ay, F.T + F.H);
  const head = (x: number, y: number, a: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8 * Math.cos(a - 0.4), y - 8 * Math.sin(a - 0.4));
    ctx.lineTo(x - 8 * Math.cos(a + 0.4), y - 8 * Math.sin(a + 0.4));
    ctx.fill();
  };
  head(F.L + F.W, ax, 0);
  head(ay, F.T, -Math.PI / 2);
  const it = "italic 13px " + FF;
  txt(o.xlab ?? "x", F.L + F.W - 4, ax - 12, C.ink, "right", it);
  txt(o.ylab ?? "y", ay + 8, F.T + 6, C.ink, "left", it);
  if (o.labels === false) return;
  const f = "11px " + FF;
  const lab = (x: number) => {
    if (!o.pi) return sig(x, 3);
    const k = Math.round((x / Math.PI) * 6);
    const t: Record<number, string> = { 0: "0", 3: "π/2", 6: "π", 9: "3π/2", 12: "2π", [-3]: "−π/2", [-6]: "−π", [-12]: "−2π", 2: "π/3", 4: "2π/3", 1: "π/6" };
    return t[k] ?? `${sig(k / 6, 2)}π`;
  };
  for (let x = Math.ceil(v.x0 / xs) * xs; x <= v.x1 + 1e-9; x += xs) {
    if (Math.abs(x) < 1e-9) continue;
    const px = F.X(x);
    if (px < F.L + 8 || px > F.L + F.W - 22) continue;
    txt(lab(x), px, ax + 12, C.mute, "center", f);
  }
  for (let y = Math.ceil(v.y0 / ys) * ys; y <= v.y1 + 1e-9; y += ys) {
    if (Math.abs(y) < 1e-9) continue;
    const py = F.Y(y);
    if (py < F.T + 18 || py > F.T + F.H - 6) continue;
    txt(sig(y, 3), ay - 5, py, C.mute, "right", f);
  }
  txt("O", ay - 5, ax + 11, C.mute, "right", "italic 11px " + FF);
}

/** Plot y = f(x), breaking the path across jumps and asymptotes. */
export function fplot(ctx: CanvasRenderingContext2D, F: Frame, f: (x: number) => number, color: string, w = 2.4, dash: number[] = [], from?: number, to?: number) {
  const a = Math.max(F.v.x0, from ?? -Infinity),
    b = Math.min(F.v.x1, to ?? Infinity);
  const n = Math.max(2, Math.ceil(((b - a) / (F.v.x1 - F.v.x0)) * F.W * 1.5));
  const span = F.v.y1 - F.v.y0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(F.L, F.T, F.W, F.H);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.setLineDash(dash);
  ctx.lineJoin = "round";
  ctx.beginPath();
  let pen = false,
    py = NaN;
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n,
      y = f(x);
    if (!Number.isFinite(y) || Math.abs(y - F.v.y0 - span / 2) > span * 4 || (pen && Math.abs(y - py) > span * 1.5)) {
      pen = false;
      py = y;
      continue;
    }
    if (pen) ctx.lineTo(F.X(x), F.Y(y));
    else ctx.moveTo(F.X(x), F.Y(y));
    pen = true;
    py = y;
  }
  ctx.stroke();
  ctx.restore();
}

/** A labelled point; `hollow` for an excluded endpoint. */
export function mark(ctx: CanvasRenderingContext2D, C: Palette, px: number, py: number, color: string, label?: string, o: { r?: number; hollow?: boolean; dx?: number; dy?: number; al?: CanvasTextAlign } = {}) {
  const { txt } = makePen(ctx, C);
  ctx.beginPath();
  ctx.arc(px, py, o.r ?? 5, 0, 7);
  ctx.fillStyle = o.hollow ? C.bg : color;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (label) txt(label, px + (o.dx ?? 8), py + (o.dy ?? -12), color, o.al ?? "left", "600 13px " + FF);
}

/** A draggable handle: a filled dot with a soft halo. */
export function handle(ctx: CanvasRenderingContext2D, C: Palette, px: number, py: number, color: string, label?: string, active = false, left = false) {
  ctx.beginPath();
  ctx.arc(px, py, active ? 13 : 11, 0, 7);
  ctx.fillStyle = alpha(color, 0.18);
  ctx.fill();
  mark(ctx, C, px, py, color, label, left ? { r: 6, al: "right", dx: -10 } : { r: 6 });
}

/* ───────────── dragging on a canvas ───────────── */

/**
 * Pointer dragging for points drawn on a canvas. `pick(px, py)` returns the key of the handle under the
 * pointer (or null); `move(key, px, py)` gets canvas-pixel coordinates while dragging.
 * Spread the returned props on the wrapper element.
 */
export function useDrag<K>(pick: (px: number, py: number) => K | null, move: (key: K, px: number, py: number) => void) {
  const [active, setActive] = React.useState<K | null>(null);
  const fns = React.useRef({ pick, move });
  React.useEffect(() => {
    fns.current = { pick, move };
  });
  const at = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const props = {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      const [x, y] = at(e);
      const k = fns.current.pick(x, y);
      if (k === null) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setActive(() => k);
      fns.current.move(k, x, y);
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (active === null) return;
      const [x, y] = at(e);
      fns.current.move(active, x, y);
    },
    onPointerUp() {
      setActive(null);
    },
    onPointerCancel() {
      setActive(null);
    },
  };
  return { active, props };
}

/** Nearest of several points within `r` px. */
export function nearest<K>(px: number, py: number, pts: [K, number, number][], r = 22): K | null {
  let best: K | null = null,
    bd = r;
  for (const [k, x, y] of pts) {
    const d = Math.hypot(px - x, py - y);
    if (d <= bd) {
      bd = d;
      best = k;
    }
  }
  return best;
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const snap = (x: number, s: number) => Math.round(x / s) * s;

/** Format a number for display: trims trailing zeros, uses a real minus sign. */
export const fmt = (x: number, d = 2) => {
  if (!Number.isFinite(x)) return x > 0 ? "∞" : x < 0 ? "−∞" : "—";
  const s = String(+x.toFixed(d));
  return s.startsWith("-") ? "−" + s.slice(1) : s;
};
/** Signed term for building expressions like "x² − 3x + 2". */
export const term = (c: number, v: string, first = false, d = 2) => {
  if (Math.abs(c) < 1e-12) return "";
  const a = Math.abs(c);
  const num = v && Math.abs(a - 1) < 1e-12 ? "" : fmt(a, d);
  const sgn = c < 0 ? (first ? "−" : " − ") : first ? "" : " + ";
  return sgn + num + v;
};
export const poly = (...ts: [number, string][]) => {
  let out = "";
  for (const [c, v] of ts) out += term(c, v, out === "");
  return out || "0";
};

/* ───────────── 3D wireframes (convex solids) ───────────── */

export type P3 = [number, number, number];
export type Mesh = { v: P3[]; f: number[][]; smooth?: boolean };

/** Orthographic projection after rotating by `view` (y up on screen, z away from the viewer). */
export function proj(p: P3, view: { yaw: number; pitch: number }, cx: number, cy: number, s: number) {
  const [x, y, z] = rotP(p, view);
  return [cx + x * s, cy - y * s, z] as const;
}
function rotP([x, y, z]: P3, v: { yaw: number; pitch: number }): P3 {
  const cy = Math.cos(v.yaw),
    sy = Math.sin(v.yaw),
    cp = Math.cos(v.pitch),
    sp = Math.sin(v.pitch);
  const x1 = cy * x + sy * z,
    z1 = -sy * x + cy * z;
  return [x1, cp * y - sp * z1, sp * y + cp * z1];
}

/**
 * Draw a convex mesh textbook-style: visible edges solid, hidden edges dashed, front faces lightly filled.
 * Edges between nearly coplanar faces (a cylinder's side strips) are drawn only on the silhouette.
 */
export function drawMesh(ctx: CanvasRenderingContext2D, C: Palette, m: Mesh, view: { yaw: number; pitch: number }, cx: number, cy: number, s: number, o: { col?: string; fill?: string; hidden?: boolean } = {}) {
  const R = m.v.map((p) => rotP(p, view));
  const cen = R.reduce((a, p) => [a[0] + p[0] / R.length, a[1] + p[1] / R.length, a[2] + p[2] / R.length] as P3, [0, 0, 0] as P3);
  const norm = m.f.map((f) => {
    const [a, b, c] = [R[f[0]], R[f[1]], R[f[2]]];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n: P3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const fc = f.reduce((acc, i) => [acc[0] + R[i][0] / f.length, acc[1] + R[i][1] / f.length, acc[2] + R[i][2] / f.length] as P3, [0, 0, 0] as P3);
    if (n[0] * (fc[0] - cen[0]) + n[1] * (fc[1] - cen[1]) + n[2] * (fc[2] - cen[2]) < 0) n = [-n[0], -n[1], -n[2]];
    const l = Math.hypot(...n) || 1;
    return [n[0] / l, n[1] / l, n[2] / l] as P3;
  });
  const front = norm.map((n) => n[2] < -1e-6);
  const X = (i: number) => cx + R[i][0] * s,
    Y = (i: number) => cy - R[i][1] * s;
  // faint fill on the faces that face us
  ctx.fillStyle = o.fill ?? alpha(C.blue, 0.07);
  m.f.forEach((f, k) => {
    if (!front[k]) return;
    ctx.beginPath();
    f.forEach((i, j) => (j ? ctx.lineTo(X(i), Y(i)) : ctx.moveTo(X(i), Y(i))));
    ctx.closePath();
    ctx.fill();
  });
  const edges = new Map<string, number[]>();
  m.f.forEach((f, k) =>
    f.forEach((a, j) => {
      const b = f[(j + 1) % f.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      edges.set(key, [...(edges.get(key) ?? []), k]);
    }),
  );
  const solid: [number, number][] = [],
    dashed: [number, number][] = [];
  for (const [key, fs] of edges) {
    const [a, b] = key.split("-").map(Number);
    const [f1, f2] = fs;
    const n1 = norm[f1],
      n2 = f2 === undefined ? n1 : norm[f2];
    const feature = n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2] < 0.94;
    const vis = front[f1] || (f2 !== undefined && front[f2]);
    const sil = f2 !== undefined && front[f1] !== front[f2];
    if (feature) (vis ? solid : dashed).push([a, b]);
    else if (sil) solid.push([a, b]);
  }
  ctx.lineCap = "round";
  if (o.hidden !== false) {
    ctx.strokeStyle = alpha(o.col ?? C.ink, 0.55);
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (const [a, b] of dashed) {
      ctx.moveTo(X(a), Y(a));
      ctx.lineTo(X(b), Y(b));
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.strokeStyle = o.col ?? C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [a, b] of solid) {
    ctx.moveTo(X(a), Y(a));
    ctx.lineTo(X(b), Y(b));
  }
  ctx.stroke();
  return { X, Y, R };
}

/** Prism/frustum/cone family: a ring of radius r1 at y0 and r2 at y1 (r2 = 0 gives a cone or pyramid). */
export function lathe(n: number, r1: number, r2: number, y0: number, y1: number, phase = 0): Mesh {
  const v: P3[] = [];
  const ang = (k: number) => phase + (2 * Math.PI * k) / n;
  for (let k = 0; k < n; k++) v.push([r1 * Math.cos(ang(k)), y0, r1 * Math.sin(ang(k))]);
  const f: number[][] = [Array.from({ length: n }, (_, k) => k)];
  if (r2 < 1e-9) {
    v.push([0, y1, 0]);
    for (let k = 0; k < n; k++) f.push([k, (k + 1) % n, n]);
  } else {
    for (let k = 0; k < n; k++) v.push([r2 * Math.cos(ang(k)), y1, r2 * Math.sin(ang(k))]);
    f.push(Array.from({ length: n }, (_, k) => n + k));
    for (let k = 0; k < n; k++) f.push([k, (k + 1) % n, n + ((k + 1) % n), n + k]);
  }
  return { v, f };
}
