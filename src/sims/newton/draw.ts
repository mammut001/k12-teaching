import type { Palette } from "@/components/lesson/palette";
import { curve, graph } from "@/components/lesson/plot";
import { FF, makePen } from "@/components/lesson/use-canvas";

export const g = 10;
export const T_PUSH = 4;
export type NLang = "zh" | "ial";
export type Push = { F: number; m: number; mu: number };

export function pushState(p: Push) {
  const N = p.m * g,
    fmax = p.mu * N;
  const moves = p.F > fmax + 1e-9;
  const f = moves ? fmax : p.F;
  const a = moves ? (p.F - fmax) / p.m : 0;
  return { G: N, N, fmax, f, a, moves, net: p.F - f };
}

export function drawPush(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p: Push, t: number, lang: NLang) {
  const { seg, txt, arrow } = makePen(ctx, C);
  const zh = lang === "zh";
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const s = pushState(p);
  const xEnd = 0.5 * s.a * T_PUSH * T_PUSH;
  const Lw = Math.max(8, Math.ceil((xEnd + 2) / 4) * 4);
  const gy = Math.round(H * 0.46),
    L = 40,
    R = W - 30;
  const X = (x: number) => L + (x / Lw) * (R - L - 70);
  // ground
  ctx.fillStyle = C.panel;
  ctx.fillRect(0, gy, W, 14);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(0, gy, W, gy);
  ctx.lineWidth = 1;
  for (let x = 0; x <= Lw; x += Lw > 16 ? 4 : 2) {
    seg(X(x), gy, X(x), gy + 6);
    txt(`${x} m`, X(x), gy + 22, C.mute, "center", "11px " + FF);
  }
  // box
  const x = 0.5 * s.a * t * t;
  const bw = 64,
    bh = 46,
    bx = X(x) + 2,
    by = gy - bh;
  ctx.fillStyle = C.ink;
  ctx.globalAlpha = 0.12;
  ctx.fillRect(bx, by, bw, bh);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);
  txt(`${p.m} kg`, bx + bw / 2, by + bh / 2, C.ink, "center", "600 13px " + FF);
  // forces (scale to the largest)
  const k = 70 / Math.max(s.G, p.F, 1);
  const cx = bx + bw / 2,
    cy = by + bh / 2;
  arrow(cx, by + bh, cx, by + bh + s.G * k * 0.6, C.ink, 2.5, true);
  txt(`${zh ? "G" : "W"} = ${s.G.toFixed(0)} N`, cx + 8, by + bh + s.G * k * 0.6, C.ink, "left", "600 12px " + FF);
  arrow(cx, by, cx, by - s.N * k * 0.6, C.mute, 2.5, true);
  txt(`${zh ? "支持力" : "N"} = ${s.N.toFixed(0)} N`, cx + 8, by - s.N * k * 0.6 + 4, C.mute, "left", "600 12px " + FF);
  if (p.F > 0.05) {
    arrow(bx + bw, cy, bx + bw + p.F * k, cy, C.blue, 3, true);
    txt(`F = ${p.F.toFixed(0)} N`, bx + bw + p.F * k + 6, cy - 12, C.blue, "left", "600 12px " + FF);
  }
  if (s.f > 0.05) {
    arrow(bx, gy - 6, bx - s.f * k, gy - 6, C.red, 3, true);
    txt(`f = ${s.f.toFixed(0)} N`, bx - s.f * k - 4, gy - 20, C.red, "right", "600 12px " + FF);
  }
  txt(
    s.moves
      ? zh
        ? `F > 最大静摩擦力 ${s.fmax.toFixed(0)} N：箱子加速，a = ${s.a.toFixed(2)} m/s²`
        : `F > maximum friction ${s.fmax.toFixed(0)} N: the box accelerates, a = ${s.a.toFixed(2)} m s⁻²`
      : zh
        ? `F ≤ 最大静摩擦力 ${s.fmax.toFixed(0)} N：箱子不动，静摩擦力 = F`
        : `F ≤ maximum friction ${s.fmax.toFixed(0)} N: the box stays still, friction = F`,
    12,
    18,
    s.moves ? C.red : C.ink,
    "left",
    "600 13px " + FF,
  );
  // v–t graph
  const box = { x: 54, y: gy + 54, w: W - 54 - 24, h: H - gy - 54 - 30 };
  const vmax = Math.max(2, s.a * T_PUSH * 1.15);
  const gr = graph(ctx, C, box, [0, T_PUSH], [0, Math.ceil(vmax)], {
    xl: zh ? "t/s" : "t / s",
    yl: zh ? "v/(m·s⁻¹)" : "v / m s⁻¹",
    xs: 1,
    ys: vmax > 12 ? 4 : vmax > 6 ? 2 : 1,
    title: zh ? "v–t 图像：斜率就是 a" : "velocity–time: gradient = a",
  });
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1.5;
  curve(ctx, box, gr.X, gr.Y, (tt) => s.a * tt, 0, T_PUSH, 2);
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 2.5;
  if (t > 0) curve(ctx, box, gr.X, gr.Y, (tt) => s.a * tt, 0, t, 2);
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(gr.X(t), gr.Y(s.a * t), 5, 0, 7);
  ctx.fill();
}

