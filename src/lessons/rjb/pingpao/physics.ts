import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";
import { fm } from "@/lib/utils";

export type ProjParams = { v0: number; h: number; g: number };
export type ProjOpts = { strobe: boolean; proj: boolean; vec: boolean; cor: boolean };

export const tEnd = (p: ProjParams) => Math.sqrt((2 * p.h) / p.g);
/** Strobe interval: 0.2 s on Earth, 0.5 s on the Moon. */
export const strobeDt = (p: ProjParams) => (p.g > 5 ? 0.2 : 0.5);

export function stateAt(t: number, p: ProjParams) {
  const vy = p.g * t;
  const dy = 0.5 * p.g * t * t;
  return { x: p.v0 * t, dy, y: p.h - dy, vx: p.v0, vy, v: Math.hypot(p.v0, vy) };
}

const STEPS: [number, number][] = [
  [1, 5],
  [2, 10],
  [5, 20],
  [10, 50],
  [20, 100],
];
const RB = 7;

export function gridStep(s: number) {
  return STEPS.find((q) => q[0] * s >= 9) ?? STEPS[4];
}

function view(W: number, H: number, P: ProjParams, ghost: ProjParams | null) {
  const L = 58,
    R = 16,
    T = 22,
    B = 30;
  const pw = Math.max(40, W - L - R),
    ph = Math.max(40, H - T - B);
  let xm = P.v0 * tEnd(P);
  if (ghost) xm = Math.max(xm, ghost.v0 * tEnd(ghost));
  const hm = Math.max(P.h, ghost ? ghost.h : 0);
  const wy0 = Math.max(10, Math.ceil((hm * 1.18) / 5) * 5);
  const wx0 = Math.max(10, Math.ceil((xm * 1.12) / 5) * 5);
  const s = Math.min(pw / wx0, ph / wy0);
  return { L, R, T, B, s, ox: L, oy: H - B, wx: pw / s };
}

