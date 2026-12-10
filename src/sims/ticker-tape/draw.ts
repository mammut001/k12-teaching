import type { Palette } from "@/components/lesson/palette";
import { graph } from "@/components/lesson/plot";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { DOT, N_COUNT, pos, spacings, T, T_TOTAL, type TapeParams } from "./model";

const NAMES = ["O", "A", "B", "C", "D", "E", "F"];

export function drawTape(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p: TapeParams, prog: number, showV: boolean) {
  const { seg, txt, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const tNow = prog * T_TOTAL;
  const total = Math.max(pos(p, T_TOTAL), 0.05);
  const L = 24,
    R = W - 24;
  const sc = (R - L) / total; // px per metre
  const PX = (s: number) => L + s * sc;
  const y0 = 54;
  // tape
  const tapeEnd = PX(pos(p, tNow));
  ctx.fillStyle = C.panel;
  ctx.fillRect(L - 10, y0 - 16, Math.max(0, tapeEnd - L + 20), 32);
  ctx.strokeStyle = C.line;
  ctx.strokeRect(L - 10, y0 - 16, Math.max(0, tapeEnd - L + 20), 32);
  // all dots
  for (let k = 0; k * DOT <= tNow + 1e-9 && k * DOT <= T_TOTAL + 1e-9; k++) dot(PX(pos(p, k * DOT)), y0, 2.2, C.ink);
  // counting points
  const xs = spacings(p);
  for (let i = 0; i <= N_COUNT; i++) {
    if (i * T > tNow + 1e-9) break;
    const x = PX(pos(p, i * T));
    dot(x, y0, 5, C.bg, C.red);
    txt(NAMES[i], x, y0 - 26, C.red, "center", "600 13px " + FF);
  }
  // spacing brackets
  ctx.lineWidth = 1;
  for (let i = 1; i <= N_COUNT; i++) {
    if (i * T > tNow + 1e-9) break;
    const a = PX(pos(p, (i - 1) * T)),
      b = PX(pos(p, i * T));
    ctx.strokeStyle = C.blue;
    seg(a, y0 + 22, b, y0 + 22);
    seg(a, y0 + 18, a, y0 + 26);
    seg(b, y0 + 18, b, y0 + 26);
    const cm = xs[i - 1] * 100;
    if (b - a > 26) txt(`x${"₁₂₃₄₅₆"[i - 1]}`, (a + b) / 2, y0 + 36, C.blue, "center", "italic 13px \"Times New Roman\",serif");
    if (b - a > 34) txt(`${cm.toFixed(1)}`, (a + b) / 2, y0 + 52, C.blue, "center", "12px " + FF);
  }
  txt("单位：cm · 相邻计数点间隔 T = 0.1 s（每 5 个点取一个）", L - 10, y0 + 74, C.mute, "left", "12px " + FF);

  if (!showV) return;
  // v–t from counting points
  const box = { x: 54, y: 150, w: W - 54 - 24, h: H - 150 - 34 };
  const vs: [number, number][] = [];
  for (let i = 1; i < N_COUNT; i++) vs.push([i * T, (xs[i - 1] + xs[i]) / (2 * T)]);
  const vmax = Math.max(0.5, ...vs.map((q) => q[1])) * 1.2;
  const g = graph(ctx, C, box, [0, T_TOTAL], [0, Math.ceil(vmax * 5) / 5], {
    xl: "t/s",
    yl: "v/(m·s⁻¹)",
    xs: 0.1,
    ys: vmax > 2.5 ? 0.5 : vmax > 1 ? 0.2 : 0.1,
    title: "用纸带求出的 v–t 图像",
  });
  // line of best fit (exact line through the computed points)
  if (vs.length >= 2) {
    const n = vs.length,
      sx = vs.reduce((s, q) => s + q[0], 0),
      sy = vs.reduce((s, q) => s + q[1], 0),
      sxx = vs.reduce((s, q) => s + q[0] * q[0], 0),
      sxy = vs.reduce((s, q) => s + q[0] * q[1], 0);
    const k = (n * sxy - sx * sy) / (n * sxx - sx * sx),
      b0 = (sy - k * sx) / n;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    seg(g.X(0), g.Y(b0), g.X(T_TOTAL), g.Y(b0 + k * T_TOTAL));
    ctx.restore();
  }
  vs.forEach(([t, v], i) => {
    if (t > tNow + 1e-9 + T) return;
    dot(g.X(t), g.Y(v), 4.5, C.blue);
    txt(`v${NAMES[i + 1]}`, g.X(t), g.Y(v) - 14, C.blue, "center", "12px " + FF);
  });
}