export type Lift = { id: string; a: number; v: -1 | 0 | 1 };
export const LIFTS: (Lift & { zh: string; en: string })[] = [
  { id: "rest", a: 0, v: 0, zh: "静止", en: "At rest" },
  { id: "upAcc", a: 2, v: 1, zh: "加速上升", en: "Speeding up, going up" },
  { id: "upDec", a: -2, v: 1, zh: "减速上升", en: "Slowing down, going up" },
  { id: "dnAcc", a: -2, v: -1, zh: "加速下降", en: "Speeding up, going down" },
  { id: "dnDec", a: 2, v: -1, zh: "减速下降", en: "Slowing down, going down" },
  { id: "free", a: -10, v: -1, zh: "自由下落", en: "Free fall" },
];
export const LIFT_M = 50;

export function liftState(a: number) {
  const N = LIFT_M * (g + a);
  return { N, reading: N / g, kind: Math.abs(a) < 1e-9 ? 0 : a > 0 ? 1 : a <= -g + 1e-9 ? -2 : -1 };
}

export function drawLift(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, L: Lift, phase: number, lang: NLang) {
  const { seg, txt, arrow } = makePen(ctx, C);
  const zh = lang === "zh";
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const st = liftState(L.a);
  // shaft
  const sx = Math.max(40, W * 0.12),
    sw = Math.min(220, W * 0.42),
    top = 30,
    bot = H - 30;
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  seg(sx, top, sx, bot);
  seg(sx + sw, top, sx + sw, bot);
  const ch = Math.min(220, (bot - top) * 0.62);
  const travel = bot - top - ch - 10;
  const fr = phase - Math.floor(phase);
  const y = top + 5 + travel * (L.v === 0 ? 0.5 : L.v > 0 ? 1 - fr : fr);
  // cabin
  ctx.fillStyle = C.panel;
  ctx.fillRect(sx + 8, y, sw - 16, ch);
  ctx.strokeStyle = C.ink;
  ctx.strokeRect(sx + 8, y, sw - 16, ch);
  seg(sx + sw / 2, top - 20, sx + sw / 2, y);
  // scale + person
  const px = sx + sw / 2,
    floor = y + ch - 6;
  ctx.fillStyle = C.ink;
  ctx.fillRect(px - 34, floor - 10, 68, 10);
  ctx.fillStyle = C.bg;
  ctx.fillRect(px - 20, floor - 8, 40, 6);
  txt(`${st.reading.toFixed(0)} kg`, px, floor - 5, C.red, "center", "600 11px " + FF);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  const hy = floor - 10 - Math.min(110, ch * 0.62);
  ctx.beginPath();
  ctx.arc(px, hy + 12, 11, 0, 7);
  ctx.stroke();
  seg(px, hy + 24, px, floor - 46);
  seg(px, floor - 46, px - 12, floor - 12);
  seg(px, floor - 46, px + 12, floor - 12);
  seg(px, hy + 40, px - 18, hy + 60);
  seg(px, hy + 40, px + 18, hy + 60);
  // arrows: velocity and acceleration
  const ax0 = sx + sw + 34;
  if (L.v !== 0) {
    arrow(ax0, H / 2, ax0, H / 2 - L.v * 60, C.ink, 3, true);
    txt("v", ax0 + 10, H / 2 - L.v * 60, C.ink, "left", 'italic 600 16px "Times New Roman",serif');
  }
  if (Math.abs(L.a) > 1e-9) {
    arrow(ax0 + 44, H / 2, ax0 + 44, H / 2 - Math.sign(L.a) * Math.min(80, 30 + Math.abs(L.a) * 6), C.red, 3, true);
    txt("a", ax0 + 54, H / 2 - Math.sign(L.a) * 60, C.red, "left", 'italic 600 16px "Times New Roman",serif');
  }
  const tx = ax0 + 80;
  const big = st.kind === 1 ? (zh ? "超重" : "Apparent weight > weight") : st.kind === -1 ? (zh ? "失重" : "Apparent weight < weight") : st.kind === -2 ? (zh ? "完全失重" : "Weightless") : zh ? "正常" : "Normal";
  if (tx < W - 60) {
    txt(big, tx, H / 2 - 30, st.kind > 0 ? C.red : st.kind < 0 ? C.blue : C.ink, "left", "700 22px " + FF);
    txt(zh ? `秤的示数 ${st.reading.toFixed(0)} kg` : `scale reads ${st.reading.toFixed(0)} kg`, tx, H / 2 + 2, C.ink, "left", "14px " + FF);
    txt(zh ? `体重仍是 ${LIFT_M} kg，重力仍是 ${LIFT_M * g} N` : `mass is still ${LIFT_M} kg, weight still ${LIFT_M * g} N`, tx, H / 2 + 24, C.mute, "left", "13px " + FF);
  }
}
