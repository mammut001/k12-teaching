import type { Palette } from "@/components/lesson/palette";
import { curve, graph, type Box } from "@/components/lesson/plot";
import { FF, makePen } from "@/components/lesson/use-canvas";

import { at, T_END, type Model } from "./model";

export type MGOpts = { sec: boolean; tan: boolean; area: boolean };
export type MGLang = "zh" | "ial";

export function drawMotion(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  C: Palette,
  m: Model,
  t: number,
  t1: number,
  opt: MGOpts,
  lang: MGLang,
) {
  const { seg, txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const p = at(m, t);

  // track strip
  const L = 34,
    R = W - 20,
    ty = 64;
  const TX = (x: number) => L + ((x - m.xr[0]) / (m.xr[1] - m.xr[0])) * (R - L);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(L - 10, ty, R + 6, ty);
  for (let x = m.xr[0]; x <= m.xr[1]; x += 5) {
    ctx.lineWidth = 1;
    seg(TX(x), ty, TX(x), ty + 6);
    txt(String(x), TX(x), ty + 16, C.mute, "center", "11px " + FF);
  }
  txt(lang === "zh" ? "x/m" : "s / m", R + 4, ty + 16, C.mute, "right", "11px " + FF);
  // start flag
  ctx.strokeStyle = C.mute;
  seg(TX(0), ty, TX(0), ty - 36);
  txt(lang === "zh" ? "起点" : "start", TX(0), ty - 42, C.mute, "center", "11px " + FF);
  // displacement arrow
  if (Math.abs(p.x) > 0.3) arrow(TX(0), ty - 30, TX(p.x), ty - 30, C.blue, 2.5, true);
  // cart
  const cx = TX(p.x);
  ctx.fillStyle = C.ink;
  ctx.fillRect(cx - 16, ty - 20, 32, 14);
  ctx.fillStyle = C.bg;
  ctx.beginPath();
  ctx.arc(cx - 9, ty - 4, 4, 0, 7);
  ctx.arc(cx + 9, ty - 4, 4, 0, 7);
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx - 9, ty - 4, 4, 0, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 9, ty - 4, 4, 0, 7);
  ctx.stroke();
  if (Math.abs(p.v) > 0.05) arrow(cx, ty - 13, cx + p.v * 9, ty - 13, C.red, 2.5, true);

  // graphs
  const top = 104,
    wide = W >= 560;
  const gw = wide ? (W - 46 - 46 - 24) / 2 : W - 46 - 16;
  const gh = wide ? H - top - 34 : (H - top - 34 - 40) / 2;
  const b1: Box = { x: 46, y: top + 14, w: gw, h: gh - 14 };
  const b2: Box = wide ? { x: 46 + gw + 46 + 4, y: top + 14, w: gw - 4, h: gh - 14 } : { x: 46, y: top + gh + 54, w: gw, h: gh - 14 };
  const xs = m.xr[1] - m.xr[0] > 30 ? 10 : 5;
  const g1 = graph(ctx, C, b1, [0, T_END], m.xr, {
    xl: lang === "zh" ? "t/s" : "t / s",
    yl: lang === "zh" ? "x/m" : "s / m",
    xs: 2,
    ys: xs,
    title: lang === "zh" ? "x–t 图像" : "displacement–time",
  });
  const vs = m.vr[1] - m.vr[0] > 8 ? 2 : 1;
  const g2 = graph(ctx, C, b2, [0, T_END], m.vr, {
    xl: lang === "zh" ? "t/s" : "t / s",
    yl: lang === "zh" ? "v/(m·s⁻¹)" : "v / m s⁻¹",
    xs: 2,
    ys: vs,
    title: lang === "zh" ? "v–t 图像" : "velocity–time",
  });
  const fx = (tt: number) => at(m, tt).x,
    fv = (tt: number) => at(m, tt).v;

  // v–t area = displacement
  if (opt.area && t > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(b2.x, b2.y, b2.w, b2.h);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(g2.X(0), g2.Y(0));
    for (let i = 0; i <= 200; i++) {
      const tt = (t * i) / 200;
      ctx.lineTo(g2.X(tt), g2.Y(fv(tt)));
    }
    ctx.lineTo(g2.X(t), g2.Y(0));
    ctx.closePath();
    ctx.fillStyle = C.blue;
    ctx.globalAlpha = 0.18;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  }
  // whole curves faint, then the part up to t
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = C.line;
  curve(ctx, b1, g1.X, g1.Y, fx, 0, T_END, 400);
  curve(ctx, b2, g2.X, g2.Y, fv, 0, T_END, 1000);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = C.red;
  if (t > 0) {
    curve(ctx, b1, g1.X, g1.Y, fx, 0, t, 400);
    curve(ctx, b2, g2.X, g2.Y, fv, 0, t, 1000);
  }
  // secant and tangent on x–t
  ctx.save();
  ctx.beginPath();
  ctx.rect(b1.x, b1.y, b1.w, b1.h);
  ctx.clip();
  if (opt.sec && t > t1 + 0.05) {
    const x1 = fx(t1),
      x2 = fx(t),
      k = (x2 - x1) / (t - t1);
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 2;
    seg(g1.X(t1 - 0.8), g1.Y(x1 - k * 0.8), g1.X(t + 0.8), g1.Y(x2 + k * 0.8));
    ctx.setLineDash([]);
    ctx.fillStyle = C.blue;
    ctx.beginPath();
    ctx.arc(g1.X(t1), g1.Y(x1), 4, 0, 7);
    ctx.fill();
  }
  if (opt.tan) {
    const k = p.v;
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1.5;
    seg(g1.X(t - 1.6), g1.Y(p.x - k * 1.6), g1.X(t + 1.6), g1.Y(p.x + k * 1.6));
  }
  ctx.restore();
  // cursor
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  seg(g1.X(t), b1.y, g1.X(t), b1.y + b1.h);
  seg(g2.X(t), b2.y, g2.X(t), b2.y + b2.h);
  ctx.setLineDash([]);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(g1.X(t), g1.Y(p.x), 5, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(g2.X(t), g2.Y(p.v), 5, 0, 7);
  ctx.fill();
  if (opt.sec && t > t1 + 0.05)
    txt(lang === "zh" ? "割线斜率 = 平均速度" : "gradient of chord = average velocity", b1.x + 8, b1.y + 28, C.blue, "left", "12px " + FF);
  if (opt.tan)
    txt(lang === "zh" ? "切线斜率 = 瞬时速度" : "gradient of tangent = instantaneous velocity", b1.x + 8, b1.y + (opt.sec ? 46 : 28), C.ink, "left", "12px " + FF);
  if (opt.area) txt(lang === "zh" ? "面积 = 位移" : "area = displacement", b2.x + 8, b2.y + 28, C.blue, "left", "12px " + FF);
}
