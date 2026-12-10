import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { gOf, XMAX, type EState, type Track } from "./model";

export type ELang = "zh" | "ial";

export function drawEnergy(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, tr: Track, s: EState, E0: number, m: number, lang: ELang) {
  const g = gOf(lang);
  const { txt, dot } = makePen(ctx, C);
  const zh = lang === "zh";
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const barW = Math.min(220, W * 0.3),
    L = 20,
    R = W - barW - 30,
    top = 40,
    bot = H - 40;
  const sx = (R - L) / XMAX,
    sy = (bot - top) / 5.5,
    sc = Math.min(sx, sy * 1.6);
  const X = (x: number) => L + x * sx,
    Y = (y: number) => bot - y * Math.min(sy, sc);
  // height grid
  ctx.lineWidth = 1;
  for (let h = 0; h <= 5; h++) {
    ctx.strokeStyle = C.grid;
    ctx.beginPath();
    ctx.moveTo(L, Y(h));
    ctx.lineTo(R, Y(h));
    ctx.stroke();
    if (h > 0) txt(`${h} m`, L + 2, Y(h) - 8, C.mute, "left", "11px " + FF);
  }
  // track
  ctx.beginPath();
  for (let i = 0; i <= 300; i++) {
    const x = (XMAX * i) / 300;
    if (i) ctx.lineTo(X(x), Y(tr.y(x)));
    else ctx.moveTo(X(x), Y(tr.y(x)));
  }
  ctx.lineTo(X(XMAX), bot + 30);
  ctx.lineTo(X(0), bot + 30);
  ctx.closePath();
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 300; i++) {
    const x = (XMAX * i) / 300;
    if (i) ctx.lineTo(X(x), Y(tr.y(x)));
    else ctx.moveTo(X(x), Y(tr.y(x)));
  }
  ctx.stroke();
  // release height line
  const h0 = (E0 / (m * g));
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(L, Y(h0));
  ctx.lineTo(R, Y(h0));
  ctx.stroke();
  ctx.setLineDash([]);
  txt(zh ? "释放高度" : "release height", L + 4, Y(h0) - 10, C.mute, "left", "11px " + FF);
  // block
  dot(X(s.x), Y(tr.y(s.x)) - 9, 9, C.red);
  // energy bars
  const Ep = m * g * tr.y(s.x),
    Ek = Math.max(0, E0 - s.Q - Ep);
  const bx = W - barW - 10,
    bw = (barW - 30) / 4,
    bb = bot,
    bh = bot - top - 30;
  const bars: [string, number, string][] = [
    [zh ? "动能" : "KE", Ek, C.red],
    [zh ? "势能" : "GPE", Ep, C.blue],
    [zh ? "内能" : "thermal", s.Q, C.mute],
    [zh ? "总能量" : "total", Ek + Ep + s.Q, C.ink],
  ];
  bars.forEach(([lab, val, col], i) => {
    const x = bx + i * (bw + 10),
      hh = (val / E0) * bh;
    ctx.fillStyle = col;
    ctx.globalAlpha = i === 3 ? 0.18 : 0.85;
    ctx.fillRect(x, bb - hh, bw, hh);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = C.line;
    ctx.strokeRect(x, bb - bh, bw, bh);
    txt(lab, x + bw / 2, bb + 14, C.ink, "center", "12px " + FF);
    txt(`${val.toFixed(0)} J`, x + bw / 2, bb - hh - 10, col === C.mute ? C.ink : col, "center", "600 11px " + FF);
  });
  txt(zh ? "能量条（同一刻度）" : "energy bars (same scale)", bx, top - 14, C.mute, "left", "12px " + FF);
}
