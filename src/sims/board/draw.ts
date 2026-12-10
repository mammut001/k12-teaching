import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { ALL_EDGES, COLS, edgeNodes, ROWS, type Board, type Part, type Solution } from "./model";

export type BLang = "zh" | "ial";
export function layout(W: number, H: number) {
  const m = 26;
  const s = Math.min((W - 2 * m) / (COLS - 1), (H - 2 * m - 10) / (ROWS - 1));
  const ox = (W - s * (COLS - 1)) / 2,
    oy = (H - s * (ROWS - 1)) / 2 + 8;
  const pos = (node: number) => ({ x: ox + (node % COLS) * s, y: oy + Math.floor(node / COLS) * s });
  return { s, pos };
}
export const fmtI = (i: number) => (Math.abs(i) >= 0.1 ? `${Math.abs(i).toFixed(2)} A` : `${(Math.abs(i) * 1000).toFixed(1)} mA`);
export const fmtV = (v: number) => `${Math.abs(v).toFixed(2)} V`;

/** Draw one part in a local frame: edge from (-s/2,0) to (s/2,0). */
function part(ctx: CanvasRenderingContext2D, C: Palette, p: Part, s: number, glow: number, hot: boolean) {
  const { seg } = makePen(ctx, C);
  const bw = 0.24 * s;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  if (p.kind === "wire") {
    seg(-s / 2, 0, s / 2, 0);
    return;
  }
  const lead = p.kind === "cell" ? 0.07 * s : p.kind === "switch" ? 0.2 * s : bw;
  seg(-s / 2, 0, -lead, 0);
  seg(lead, 0, s / 2, 0);
  const rr = 0.17 * s;
  switch (p.kind) {
    case "resistor":
      ctx.fillStyle = C.bg;
      ctx.fillRect(-bw, -0.08 * s, 2 * bw, 0.16 * s);
      ctx.strokeRect(-bw, -0.08 * s, 2 * bw, 0.16 * s);
      break;
    case "bulb": {
      if (glow > 0.02) {
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rr * 2.6);
        g.addColorStop(0, `rgba(255,196,40,${Math.min(0.95, 0.9 * glow)})`);
        g.addColorStop(1, "rgba(255,196,40,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rr * 2.6, 0, 7);
        ctx.fill();
      }
      seg(-bw, 0, -rr, 0);
      seg(rr, 0, bw, 0);
      ctx.fillStyle = glow > 0.02 ? `rgba(255,214,90,${Math.min(1, 0.35 + glow)})` : C.bg;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, 7);
      ctx.fill();
      ctx.stroke();
      const d = rr * 0.7;
      seg(-d, -d, d, d);
      seg(-d, d, d, -d);
      break;
    }
    case "cell": {
      const sg = p.flip ? -1 : 1; // + plate (long, thin) towards the + node
      ctx.strokeStyle = hot ? C.red : C.ink;
      ctx.lineWidth = 2;
      seg(sg * 0.07 * s, -0.17 * s, sg * 0.07 * s, 0.17 * s);
      ctx.lineWidth = 5;
      ctx.lineCap = "butt";
      seg(-sg * 0.07 * s, -0.09 * s, -sg * 0.07 * s, 0.09 * s);
      ctx.lineCap = "round";
      break;
    }
    case "switch": {
      ctx.fillStyle = C.bg;
      for (const x of [-0.2 * s, 0.2 * s]) {
        ctx.beginPath();
        ctx.arc(x, 0, 3, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
      if (p.closed) seg(-0.2 * s, 0, 0.19 * s, -0.02 * s);
      else seg(-0.2 * s, 0, 0.14 * s, -0.22 * s);
      break;
    }
    case "ammeter":
    case "voltmeter":
      ctx.fillStyle = C.bg;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, 7);
      ctx.fill();
      ctx.stroke();
      break;
  }
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  C: Palette,
  b: Board,
  sol: Solution,
  sel: string | null,
  t: number,
  lang: BLang,
) {
  const zh = lang === "zh";
  const { txt, seg } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const { s, pos } = layout(W, H);
  const fs = Math.max(10, Math.min(13, 0.14 * s));
  // empty slots
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  for (const k of ALL_EDGES) {
    if (b[k]) continue;
    const [a, c] = edgeNodes(k).map(pos);
    seg(a.x, a.y, c.x, c.y);
  }
  ctx.setLineDash([]);
  // nodes
  const used = new Set<number>();
  for (const k of Object.keys(b)) edgeNodes(k).forEach((n) => used.add(n));
  for (let n = 0; n < ROWS * COLS; n++) {
    const p = pos(n);
    ctx.fillStyle = used.has(n) ? C.ink : C.mute;
    ctx.beginPath();
    ctx.arc(p.x, p.y, used.has(n) ? 2.6 : 2, 0, 7);
    ctx.fill();
  }
  // parts
  const labels: { x: number; y: number; s: string; c: string; al: CanvasTextAlign }[] = [];
  for (const [k, p] of Object.entries(b)) {
    const [na, nb] = edgeNodes(k);
    const A = pos(na),
      B = pos(nb);
    const mx = (A.x + B.x) / 2,
      my = (A.y + B.y) / 2;
    const vert = k[0] === "v";
    const I = sol.I[k] ?? 0;
    const glow = p.kind === "bulb" ? (I * I * p.R) / 0.9 : 0;
    ctx.save();
    ctx.translate(mx, my);
    if (vert) ctx.rotate(Math.PI / 2);
    if (k === sel) {
      ctx.strokeStyle = C.blue;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 0.34 * s;
      ctx.lineCap = "round";
      seg(-s * 0.42, 0, s * 0.42, 0);
      ctx.globalAlpha = 1;
    }
    part(ctx, C, p, s, glow, sol.short.includes(k));
    // moving charges (conventional current) on the leads
    const mag = Math.abs(I);
    if (mag > 2e-4 && p.kind !== "voltmeter") {
      const sp = Math.min(2.2, 0.35 + mag * 3);
      const ph = (((t * sp) % 1) + 1) % 1;
      const dir = I > 0 ? 1 : -1; // a→b is +x in the local frame
      const gap = s / 3;
      const skip = p.kind === "wire" ? 0 : p.kind === "cell" ? 0.1 * s : p.kind === "switch" ? 0.22 * s : 0.26 * s;
      ctx.fillStyle = C.red;
      for (let j = -1; j < 4; j++) {
        const u = -s / 2 + (j + ph) * gap;
        const x = dir > 0 ? u : -u;
        if (x < -s / 2 || x > s / 2 || Math.abs(x) < skip) continue;
        ctx.beginPath();
        ctx.arc(x, 0, 2.6, 0, 7);
        ctx.fill();
      }
    }
    ctx.restore();
    // letters and readings in screen orientation
    if (p.kind === "ammeter" || p.kind === "voltmeter") txt(p.kind === "ammeter" ? "A" : "V", mx, my + 0.5, C.ink, "center", `700 ${fs + 1}px ${FF}`);
    const off = 0.3 * s;
    const right = !vert || na % COLS < COLS - 1;
    const al: CanvasTextAlign = !vert ? "center" : right ? "left" : "right";
    const lx = vert ? mx + (right ? off : -off) : mx,
      ly = vert ? my : na < COLS ? my + off : my - off;
    if (p.kind === "ammeter") labels.push({ x: lx, y: ly, s: fmtI(I), c: C.red, al });
    if (p.kind === "voltmeter") {
      const v = sol.V[na] - sol.V[nb];
      labels.push({ x: lx, y: ly, s: fmtV(v), c: C.blue, al });
    }
    if (p.kind === "resistor") labels.push({ x: lx, y: ly, s: `${p.R} Ω`, c: C.mute, al });
    if (p.kind === "cell") labels.push({ x: lx, y: ly, s: p.r > 0 ? `${p.E} V, ${p.r} Ω` : `${p.E} V`, c: C.mute, al });
  }
  for (const l of labels) txt(l.s, l.x, l.y, l.c, l.al, `600 ${fs}px ${FF}`);
  if (sol.short.length) txt(zh ? "短路！电流过大，电源会很快发热损坏" : "Short circuit! The current is dangerously large", 12, 14, C.red, "left", `700 13px ${FF}`);
  else if (!Object.keys(b).length) txt(zh ? "选一种元件，点虚线格放上去；选「导线」可以按住拖动连线" : "Pick a part and tap a dotted slot; with “Wire”, drag from dot to dot", 12, 14, C.mute, "left", `12px ${FF}`);
}
