import type { Palette } from "@/components/lesson/palette";
import { FF, makePen } from "@/components/lesson/use-canvas";

export type Vec = { x: number; y: number };
export type ForceLang = "zh" | "ial";
export const FMAX = 14;
export const G = 10;

export const mag = (v: Vec) => Math.hypot(v.x, v.y);
export const ang = (v: Vec) => (Math.atan2(v.y, v.x) * 180) / Math.PI;
export function between(a: Vec, b: Vec) {
  if (mag(a) < 1e-9 || mag(b) < 1e-9) return 0;
  const c = (a.x * b.x + a.y * b.y) / (mag(a) * mag(b));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

export function composeGeom(W: number, H: number) {
  return { ox: W / 2, oy: H / 2 + 10, k: (Math.min(W, H) * 0.44) / FMAX };
}

export function drawCompose(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  C: Palette,
  F1: Vec,
  F2: Vec,
  o: { tri: boolean; comp: boolean },
  lang: ForceLang,
) {
  const { seg, txt, arrow, dot } = makePen(ctx, C);
  const { ox, oy, k } = composeGeom(W, H);
  const P = (v: Vec) => ({ x: ox + v.x * k, y: oy - v.y * k });
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1;
  for (let i = -FMAX * 3; i <= FMAX * 3; i += 2) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = i === 0 ? C.line : C.grid;
    seg(ox + i * k, 0, ox + i * k, H);
    seg(0, oy - i * k, W, oy - i * k);
  }
  const R = { x: F1.x + F2.x, y: F1.y + F2.y };
  const p1 = P(F1),
    p2 = P(F2),
    pr = P(R);
  // parallelogram
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = C.mute;
  ctx.lineWidth = 1.2;
  if (!o.tri) {
    seg(p1.x, p1.y, pr.x, pr.y);
    seg(p2.x, p2.y, pr.x, pr.y);
  }
  if (o.comp && mag(R) > 0.2) {
    ctx.strokeStyle = C.red;
    seg(pr.x, pr.y, pr.x, oy);
    seg(pr.x, pr.y, ox, pr.y);
  }
  ctx.setLineDash([]);
  if (o.comp && mag(R) > 0.2) {
    if (Math.abs(R.x) > 0.3) {
      arrow(ox, oy, pr.x, oy, C.red, 2, true);
      txt(`${lang === "zh" ? "x 方向" : "horizontal"} ${Math.abs(R.x).toFixed(1)} N`, (ox + pr.x) / 2, oy + (R.y >= 0 ? 16 : -16), C.red, "center", "12px " + FF);
    }
    if (Math.abs(R.y) > 0.3) {
      arrow(ox, oy, ox, pr.y, C.red, 2, true);
      txt(`${lang === "zh" ? "y 方向" : "vertical"} ${Math.abs(R.y).toFixed(1)} N`, ox + (R.x >= 0 ? -8 : 8), (oy + pr.y) / 2, C.red, R.x >= 0 ? "right" : "left", "12px " + FF);
    }
  }
  // angle arc between F1 and F2
  if (mag(F1) > 0.5 && mag(F2) > 0.5) {
    const a1 = -Math.atan2(F1.y, F1.x),
      a2 = -Math.atan2(F2.y, F2.x);
    let d = a2 - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    ctx.strokeStyle = C.mute;
    ctx.beginPath();
    ctx.arc(ox, oy, 26, a1, a1 + d, d < 0);
    ctx.stroke();
    const am = a1 + d * 0.22;
    txt(`θ = ${between(F1, F2).toFixed(0)}°`, ox + 58 * Math.cos(am), oy + 58 * Math.sin(am), C.mute, "center", "12px " + FF);
  }
  arrow(ox, oy, p1.x, p1.y, C.blue, 3, true);
  if (o.tri) {
    ctx.setLineDash([6, 4]);
    arrow(p1.x, p1.y, pr.x, pr.y, C.blue, 2.5, true);
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.35;
  }
  arrow(ox, oy, p2.x, p2.y, C.blue, 3, true);
  ctx.globalAlpha = 1;
  const single = mag(F2) < 0.05 || mag(F1) < 0.05;
  if (mag(R) > 0.2 && !single) arrow(ox, oy, pr.x, pr.y, C.red, 3.5, true);
  const lab = (v: Vec, s: string, c: string) => {
    const p = P(v),
      L = Math.max(1e-6, mag(v));
    txt(s, p.x + (v.x / L) * 16, p.y - (v.y / L) * 16, c, "center", "600 13px " + FF);
  };
  if (mag(F1) >= 0.05) lab(F1, `F₁ = ${mag(F1).toFixed(1)} N`, C.blue);
  if (mag(F2) >= 0.05) lab(F2, `F₂ = ${mag(F2).toFixed(1)} N`, C.blue);
  if (mag(R) > 0.2 && !single) lab(R, `${lang === "zh" ? "F合" : "resultant"} = ${mag(R).toFixed(1)} N`, C.red);
  // drag handles
  dot(p1.x, p1.y, 7, C.bg, C.blue);
  dot(p2.x, p2.y, 7, C.bg, C.blue);
  dot(ox, oy, 4, C.ink);
  txt(lang === "zh" ? "拖动蓝色箭头的端点" : "Drag the ends of the blue arrows", 12, 16, C.mute, "left", "12px " + FF);
}

