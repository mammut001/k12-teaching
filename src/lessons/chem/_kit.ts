"use client";

// Small helpers shared by the chemistry lessons (canvas colours, plots, animation, 3D ball-and-stick).
import * as React from "react";

import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

/** Up to n significant figures, trailing zeros dropped. */
export const sig = (x: number, n = 3) => (Number.isFinite(x) ? String(+x.toPrecision(n)) : "∞");

const rgbOf = (c: string) => (c.match(/\d+(\.\d+)?/g) ?? ["128", "128", "128"]).slice(0, 3).map(Number);
/** Same colour with a different alpha. Works on the rgb()/rgba() strings readPalette returns, and on #rrggbb. */
export function alpha(c: string, a: number) {
  if (c.startsWith("#")) {
    const n = parseInt(c.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  const [r, g, b] = rgbOf(c);
  return `rgba(${r},${g},${b},${a})`;
}
export function isDark(C: Palette) {
  const [r, g, b] = rgbOf(C.bg);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
}
/** Pick a light-theme or dark-theme hex. */
export const tone = (C: Palette, light: string, dark: string) => (isDark(C) ? dark : light);

/** requestAnimationFrame loop while `active`; fn gets elapsed seconds (capped at 50 ms). */
export function useTicker(active: boolean, fn: (dt: number) => void) {
  const f = React.useRef(fn);
  React.useEffect(() => {
    f.current = fn;
  });
  React.useEffect(() => {
    if (!active) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      f.current(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export function niceStep(span: number, n = 4) {
  const raw = span / n;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

export type Series = { pts: [number, number][]; col: string; w?: number; dash?: number[]; name?: string };
export type PlotSpec = {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  xlab: string;
  ylab: string;
  xstep?: number;
  ystep?: number;
};

/** A ruled x–y plot inside box [L, T, W, H] of the canvas. Returns the mapping so callers can add marks. */
export function drawPlot(
  ctx: CanvasRenderingContext2D,
  C: Palette,
  box: { L: number; T: number; W: number; H: number },
  P: PlotSpec,
  series: Series[],
) {
  const { txt, seg } = makePen(ctx, C);
  const X = (x: number) => box.L + ((x - P.x0) / (P.x1 - P.x0)) * box.W;
  const Y = (y: number) => box.T + box.H - ((y - P.y0) / (P.y1 - P.y0)) * box.H;
  const xs = P.xstep ?? niceStep(P.x1 - P.x0, 5);
  const ys = P.ystep ?? niceStep(P.y1 - P.y0, 4);
  ctx.lineWidth = 1;
  for (let v = Math.ceil(P.y0 / ys) * ys; v <= P.y1 + 1e-9; v += ys) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    seg(box.L, Y(v), box.L + box.W, Y(v));
    txt(sig(v), box.L - 6, Y(v), C.mute, "right", "11px " + FF);
  }
  for (let v = Math.ceil(P.x0 / xs) * xs; v <= P.x1 + 1e-9; v += xs) {
    if (X(v) > box.L + box.W - 26) continue;
    txt(sig(v), X(v), box.T + box.H + 13, C.mute, "center", "11px " + FF);
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(box.L, box.T);
  ctx.lineTo(box.L, box.T + box.H);
  ctx.lineTo(box.L + box.W, box.T + box.H);
  ctx.stroke();
  txt(P.xlab, box.L + box.W, box.T + box.H + 13, C.mute, "right", "11px " + FF);
  txt(P.ylab, box.L, box.T - 12, C.mute, "left", "11px " + FF);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.L, box.T - 2, box.W, box.H + 4);
  ctx.clip();
  for (const s of series) {
    ctx.strokeStyle = s.col;
    ctx.lineWidth = s.w ?? 2.4;
    ctx.setLineDash(s.dash ?? []);
    ctx.beginPath();
    s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  return { X, Y };
}

/* ---------------- 3D ball-and-stick ---------------- */

export type Atom3 = { el: string; p: [number, number, number]; r?: number; label?: string; ghost?: boolean };
export type Bond3 = { a: number; b: number; order?: 1 | 2 | 3; dashed?: boolean };

/** CPK-ish colours (light theme, dark theme). */
const CPK: Record<string, [string, string]> = {
  H: ["#f4f4f4", "#e8e8e8"],
  C: ["#3a3f47", "#8f98a6"],
  N: ["#3060d8", "#6f95ff"],
  O: ["#d8352a", "#ff6a5c"],
  F: ["#58c050", "#7de073"],
  Cl: ["#2fa84a", "#5fd377"],
  Br: ["#9b3b1f", "#d0703f"],
  S: ["#e0b81a", "#f4d24a"],
  P: ["#e08a1a", "#f4a64a"],
  B: ["#f0a0a0", "#f8b8b8"],
  Na: ["#8a5ad8", "#a98af0"],
  Cs: ["#5a3a98", "#8a6ad0"],
  Fe: ["#c06a2a", "#e08a4a"],
  Cu: ["#c0702a", "#e09050"],
  Si: ["#b8a070", "#d8c090"],
  X: ["#9aa3b2", "#9aa3b2"],
  E: ["#c9d6ff", "#2f4f8f"], // lone pair lobe
};
export const cpk = (C: Palette, el: string) => tone(C, ...(CPK[el] ?? CPK.X));
const RAD: Record<string, number> = { H: 0.32, C: 0.45, N: 0.43, O: 0.42, F: 0.4, Cl: 0.55, Br: 0.6, S: 0.55, P: 0.55, B: 0.45, Na: 0.6, Cs: 0.7, Fe: 0.5, Cu: 0.5, Si: 0.55, E: 0.3 };

export type View3 = { yaw: number; pitch: number };

export function rot([x, y, z]: [number, number, number], v: View3): [number, number, number] {
  const cy = Math.cos(v.yaw),
    sy = Math.sin(v.yaw),
    cp = Math.cos(v.pitch),
    sp = Math.sin(v.pitch);
  const x1 = cy * x + sy * z,
    z1 = -sy * x + cy * z;
  return [x1, cp * y - sp * z1, sp * y + cp * z1];
}

/**
 * Draw atoms and bonds with a simple perspective, painter-sorted.
 * `scale` is pixels per unit; `space` switches to space-filling spheres.
 */
export function drawMolecule(
  ctx: CanvasRenderingContext2D,
  C: Palette,
  cx: number,
  cy: number,
  scale: number,
  atoms: Atom3[],
  bonds: Bond3[],
  view: View3,
  opts: { space?: boolean; labels?: boolean } = {},
) {
  const { txt } = makePen(ctx, C);
  const P = atoms.map((a) => {
    const [x, y, z] = rot(a.p, view);
    const f = 1 / (1 + z * 0.06);
    return { x: cx + x * scale * f, y: cy - y * scale * f, z, f };
  });
  type Item = { z: number; draw: () => void };
  const items: Item[] = [];
  if (!opts.space)
    for (const b of bonds) {
      const A = P[b.a],
        B = P[b.b];
      items.push({
        z: (A.z + B.z) / 2 + 0.001,
        draw: () => {
          const n = b.order ?? 1;
          const dx = B.x - A.x,
            dy = B.y - A.y,
            L = Math.hypot(dx, dy) || 1;
          const ox = (-dy / L) * 4,
            oy = (dx / L) * 4;
          ctx.strokeStyle = tone(C, "#7b8494", "#8a93a3");
          ctx.lineCap = "round";
          ctx.lineWidth = n === 1 ? 5 : 3;
          ctx.setLineDash(b.dashed ? [4, 4] : []);
          for (let k = 0; k < n; k++) {
            const s = k - (n - 1) / 2;
            ctx.beginPath();
            ctx.moveTo(A.x + ox * s * 1.6, A.y + oy * s * 1.6);
            ctx.lineTo(B.x + ox * s * 1.6, B.y + oy * s * 1.6);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        },
      });
    }
  atoms.forEach((a, i) => {
    const p = P[i];
    const r = (a.r ?? RAD[a.el] ?? 0.45) * scale * p.f * (opts.space ? 2.1 : a.el === "E" ? 1 : 0.62);
    items.push({
      z: p.z,
      draw: () => {
        const col = cpk(C, a.el);
        if (a.el === "E") {
          ctx.fillStyle = alpha(col, 0.75);
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, r, r * 0.8, 0, 0, 7);
          ctx.fill();
          return;
        }
        const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
        g.addColorStop(0, alpha("#ffffff", 0.9));
        g.addColorStop(0.35, col);
        g.addColorStop(1, alpha(col, a.ghost ? 0.35 : 1));
        ctx.globalAlpha = a.ghost ? 0.35 : 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, 7);
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = alpha(C.ink, 0.35);
        ctx.stroke();
        ctx.globalAlpha = 1;
        if (opts.labels && (a.label ?? a.el) && r > 7)
          txt(a.label ?? a.el, p.x, p.y, a.el === "H" ? "#222" : "#fff", "center", "600 " + Math.round(Math.min(14, r * 0.9)) + "px " + FF);
      },
    });
  });
  items.sort((a, b) => b.z - a.z).forEach((it) => it.draw());
}

/** Drag (mouse or touch) to rotate; slow auto-spin when idle. */
export function useOrbit(initial: View3 = { yaw: 0.6, pitch: 0.35 }) {
  const [view, setView] = React.useState<View3>(initial);
  const [spin, setSpin] = React.useState(true);
  const drag = React.useRef<{ x: number; y: number } | null>(null);
  useTicker(spin, (dt) => setView((v) => ({ ...v, yaw: v.yaw + dt * 0.5 })));
  const bind = {
    onPointerDown: (e: React.PointerEvent) => {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY };
      setSpin(false);
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      setView((v) => ({
        yaw: v.yaw + (e.clientX - d.x) * 0.01,
        pitch: Math.max(-1.4, Math.min(1.4, v.pitch + (e.clientY - d.y) * 0.01)),
      }));
      drag.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: () => {
      drag.current = null;
    },
    style: { touchAction: "none" as const, cursor: "grab" },
  };
  return { view, setView, spin, setSpin, bind };
}
