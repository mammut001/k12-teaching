import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { circT, circV, RE, type Path } from "./model";

function earth(ctx: CanvasRenderingContext2D, C: Palette, cx: number, cy: number, R: number) {
  ctx.fillStyle = C.blue;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, 7);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.blue;
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawCannon(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, path: Path, prog: number, v: number) {
  const { txt, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    cy = H / 2 + 10;
  const view = path.fate === "escape" ? RE * 5 : Math.max(RE * 1.6, ...path.pts.map((p) => Math.hypot(p[0], p[1]))) * 1.08;
  const s = (Math.min(W, H) * 0.47) / view;
  earth(ctx, C, cx, cy, RE * s);
  txt("地球", cx, cy, C.blue, "center", "600 14px " + FF);
  // mountain
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - RE * s + 2);
  ctx.lineTo(cx, cy - RE * 1.03 * s);
  ctx.lineTo(cx + 10, cy - RE * s + 2);
  ctx.fill();
  const n = Math.max(1, Math.floor(prog * (path.pts.length - 1)));
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const [x, y] = path.pts[i];
    if (i) ctx.lineTo(cx + x * s, cy - y * s);
    else ctx.moveTo(cx + x * s, cy - y * s);
  }
  ctx.stroke();
  const [px, py] = path.pts[n];
  dot(cx + px * s, cy - py * s, 6, C.red);
  const fate =
    path.fate === "crash"
      ? "速度不够：落回地面"
      : path.fate === "escape"
        ? "达到第二宇宙速度：脱离地球"
        : Math.abs(v - circV(RE * 1.03)) < 120
          ? "接近圆轨道"
          : "椭圆轨道，绕地球运行";
  txt(`发射速度 ${(v / 1000).toFixed(1)} km/s：${fate}`, 12, 18, path.fate === "crash" ? C.ink : C.red, "left", "600 13px " + FF);
}

export type Sat = { r: number }; // in Earth radii
export function drawCompare(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, sats: Sat[], t: number) {
  const { txt, dot } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2,
    cy = H / 2 + 8;
  const rmax = Math.max(...sats.map((q) => q.r)) * 1.08;
  const s = (Math.min(W, H) * 0.46) / rmax;
  earth(ctx, C, cx, cy, s);
  const cols = [C.red, C.ink];
  sats.forEach((q, i) => {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = cols[i];
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, q.r * s, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    // simulated time: 1 s of screen = 1 hour
    const ang = ((t * 3600) / circT(q.r * RE)) * 2 * Math.PI + i * 2;
    const x = cx + q.r * s * Math.cos(ang),
      y = cy - q.r * s * Math.sin(ang);
    dot(x, y, 7, cols[i]);
    txt(i === 0 ? "A" : "B", x + 10, y - 10, cols[i], "left", "700 14px " + FF);
  });
  txt("画面里 1 秒 = 实际 1 小时", 12, 18, C.mute, "left", "12px " + FF);
}