export type Incline = { th: number; m: number; mu: number };

export function inclineState(p: Incline) {
  const r = (p.th * Math.PI) / 180;
  const Gw = p.m * G,
    G1 = Gw * Math.sin(r),
    G2 = Gw * Math.cos(r),
    fmax = p.mu * G2;
  const slides = G1 > fmax + 1e-9;
  const f = slides ? fmax : G1;
  const a = slides ? (G1 - fmax) / p.m : 0;
  const crit = (Math.atan(p.mu) * 180) / Math.PI;
  return { Gw, G1, G2, N: G2, f, a, slides, crit };
}

export function drawIncline(ctx: CanvasRenderingContext2D, W: number, H: number, C: Palette, p: Incline, show: { comp: boolean }, lang: ForceLang) {
  const { seg, txt, arrow } = makePen(ctx, C);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const zh = lang === "zh";
  const r = (p.th * Math.PI) / 180;
  const s = inclineState(p);
  const ax = 40,
    ay = H - 40;
  const Lb = Math.min(W - 90, (H - 110) / Math.max(Math.tan(r), 1e-3));
  const bx = ax + Lb,
    cy = ay - Lb * Math.tan(r);
  // ground and incline
  ctx.fillStyle = C.panel;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, ay);
  ctx.lineTo(bx, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  seg(10, ay, W - 10, ay);
  ctx.lineWidth = 1;
  ctx.strokeStyle = C.mute;
  ctx.beginPath();
  ctx.arc(ax, ay, 34, -r, 0);
  ctx.stroke();
  txt(`θ = ${p.th.toFixed(0)}°`, ax + 44, ay - 12, C.ink, "left", "13px " + FF);
  // block
  const u = { x: Math.cos(r), y: -Math.sin(r) },
    n = { x: -Math.sin(r), y: -Math.cos(r) };
  const bw = 56,
    bh = 34;
  const mx = ax + (Lb * 0.55) * Math.cos(r),
    my = ay - Lb * 0.55 * Math.sin(r);
  const cx = mx + n.x * (bh / 2),
    cyb = my + n.y * (bh / 2);
  ctx.save();
  ctx.translate(cx, cyb);
  ctx.rotate(-r);
  ctx.fillStyle = C.ink;
  ctx.globalAlpha = 0.12;
  ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
  ctx.restore();
  // forces
  const k = 130 / s.Gw;
  const P = { x: cx, y: cyb };
  arrow(P.x, P.y, P.x, P.y + s.Gw * k, C.ink, 3, true);
  txt(`${zh ? "G" : "W"} = ${s.Gw.toFixed(0)} N`, P.x + 8, P.y + s.Gw * k + 4, C.ink, "left", "600 13px " + FF);
  if (show.comp) {
    ctx.setLineDash([5, 4]);
    arrow(P.x, P.y, P.x - u.x * s.G1 * k, P.y - u.y * s.G1 * k, C.mute, 2, true);
    arrow(P.x, P.y, P.x - n.x * s.G2 * k, P.y - n.y * s.G2 * k, C.mute, 2, true);
    ctx.setLineDash([]);
    txt(zh ? "G₁ = mg sinθ" : "W sinθ", P.x - u.x * s.G1 * k - 8, P.y - u.y * s.G1 * k - 10, C.mute, "right", "12px " + FF);
    txt(zh ? "G₂ = mg cosθ" : "W cosθ", P.x - n.x * s.G2 * k + 8, P.y - n.y * s.G2 * k + 12, C.mute, "left", "12px " + FF);
  }
  arrow(P.x, P.y, P.x + n.x * s.N * k, P.y + n.y * s.N * k, C.blue, 3, true);
  txt(`${zh ? "支持力" : "N"} = ${s.N.toFixed(1)} N`, P.x + n.x * s.N * k - 6, P.y + n.y * s.N * k - 10, C.blue, "right", "600 13px " + FF);
  if (s.f > 0.05) {
    arrow(P.x, P.y, P.x + u.x * s.f * k, P.y + u.y * s.f * k, C.red, 3, true);
    txt(`f = ${s.f.toFixed(1)} N`, P.x + u.x * s.f * k + 8, P.y + u.y * s.f * k - 8, C.red, "left", "600 13px " + FF);
  }
  txt(
    s.slides
      ? zh
        ? `物块加速下滑，a = ${s.a.toFixed(2)} m/s²`
        : `Block slides, a = ${s.a.toFixed(2)} m s⁻²`
      : zh
        ? "物块静止，静摩擦力 = mg sinθ"
        : "Block stays at rest: friction = W sinθ",
    12,
    18,
    s.slides ? C.red : C.ink,
    "left",
    "600 13px " + FF,
  );
  txt(zh ? `临界角 tanθ = μ → θ = ${s.crit.toFixed(1)}°` : `Slips when tanθ > μ (θ > ${s.crit.toFixed(1)}°)`, 12, 38, C.mute, "left", "12px " + FF);
}
