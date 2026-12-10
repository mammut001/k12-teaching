import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

export const g = 10;
export type Table = { r: number; w: number; mu: number; m: number };
export type Fly = { t0: number; x: number; y: number; vx: number; vy: number } | null;

export const wMax = (p: Table) => Math.sqrt((p.mu * g) / p.r);

export function drawTable(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p: Table, phi: number, fly: Fly, now: number) {
  const { seg, txt, arrow, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    cy = H / 2 + 8,
    Rpx = Math.min(W, H) * 0.36,
    k = Rpx / 0.5; // px per metre (disc radius 0.5 m)
  // disc
  ctx.fillStyle = C.panel;
  ctx.beginPath();
  ctx.arc(cx, cy, Rpx, 0, 7);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = C.line;
  for (let i = 0; i < 8; i++) {
    const a = phi + (i * Math.PI) / 4;
    seg(cx, cy, cx + Rpx * Math.cos(a), cy - Rpx * Math.sin(a));
  }
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = C.mute;
  ctx.beginPath();
  ctx.arc(cx, cy, p.r * k, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  dot(cx, cy, 4, C.ink);
  const v = p.w * p.r;
  if (fly) {
    const dt = now - fly.t0;
    const x = fly.x + fly.vx * dt,
      y = fly.y + fly.vy * dt;
    const bx = cx + x * k,
      by = cy - y * k;
    ctx.fillStyle = C.red;
    ctx.fillRect(bx - 9, by - 9, 18, 18);
    arrow(bx, by, bx + fly.vx * 28, by - fly.vy * 28, C.red, 2.5, true);
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = C.red;
    seg(cx + fly.x * k, cy - fly.y * k, bx, by);
    ctx.setLineDash([]);
    txt("摩擦力不够提供向心力，物块沿切线方向飞出", 12, 18, C.red, "left", "600 13px " + FF);
    return;
  }
  const bx = cx + p.r * k * Math.cos(phi),
    by = cy - p.r * k * Math.sin(phi);
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-phi);
  ctx.fillStyle = C.ink;
  ctx.fillRect(-9, -9, 18, 18);
  ctx.restore();
  // velocity (tangent) and centripetal force (to centre)
  const tx = -Math.sin(phi),
    ty = Math.cos(phi);
  const vl = Math.min(110, 18 + v * 28);
  arrow(bx, by, bx + tx * vl, by - ty * vl, C.red, 3, true);
  txt("v", bx + tx * (vl + 12), by - ty * (vl + 12), C.red, "center", 'italic 600 16px "Times New Roman",serif');
  const F = p.m * p.w * p.w * p.r,
    fl = Math.min(90, 14 + F * 60);
  const ux = (cx - bx) / (p.r * k),
    uy = (cy - by) / (p.r * k);
  arrow(bx, by, bx + ux * fl, by + uy * fl, C.blue, 3, true);
  txt("f（提供向心力）", bx + ux * (fl + 16), by + uy * (fl + 16), C.blue, "center", "600 12px " + FF);
  txt(`ω = ${p.w.toFixed(1)} rad/s，物块最大允许 ω = ${wMax(p).toFixed(2)} rad/s`, 12, 18, C.ink, "left", "600 13px " + FF);
}

export type Bridge = { v: number; R: number; m: number; dip: boolean };
export const bridgeN = (b: Bridge) => Math.max(0, b.m * g + (b.dip ? 1 : -1) * ((b.m * b.v * b.v) / b.R));

export function drawBridge(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, b: Bridge) {
  const { txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    Rpx = Math.min(W * 0.9, H * 1.4);
  const topY = b.dip ? H * 0.72 : H * 0.42;
  const ccy = b.dip ? topY - Rpx : topY + Rpx;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (b.dip) ctx.arc(cx, ccy, Rpx, Math.PI * 0.32, Math.PI * 0.68);
  else ctx.arc(cx, ccy, Rpx, -Math.PI * 0.68, -Math.PI * 0.32);
  ctx.stroke();
  ctx.fillStyle = C.panel;
  ctx.fill();
  // car
  const carY = topY - 22;
  ctx.fillStyle = C.ink;
  ctx.fillRect(cx - 34, carY - 8, 68, 22);
  ctx.fillRect(cx - 18, carY - 22, 36, 16);
  ctx.fillStyle = C.bg;
  ctx.beginPath();
  ctx.arc(cx - 20, carY + 15, 7, 0, 7);
  ctx.arc(cx + 20, carY + 15, 7, 0, 7);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - 20, carY + 15, 7, 0, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 20, carY + 15, 7, 0, 7);
  ctx.stroke();
  const G = b.m * g,
    N = bridgeN(b),
    k = 80 / Math.max(G, N, 1);
  arrow(cx - 50, carY, cx - 50, carY + G * k, C.ink, 3, true);
  txt(`G = ${G.toFixed(0)} N`, cx - 58, carY + G * k, C.ink, "right", "600 12px " + FF);
  if (N > 1) {
    arrow(cx + 50, carY + 6, cx + 50, carY + 6 - N * k, C.blue, 3, true);
    txt(`支持力 ${N.toFixed(0)} N`, cx + 58, carY + 6 - N * k, C.blue, "left", "600 12px " + FF);
  }
  arrow(cx + 110, carY, cx + 110, carY + (b.dip ? -46 : 46), C.red, 2.5, true);
  txt(b.dip ? "a 向上" : "a 向下", cx + 120, carY + (b.dip ? -30 : 30), C.red, "left", "12px " + FF);
  const vMax = Math.sqrt(g * b.R);
  txt(
    !b.dip && b.v >= vMax - 1e-9
      ? `v ≥ √(gR) = ${vMax.toFixed(1)} m/s：支持力为零，汽车将离开桥面`
      : b.dip
        ? "凹形桥最低点：F_N − mg = mv²/R，压力大于重力"
        : "拱形桥最高点：mg − F_N = mv²/R，压力小于重力",
    12,
    18,
    !b.dip && b.v >= vMax ? C.red : C.ink,
    "left",
    "600 13px " + FF,
  );
}