export function drawProjectile(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  C: Palette,
  P: ProjParams,
  t: number,
  ghost: ProjParams | null,
  opt: ProjOpts,
) {
  const { seg, dot, txt, arrow, sym } = makePen(ctx, C);
  const v = view(W, H, P, ghost);
  const s = v.s,
    gy = v.oy,
    dt = strobeDt(P);
  const X = (x: number) => v.ox + x * s;
  const Y = (y: number) => v.oy - y * s;
  const path = (p: ProjParams, t1: number) => {
    ctx.beginPath();
    const N = 90;
    for (let i = 0; i <= N; i++) {
      const q = stateAt((t1 * i) / N, p);
      if (i) ctx.lineTo(X(q.x), Y(q.y));
      else ctx.moveTo(X(q.x), Y(q.y));
    }
    ctx.stroke();
  };

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const [mi, ma] = gridStep(s);
  ctx.lineWidth = 1;
  for (let i = 0; i * mi <= v.wx + 1e-6; i++) {
    const x = X(i * mi);
    ctx.strokeStyle = (i * mi) % ma === 0 ? C.line : C.grid;
    seg(x, v.T, x, gy);
  }
  for (let i = 0; gy - i * mi * s >= v.T - 1e-6; i++) {
    const y = gy - i * mi * s;
    ctx.strokeStyle = (i * mi) % ma === 0 ? C.line : C.grid;
    seg(v.ox, y, W - v.R, y);
  }
  for (let x = ma; X(x) < W - v.R - 14; x += ma) txt(x + " m", X(x), gy + 16, C.mute, "center");
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1;
  for (let x = 8; x < W; x += 10) seg(x, gy + 1, x - 6, gy + 7);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  seg(0, gy, W, gy);

  // platform
  const hy = Y(P.h),
    top = Math.min(gy, hy + RB);
  ctx.fillStyle = C.panel;
  ctx.fillRect(4, top, v.ox - 4, gy - top);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(4, top, v.ox - 4, gy - top);
  if (gy - top > 86) {
    ctx.save();
    ctx.translate(v.ox / 2 + 2, (top + gy) / 2);
    ctx.rotate(-Math.PI / 2);
    txt("h = " + fm(P.h) + " m", 0, 0, C.ink, "center", "13px " + FF);
    ctx.restore();
  } else txt("h = " + fm(P.h) + " m", 6, top - 24, C.ink, "left", "13px " + FF);

  if (ghost) {
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1.5;
    path(ghost, tEnd(ghost));
    ctx.setLineDash([]);
  }
  const c = stateAt(t, P),
    bx = X(c.x),
    by = Y(c.y);
  if (t > 0) {
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    path(P, t);
  }
  if (opt.proj) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1;
    seg(v.ox, hy, W - v.R, hy);
    if (t > 0) {
      seg(bx, by, bx, hy);
      seg(bx, by, v.ox, by);
    }
    ctx.setLineDash([]);
    if (opt.strobe)
      for (let k = 1; k * dt <= t + 1e-9; k++) {
        const q = stateAt(k * dt, P);
        dot(X(q.x), hy, 3, C.blue);
        dot(v.ox, Y(q.y), 3, C.blue);
      }
    dot(bx, hy, 5.5, C.blue);
    dot(v.ox, by, RB, C.blue);
  }
  if (opt.strobe)
    for (let k = 0; k * dt <= t + 1e-9; k++) {
      const q = stateAt(k * dt, P);
      dot(X(q.x), Y(q.y), RB - 1, C.bg, C.red);
    }
  if (opt.cor && t > 0 && c.x > 0.05) {
    const mx = X(c.x / 2);
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = C.mute;
    ctx.lineWidth = 1;
    seg(v.ox, hy, bx, hy);
    seg(v.ox, hy, bx, by);
    ctx.setLineDash([7, 4]);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.3;
    seg(mx - (bx - mx) * 0.12, hy - (by - hy) * 0.12, bx, by);
    ctx.setLineDash([]);
    dot(mx, hy, 3.5, C.red);
    txt("x/2", mx, hy - 13, C.red, "center", 'italic 14px "Times New Roman",serif');
  }
  if (opt.vec) {
    const k = Math.max(1.6, Math.min(3.2, s * 0.42)),
      ex = bx + c.vx * k,
      ey = by + c.vy * k;
    if (t > 0 && c.vx > 0) {
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = C.mute;
      ctx.lineWidth = 1;
      seg(ex, by, ex, ey);
      seg(bx, ey, ex, ey);
      ctx.setLineDash([]);
    }
    arrow(bx, by, ex, by, C.blue);
    if (c.vx * k >= 3) sym("v", "x", ex + 4, by - 11, C.blue);
    if (c.vy * k >= 3) {
      arrow(bx, by, bx, ey, C.blue);
      sym("v", "y", bx - 22, ey - 4, C.blue);
    }
    if (t > 0 && c.vx > 0) {
      arrow(bx, by, ex, ey, C.red, 2.5);
      sym("v", "", ex + 6, ey + 6, C.red);
    }
  }
  dot(bx, by, RB, C.red);
  dot(bx - 2.2, by - 2.2, 2.2, "rgba(255,255,255,.55)");
}

export function captionText(P: ProjParams, W: number, H: number, ghost: ProjParams | null, opt: ProjOpts) {
  const parts = ["网格小格 " + gridStep(view(W, H, P, ghost).s)[0] + " m"];
  if (opt.strobe) parts.push("频闪间隔 " + strobeDt(P) + " s");
  if (opt.proj) parts.push("蓝点：墙上的影子做自由落体，顶线上的影子做匀速直线");
  if (opt.cor) parts.push("红虚线：速度反向延长线，过水平位移中点");
  if (ghost) parts.push("灰虚线：上一次的轨迹");
  return parts.join(" · ");
}
